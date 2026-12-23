import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  analyzeCanonicalChangeImpact,
  auditCrossDialectSenseDivergence,
  validateCanonicalSnapshot,
  type CanonicalSnapshot,
} from '@/lib/governance/canonicalIntegrityGuard';

function makeSnapshot(): CanonicalSnapshot {
  return {
    concepts: [
      { id: 'EARTH', tr: 'toprak', status: 'active' },
      { id: 'GROUND', tr: 'yer', status: 'active' },
      { id: 'SOIL', tr: 'toprak', status: 'active' },
      { id: 'COUNTRY', tr: 'ülke', status: 'active' },
      { id: 'WINTER', tr: 'kış', status: 'active' },
      { id: 'RETIRED_OLD', tr: 'emekli', status: 'retired' },
    ],
    lexemes: [
      {
        id: 'L-SH1Y',
        form: 'щӀы',
        dialect: 'KBD',
        pos: 'noun',
        partOfSpeech: 'noun',
        conceptId: 'EARTH',
        senses: [
          { tr: 'dünya', conceptId: 'EARTH', conceptIds: ['EARTH'] },
          { tr: 'yer', conceptId: 'GROUND', conceptIds: ['GROUND'] },
          { tr: 'toprak', conceptId: 'SOIL', conceptIds: ['SOIL'] },
          { tr: 'ülke', conceptId: 'COUNTRY', conceptIds: ['COUNTRY'] },
          { tr: 'kış', conceptId: 'WINTER', conceptIds: ['WINTER'] },
        ],
      },
      {
        id: 'L-ADY-CH1Y',
        form: 'чӀы',
        dialect: 'ADY',
        pos: 'noun',
        partOfSpeech: 'noun',
        conceptId: 'EARTH',
        senses: [{ tr: 'toprak', conceptId: 'EARTH', conceptIds: ['EARTH'] }],
      },
    ],
  };
}

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

