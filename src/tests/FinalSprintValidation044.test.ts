import { performance } from 'node:perf_hooks';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { GET as searchGet } from '../../app/api/search/route';
import { getCanonicalLexemeById } from '@/lib/linguistic/canonicalLexemesCache';
import {
  clearMultilingualSearchCache,
  collectCanonicalSourceLabels,
  resolveCanonicalLexemeSources,
  searchMultilingualCrossDialect,
} from '@/lib/search/multilingualSearchEngine';

describe('TASK-ARCHITECTURAL-FINAL-SPRINT-044 — End-to-End Multilingual, Provenance & Cold-Start Validation', () => {
  it('1) toprak / earth / земля all map to EARTH with KBD щӀы (5 senses) and ADY чӀы (>=6 resolved sources)', () => {
    for (const q of ['toprak', 'earth', 'земля']) {
      const out = searchMultilingualCrossDialect(q, { limit: 15 });
      const earth = out.conceptMatches[0];
      expect(earth?.conceptId).toBe('EARTH');
      const kbd = earth?.kbd.find((m) => m.id === 'L-SH1Y' && m.form === 'щӀы');
      const ady = earth?.ady.find((m) => m.id === 'L-ADY-CH1Y' && m.form === 'чӀы');
      expect(kbd).toBeDefined();
      expect(kbd!.senses.length).toBeGreaterThanOrEqual(5);
      expect(ady).toBeDefined();
      expect(ady!.resolvedSources.length).toBeGreaterThanOrEqual(6);
      expect(ady!.resolvedSources.every((s) => s.matched && s.title.length > 0)).toBe(true);
    }
  });

  it('2) su / water / вода all map to WATER with COMMON L-PSY listed strictly ONCE', () => {
    for (const q of ['su', 'water', 'вода']) {
      const out = searchMultilingualCrossDialect(q, { limit: 15 });
      const water = out.conceptMatches[0];
      expect(water?.conceptId).toBe('WATER');
      expect(water?.common.some((m) => m.id === 'L-PSY' && m.form === 'псы')).toBe(true);
      expect(water?.kbd.some((m) => m.id === 'L-PSY')).toBe(false);
      expect(water?.ady.some((m) => m.id === 'L-PSY')).toBe(false);
    }
  });

  it('3) el / hand / рука handle homonyms and stale concept labels safely (SYLLABLE never outranks attested L-1E)', () => {
    const tr = searchMultilingualCrossDialect('el', { limit: 15 });
    // Turkish "el" is a genuine homonym ("hand" + "foreigner/stranger" хамэ)
    expect(tr.conceptMatches.map((c) => c.conceptId)).toContain('HAND');
    const en = searchMultilingualCrossDialect('hand', { limit: 15 });
    expect(en.conceptMatches[0]?.conceptId).toBe('HAND');
    const ru = searchMultilingualCrossDialect('рука', { limit: 15 });
    expect(ru.conceptMatches[0]?.conceptId).not.toBe('SYLLABLE');
    expect(ru.lexemeMatches.some((l) => l.id === 'L-1E' && l.form === 'Ӏэ')).toBe(true);
  });

  it('4) düşünce / thought / мысль all map to THOUGHT with KBD гупсысэ and ADY гупшысэ', () => {
    for (const q of ['düşünce', 'thought', 'мысль']) {
      const out = searchMultilingualCrossDialect(q, { limit: 15 });
      const thought = out.conceptMatches[0];
      expect(thought?.conceptId).toBe('THOUGHT');
      expect(thought?.kbd.some((m) => m.id === 'L-GUPSYSE' && m.form === 'гупсысэ')).toBe(true);
      expect(thought?.ady.some((m) => m.id === 'L-ADY-GUPSHYSE' && m.form === 'гупшысэ')).toBe(true);
    }
  });

  it('5) almak / take / брать all map to TAKE and include ADY штэн (English "to take" infinitive stripped)', () => {
    for (const q of ['almak', 'take', 'брать']) {
      const out = searchMultilingualCrossDialect(q, { limit: 15 });
      const take = out.conceptMatches[0];
      expect(take?.conceptId).toBe('TAKE');
      expect(take?.ady.some((m) => m.id === 'L-SHTEN-ADY' && m.form === 'штэн')).toBe(true);
      expect(out.lexemeMatches.some((l) => l.id === 'L-SHTEN-ADY' && l.form === 'штэн')).toBe(true);
    }
  });

  it('6) /api/search exposes ipaSource + merged sources[] + resolvedSources without fabricating metadata', async () => {
    const res = await searchGet(new NextRequest(`http://localhost:3000/api/search?q=${encodeURIComponent('чэты')}&mode=tam`));
    expect(res.status).toBe(200);
    const body = await res.json();
    const hit = (body.results as Array<Record<string, any>>).find((r) => r.id === 'L-ADY-CHETY');
    expect(hit).toBeDefined();
    expect(hit?.ipaSource).toBe('alphabet-ady-016');
    expect(Array.isArray(hit?.sources) && hit.sources.length >= 6).toBe(true);
    expect(Array.isArray(hit?.resolvedSources) && hit.resolvedSources.every((s: any) => s.matched && s.title)).toBe(true);

    const sh1y = getCanonicalLexemeById('L-SH1Y');
    expect(sh1y).toBeDefined();
    const sh1yLabels = collectCanonicalSourceLabels(sh1y!);
    expect(sh1yLabels.length).toBeGreaterThanOrEqual(5);
    const sh1yResolved = resolveCanonicalLexemeSources(sh1y!);
    expect(sh1yResolved.length).toBeGreaterThanOrEqual(5);
    expect(sh1yResolved.some((s) => Boolean(s.title))).toBe(true);
  }, 30000);

  it('7) cold multilingual search index rebuild runs in < 2600ms after Turkish lowercase & dedup optimization (vs 4334ms baseline)', () => {
    // Prime canonical lexemes cache first
    getCanonicalLexemeById('L-SH1Y');
    clearMultilingualSearchCache();
    const t0 = performance.now();
    const out = searchMultilingualCrossDialect('toprak', { limit: 10 });
    const rebuildMs = performance.now() - t0;
    expect(out.conceptMatches[0]?.conceptId).toBe('EARTH');
    expect(rebuildMs).toBeLessThan(2600);
  });
});
