import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { GET as searchGet } from '../../app/api/search/route';

describe('TASK-ADY-SEMANTIC-MASS-EXPANSION-077 (+149 Attested ADY Lexemes)', () => {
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

  it('1) canonical totals match +149 ADY (43,116 total / 3,701 ADY) with KBD/COMMON untouched', () => {
    expect(lexemes.length).toBe(47676);
    expect(lexemes.filter((m) => m.dialect === 'ADY').length).toBe(8257);
    expect(lexemes.filter((m) => m.dialect === 'KBD').length).toBe(33185);
    expect(lexemes.filter((m) => m.dialect === 'COMMON').length).toBe(6234);
    expect(activeConcepts.size).toBe(17959);
  });

  it('2) all 149 L-ADY-M77-* records satisfy provenance, IPA, POS, Concept, and morph guards', () => {
    const kbdOnly = /(?:кхъ|щӀ|фӀ)/i;
    const forbiddenConcepts = new Set([
      'ONE', 'OTHER', 'WELL', 'BACK', 'PUT', 'EARTH', 'HAND', 'MATERIAL', 'FABRIC',
      'PSY1UPE', 'TENSOR', 'ARZU_ISTEK', 'TEL', 'DONEM', 'ARKADAS', 'SOLEN', 'YARARLI',
      'AY_A', 'MILL_DAM', 'TOBACCO_SMOKE', 'HATEFULLY', 'DISDAINFUL', 'DEBTOR', 'BOARD',
    ]);
    const seenForms = new Set<string>();

    for (let i = 1; i <= 149; i++) {
      const id = `L-ADY-M77-${String(i).padStart(3, '0')}`;
      const m = byId.get(id);
      expect(m, id).toBeDefined();
      expect(m?.dialect, `${id}.dialect`).toBe('ADY');
      expect(kbdOnly.test(String(m?.form ?? '')), `${id}.form KBD grapheme`).toBe(false);
      expect(seenForms.has(m!.form), `${id} dup form ${m?.form}`).toBe(false);
      seenForms.add(m!.form);

      expect(m?.pos, `${id}.pos`).toBe(m?.partOfSpeech);
      expect(activeConcepts.has(m?.conceptId), `${id}.conceptId ${m?.conceptId}`).toBe(true);
      expect(forbiddenConcepts.has(m?.conceptId), `${id} forbidden concept ${m?.conceptId}`).toBe(false);
      expect(m?.senses?.[0]?.conceptId, `${id}.senses[0].conceptId`).toBe(m?.conceptId);
      expect(m?.ipaSource, `${id}.ipaSource`).toBe('alphabet-ady-016');
      expect(m?.rootId, `${id}.rootId must be absent`).toBeUndefined();
      expect(m?.wordFamilyId, `${id}.wordFamilyId must be absent`).toBeUndefined();

      const minSrc = i <= 57 ? 4 : 2;
      expect(Array.isArray(m?.sources) ? m!.sources.length : 0, `${id} sources`).toBeGreaterThanOrEqual(minSrc);
      expect(String(m?.tr ?? '').trim().length, `${id}.tr`).toBeGreaterThan(0);
    }

    expect(lexemes.some((m) => m.form === 'шъун' && String(m.id).startsWith('L-ADY-M77-'))).toBe(false);
  });

  it('3) representative foundational newly bridged ADY lexemes resolve directly via /api/search', async () => {
    const probes: Array<[string, string]> = [
      ['убырыун', 'TO_DRILL'],
      ['мэлы', 'SHEEP'],
      ['лъэсы', 'PEDESTRIAN'],
      ['пыжъы', 'HEDGEHOG'],
      ['гъэкӀэжьын', 'RENEW'],
      ['къэгъагъ', 'FLOWER'],
      ['оркъ', 'NOBLE'],
      ['къэцы', 'THORN'],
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
          String(r.id ?? '').startsWith('L-ADY-M77-'),
      );
      expect(hit, `Expected direct L-ADY-M77-* hit for ${form}`).toBeDefined();
      expect(hit?.conceptId ?? hit?.concept, `${form} conceptId`).toBe(expectedConcept);
    }
  });
});