describe('TASK-048 — Sense / Concept Reference Integrity', () => {
  it('1) invalid Concept references (top-level, senses[].conceptId, senses[].conceptIds[]) return BLOCK', () => {
    const s1 = clone(makeSnapshot());
    s1.lexemes[1].conceptId = 'DOES_NOT_EXIST';
    expect(validateCanonicalSnapshot(s1).some((v) => v.code === 'INVALID_CONCEPT_REF')).toBe(true);

    const s2 = clone(makeSnapshot());
    s2.lexemes[1].senses[0].conceptId = 'BAD_SENSE_CID';
    expect(validateCanonicalSnapshot(s2).some((v) => v.code === 'INVALID_SENSE_CONCEPT_REF')).toBe(true);

    const s3 = clone(makeSnapshot());
    s3.lexemes[1].senses[0].conceptIds = ['EARTH', 'BAD_ARR_CID'];
    expect(validateCanonicalSnapshot(s3).some((v) => v.code === 'INVALID_SENSE_CONCEPT_REF')).toBe(true);
  });

  it('2) retired Concept references at top level and Sense level return BLOCK (RETIRED_CONCEPT_REF)', () => {
    const sTop = clone(makeSnapshot());
    sTop.lexemes[1].conceptId = 'RETIRED_OLD';
    expect(validateCanonicalSnapshot(sTop).some((v) => v.code === 'RETIRED_CONCEPT_REF' && v.severity === 'BLOCK')).toBe(true);

    const sSense = clone(makeSnapshot());
    sSense.lexemes[0].senses.push({ tr: 'eski', conceptId: 'RETIRED_OLD', conceptIds: ['RETIRED_OLD'] });
    expect(validateCanonicalSnapshot(sSense).some((v) => v.code === 'RETIRED_CONCEPT_REF' && v.field === 'senses[5].conceptId')).toBe(true);
  });

  it('3) legitimate polysemy (5 active senses including top conceptId) passes cleanly', () => {
    const s = makeSnapshot();
    expect(validateCanonicalSnapshot(s)).toEqual([]);
    const r = analyzeCanonicalChangeImpact(s, clone(s));
    expect(r.verdict).toBe('SAFE');
  });

  it('4) top-level/Sense contradictions BLOCK; multi-sense Concept move retaining old sense flags REVIEW', () => {
    const arrMismatch = clone(makeSnapshot());
    arrMismatch.lexemes[1].senses[0].conceptIds = ['SOIL'];
    expect(validateCanonicalSnapshot(arrMismatch).some((v) => v.code === 'SENSE_CONCEPT_IDS_MISMATCH')).toBe(true);

    const singleMoveStale = clone(makeSnapshot());
    singleMoveStale.lexemes[1].conceptId = 'SOIL';
    // senses[0] still points to EARTH
    const rBlock = analyzeCanonicalChangeImpact(makeSnapshot(), singleMoveStale);
    expect(rBlock.verdict).toBe('BLOCK');
    expect(rBlock.violations.some((v) => v.code === 'SINGLE_SENSE_CONCEPT_MISMATCH')).toBe(true);

    const multiMoveRetainsOld = clone(makeSnapshot());
    multiMoveRetainsOld.lexemes[0].conceptId = 'SOIL';
    const rReview = analyzeCanonicalChangeImpact(makeSnapshot(), multiMoveRetainsOld);
    expect(rReview.verdict).toBe('REVIEW');
    expect(rReview.changes[0].reasons.some((msg) => msg.includes('STALE_SENSE_AFTER_CONCEPT_MOVE'))).toBe(true);
  });

  it('5) ADY/KBD Sense separation stays clean; disjoint ADY/KBD POS collision flags REVIEW', () => {
    const clean = makeSnapshot();
    expect(auditCrossDialectSenseDivergence(clean)).toEqual([]);

    const diverged = clone(clean);
    diverged.lexemes.push({
      id: 'L-ADY-VERB-COLLIDE',
      form: 'чӀын',
      dialect: 'ADY',
      pos: 'verb',
      partOfSpeech: 'verb',
      conceptId: 'SOIL',
      senses: [{ tr: 'kazmak', conceptId: 'SOIL', conceptIds: ['SOIL'] }],
    });
    diverged.lexemes.push({
      id: 'L-KBD-NOUN-COLLIDE',
      form: 'щӀыгу',
      dialect: 'KBD',
      pos: 'noun',
      partOfSpeech: 'noun',
      conceptId: 'SOIL',
      senses: [{ tr: 'toprak', conceptId: 'SOIL', conceptIds: ['SOIL'] }],
    });
    const divs = auditCrossDialectSenseDivergence(diverged);
    expect(divs).toHaveLength(1);
    expect(divs[0].conceptId).toBe('SOIL');
    const impact = analyzeCanonicalChangeImpact(clean, diverged);
    expect(impact.verdict).toBe('REVIEW');
    expect(impact.changes.some((c) => c.reasons.some((m) => m.includes('CROSS_DIALECT_POS_DIVERGENCE')))).toBe(true);
  });

  it('6) read-only real canonical repo audit matches documented Sense/Concept baseline', () => {
    const lingDir = path.join(process.cwd(), 'public', 'data', 'linguistic');
    const lexemes = JSON.parse(fs.readFileSync(path.join(lingDir, 'lexemes.json'), 'utf-8').replace(/^\uFEFF/, ''));
    const concepts = JSON.parse(fs.readFileSync(path.join(lingDir, 'concepts.json'), 'utf-8').replace(/^\uFEFF/, ''));

    const violations = validateCanonicalSnapshot({ lexemes, concepts });
    expect(violations.filter((v) => v.code === 'RETIRED_CONCEPT_REF')).toHaveLength(0);
    expect(violations.filter((v) => v.code === 'SENSE_CONCEPT_IDS_MISMATCH')).toHaveLength(0);
    expect(violations.filter((v) => v.code === 'SINGLE_SENSE_CONCEPT_MISMATCH')).toHaveLength(0);
    expect(violations.filter((v) => v.code === 'MULTI_SENSE_TOP_CONCEPT_MISSING')).toHaveLength(0);

    // TASK-053: ZERO remaining broken Sense/Concept references across the entire canonical repository
    const brokenSingle = violations.filter((v) => v.code === 'INVALID_SENSE_CONCEPT_REF' && v.field?.endsWith('.conceptId'));
    expect(brokenSingle).toHaveLength(0);
    expect(violations.filter((v) => v.code === 'INVALID_SENSE_CONCEPT_REF')).toHaveLength(0);

    const conceptById = new Map<string, any>(concepts.map((c: any) => [c.id, c]));
    for (const cid of ['MOTHER_IN_LAW', 'HUNDRED']) {
      const c = conceptById.get(cid);
      expect(c, `Expected active concept ${cid}`).toBeDefined();
      expect(c.status).toBe('active');
      expect(c.tr).toBeTruthy();
      expect(c.en).toBeTruthy();
      expect(c.ru).toBeTruthy();
      expect(c.ar).toBeTruthy();
    }

    const guashe = lexemes.find((l: any) => l.id === 'L-GUASHE');
    const shhe = lexemes.find((l: any) => l.id === 'L-SHHE');
    expect(guashe.senses[1].conceptId).toBe('MOTHER_IN_LAW');
    expect(guashe.senses[1].conceptIds).toEqual(['MOTHER_IN_LAW']);
    expect(guashe.senses[3].conceptId).toBe('SPOUSE');
    expect(guashe.senses[3].conceptIds).toEqual(['SPOUSE']);
    expect(shhe.senses[1].conceptId).toBe('THRICE');
    expect(shhe.senses[1].conceptIds).toEqual(['THRICE']);
    expect(shhe.senses[2].conceptId).toBe('HUNDRED');
    expect(shhe.senses[2].conceptIds).toEqual(['HUNDRED']);
    expect(shhe.senses[3].conceptId).toBe('INTERROGATIVE_PARTICLE');
    expect(shhe.senses[3].conceptIds).toEqual(['INTERROGATIVE_PARTICLE']);

    // All 92 legitimate polysemous lexemes preserved (+L-ADY-UFEN, +L-BYBYN since 25518d2f)
    const polyCount = lexemes.filter((l: any) => Array.isArray(l.senses) && l.senses.length > 1).length;
    expect(polyCount).toBe(102);

    // Cross-dialect disjoint-POS divergence audit runs read-only without error
    const divList = auditCrossDialectSenseDivergence({ lexemes, concepts });
    expect(Array.isArray(divList)).toBe(true);
    expect(divList.length).toBeGreaterThan(0);
  });

  it('7) clean Concept move leaves no stale ref; Root/WordFamily/Dialect/Top-Concept stay intact on L-GUASHE & L-SHHE', () => {
    const base = makeSnapshot();
    const moved = clone(base);
    moved.lexemes[1].conceptId = 'SOIL';
    moved.lexemes[1].senses[0].conceptId = 'SOIL';
    moved.lexemes[1].senses[0].conceptIds = ['SOIL'];

    const impact = analyzeCanonicalChangeImpact(base, moved);
    expect(impact.violations.filter((v) => v.severity === 'BLOCK')).toHaveLength(0);
    expect(impact.violations.some((v) => v.code === 'SINGLE_SENSE_CONCEPT_MISMATCH')).toBe(false);
    expect(impact.changes.some((c) => c.reasons.some((r) => r.includes('STALE_SENSE_AFTER_CONCEPT_MOVE')))).toBe(false);

    const lingDir = path.join(process.cwd(), 'public', 'data', 'linguistic');
    const lexemes = JSON.parse(fs.readFileSync(path.join(lingDir, 'lexemes.json'), 'utf-8').replace(/^\uFEFF/, ''));
    const guashe = lexemes.find((l: any) => l.id === 'L-GUASHE');
    const shhe = lexemes.find((l: any) => l.id === 'L-SHHE');

    expect(guashe.rootId).toBe('R-GUASHCH');
    expect(guashe.rootIds).toEqual(['R-GUASHCH']);
    expect(guashe.wordFamilyId).toBe('WF-GUASHE');
    expect(guashe.dialect).toBe('COMMON');
    expect(guashe.conceptId).toBe('PRINCESS');

    expect(shhe.rootId).toBe('R-SHE');
    expect(shhe.rootIds).toEqual(['R-SHE']);
    expect(shhe.wordFamilyId).toBe('WF-SHE');
    expect(shhe.dialect).toBe('KBD');
    expect(shhe.conceptId).toBe('FAT');
  });
});
