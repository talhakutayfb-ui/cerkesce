import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it } from 'vitest';
import nextConfig from '../../next.config';
import { GET as searchGet } from '../../app/api/search/route';
import { getCanonicalLexemeById } from '@/lib/linguistic/canonicalLexemesCache';
import { formatIpaProvenance } from '@/lib/normalizers/lexemeProvenanceResolver';
import KavramlarPage from '../../app/kavramlar/page';

const origNodeEnv = process.env.NODE_ENV;
const origApiUrl = process.env.API_URL;

afterEach(() => {
  (process.env as Record<string, string | undefined>).NODE_ENV = origNodeEnv;
  if (origApiUrl === undefined) delete process.env.API_URL;
  else process.env.API_URL = origApiUrl;
});

describe('TASK-059 — Production Deployment Readiness', () => {
  it('1) next.config.ts serves local App Router /api/* in production unless API_URL is explicitly set', async () => {
    expect(nextConfig.output).toBe('standalone');

    (process.env as Record<string, string | undefined>).NODE_ENV = 'production';
    delete process.env.API_URL;
    expect(await nextConfig.rewrites?.()).toEqual([]);

    process.env.API_URL = 'https://api.example.org';
    const rws = await nextConfig.rewrites?.();
    expect(rws).toEqual([
      {
        source: '/api/:path*',
        destination: 'https://api.example.org/api/:path*',
      },
    ]);
  });

  it('2) Dockerfile copies public/ data and runs standalone node server.js', () => {
    const df = fs.readFileSync(path.join(process.cwd(), 'Dockerfile'), 'utf-8');
    expect(df).toContain('COPY --from=builder /app/public ./public');
    expect(df).toContain('COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./');
    expect(df).toContain('CMD ["node", "server.js"]');
  });

  it('3) live TR/EN/RU search, canonical detail lookup, /kavramlar projection, and provenance succeed', async () => {
    for (const q of ['toprak', 'earth', 'земля']) {
      const res = await searchGet(new NextRequest(`http://localhost/api/search?q=${encodeURIComponent(q)}&limit=10`));
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.success).toBe(true);
      expect(body.results.length).toBeGreaterThan(0);
    }

    const detail = getCanonicalLexemeById('L-ADY-SHWHE');
    expect(detail).toBeDefined();
    expect(detail?.form).toBe('шъхьэ');
    expect(formatIpaProvenance(detail?.ipaSource)?.isRuleBased).toBe(true);

    const page = KavramlarPage();
    expect(page).toBeDefined();
  }, 30000);
});
