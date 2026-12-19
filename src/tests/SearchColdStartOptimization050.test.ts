import { performance } from 'node:perf_hooks';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { GET as searchGet } from '../../app/api/search/route';
import {
  clearCanonicalLexemesCache,
  getCanonicalCacheStats,
} from '@/lib/linguistic/canonicalLexemesCache';
import {
  getSearchIndexStats,
  searchMultilingualCrossDialect,
} from '@/lib/search/multilingualSearchEngine';

describe('TASK-050 — Search Index Build & Cold Start Optimization', () => {
  it('1) cold-start index build & /api/search?q=toprak complete far below legacy 6.4s baseline with EARTH accuracy', async () => {
    clearCanonicalLexemesCache();
    const tColdStart = performance.now();
    const res = await searchGet(new NextRequest('http://localhost/api/search?q=toprak&mode=baslayan&limit=40'));
    const coldApiMs = performance.now() - tColdStart;
    const body = await res.json();

    expect(body.success).toBe(true);
    expect(body.results.length).toBeGreaterThan(0);
    // Should NEVER trigger legacy_fallback on a rich canonical hit like "toprak"
    expect(body.results.some((r: any) => r.matchType === 'legacy_fallback')).toBe(false);
    // EARTH cross-dialect accuracy preserved
    const earth = (body.conceptMatches as Array<any>).find((c) => c.conceptId === 'EARTH');
    expect(earth).toBeDefined();
    expect(earth.kbd.some((m: any) => m.form === 'щӀы')).toBe(true);
    expect(earth.ady.some((m: any) => m.form === 'чӀы')).toBe(true);

    const stats = getSearchIndexStats();
    // Pure index build (after canonical JSON load) completes well below 2600ms (vs 4334ms pre-044 baseline)
    expect(stats.lastBuildMs).toBeLessThan(2600);
    // Full cold /api/search?q=toprak (parse + build + query) completes far below 6.4s baseline
    expect(coldApiMs).toBeLessThan(4000);

    // Warm query stays fast
    const tWarm = performance.now();
    const warmRes = await searchGet(new NextRequest('http://localhost/api/search?q=toprak&mode=baslayan&limit=40'));
    const warmMs = performance.now() - tWarm;
    const warmBody = await warmRes.json();
    expect(warmBody.success).toBe(true);
    expect(warmMs).toBeLessThan(80);
  }, 30000);

  it('2) 10 concurrent queries trigger at most 1 index build & 1 canonical load; repeated queries trigger 0 rebuilds', async () => {
    clearCanonicalLexemesCache();
    const buildBefore = getSearchIndexStats().buildCount;
    const loadBefore = getCanonicalCacheStats().lexemeLoadCount;

    const queries = ['toprak', 'water', 'земля', 'su', 'el', 'щӀы', 'чӀы', 'thought', 'take', 'hand'];
    const responses = await Promise.all(
      queries.map((q) => searchGet(new NextRequest(`http://localhost/api/search?q=${encodeURIComponent(q)}&mode=baslayan&limit=10`))),
    );
    for (const r of responses) {
      const json = await r.json();
      expect(json.success).toBe(true);
      expect(json.results.length).toBeGreaterThan(0);
    }

    const buildAfterBurst = getSearchIndexStats().buildCount;
    const loadAfterBurst = getCanonicalCacheStats().lexemeLoadCount;
    expect(buildAfterBurst - buildBefore).toBe(1);
    expect(loadAfterBurst - loadBefore).toBe(1);

    for (const q of ['toprak', 'su', 'el', 'water', 'hand']) {
      const res = searchMultilingualCrossDialect(q, { mode: 'baslayan', limit: 5 });
      expect(res.lexemeMatches.length).toBeGreaterThan(0);
    }
    expect(getSearchIndexStats().buildCount).toBe(buildAfterBurst);
    expect(getCanonicalCacheStats().lexemeLoadCount).toBe(loadAfterBurst);
  }, 30000);
});
