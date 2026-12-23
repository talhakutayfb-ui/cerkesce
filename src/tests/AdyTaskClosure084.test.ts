import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { GET as searchGet } from '../../app/api/search/route';

describe('TASK-084 (+58 Verified Multi-Source ADY Lexemes)', () => {
  const lingDir = path.join(process.cwd(), 'public', 'data', 'linguistic');
  const lexemes = JSON.parse(
    fs.readFileSync(path.join(lingDir, 'lexemes.json'), 'utf-8'),
  ) as Array<Record<string, any>>;
  const byId = new Map(lexemes.map((m) => [m.id, m]));
  const conceptsRaw = JSON.parse(
    fs.readFileSync(path.join(lingDir, 'concepts.json'), 'utf-8'),
  ) as Record<string, any> | Array<Record<string, any>>;
  const activeConcepts = new Set<string>(
    Array.isArray(conceptsRaw)
      ? conceptsRaw.filter((c) => c.status !== 'DEPRECATED').map((c) => c.id)
      : Object.entries(conceptsRaw.concepts ?? conceptsRaw)
          .filter(([, c]: [string, any]) => c && typeof c === 'object' && c.status !== 'DEPRECATED')
          .map(([k]) => k),
  );
  const roots = JSON.parse(
    fs.readFileSync(path.join(lingDir, 'roots.json'), 'utf-8'),
  ) as Array<Record<string, any>>;
  const wordFamilies = JSON.parse(
    fs.readFileSync(path.join(lingDir, 'word_families.json'), 'utf-8'),
  ) as Array<Record<string, any>>;

  function effectiveTraditions(fams: string[]): Set<string> {
    const out = new Set<string>();
    for (const f of fams) {
      const k = String(f ?? '').trim();
      if (!k) continue;
      out.add(k === 'AIG_2006' || k === 'SHIGAJE_1960' ? 'AIG_SHIGAJE_1960_TRAD' : k);
    }
    return out;
  }

  it('1) canonical totals match +58 ADY (47,579 total / 8,164 ADY) with KBD/COMMON/Concepts/Roots/WF untouched', () => {
    expect(lexemes.length).toBe(48690);
    expect(lexemes.filter((m) => m.dialect === 'ADY').length).toBe(9253);
    expect(lexemes.filter((m) => m.dialect === 'KBD').length).toBe(33242);
    expect(lexemes.filter((m) => m.dialect === 'COMMON').length).toBe(6195);
    expect(activeConcepts.size).toBe(17855);
    expect(roots.length).toBe(4673);
    expect(wordFamilies.length).toBe(7950);
  });

  it('2) all 58 L-ADY-T84-* records satisfy independent tradition, IPA, POS, Concept, TR/RU, and morph guards', () => {
    const kbdOnly = /(?:кхъ|щӀ|фӀ)/i;
    const cyrillic = /[А-Яа-яЁёӀӏІі]/;
    const seenForms = new Set<string>();
    const tierCounts: Record<string, number> = {};
    const confCounts: Record<string, number> = {};

    for (let i = 1; i <= 58; i++) {
      const id = `L-ADY-T84-${String(i).padStart(3, '0')}`;
      const m = byId.get(id);
      expect(m, id).toBeDefined();
      expect(m?.dialect, `${id}.dialect`).toBe('ADY');
      expect(kbdOnly.test(String(m?.form ?? '')), `${id}.form KBD grapheme`).toBe(false);
      expect(seenForms.has(m!.form), `${id} dup form ${m?.form}`).toBe(false);
      seenForms.add(m!.form);

      expect(m?.pos, `${id}.pos`).toBe(m?.partOfSpeech);
      expect(activeConcepts.has(m?.conceptId), `${id}.conceptId ${m?.conceptId}`).toBe(true);
      expect(m?.senses?.[0]?.conceptId, `${id}.senses[0].conceptId`).toBe(m?.conceptId);
      expect(m?.ipaSource, `${id}.ipaSource`).toBe('alphabet-ady-016');
      expect(cyrillic.test(String(m?.ipa ?? '')), `${id}.ipa Cyrillic leak`).toBe(false);
      expect(m?.rootId, `${id}.rootId must be absent`).toBeUndefined();
      expect(m?.wordFamilyId, `${id}.wordFamilyId must be absent`).toBeUndefined();

      expect(Array.isArray(m?.sourceFamilies) && m!.sourceFamilies.length > 0, `${id}.sourceFamilies`).toBe(true);
      const eff = effectiveTraditions(m!.sourceFamilies);
      expect(eff.size, `${id} effective independent traditions`).toBeGreaterThanOrEqual(2);

      const srcLen = Array.isArray(m?.sources) ? m!.sources.length : 0;
      if (m!.attestationTier === 'MULTI_4PLUS') {
        expect(srcLen, `${id} multi-4+ count`).toBeGreaterThanOrEqual(4);
      } else {
        expect(m!.attestationTier, `${id}.attestationTier`).toBe('MULTI_2_3');
        expect(srcLen, `${id} multi-2-3 count`).toBeGreaterThanOrEqual(2);
      }

      tierCounts[m!.attestationTier] = (tierCounts[m!.attestationTier] ?? 0) + 1;
      confCounts[m!.confidence] = (confCounts[m!.confidence] ?? 0) + 1;

      const tr = String(m?.tr ?? '').trim();
      expect(tr.length, `${id}.tr`).toBeGreaterThanOrEqual(3);
      expect(cyrillic.test(tr), `${id}.tr Cyrillic leak`).toBe(false);
      expect(cyrillic.test(String(m?.ru ?? '')), `${id}.ru`).toBe(true);
      expect(String(m?.ru ?? '').length, `${id}.ru length`).toBeGreaterThanOrEqual(3);
    }

    expect(tierCounts).toEqual({
      MULTI_4PLUS: 28,
      MULTI_2_3: 30,
    });
    expect(confCounts).toEqual({
      VERIFIED_MULTI_SOURCE: 28,
      ATTESTED_MULTI_SOURCE: 30,
    });
  });

  it('3) QA-repaired entries and excluded REVIEW forms are strictly enforced', () => {
    const t84Records = lexemes.filter((m) => String(m.id ?? '').startsWith('L-ADY-T84-'));
    expect(t84Records.length).toBe(58);
    const byForm = new Map(t84Records.map((m) => [m.form, m]));

    const smut = byForm.get('шъхьалъэшӀой');
    expect(smut?.conceptId).toBe('PLANT_SMUT');
    expect(smut?.dialectVariants?.kabardian).toBe('щхьэлъэфӀей');

    const cracklings = byForm.get('шэлыбжьаф');
    expect(cracklings?.conceptId).toBe('CRACKLINGS');
    expect(String(cracklings?.tr ?? '')).toContain('kıkırdak');
    expect(String(cracklings?.tr ?? '')).not.toContain('çerkes yemekleri');

    const bristle = byForm.get('тӀыен');
    expect(bristle?.conceptId).toBe('BRISTLE');
    expect(String(bristle?.tr ?? '')).not.toContain('şişmanlamak');

    const effort = byForm.get('нэпс-ӀупскӀэ');
    expect(effort?.conceptId).toBe('GREAT_EFFORT');
    expect(effort?.pos).toBe('adv');

    const rejectedToReview = [
      'шӀухьафшхын',
      'кӀырапкӀын',
      'тхьамыкӀэжъ',
      'щорэ',
      'тешӀыхьан',
      'къолъэдэн',
      'чэлы',
      'орсэр',
      'зэгъодэдэрэ',
      'гъолъыжьыгъу',
      'зэкӀэрышӀагъэу',
      'меркӀ',
    ];
    for (const form of rejectedToReview) {
      expect(byForm.has(form), `REVIEW form ${form} must not be in L-ADY-T84-*`).toBe(false);
    }
  });

  it('4) representative TASK-084 ADY lexemes resolve directly via /api/search', async () => {
    const probes: Array<[string, string]> = [
      ['гупцӀан', 'FRANK'],
      ['шъхьалъэшӀой', 'PLANT_SMUT'],
      ['пкӀырапкӀын', 'COLORFUL'],
      ['чэзыу-чэзыоу', 'BY_TURNS'],
    ];

    for (const [form, expectedConcept] of probes) {
      const req = new NextRequest(
        `http://localhost:3000/api/search?q=${encodeURIComponent(form)}`,
      );
      const res = await searchGet(req);
      expect(res.status, form).toBe(200);
      const body = (await res.json()) as Record<string, any>;
      const results = (body.results ?? body.items ?? body.data ?? []) as Array<Record<string, any>>;
      const hit = results.find(
        (r) =>
          (r.form === form || r.headword === form || r.kelime === form) &&
          String(r.id ?? '').startsWith('L-ADY-T84-'),
      );
      expect(hit, `Expected direct L-ADY-T84-* hit for ${form}`).toBeDefined();
      expect(hit?.conceptId ?? hit?.concept, `${form} conceptId`).toBe(expectedConcept);
    }
  });
});
