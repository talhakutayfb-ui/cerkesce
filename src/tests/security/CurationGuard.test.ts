import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { verifyCurationAccess } from '../../lib/security/curationGuard';
import { createSessionToken, SESSION_COOKIE, type AdminRole } from '../../lib/auth/session';

const AUTH_SECRET = 'sec-auth-001-test-auth-secret';
const CURATION_SECRET = 'sec-auth-001-test-curation-secret';

function makeReq(
  url: string,
  options: {
    method?: string;
    cookie?: string;
    headers?: Record<string, string>;
  } = {}
): Request {
  const headers = new Headers(options.headers ?? {});
  if (options.cookie) {
    headers.set('cookie', options.cookie);
  }
  return new Request(url, {
    method: options.method ?? 'POST',
    headers,
  });
}

describe('TASK-SEC-AUTH-001: verifyCurationAccess güvenlik regresyon testleri', () => {
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env.AUTH_SECRET = AUTH_SECRET;
    process.env.ADMIN_CURATION_SECRET = CURATION_SECRET;
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  it('1. İmzasız cerkesce_admin=1 çerezi tek başına yetki vermez (401)', async () => {
    const req = makeReq('http://localhost:3000/api/curation/bulk', {
      cookie: 'cerkesce_admin=1',
      headers: { referer: 'http://localhost:3000/admin/curation/bulk' },
    });
    const res = await verifyCurationAccess(req);
    expect(res).not.toBeNull();
    expect(res!.status).toBe(401);
  });

  it('2a. Geçerli HMAC imzalı cerkesce_session (YONETICI) kabul edilir', async () => {
    const token = await createSessionToken('yonetici@cerkesce.org', 'YONETICI', AUTH_SECRET);
    const req = makeReq('http://localhost:3000/api/curation/bulk', {
      cookie: `${SESSION_COOKIE}=${token}`,
      headers: { referer: 'http://localhost:3000/admin/curation/bulk' },
    });
    const res = await verifyCurationAccess(req);
    expect(res).toBeNull();
  });

  it('2b. Kurcalanmış, yanlış secret ile imzalanmış veya süresi dolmuş cerkesce_session reddedilir (401)', async () => {
    const valid = await createSessionToken('yonetici@cerkesce.org', 'YONETICI', AUTH_SECRET);
    const tampered = `${valid}tampered`;
    const wrongSecret = await createSessionToken('yonetici@cerkesce.org', 'YONETICI', 'yanlis-secret');
    const expired = await createSessionToken('yonetici@cerkesce.org', 'YONETICI', AUTH_SECRET, -60);

    for (const badToken of [tampered, wrongSecret, expired]) {
      const req = makeReq('http://localhost:3000/api/curation/lexemes', {
        method: 'PATCH',
        cookie: `${SESSION_COOKIE}=${badToken}`,
      });
      const res = await verifyCurationAccess(req);
      expect(res).not.toBeNull();
      expect(res!.status).toBe(401);
    }
  });

  it('3. İmza geçerli olsa bile YONETICI dışındaki roller reddedilir (403)', async () => {
    const nonAdminToken = await createSessionToken(
      'editor@cerkesce.org',
      'EDITOR' as unknown as AdminRole,
      AUTH_SECRET
    );
    const req = makeReq('http://localhost:3000/api/curation/lexemes', {
      method: 'PATCH',
      cookie: `${SESSION_COOKIE}=${nonAdminToken}`,
    });
    const res = await verifyCurationAccess(req);
    expect(res).not.toBeNull();
    expect(res!.status).toBe(403);
  });

  it('4a. Geçerli ADMIN_CURATION_SECRET (x-admin-token ve Bearer) kabul edilir', async () => {
    const reqHeader = makeReq('http://localhost:3000/api/curation/batch-update', {
      headers: { 'x-admin-token': CURATION_SECRET },
    });
    expect(await verifyCurationAccess(reqHeader)).toBeNull();

    const reqBearer = makeReq('http://localhost:3000/api/curation/batch-update', {
      headers: { authorization: `Bearer ${CURATION_SECRET}` },
    });
    expect(await verifyCurationAccess(reqBearer)).toBeNull();
  });

  it('4b. Yanlış ADMIN_CURATION_SECRET ve boş env ortamında fail-closed (401)', async () => {
    const badReq = makeReq('http://localhost:3000/api/curation/batch-update', {
      headers: { 'x-admin-token': 'yanlis-token' },
    });
    expect((await verifyCurationAccess(badReq))!.status).toBe(401);

    delete process.env.ADMIN_CURATION_SECRET;
    delete process.env.AUTH_SECRET;
    const noEnvReq = makeReq('http://localhost:3000/api/curation/batch-update', {
      cookie: 'cerkesce_admin=1',
    });
    expect((await verifyCurationAccess(noEnvReq))!.status).toBe(401);
  });

  it('5. Yeni korunan mutasyon rotaları yetkisiz istekleri reddeder (401)', async () => {
    const { POST: updateLexemesPost } = await import('../../../app/api/admin/curation/update-lexemes/route');
    const { PATCH: lexemePatch } = await import('../../../app/api/curation/lexeme/route');
    const { PATCH: moderasyonPatch } = await import('../../../app/api/moderasyon/route');

    const r1 = await updateLexemesPost(
      makeReq('http://localhost:3000/api/admin/curation/update-lexemes', {
        cookie: 'cerkesce_admin=1',
      })
    );
    expect(r1.status).toBe(401);

    const r2 = await lexemePatch(
      makeReq('http://localhost:3000/api/curation/lexeme', {
        method: 'PATCH',
        cookie: 'cerkesce_admin=1',
      })
    );
    expect(r2.status).toBe(401);

    const r3 = await moderasyonPatch(
      makeReq('http://localhost:3000/api/moderasyon', {
        method: 'PATCH',
        cookie: 'cerkesce_admin=1',
      })
    );
    expect(r3.status).toBe(401);
  });

  it('6. Mevcut CSRF korumaları (cross-origin Origin / Referer ve /admin dışı Referer yolu) korunur (403)', async () => {
    const token = await createSessionToken('yonetici@cerkesce.org', 'YONETICI', AUTH_SECRET);

    const crossOrigin = makeReq('http://localhost:3000/api/curation/bulk', {
      cookie: `${SESSION_COOKIE}=${token}`,
      headers: { origin: 'https://saldirgan.example' },
    });
    expect((await verifyCurationAccess(crossOrigin))!.status).toBe(403);

    const crossReferer = makeReq('http://localhost:3000/api/curation/bulk', {
      cookie: `${SESSION_COOKIE}=${token}`,
      headers: { referer: 'https://saldirgan.example/admin/curation' },
    });
    expect((await verifyCurationAccess(crossReferer))!.status).toBe(403);

    const publicReferer = makeReq('http://localhost:3000/api/curation/bulk', {
      cookie: `${SESSION_COOKIE}=${token}`,
      headers: { referer: 'http://localhost:3000/sozluk/arama' },
    });
    expect((await verifyCurationAccess(publicReferer))!.status).toBe(403);
  });
});
