import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as searchGet } from '../../app/api/search/route';
import { GET as translationGet } from '../../app/api/translation/route';
import { getCanonicalLexemes } from '@/lib/linguistic/canonicalLexemesCache';
import {
  computeSearchConfidence,
  searchMultilingualCrossDialect,
} from '@/lib/search/multilingualSearchEngine';

describe('TASK-SEMANTIC-CROSS-LANGUAGE-INTEGRITY-045 — Polysemy, Cross-Dialect & Safe Contract', () => {
  it('1) Türkçe "toprak" -> EARTH with attested KBD щӀы, ADY чӀы, high confidence and matchedSense', async () => {
    const res = await searchGet(new NextRequest(`http://localhost:3000/api/search?q=${encodeURIComponent('toprak')}&limit=15`));
    expect(res.status).toBe(200);
    const body = await res.json();
    const earth = (body.conceptMatches as Array<any>).find((c) => c.conceptId === 'EARTH');
    expect(earth).toBeDefined();

    const kbd = earth.kbd.find((m: any) => m.id === 'L-SH1Y' && m.form === 'щӀы');
    const ady = earth.ady.find((m: any) => m.id === 'L-ADY-CH1Y' && m.form === 'чӀы');
    expect(kbd).toBeDefined();
    expect(ady).toBeDefined();
    expect(kbd.confidence).toBe('high');
    expect(ady.confidence).toBe('high');
    expect(kbd.matchedSense).not.toBeNull();
    expect(ady.matchedSense).not.toBeNull();
    expect(ady.resolvedSources.length).toBeGreaterThanOrEqual(6);
  }, 30000);

  it('2) İngilizce "well" -> WELL separates noun (kuyu) and modifier (iyi/güzelce); TR "kuyu" and "iyi" stay clean', () => {
    const enWell = searchMultilingualCrossDialect('well', { limit: 15 });
    const well = enWell.conceptMatches.find((c) => c.conceptId === 'WELL');
    expect(well).toBeDefined();
    expect(well!.isPolysemous).toBe(true);
    expect(well!.senseBuckets.some((b) => b.key === 'noun')).toBe(true);
    expect(well!.senseBuckets.some((b) => b.key === 'modifier')).toBe(true);

    const nounBucket = well!.senseBuckets.find((b) => b.key === 'noun')!;
    const modBucket = well!.senseBuckets.find((b) => b.key === 'modifier')!;
    expect(nounBucket.kbd.some((m) => m.id === 'L-K1UY' || m.id === 'L-PSYK1UY')).toBe(true);
    expect([...modBucket.kbd, ...modBucket.common].some((m) => m.id === 'L-F1YUE' || m.id === 'L-DAXEU')).toBe(true);

    const trKuyu = searchMultilingualCrossDialect('kuyu', { limit: 15 });
    const kuyuWell = trKuyu.conceptMatches.find((c) => c.conceptId === 'WELL');
    expect(kuyuWell).toBeDefined();
    expect(kuyuWell!.kbd.some((m) => m.id === 'L-F1YUE')).toBe(false);
    expect(kuyuWell!.common.some((m) => m.id === 'L-DAXEU')).toBe(false);

    const trIyi = searchMultilingualCrossDialect('iyi', { limit: 15 });
    expect(trIyi.conceptMatches[0]?.conceptId).toBe('GOOD');
    const iyiWell = trIyi.conceptMatches.find((c) => c.conceptId === 'WELL');
    if (iyiWell) {
      expect(iyiWell.kbd.some((m) => m.id === 'L-K1UY' || m.id === 'L-PSYK1UY')).toBe(false);
    }
  });

  it('3) İngilizce "back" -> BACK separates noun (sırt/arka) from verb (geri); TR "sırt"/"geri" stay clean', () => {
    const enBack = searchMultilingualCrossDialect('back', { limit: 15 });
    const back = enBack.conceptMatches.find((c) => c.conceptId === 'BACK');
    expect(back).toBeDefined();
    expect(back!.isPolysemous).toBe(true);
    const nounBucket = back!.senseBuckets.find((b) => b.key === 'noun');
    const verbBucket = back!.senseBuckets.find((b) => b.key === 'verb');
    expect(nounBucket).toBeDefined();
    expect(verbBucket).toBeDefined();
    expect([...nounBucket!.kbd, ...nounBucket!.common, ...nounBucket!.ady].some((m) => ['L-SHCH-YB', 'L-TKHY', 'L-TXYTS1E', 'L-K-YB'].includes(m.id))).toBe(true);
    expect(verbBucket!.kbd.some((m) => ['L-ETYZHYN', 'L-KEESHCHEXUZHYN'].includes(m.id))).toBe(true);

    const trSirt = searchMultilingualCrossDialect('sırt', { limit: 15 });
    const sirtBack = trSirt.conceptMatches.find((c) => c.conceptId === 'BACK');
    expect(sirtBack).toBeDefined();
    expect(sirtBack!.kbd.some((m) => m.id === 'L-ETYZHYN')).toBe(false);

    const trGeri = searchMultilingualCrossDialect('geri', { limit: 15 });
    expect(trGeri.lexemeMatches.some((l) => l.id === 'L-SHCH-YB')).toBe(false);
  });

  it('4) Türkçe "bir" and İngilizce "one" -> ONE ranks #1 with L-ZY (num) and excludes unrelated bucket noise', () => {
    for (const q of ['bir', 'one']) {
      const out = searchMultilingualCrossDialect(q, { limit: 15 });
      const one = out.conceptMatches[0];
      expect(one?.conceptId).toBe('ONE');
      expect(one!.common.some((m) => m.id === 'L-ZY' && m.form === 'зы')).toBe(true);
      const allIds = [...one!.kbd, ...one!.ady, ...one!.common].map((m) => m.id);
      expect(allIds).not.toContain('L-AMIN');
      expect(allIds).not.toContain('L-MASHIN');
      expect(allIds).not.toContain('L-BEU');
    }
  });

  it('5) OTHER vs "each other": "other"/"diğer" return attested OTHER without reciprocal verbs; "each other" avoids OTHER', () => {
    for (const q of ['other', 'diğer']) {
      const out = searchMultilingualCrossDialect(q, { limit: 15 });
      const other = out.conceptMatches.find((c) => c.conceptId === 'OTHER');
      expect(other).toBeDefined();
      expect(other!.ady.some((m) => m.id === 'L-ADRE' || m.id === 'L-ADYRE')).toBe(true);
      expect(other!.kbd.some((m) => m.id === 'L-ADREY' || m.id === 'L-NEGHUESHCH')).toBe(true);
      const all = [...other!.ady, ...other!.kbd, ...other!.common];
      expect(all.some((m) => /\beach other\b/i.test(m.en) && !/\bother\b/i.test(m.en.replace(/\beach other\b/gi, '')))).toBe(false);
    }

    const reciprocal = searchMultilingualCrossDialect('each other', { limit: 15 });
    expect(reciprocal.conceptMatches.some((c) => c.conceptId === 'OTHER')).toBe(false);
  });

  it('6) PUT ("put" / "koymak") ranks short core non-causative verbs ahead of long causative derivatives', () => {
    for (const q of ['put', 'koymak']) {
      const out = searchMultilingualCrossDialect(q, { limit: 15 });
      const put = out.conceptMatches.find((c) => c.conceptId === 'PUT');
      expect(put).toBeDefined();
      const firstCore = [...put!.ady, ...put!.kbd, ...put!.common].map((m) => m.id);
      expect(firstCore.some((id) => ['L-TELHHAN', 'L-ILHHEN', 'L-DELHHEN', 'L-DELHHAN'].includes(id))).toBe(true);
      if (put!.kbd.length >= 2) {
        expect(/^causative/i.test(put!.kbd[0].en)).toBe(false);
      }
    }
  });

  it('7) COMMON single-counting (L-PSY, L-ZY) and synthetic dialectVariants exclusion hold strictly', () => {
    const water = searchMultilingualCrossDialect('water', { limit: 15 }).conceptMatches.find((c) => c.conceptId === 'WATER');
    expect(water?.common.some((m) => m.id === 'L-PSY')).toBe(true);
    expect(water?.kbd.some((m) => m.id === 'L-PSY')).toBe(false);
    expect(water?.ady.some((m) => m.id === 'L-PSY')).toBe(false);

    const one = searchMultilingualCrossDialect('one', { limit: 15 }).conceptMatches.find((c) => c.conceptId === 'ONE');
    expect(one?.common.some((m) => m.id === 'L-ZY')).toBe(true);
    expect(one?.kbd.some((m) => m.id === 'L-ZY')).toBe(false);
    expect(one?.ady.some((m) => m.id === 'L-ZY')).toBe(false);

    const lexemes = getCanonicalLexemes();
    const synthOnly = lexemes.find(
      (l) =>
        l.dialect === 'KBD' &&
        l.conceptId &&
        l.dialectVariants?.adyghe &&
        l.dialectVariants.adyghe !== l.form &&
        !l.crossDialectEquivalents?.adyghe?.length &&
        !lexemes.some((o) => o.conceptId === l.conceptId && (o.dialect === 'ADY' || (o.crossDialectEquivalents?.adyghe?.length ?? 0) > 0)) &&
        typeof l.translations?.en === 'string' &&
        l.translations.en.length >= 4 &&
        !/[;,]/.test(l.translations.en),
    );
    expect(synthOnly).toBeDefined();
    const out = searchMultilingualCrossDialect(String(synthOnly!.translations!.en), { limit: 20 });
    const cm = out.conceptMatches.find((c) => c.conceptId === synthOnly!.conceptId);
    if (cm) {
      expect(cm.ady.some((m) => m.form === synthOnly!.dialectVariants!.adyghe && m.provenance === 'direct')).toBe(false);
    }
  });

  it('8) safe result contract on /api/search & /api/translation never fabricates confidence or sense index', async () => {
    expect(computeSearchConfidence('exact_translation', 0)).toBe('medium');
    expect(computeSearchConfidence('exact_translation', 1)).toBe('high');
    expect(computeSearchConfidence('legacy_fallback', 5)).toBe('low');
    expect(computeSearchConfidence('contains_translation', 5)).toBe('low');

    const sRes = await searchGet(new NextRequest(`http://localhost:3000/api/search?q=${encodeURIComponent('earth')}&limit=10`));
    const sBody = await sRes.json();
    for (const r of sBody.results as Array<any>) {
      expect(['exact_form', 'exact_translation', 'concept_counterpart', 'prefix_form', 'prefix_translation', 'contains_form', 'contains_translation', 'legacy_fallback']).toContain(r.matchType);
      expect(['high', 'medium', 'low']).toContain(r.confidence);
      expect(r.dialect).toBeTruthy();
      expect(['direct', 'cross_dialect_verified', 'legacy_dictionary']).toContain(r.provenance);
      if (r.matchedSense !== null) {
        expect(typeof r.matchedSense.index).toBe('number');
        expect(Array.isArray(r.senses)).toBe(true);
        expect(r.matchedSense.index).toBeLessThan(r.senses.length);
      }
    }

    const tRes = await translationGet(new NextRequest(`http://localhost:3000/api/translation?q=${encodeURIComponent('toprak')}&limit=10`));
    const tBody = await tRes.json();
    for (const d of tBody.data as Array<any>) {
      expect(d.matchType).toBeTruthy();
      expect(['high', 'medium', 'low']).toContain(d.confidence);
      expect(['direct', 'cross_dialect_verified']).toContain(d.provenance);
      expect('matchedSense' in d).toBe(true);
    }
  }, 30000);
});
