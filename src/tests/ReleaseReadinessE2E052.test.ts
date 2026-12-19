import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { GET as searchGet } from '../../app/api/search/route';
import { isNavigableLexemeId } from '../../app/arama/AramaClient';
import { getCanonicalLexemeById } from '@/lib/linguistic/canonicalLexemesCache';
import {
  compareConceptsByRichest,
  computeUniqueLexemeCount,
  matchesDialectTab,
  matchesOriginFilter,
  type ConceptTranslationGroup,
} from '@/lib/concept/kavramlarModel';
import { formatIpaProvenance } from '@/lib/normalizers/lexemeProvenanceResolver';

const baseTr = { tr: ['test'], en: ['test'], ru: ['тест'], ar: [] };

function makeLex(id: string, form: string, dialect: 'ADY' | 'KBD' | 'COMMON', etymologyType = 'native') {
  return {
    id,
    form,
    dialect,
    pos: 'noun',
    etymologyType,
    translations: baseTr,
  };
}

describe('TASK-052 — End-to-End Release Readiness', () => {
  it('1) Search -> Result -> Detail flow resolves canonical L-* IDs and rejects DICT-* routes', async () => {
    const res = await searchGet(new NextRequest('http://localhost/api/search?q=toprak&mode=baslayan&limit=20'));
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.results.length).toBeGreaterThan(0);

    const first = body.results[0];
    expect(isNavigableLexemeId(first.id)).toBe(true);
    expect(isNavigableLexemeId('DICT-123')).toBe(false);

    const detail = getCanonicalLexemeById(first.id);
    expect(detail).toBeDefined();
    expect(detail?.id).toBe(first.id);
    expect(detail?.form).toBe(first.form);
  }, 30000);

  it('2) TR/EN/RU -> ADY/KBD cross-dialect search maps core concepts with COMMON singular count', async () => {
    const cases: Array<{ queries: string[]; conceptIds: string[]; mustIncludeResultId?: string }> = [
      { queries: ['toprak', 'earth', 'земля'], conceptIds: ['EARTH'] },
      { queries: ['su', 'water', 'вода'], conceptIds: ['WATER'] },
      { queries: ['el', 'hand', 'рука'], conceptIds: ['HAND', 'TOOL_HANDLE'], mustIncludeResultId: 'L-1E' },
      { queries: ['düşünce', 'thought', 'мысль'], conceptIds: ['THOUGHT'] },
      { queries: ['almak', 'take', 'брать'], conceptIds: ['TAKE'] },
    ];

    for (const c of cases) {
      for (const q of c.queries) {
        const res = await searchGet(
          new NextRequest(`http://localhost/api/search?q=${encodeURIComponent(q)}&mode=baslayan&limit=20`),
        );
        const body = await res.json();
        expect(body.success).toBe(true);
        const hit = (body.conceptMatches as Array<any>).find((m) => c.conceptIds.includes(m.conceptId));
        expect(hit, `Expected concept in [${c.conceptIds.join(', ')}] for query "${q}"`).toBeDefined();
        if (c.mustIncludeResultId) {
          const inResults = (body.results as Array<any>).some((r) => r.id === c.mustIncludeResultId);
          const inConcept = (body.conceptMatches as Array<any>).some((m) =>
            [...m.kbd, ...m.ady, ...m.common].some((r: any) => r.id === c.mustIncludeResultId),
          );
          expect(
            inResults || inConcept,
            `Expected ${c.mustIncludeResultId} in results or conceptMatches for "${q}"`,
          ).toBe(true);
        }

        // COMMON lexemes appear strictly once across kbd/ady/common preview slices (<= total uniqueLexemeCount)
        const allShown = [...hit.kbd, ...hit.ady, ...hit.common].map((m: any) => m.id);
        const uniqueIds = new Set(allShown);
        expect(uniqueIds.size).toBe(allShown.length);
        expect(hit.uniqueLexemeCount).toBeGreaterThanOrEqual(uniqueIds.size);
      }
    }
  });

  it('3) /kavramlar RICHEST ranking favors balanced dual-dialect concepts and composes dialect/origin filters', () => {
    const balanced: ConceptTranslationGroup = {
      conceptId: 'BALANCED_8_8',
      titleCircassian: 'щӀы / чӀы',
      titleTr: 'dengeli',
      subtitleEn: 'balanced',
      subtitleRu: 'тест',
      adyLexemes: Array.from({ length: 8 }, (_, i) => makeLex(`L-ADY-${i}`, `чӀ${i}`, 'ADY')),
      kbdLexemes: Array.from({ length: 8 }, (_, i) => makeLex(`L-KBD-${i}`, `щӀ${i}`, 'KBD')),
      commonLexemes: [],
      totalCount: 16,
      hasBothDialects: true,
      isBroadBucket: false,
      searchBlob: 'dengeli',
    };
    const skewed: ConceptTranslationGroup = {
      conceptId: 'SKEWED_3_43',
      titleCircassian: 'кӀэ',
      titleTr: 'dengesiz',
      subtitleEn: 'skewed',
      subtitleRu: 'тест',
      adyLexemes: Array.from({ length: 3 }, (_, i) => makeLex(`L-SA-${i}`, `а${i}`, 'ADY')),
      kbdLexemes: Array.from({ length: 43 }, (_, i) => makeLex(`L-SK-${i}`, `к${i}`, 'KBD')),
      commonLexemes: [],
      totalCount: 46,
      hasBothDialects: true,
      isBroadBucket: false,
      searchBlob: 'dengesiz',
    };

    const sorted = [skewed, balanced].sort(compareConceptsByRichest);
    expect(sorted[0].conceptId).toBe('BALANCED_8_8');
    expect(
      computeUniqueLexemeCount(balanced.adyLexemes, balanced.kbdLexemes, balanced.commonLexemes),
    ).toBe(16);
    expect(matchesDialectTab(balanced, 'ALL')).toBe(true);
    expect(matchesDialectTab(balanced, 'BOTH')).toBe(true);
    expect(matchesOriginFilter('native', 'native')).toBe(true);
    expect(matchesOriginFilter('borrowed', 'native')).toBe(false);
  });

  it('4) live /api/search preserves attested resolvedSources and separates rule-based IPA (alphabet-ady-016)', async () => {
    const res = await searchGet(new NextRequest('http://localhost/api/search?q=чэты&mode=tam&limit=10'));
    const body = await res.json();
    expect(body.success).toBe(true);
    const chety = (body.results as Array<any>).find((r) => r.id === 'L-ADY-CHETY');
    expect(chety).toBeDefined();
    expect(Array.isArray(chety.resolvedSources)).toBe(true);
    expect(chety.resolvedSources.length).toBeGreaterThanOrEqual(2);
    expect(chety.resolvedSources.some((s: any) => s.matched && s.author)).toBe(true);
    if (chety.ipaSource) {
      const info = formatIpaProvenance(chety.ipaSource);
      expect(info?.isRuleBased).toBe(true);
      expect(info?.tooltip).toContain('sözlük IPA tanıklığı değildir');
    }
  });
});
