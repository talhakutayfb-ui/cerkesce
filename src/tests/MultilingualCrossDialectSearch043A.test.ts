import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as searchGet } from '../../app/api/search/route';
import { GET as translationGet } from '../../app/api/translation/route';
import { getCanonicalLexemes } from '@/lib/linguistic/canonicalLexemesCache';
import { searchMultilingualCrossDialect } from '@/lib/search/multilingualSearchEngine';

describe('TASK-ARCHITECTURAL-EXECUTION-043A — Multilingual Cross-Dialect Search Engine', () => {
  it('1) TR/EN/RU queries (toprak / earth / земля) reach EARTH and return BOTH KBD щӀы and ADY чӀы', async () => {
    for (const q of ['toprak', 'earth', 'земля']) {
      const res = await searchGet(new NextRequest(`http://localhost:3000/api/search?q=${encodeURIComponent(q)}&limit=15`));
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.success).toBe(true);

      const results = body.results as Array<Record<string, any>>;
      expect(results.some((r) => r.id === 'L-SH1Y' && r.form === 'щӀы' && r.dialect === 'KBD')).toBe(true);
      expect(results.some((r) => r.id === 'L-ADY-CH1Y' && r.form === 'чӀы' && r.dialect === 'ADY')).toBe(true);

      const earthConcept = (body.conceptMatches as Array<Record<string, any>>).find((c) => c.conceptId === 'EARTH');
      expect(earthConcept).toBeDefined();
      expect(earthConcept!.kbd.some((m: any) => m.id === 'L-SH1Y' && m.form === 'щӀы')).toBe(true);
      expect(earthConcept!.ady.some((m: any) => m.id === 'L-ADY-CH1Y' && m.form === 'чӀы')).toBe(true);
    }
  }, 30000);

  it('2) TR/EN/RU queries (tavuk / chicken / курица) reach CHICKEN with KBD джэд and ADY чэты', async () => {
    for (const q of ['tavuk', 'chicken', 'курица']) {
      const res = await searchGet(new NextRequest(`http://localhost:3000/api/search?q=${encodeURIComponent(q)}&limit=15`));
      expect(res.status).toBe(200);
      const body = await res.json();
      const chickenConcept = (body.conceptMatches as Array<Record<string, any>>).find((c) => c.conceptId === 'CHICKEN');
      expect(chickenConcept).toBeDefined();
      expect(chickenConcept!.kbd.some((m: any) => m.id === 'L-DZHED' && m.form === 'джэд')).toBe(true);
      expect(chickenConcept!.ady.some((m: any) => m.id === 'L-ADY-CHETY' && m.form === 'чэты')).toBe(true);
    }
  }, 30000);

  it('3) COMMON lexemes (L-PSY псы) appear strictly ONCE in conceptMatches.common and are never duplicated in kbd/ady', () => {
    for (const q of ['su', 'water', 'вода']) {
      const out = searchMultilingualCrossDialect(q, { limit: 15 });
      const waterConcept = out.conceptMatches.find((c) => c.conceptId === 'WATER');
      expect(waterConcept).toBeDefined();
      expect(waterConcept!.common.some((m) => m.id === 'L-PSY' && m.dialect === 'COMMON')).toBe(true);
      expect(waterConcept!.kbd.some((m) => m.id === 'L-PSY')).toBe(false);
      expect(waterConcept!.ady.some((m) => m.id === 'L-PSY')).toBe(false);
    }
  });

  it('4) homonyms/polysemes preserve distinct structured Senses (L-SH1Y: EARTH, GROUND, SOIL, COUNTRY, WINTER)', () => {
    const out = searchMultilingualCrossDialect('earth', { limit: 10 });
    const sh1y = out.lexemeMatches.find((l) => l.id === 'L-SH1Y');
    expect(sh1y).toBeDefined();
    const earthConcept = out.conceptMatches.find((c) => c.conceptId === 'EARTH');
    const sh1yMember = earthConcept?.kbd.find((m) => m.id === 'L-SH1Y');
    expect(sh1yMember).toBeDefined();
    const senseConcepts = (sh1yMember?.senses ?? []).map((s) => s.conceptId);
    expect(senseConcepts).toEqual(expect.arrayContaining(['EARTH', 'GROUND', 'SOIL', 'COUNTRY', 'WINTER']));
  });

  it('5) unverified synthetic dialectVariants.adyghe are NEVER exposed as attested ADY lexemes in conceptMatches.ady', () => {
    const lexemes = getCanonicalLexemes();
    const syntheticOnlyKbd = lexemes.find(
      (l) =>
        l.dialect === 'KBD' &&
        l.conceptId &&
        l.dialectVariants?.adyghe &&
        l.dialectVariants.adyghe !== l.form &&
        !l.crossDialectEquivalents?.adyghe?.length &&
        !lexemes.some(
          (other) =>
            other.conceptId === l.conceptId &&
            (other.dialect === 'ADY' || (other.crossDialectEquivalents?.adyghe?.length ?? 0) > 0),
        ) &&
        typeof l.translations?.en === 'string' &&
        l.translations.en.length >= 4 &&
        !/[;,]/.test(l.translations.en),
    );
    expect(syntheticOnlyKbd).toBeDefined();
    const out = searchMultilingualCrossDialect(String(syntheticOnlyKbd!.translations!.en), { limit: 20 });
    const cm = out.conceptMatches.find((c) => c.conceptId === syntheticOnlyKbd!.conceptId);
    if (cm) {
      expect(cm.ady.some((m) => m.form === syntheticOnlyKbd!.dialectVariants!.adyghe)).toBe(false);
    }
  });

  it('6) source provenance metadata (title/author/year) is preserved for attested ADY lexemes', () => {
    const out = searchMultilingualCrossDialect('earth', { limit: 15 });
    const earth = out.conceptMatches.find((c) => c.conceptId === 'EARTH');
    const ch1y = earth?.ady.find((m) => m.id === 'L-ADY-CH1Y');
    expect(ch1y).toBeDefined();
    expect(ch1y!.resolvedSources.length).toBeGreaterThanOrEqual(6);
    expect(ch1y!.resolvedSources.every((s) => s.matched && s.title.length > 0)).toBe(true);
    expect(ch1y!.resolvedSources.some((s) => Boolean(s.author) && Boolean(s.year))).toBe(true);
  });

  it('7) /api/translation?q=earth returns canonical cross-dialect entries including L-SH1Y and L-ADY-CH1Y', async () => {
    const res = await translationGet(new NextRequest('http://localhost:3000/api/translation?q=earth&limit=15'));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.count).toBeGreaterThan(0);
    expect((body.data as Array<any>).some((e) => e.id === 'L-SH1Y' && e.dialect === 'KBD')).toBe(true);
    expect((body.data as Array<any>).some((e) => e.id === 'L-ADY-CH1Y' && e.dialect === 'ADY')).toBe(true);
    expect((body.conceptMatches as Array<any>).some((c) => c.conceptId === 'EARTH')).toBe(true);
  });
});
