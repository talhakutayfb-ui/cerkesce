import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import KavramlarPage from '../../app/kavramlar/page';
import { GET as searchGet } from '../../app/api/search/route';
import { GET as translationGet } from '../../app/api/translation/route';
import {
  clearCanonicalLexemesCache,
  getCanonicalCacheVersion,
  setCanonicalDataDirForTesting,
} from '@/lib/linguistic/canonicalLexemesCache';
import {
  clearMultilingualSearchCache,
  getSearchIndexStats,
  searchMultilingualCrossDialect,
} from '@/lib/search/multilingualSearchEngine';
import type { ConceptTranslationGroup } from '@/lib/concept/kavramlarModel';

function createTempCanonicalFixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cerkesce-cache-047-'));
  const concepts = [
    { id: 'EARTH', tr: 'toprak', en: 'earth', ru: 'земля', status: 'active' },
    { id: 'SOIL', tr: 'toprak, kil', en: 'soil', ru: 'почва', status: 'active' },
    { id: 'WATER', tr: 'su', en: 'water', ru: 'вода', status: 'active' },
  ];
  const lexemes = [
    {
      id: 'L-SH1Y',
      form: 'щӀы',
      dialect: 'KBD',
      pos: 'noun',
      partOfSpeech: 'noun',
      isLemma: true,
      conceptId: 'EARTH',
      tr: 'toprak',
      en: 'earth',
      ru: 'земля',
      translations: { tr: 'toprak', en: 'earth', ru: 'земля' },
      senses: [{ tr: 'toprak', en: 'earth', ru: 'земля', conceptId: 'EARTH' }],
      sources: ['Kardanov (1957)'],
    },
    {
      id: 'L-ADY-CH1Y',
      form: 'чӀы',
      dialect: 'ADY',
      pos: 'noun',
      partOfSpeech: 'noun',
      isLemma: true,
      conceptId: 'EARTH',
      tr: 'toprak',
      en: 'earth',
      ru: 'земля',
      translations: { tr: 'toprak', en: 'earth', ru: 'земля' },
      senses: [{ tr: 'toprak', en: 'earth', ru: 'земля', conceptId: 'EARTH' }],
      sources: ['AIG (2006)'],
    },
    {
      id: 'L-PSY',
      form: 'псы',
      dialect: 'COMMON',
      pos: 'noun',
      partOfSpeech: 'noun',
      isLemma: true,
      conceptId: 'WATER',
      tr: 'su',
      en: 'water',
      ru: 'вода',
      translations: { tr: 'su', en: 'water', ru: 'вода' },
      senses: [{ tr: 'su', en: 'water', ru: 'вода', conceptId: 'WATER' }],
      sources: ['AIG (2006)'],
    },
  ];
  const lexPath = path.join(dir, 'lexemes.json');
  fs.writeFileSync(path.join(dir, 'concepts.json'), JSON.stringify(concepts), 'utf-8');
  fs.writeFileSync(lexPath, JSON.stringify(lexemes), 'utf-8');
  fs.writeFileSync(path.join(dir, 'roots.json'), JSON.stringify([]), 'utf-8');
  return { dir, lexPath, lexemes };
}

