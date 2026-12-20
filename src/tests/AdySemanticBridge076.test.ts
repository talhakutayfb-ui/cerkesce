import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { GET as searchGet } from '../../app/api/search/route';

describe('TASK-KBD-TR-ADY-SEMANTIC-BRIDGE-076 (+100 Attested ADY Lexemes)', () => {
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

  it('1) canonical totals match +100 ADY with KBD/COMMON/Concept counts unchanged', () => {
    expect(lexemes.length).toBe(47601);
    expect(lexemes.filter((m) => m.dialect === 'ADY').length).toBe(8183);
    expect(lexemes.filter((m) => m.dialect === 'KBD').length).toBe(33184);
    expect(lexemes.filter((m) => m.dialect === 'COMMON').length).toBe(6234);
    expect(activeConcepts.size).toBe(18009);
  });

  it('2) all 100 L-ADY-B76-* records pass provenance, IPA, POS, Concept, and morph guards', () => {
    const kbdOnly = /(?:кхъ|щӀ|фӀ)/i;
    const forbiddenConcepts = new Set([
      'ONE', 'OTHER', 'WELL', 'BACK', 'PUT', 'MATERIAL', 'FABRIC', 'EARTH', 'HAND',
      'PSY1UPE', 'TENSOR', 'ARZU_ISTEK', 'TEL', 'DONEM', 'ARKADAS', 'SOLEN', 'YARARLI',
    ]);
    const seenForms = new Set<string>();

    for (let i = 1; i <= 100; i++) {
      const id = `L-ADY-B76-${String(i).padStart(3, '0')}`;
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
      expect(Array.isArray(m?.sources) ? m!.sources.length : 0, `${id} sources`).toBeGreaterThanOrEqual(2);
      expect(String(m?.tr ?? '').trim().length, `${id}.tr`).toBeGreaterThan(0);
    }

    // Verify manual homonym override шъун was NOT added
    expect(lexemes.some((m) => m.form === 'шъун' && String(m.id).startsWith('L-ADY-B76-'))).toBe(false);
  });

  it('3) representative newly bridged ADY lexemes resolve directly via /api/search', async () => {
    const probes: Array<[string, string]> = [
      ['жъэн', 'FRY'],
      ['шъондыр', 'BARREL'],
      ['лъэуж', 'FOOTPRINT'],
      ['Ӏэхъуамб', 'FINGER'],
      ['тыгъун', 'STEAL'],
      ['тыгъужъ', 'WOLF'],
      ['егъэджакӀо', 'TEACHER'],
      ['стырыпс', 'SOUP'],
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
          String(r.id ?? '').startsWith('L-ADY-B76-'),
      );
      expect(hit, `Expected direct L-ADY-B76-* hit for ${form}`).toBeDefined();
      expect(hit?.conceptId ?? hit?.concept, `${form} conceptId`).toBe(expectedConcept);
    }
  });

  it('4) TASK-076B TB28 reconciliation adds 3 verified records and keeps 3 ambiguous items in REVIEW', async () => {
    const added: Array<[string, string, string, string, number]> = [
      ['L-ADY-TB75-002', 'техъон', 'verb', 'COVER', 7],
      ['L-ADY-TB75-007', 'псыгъо', 'adj', 'THIN', 6],
      ['L-ADY-TB75-009', 'нэцӀэкӀ', 'noun', 'LACK', 5],
    ];
    for (const [id, form, pos, cid, minSrc] of added) {
      const m = byId.get(id);
      expect(m, id).toBeDefined();
      expect(m?.form, id).toBe(form);
      expect(m?.dialect, id).toBe('ADY');
      expect(m?.pos, id).toBe(pos);
      expect(m?.partOfSpeech, id).toBe(pos);
      expect(m?.conceptId, id).toBe(cid);
      expect(m?.senses?.[0]?.conceptId, id).toBe(cid);
      expect(m?.ipaSource, id).toBe('alphabet-ady-016');
      expect(m?.rootId, id).toBeUndefined();
      expect(m?.wordFamilyId, id).toBeUndefined();
      expect(Array.isArray(m?.sources) ? m!.sources.length : 0, id).toBeGreaterThanOrEqual(minSrc);

      const req = new NextRequest(`http://localhost:3000/api/search?q=${encodeURIComponent(form)}`);
      const res = await searchGet(req);
      expect(res.status, form).toBe(200);
      const body = (await res.json()) as Record<string, any>;
      const results = (body.results ?? body.items ?? body.data ?? []) as Array<Record<string, any>>;
      expect(results.some((r) => r.id === id), `search hit ${id}`).toBe(true);
    }

    // Held-back REVIEW items must NOT appear under L-ADY-TB75-*
    for (const held of ['шъун', 'шӀоигъу', 'ӀэпэӀас']) {
      expect(lexemes.some((m) => m.form === held && String(m.id).startsWith('L-ADY-TB75-'))).toBe(false);
    }
  });
});
