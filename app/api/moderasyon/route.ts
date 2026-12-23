import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import type { ConceptProposal } from '@/domain/collaboration/services/CollaborativeModerationService';
import { verifyCurationAccess } from '@/lib/security/curationGuard';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth/session';

const table = 'moderation_proposals';

class DatabaseError extends Error {
  readonly status: number;

  constructor(status: number) {
    super('Supabase request failed');
    this.status = status;
  }
}

async function database<T>(path: string, init: RequestInit = {}): Promise<T> {
  const baseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!baseUrl || !key) {
    throw new Error('Missing Supabase server configuration');
  }

  const headers = new Headers(init.headers);
  headers.set('apikey', key);

  if (!key.startsWith('sb_secret_')) {
    headers.set('Authorization', `Bearer ${key}`);
  }

  if (init.body) {
    headers.set('Content-Type', 'application/json');
    headers.set('Prefer', 'return=representation');
  }

  const response = await fetch(new URL(`/rest/v1/${path}`, baseUrl), {
    ...init,
    headers,
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) throw new DatabaseError(response.status);
  return (await response.json()) as T;
}

function textField(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function proposalQuery(filters: Record<string, string>): string {
  return `${table}?${new URLSearchParams(filters)}`;
}

function unavailable(error: unknown) {
  console.error(
    'Moderasyon veritabanı hatası',
    error instanceof Error ? error.message : 'Bilinmeyen hata',
  );
  return NextResponse.json(
    { error: 'Öneri servisine şu anda ulaşılamıyor. Lütfen daha sonra tekrar deneyin.' },
    { status: 503 },
  );
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  const secret = process.env.AUTH_SECRET;
  const token = req.cookies.get(SESSION_COOKIE)?.value ?? null;
  const session = secret && token ? await verifySessionToken(token, secret) : null;

  const forViewer = (proposal: ConceptProposal) =>
    session?.role === 'YONETICI' ? proposal : { ...proposal, author: '' };

  try {
    if (id) {
      const [proposal] = await database<ConceptProposal[]>(
        proposalQuery({ proposalId: `eq.${id}` }),
      );

      if (!proposal) {
        return NextResponse.json({ error: 'Öneri bulunamadı.' }, { status: 404 });
      }

      return NextResponse.json(forViewer(proposal));
    }

    const proposals = await database<ConceptProposal[]>('rpc/list_moderation_proposals', {
      method: 'POST',
      body: '{}',
    });
    return NextResponse.json({ proposals: proposals.map(forViewer) });
  } catch (error) {
    return unavailable(error);
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const proposedLabel = textField(body?.proposedLabel);
  const meaning = textField(body?.meaning);
  const author = textField(body?.author);
  const conceptId = textField(body?.conceptId) || 'UNCLASSIFIED';
  const proposalId = textField(body?.proposalId) || `prop-${randomUUID()}`;

  if (!proposedLabel || !author) {
    return NextResponse.json(
      { error: 'Kelime ve ad alanları zorunludur.' },
      { status: 400 },
    );
  }

  if (
    proposedLabel.length > 500 ||
    author.length > 200 ||
    meaning.length > 2000 ||
    conceptId.length > 200 ||
    proposalId.length > 200
  ) {
    return NextResponse.json(
      { error: 'Öneri alanlarından biri çok uzun.' },
      { status: 400 },
    );
  }

  try {
    const [proposal] = await database<ConceptProposal[]>(table, {
      method: 'POST',
      body: JSON.stringify({ proposalId, conceptId, proposedLabel, meaning, author }),
    });

    if (!proposal) throw new Error('Proposal insert returned no row');
    return NextResponse.json({ proposal, backup: null }, { status: 201 });
  } catch (error) {
    if (error instanceof DatabaseError && error.status === 409) {
      return NextResponse.json({ error: 'Öneri zaten mevcut.' }, { status: 409 });
    }
    return unavailable(error);
  }
}

export async function PATCH(req: NextRequest) {
  const denied = await verifyCurationAccess(req);
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  const proposalId = textField(body?.proposalId);
  const moderatorId = textField(body?.moderatorId);
  const action = body?.action;

  if (!proposalId || !moderatorId || (action !== 'APPROVED' && action !== 'REJECTED')) {
    return NextResponse.json(
      { error: 'Öneri, moderatör ve geçerli işlem gerekli.' },
      { status: 400 },
    );
  }

  try {
    const [proposal] = await database<ConceptProposal[]>(
      proposalQuery({
        proposalId: `eq.${proposalId}`,
        status: 'eq.PENDING',
        author: `neq.${moderatorId}`,
      }),
      { method: 'PATCH', body: JSON.stringify({ status: action }) },
    );

    if (proposal) return NextResponse.json({ proposal, backup: null });

    const [current] = await database<ConceptProposal[]>(
      proposalQuery({ proposalId: `eq.${proposalId}` }),
    );

    if (!current) {
      return NextResponse.json({ error: 'Öneri bulunamadı.' }, { status: 404 });
    }

    if (current.author === moderatorId) {
      return NextResponse.json(
        { error: 'Yazar kendi önerisini moderasyonla değiştiremez.' },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: 'Yalnızca bekleyen öneriler değiştirilebilir.' },
      { status: 409 },
    );
  } catch (error) {
    return unavailable(error);
  }
}
