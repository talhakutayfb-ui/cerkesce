import { pbkdf2, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminCredentials } from '@/lib/auth/credentials';
import {
  createSessionToken,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
} from '@/lib/auth/session';

const derivePasswordHash = promisify(pbkdf2);

type AdditionalAdmin = {
  email: string;
  salt: string;
  hash: string;
};

function isAdditionalAdmin(value: unknown): value is AdditionalAdmin {
  if (typeof value !== 'object' || value === null) return false;

  const account = value as Record<string, unknown>;
  return (
    typeof account.email === 'string' &&
    account.email.trim() !== '' &&
    typeof account.salt === 'string' &&
    /^[a-f0-9]{32}$/i.test(account.salt) &&
    typeof account.hash === 'string' &&
    /^[a-f0-9]{64}$/i.test(account.hash)
  );
}

function readAdditionalAdmins(): AdditionalAdmin[] {
  const raw = process.env.ADMIN_USERS;
  if (!raw) return [];

  try {
    const accounts: unknown = JSON.parse(raw);
    return Array.isArray(accounts) ? accounts.filter(isAdditionalAdmin) : [];
  } catch {
    return [];
  }
}

async function verifyAdditionalAdmin(account: AdditionalAdmin, password: string) {
  const actual = await derivePasswordHash(
    password,
    Buffer.from(account.salt, 'hex'),
    600_000,
    32,
    'sha256',
  );

  return timingSafeEqual(actual, Buffer.from(account.hash, 'hex'));
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!email || !password || email.length > 254 || password.length > 1024) {
    return NextResponse.json({ error: 'Geçerli e-posta ve şifre gerekli' }, { status: 400 });
  }

  const authSecret = process.env.AUTH_SECRET;
  const primaryEmail = process.env.ADMIN_EMAIL;
  const primaryHash = process.env.ADMIN_PASSWORD_HASH;
  const additionalAdmins = readAdditionalAdmins();

  if (!authSecret || ((!primaryEmail || !primaryHash) && additionalAdmins.length === 0)) {
    return NextResponse.json({ error: 'Yönetici girişi yapılandırılmamış' }, { status: 500 });
  }

  let authenticatedEmail: string | undefined;

  if (primaryEmail?.trim().toLowerCase() === email) {
    if (verifyAdminCredentials(email, password)) {
      authenticatedEmail = primaryEmail;
    }
  } else {
    const account = additionalAdmins.find(
      (admin) => admin.email.trim().toLowerCase() === email,
    );

    if (account && await verifyAdditionalAdmin(account, password)) {
      authenticatedEmail = email;
    }
  }

  if (!authenticatedEmail) {
    return NextResponse.json({ error: 'E-posta veya şifre hatalı' }, { status: 401 });
  }

  const token = await createSessionToken(
    authenticatedEmail,
    'YONETICI',
    authSecret,
    SESSION_TTL_SECONDS,
  );

  const response = NextResponse.json({ ok: true, role: 'YONETICI' });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });

  return response;
}
