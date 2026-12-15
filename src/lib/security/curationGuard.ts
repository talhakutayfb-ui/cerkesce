import { NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth/session';

function timingSafeEqualStrings(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) diff |= ab[i] ^ bb[i];
  return diff === 0;
}

function getCookieValue(cookieHeader: string, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    if (part.slice(0, eq).trim() === name) {
      const raw = part.slice(eq + 1).trim();
      try {
        return decodeURIComponent(raw);
      } catch {
        return raw;
      }
    }
  }
  return null;
}

export async function verifyCurationAccess(req: Request): Promise<NextResponse | null> {
  const url = new URL(req.url);
  const origin = req.headers.get('origin');
  const referer = req.headers.get('referer');

  // 1. CSRF / Cross-Origin koruması
  if (origin && origin !== url.origin) {
    return NextResponse.json(
      { success: false, error: 'Farklı kaynaktan yazma isteği engellendi (CSRF Guard).' },
      { status: 403 }
    );
  }

  if (referer) {
    let refUrl: URL;
    try {
      refUrl = new URL(referer);
    } catch {
      return NextResponse.json({ success: false, error: 'Geçersiz referer başlığı.' }, { status: 403 });
    }
    if (refUrl.origin !== url.origin) {
      return NextResponse.json(
        { success: false, error: 'Geçersiz referer kaynağı engellendi.' },
        { status: 403 }
      );
    }
    // Yalnızca /admin veya /yonetim altından gelen istemci çağrılarına izin ver
    if (!refUrl.pathname.startsWith('/admin') && !refUrl.pathname.startsWith('/yonetim')) {
      return NextResponse.json(
        { success: false, error: 'Kürasyon mutasyonları yalnızca yönetim panelinden tetiklenebilir.' },
        { status: 403 }
      );
    }
  }

  // 2. Yönetici Yetki Kontrolü (ADMIN_CURATION_SECRET veya HMAC imzalı cerkesce_session)
  // NOT: İmzasız cerkesce_admin=1 çerezi artık kabul edilmez (TASK-SEC-AUTH-001).
  const expectedSecret = process.env.ADMIN_CURATION_SECRET || '';
  const authHeader =
    req.headers.get('x-admin-token')?.trim() ||
    req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() ||
    '';
  const hasValidSecret =
    expectedSecret.length > 0 &&
    authHeader.length > 0 &&
    timingSafeEqualStrings(authHeader, expectedSecret);

  if (hasValidSecret) {
    return null;
  }

  const authSecret = process.env.AUTH_SECRET || '';
  const cookieHeader = req.headers.get('cookie') || '';
  const sessionToken = getCookieValue(cookieHeader, SESSION_COOKIE);
  const session =
    authSecret && sessionToken ? await verifySessionToken(sessionToken, authSecret) : null;

  if (session) {
    if (session.role !== 'YONETICI') {
      return NextResponse.json(
        { success: false, error: 'Yetkisiz erişim: Yönetici (YONETICI) rolü gereklidir.' },
        { status: 403 }
      );
    }
    return null;
  }

  return NextResponse.json(
    { success: false, error: 'Yetkisiz erişim: Bu işlem için geçerli yönetici oturumu veya yetki belirteci gereklidir.' },
    { status: 401 }
  );
}