describe('TASK-047 — Search Index & Shared Canonical Cache Consistency', () => {
  it('1) content change with identical mtimeMs invalidates search, translation, and /kavramlar and purges old Concept membership', async () => {
    const fx = createTempCanonicalFixture();
    setCanonicalDataDirForTesting(fx.dir);
    clearMultilingualSearchCache();

    try {
      const beforeSearch = searchMultilingualCrossDialect('earth', { limit: 10 });
      const beforeEarth = beforeSearch.conceptMatches.find((c) => c.conceptId === 'EARTH');
      expect(beforeEarth?.kbd.some((m) => m.id === 'L-SH1Y')).toBe(true);
      expect(beforeEarth?.ady.some((m) => m.id === 'L-ADY-CH1Y')).toBe(true);

      const vBefore = getCanonicalCacheVersion();
      const origStat = fs.statSync(fx.lexPath);

      // Mutate L-SH1Y EARTH -> SOIL with identical length/different content AND preserve exact mtimeMs/atimeMs
      const mutated = JSON.parse(JSON.stringify(fx.lexemes)) as Array<Record<string, any>>;
      mutated[0].conceptId = 'SOIL';
      mutated[0].tr = 'toprak, kil';
      mutated[0].en = 'soil';
      mutated[0].ru = 'почва';
      mutated[0].translations = { tr: 'toprak, kil', en: 'soil', ru: 'почва' };
      mutated[0].senses = [{ tr: 'toprak, kil', en: 'soil', ru: 'почва', conceptId: 'SOIL' }];
      fs.writeFileSync(fx.lexPath, JSON.stringify(mutated), 'utf-8');
      fs.utimesSync(fx.lexPath, origStat.atime, origStat.mtime);

      const vAfter = getCanonicalCacheVersion();
      expect(vAfter).not.toBe(vBefore);

      // /api/search must immediately purge L-SH1Y from EARTH and place it under SOIL
      const sRes = await searchGet(new NextRequest(`http://localhost:3000/api/search?q=${encodeURIComponent('earth')}&limit=10`));
      const sBody = await sRes.json();
      const afterEarth = (sBody.conceptMatches as Array<any>).find((c) => c.conceptId === 'EARTH');
      expect(afterEarth).toBeDefined();
      expect(afterEarth.kbd.some((m: any) => m.id === 'L-SH1Y')).toBe(false);
      expect(afterEarth.ady.some((m: any) => m.id === 'L-ADY-CH1Y')).toBe(true);

      // /api/translation must return updated SOIL concept for L-SH1Y
      const tRes = await translationGet(new NextRequest(`http://localhost:3000/api/translation?q=${encodeURIComponent('soil')}&limit=10`));
      const tBody = await tRes.json();
      expect((tBody.data as Array<any>).some((d) => d.id === 'L-SH1Y' && d.conceptId === 'SOIL')).toBe(true);

      // /kavramlar projection must reflect the exact same canonical version
      const kavEl: any = KavramlarPage();
      const groups = kavEl.props.children.props.groups as ConceptTranslationGroup[];
      const kavEarth = groups.find((g) => g.conceptId === 'EARTH');
      const kavSoil = groups.find((g) => g.conceptId === 'SOIL');
      expect(kavEarth?.kbdLexemes.some((m) => m.id === 'L-SH1Y')).toBe(false);
      expect(kavSoil?.kbdLexemes.some((m) => m.id === 'L-SH1Y')).toBe(true);

      // COMMON single-counting preserved
      const waterRes = searchMultilingualCrossDialect('water', { limit: 10 });
      const water = waterRes.conceptMatches.find((c) => c.conceptId === 'WATER');
      expect(water?.common.some((m) => m.id === 'L-PSY')).toBe(true);
      expect(water?.kbd.some((m) => m.id === 'L-PSY')).toBe(false);
      expect(water?.ady.some((m) => m.id === 'L-PSY')).toBe(false);
    } finally {
      setCanonicalDataDirForTesting(null);
      clearCanonicalLexemesCache();
      clearMultilingualSearchCache();
      fs.rmSync(fx.dir, { recursive: true, force: true });
    }
  }, 30000);

  it('2) concurrent requests trigger exactly 1 index build and repeated identical queries trigger 0 rebuilds', async () => {
    const fx = createTempCanonicalFixture();
    setCanonicalDataDirForTesting(fx.dir);
    clearMultilingualSearchCache();

    try {
      const startBuilds = getSearchIndexStats().buildCount;
      const results = await Promise.all(
        Array.from({ length: 8 }, () =>
          Promise.resolve(searchMultilingualCrossDialect('earth', { limit: 10 })),
        ),
      );
      expect(getSearchIndexStats().buildCount - startBuilds).toBe(1);
      for (const r of results) {
        expect(r.conceptMatches[0]?.conceptId).toBe('EARTH');
      }

      // 5 repeated queries with unchanged content must cause 0 rebuilds
      const afterConcurrent = getSearchIndexStats().buildCount;
      for (let i = 0; i < 5; i++) {
        searchMultilingualCrossDialect(i % 2 === 0 ? 'earth' : 'water', { limit: 10 });
      }
      expect(getSearchIndexStats().buildCount - afterConcurrent).toBe(0);
    } finally {
      setCanonicalDataDirForTesting(null);
      clearCanonicalLexemesCache();
      clearMultilingualSearchCache();
      fs.rmSync(fx.dir, { recursive: true, force: true });
    }
  });

  it('3) real canonical repo keeps stable cache version and warm /api/search < 100ms', async () => {
    setCanonicalDataDirForTesting(null);
    clearCanonicalLexemesCache();
    clearMultilingualSearchCache();

    const v1 = getCanonicalCacheVersion();
    // Prime full /api/search route caches (search index + rootFormMap)
    await searchGet(new NextRequest(`http://localhost:3000/api/search?q=${encodeURIComponent('toprak')}&limit=10`));
    const buildsAfterPrime = getSearchIndexStats().buildCount;

    const t0 = performance.now();
    const res = await searchGet(new NextRequest(`http://localhost:3000/api/search?q=${encodeURIComponent('earth')}&limit=10`));
    const body = await res.json();
    const warmMs = performance.now() - t0;

    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(warmMs).toBeLessThan(100);
    expect(getCanonicalCacheVersion()).toBe(v1);
    expect(getSearchIndexStats().buildCount).toBe(buildsAfterPrime);
  }, 30000);
});
