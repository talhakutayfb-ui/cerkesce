import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import {
  countIndependentSourceFamilies,
  resolveLexemeSources,
} from '@/lib/normalizers/lexemeProvenanceResolver';
import { GET as searchGet } from '../../app/api/search/route';

const EXCLUDED_REVIEW_IDS = [
  'L-ADY-T94-026',
  'L-ADY-T94-034',
  'L-ADY-T94-035',
  'L-ADY-T94-041',
  'L-ADY-T94-047',
  'L-ADY-T94-061',
  'L-ADY-T94-064',
  'L-ADY-T94-065',
  'L-ADY-T94-066',
  'L-ADY-T94-067',
];

describe('TASK-095 (+61 Verified ADY Lexemes: 57 TASK-094 + 4 TASK-093H)', () => {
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
  const morphemes = JSON.parse(
    fs.readFileSync(path.join(lingDir, 'morphemes.json'), 'utf-8'),
  ) as Array<Record<string, any>>;

  it('1) canonical totals match +61 ADY (47,579 total / 8,164 ADY) with KBD/COMMON/Concepts/Roots/WF/Morphemes untouched', () => {
    expect(lexemes.length).toBe(48690);
    expect(lexemes.filter((m) => m.dialect === 'ADY').length).toBe(9253);
    expect(lexemes.filter((m) => m.dialect === 'KBD').length).toBe(33242);
    expect(lexemes.filter((m) => m.dialect === 'COMMON').length).toBe(6195);
    expect(activeConcepts.size).toBe(17855);
    expect(roots.length).toBe(4673);
    expect(wordFamilies.length).toBe(7950);
    expect(morphemes.length).toBe(373);
  });

  it('2) all 61 TASK-095 records satisfy provenance independence (d0e11d02), IPA, POS, Concept, and morph guards', () => {
    const added = lexemes.filter(
      (m) =>
        String(m.id ?? '').startsWith('L-ADY-T94-') ||
        String(m.id ?? '').startsWith('L-ADY-T93H-'),
    );
    expect(added.length).toBe(61);
    expect(added.filter((m) => String(m.id).startsWith('L-ADY-T94-')).length).toBe(57);
    expect(added.filter((m) => String(m.id).startsWith('L-ADY-T93H-')).length).toBe(4);

    const kbdOnly = /(?:кхъ|щӀ|фӀ)/i;
    const cyrillic = /[А-Яа-яЁёӀӏІі]/;
    const seenForms = new Set<string>();
    const tierCounts: Record<string, number> = {};
    const confCounts: Record<string, number> = {};

    for (const m of added) {
      const id = String(m.id);
      expect(m.dialect, `${id}.dialect`).toBe('ADY');
      expect(kbdOnly.test(String(m.form ?? '')), `${id}.form KBD grapheme`).toBe(false);
      expect(seenForms.has(m.form), `${id} dup form ${m.form}`).toBe(false);
      seenForms.add(m.form);

      expect(m.pos, `${id}.pos`).toBe(m.partOfSpeech);
      expect(activeConcepts.has(m.conceptId), `${id}.conceptId ${m.conceptId}`).toBe(true);
      expect(m.senses?.[0]?.conceptId, `${id}.senses[0].conceptId`).toBe(m.conceptId);
      expect(m.ipaSource, `${id}.ipaSource`).toBe('alphabet-ady-016');
      expect(cyrillic.test(String(m.ipa ?? '')), `${id}.ipa Cyrillic leak`).toBe(false);
      expect(m.rootId, `${id}.rootId must be absent`).toBeUndefined();
      expect(m.wordFamilyId, `${id}.wordFamilyId must be absent`).toBeUndefined();

      const resolved = resolveLexemeSources(m.sources ?? []);
      expect(
        countIndependentSourceFamilies(resolved),
        `${id} independent source families via resolver`,
      ).toBeGreaterThanOrEqual(2);

      const srcLen = Array.isArray(m.sources) ? m.sources.length : 0;
      if (m.attestationTier === 'MULTI_4PLUS') {
        expect(srcLen, `${id} multi-4+ count`).toBeGreaterThanOrEqual(4);
      } else {
        expect(m.attestationTier, `${id}.attestationTier`).toBe('MULTI_2_3');
        expect(srcLen, `${id} multi-2-3 count`).toBeGreaterThanOrEqual(2);
      }

      tierCounts[m.attestationTier] = (tierCounts[m.attestationTier] ?? 0) + 1;
      confCounts[m.confidence] = (confCounts[m.confidence] ?? 0) + 1;

      const tr = String(m.tr ?? '').trim();
      expect(tr.length, `${id}.tr`).toBeGreaterThanOrEqual(3);
      expect(cyrillic.test(tr), `${id}.tr Cyrillic leak`).toBe(false);
      expect(cyrillic.test(String(m.ru ?? '')), `${id}.ru`).toBe(true);
      expect(String(m.ru ?? '').length, `${id}.ru length`).toBeGreaterThanOrEqual(3);
    }

    expect(tierCounts).toEqual({
      MULTI_4PLUS: 36,
      MULTI_2_3: 25,
    });
    expect(confCounts).toEqual({
      VERIFIED_MULTI_SOURCE: 36,
      ATTESTED_MULTI_SOURCE: 25,
    });
  });

  it('3) all 10 excluded TASK-094 REVIEW IDs remain absent from lexemes.json', () => {
    for (const id of EXCLUDED_REVIEW_IDS) {
      expect(byId.get(id), `${id} must remain excluded`).toBeUndefined();
    }
  });

  it('4) representative TASK-095 ADY lexemes resolve directly via /api/search', async () => {
    const probes: Array<[string, string, string]> = [
      ['бжъакъо', 'L-ADY-T94-001', 'HORN'],
      ['ашъо', 'L-ADY-T94-003', 'CHAIN_MAIL'],
      ['гъэнэфэн', 'L-ADY-T93H-001', 'DEFINE'],
      ['гъэпщынэн', 'L-ADY-T93H-002', 'REIMBURSE'],
      ['егъэкӀотылӀэн', 'L-ADY-T93H-004', 'MOVE_CLOSER'],
    ];

    for (const [form, expectedId, expectedConcept] of probes) {
      const req = new NextRequest(
        `http://localhost:3000/api/search?q=${encodeURIComponent(form)}`,
      );
      const res = await searchGet(req);
      expect(res.status, form).toBe(200);
      const body = (await res.json()) as Record<string, any>;
      const results = (body.results ?? body.items ?? body.data ?? []) as Array<Record<string, any>>;
      const hit = results.find((r) => r.id === expectedId);
      expect(hit, `Expected direct ${expectedId} hit for ${form}`).toBeDefined();
      expect(hit?.conceptId ?? hit?.concept, `${form} conceptId`).toBe(expectedConcept);
    }
  });
});
