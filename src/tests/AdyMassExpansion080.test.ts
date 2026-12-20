import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { GET as searchGet } from '../../app/api/search/route';

describe('TASK-ADY-17000-MASS-EXPANSION-080 (+2,580 Attested ADY Lexemes across 4 Trust Tiers)', () => {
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

  it('1) canonical totals match +2,580 ADY (47,429 total / 8,014 ADY) with KBD/COMMON/Concepts/Roots/WF untouched', () => {
    expect(lexemes.length).toBe(47429);
    expect(lexemes.filter((m) => m.dialect === 'ADY').length).toBe(8014);
    expect(lexemes.filter((m) => m.dialect === 'KBD').length).toBe(33182);
    expect(lexemes.filter((m) => m.dialect === 'COMMON').length).toBe(6233);
    expect(activeConcepts.size).toBe(17992);
    expect(roots.length).toBe(4674);
    expect(wordFamilies.length).toBe(7952);
  });

  it('2) all 2,580 L-ADY-M80-* records satisfy provenance, trust-tier separation, IPA, POS, Concept, and morph guards', () => {
    const kbdOnly = /(?:кхъ|щӀ|фӀ)/i;
    const cyrillic = /[А-Яа-яЁёӀӏІі]/;
    const seenForms = new Set<string>();
    const confCounts: Record<string, number> = {};
    const tierCounts: Record<string, number> = {};

    for (let i = 1; i <= 2580; i++) {
      const id = `L-ADY-M80-${String(i).padStart(4, '0')}`;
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
      expect(String(m?.confidence ?? '').length, `${id}.confidence`).toBeGreaterThan(0);
      expect(String(m?.attestationTier ?? '').length, `${id}.attestationTier`).toBeGreaterThan(0);

      const srcLen = Array.isArray(m?.sources) ? m!.sources.length : 0;
      if (m!.attestationTier === 'SINGLE_SOURCE' || m!.attestationTier === 'SINGLE_CORROBORATED') {
        expect(srcLen, `${id} single-src count`).toBe(1);
        expect(m!.confidence, `${id} single-src must not be VERIFIED_MULTI_SOURCE`).not.toBe('VERIFIED_MULTI_SOURCE');
      } else if (m!.attestationTier === 'MULTI_4PLUS') {
        expect(srcLen, `${id} multi-4+ count`).toBeGreaterThanOrEqual(4);
      } else if (m!.attestationTier === 'MULTI_2_3') {
        expect(srcLen, `${id} multi-2-3 count`).toBeGreaterThanOrEqual(2);
      }

      confCounts[m!.confidence] = (confCounts[m!.confidence] ?? 0) + 1;
      tierCounts[m!.attestationTier] = (tierCounts[m!.attestationTier] ?? 0) + 1;

      const tr = String(m?.tr ?? '').trim();
      expect(tr.length, `${id}.tr`).toBeGreaterThanOrEqual(3);
      expect(cyrillic.test(tr), `${id}.tr Cyrillic leak`).toBe(false);
      expect(cyrillic.test(String(m?.ru ?? '')), `${id}.ru`).toBe(true);
      expect(String(m?.ru ?? '').length, `${id}.ru length`).toBeGreaterThanOrEqual(3);
    }

    expect(confCounts).toEqual({
      VERIFIED_MULTI_SOURCE: 508,
      ATTESTED_MULTI_SOURCE: 1240,
      SINGLE_HEADWORD_CORROBORATED: 375,
      SINGLE_SOURCE_ATTESTED: 457,
    });
    expect(tierCounts).toEqual({
      MULTI_4PLUS: 508,
      MULTI_2_3: 1240,
      SINGLE_CORROBORATED: 375,
      SINGLE_SOURCE: 457,
    });
  });

  it('3) representative records from all 4 waves resolve directly via /api/search', async () => {
    const probes: Array<[string, string]> = [
      ['хъурышъу', 'PELT'],
      ['арап', 'ARAB'],
      ['шар', 'BALLOON'],
      ['лъыгъачъэ', 'BLOOD_RACE'],
      ['гъэзекӀон', 'GOVERN'],
      ['ымышӀахэу', 'INVOLUNTARILY'],
      ['цылыгъу', 'ADAPTATION'],
      ['фэгъэтэрэзын', 'ADJUST_FIX'],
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
          String(r.id ?? '').startsWith('L-ADY-M80-'),
      );
      expect(hit, `Expected direct L-ADY-M80-* hit for ${form}`).toBeDefined();
      expect(hit?.conceptId ?? hit?.concept, `${form} conceptId`).toBe(expectedConcept);
    }
  });
});
