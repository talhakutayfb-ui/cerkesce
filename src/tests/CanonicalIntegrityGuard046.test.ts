import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  analyzeCanonicalChangeImpact,
  validateCanonicalSnapshot,
  type CanonicalSnapshot,
} from '@/lib/governance/canonicalIntegrityGuard';

function makeBaseSnapshot(): CanonicalSnapshot {
  return {
    concepts: [
      { id: 'EARTH', tr: 'toprak', status: 'active' },
      { id: 'GROUND', tr: 'yer', status: 'active' },
      { id: 'SOIL', tr: 'toprak', status: 'active' },
      { id: 'COUNTRY', tr: 'ülke', status: 'active' },
      { id: 'WINTER', tr: 'kış', status: 'active' },
      { id: 'RETIRED_CONCEPT', tr: 'emekli', status: 'retired' },
    ],
    roots: [
      { id: 'R-SH1Y', form: 'щӀы', lexemeIds: ['L-SH1Y'] },
      { id: 'R-ALT', form: 'алт', lexemeIds: [] },
    ],
    families: [
      { id: 'WF-SH1Y', rootId: 'R-SH1Y', rootIds: ['R-SH1Y'], lexemeIds: ['L-SH1Y'], lexemeCount: 1, conceptIds: ['EARTH'] },
    ],
    wordFamilies: [
      { id: 'WF-SH1Y', rootId: 'R-SH1Y', lexemeIds: ['L-SH1Y'], conceptIds: ['EARTH'], productivity: { totalLexemes: 1 } },
    ],
    lexemes: [
      {
        id: 'L-SH1Y',
        form: 'щӀы',
        dialect: 'KBD',
        pos: 'noun',
        partOfSpeech: 'noun',
        conceptId: 'EARTH',
        rootId: 'R-SH1Y',
        rootIds: ['R-SH1Y'],
        wordFamilyId: 'WF-SH1Y',
        ipa: '/ɕʼə/',
        ipaSource: 'dictionary',
        sources: ['Kardanov (1957)'],
        senses: [
          { tr: 'dünya', conceptId: 'EARTH' },
          { tr: 'yer', conceptId: 'GROUND' },
          { tr: 'toprak', conceptId: 'SOIL' },
          { tr: 'ülke', conceptId: 'COUNTRY' },
          { tr: 'kış', conceptId: 'WINTER' },
        ],
      },
      {
        id: 'L-ADY-CH1Y',
        form: 'чӀы',
        dialect: 'ADY',
        pos: 'noun',
        partOfSpeech: 'noun',
        conceptId: 'EARTH',
        ipa: '/tʂʼə/',
        ipaSource: 'alphabet-ady-016',
        sources: ['AIG (2006)'],
        senses: [{ tr: 'toprak', conceptId: 'EARTH' }],
      },
    ],
  };
}

function cloneSnapshot(s: CanonicalSnapshot): CanonicalSnapshot {
  return JSON.parse(JSON.stringify(s)) as CanonicalSnapshot;
}

describe('TASK-CANONICAL-INTEGRITY-GUARD-046 — Kanonik Veri Bütünlüğü ve Değişiklik Etkisi', () => {
  it('1) yanlış veya emekli Concept referansı BLOCK verir', () => {
    const next = cloneSnapshot(makeBaseSnapshot());
    next.lexemes[1].conceptId = 'RETIRED_CONCEPT';
    const report = analyzeCanonicalChangeImpact(makeBaseSnapshot(), next);
    expect(report.verdict).toBe('BLOCK');
    expect(report.violations.some((v) => v.code === 'RETIRED_CONCEPT_REF')).toBe(true);

    const unknown = cloneSnapshot(makeBaseSnapshot());
    unknown.lexemes[1].conceptId = 'UNKNOWN_CONCEPT_XYZ';
    const unknownReport = analyzeCanonicalChangeImpact(makeBaseSnapshot(), unknown);
    expect(unknownReport.verdict).toBe('BLOCK');
    expect(unknownReport.violations.some((v) => v.code === 'INVALID_CONCEPT_REF')).toBe(true);
  });

  it('2) mükerrer Lexeme ID ve legacyIds çakışması BLOCK verir', () => {
    const dup = cloneSnapshot(makeBaseSnapshot());
    dup.lexemes.push({ ...dup.lexemes[1] });
    expect(validateCanonicalSnapshot(dup).some((v) => v.code === 'DUPLICATE_LEXEME_ID')).toBe(true);

    const leg = cloneSnapshot(makeBaseSnapshot());
    leg.lexemes[1].legacyIds = ['L-SH1Y'];
    expect(validateCanonicalSnapshot(leg).some((v) => v.code === 'LEGACY_ID_COLLISION')).toBe(true);
  });

  it('3) hatalı POS eşleşmesi (pos != partOfSpeech) ve geçersiz POS BLOCK verir', () => {
    const mismatch = cloneSnapshot(makeBaseSnapshot());
    mismatch.lexemes[1].pos = 'verb';
    const report = analyzeCanonicalChangeImpact(makeBaseSnapshot(), mismatch);
    expect(report.verdict).toBe('BLOCK');
    expect(report.violations.some((v) => v.code === 'POS_MISMATCH')).toBe(true);

    const invalid = cloneSnapshot(makeBaseSnapshot());
    invalid.lexemes[1].pos = 'invalid_pos';
    invalid.lexemes[1].partOfSpeech = 'invalid_pos';
    expect(validateCanonicalSnapshot(invalid).some((v) => v.code === 'INVALID_POS')).toBe(true);
  });

  it('4) kırık veya önbelleksiz Root değişimi BLOCK; önbellek eşitlenmiş Root değişimi REVIEW verir', () => {
    const broken = cloneSnapshot(makeBaseSnapshot());
    broken.lexemes[0].rootId = 'R-NONEXISTENT';
    broken.lexemes[0].rootIds = ['R-NONEXISTENT'];
    expect(analyzeCanonicalChangeImpact(makeBaseSnapshot(), broken).verdict).toBe('BLOCK');

    const unsynced = cloneSnapshot(makeBaseSnapshot());
    unsynced.lexemes[0].rootId = 'R-ALT';
    unsynced.lexemes[0].rootIds = ['R-ALT'];
    const rUnsynced = analyzeCanonicalChangeImpact(makeBaseSnapshot(), unsynced);
    expect(rUnsynced.verdict).toBe('BLOCK');
    expect(rUnsynced.violations.some((v) => v.code === 'MORPH_CACHE_DRIFT')).toBe(true);

    const synced = cloneSnapshot(makeBaseSnapshot());
    synced.lexemes[0].rootId = 'R-ALT';
    synced.lexemes[0].rootIds = ['R-ALT'];
    synced.roots![0].lexemeIds = [];
    synced.roots![1].lexemeIds = ['L-SH1Y'];
    synced.families![0].rootId = 'R-ALT';
    synced.families![0].rootIds = ['R-ALT'];
    synced.wordFamilies![0].rootId = 'R-ALT';
    const rSynced = analyzeCanonicalChangeImpact(makeBaseSnapshot(), synced);
    expect(rSynced.verdict).toBe('REVIEW');
    expect(rSynced.changes[0].oldRootIds).toEqual(['R-SH1Y']);
    expect(rSynced.changes[0].newRootIds).toEqual(['R-ALT']);
  });

  it('5) eksik ADR-GOV-018 önbellek senkronu BLOCK verir', () => {
    const next = cloneSnapshot(makeBaseSnapshot());
    next.families![0].lexemeCount = 99;
    next.wordFamilies![0].productivity.totalLexemes = 99;
    const report = analyzeCanonicalChangeImpact(makeBaseSnapshot(), next);
    expect(report.verdict).toBe('BLOCK');
    expect(report.violations.filter((v) => v.code === 'MORPH_CACHE_DRIFT').length).toBeGreaterThanOrEqual(2);
  });

  it('6) sentetik ADY varyantının doğrudan sayılması veya KBD grafemi taşıması BLOCK verir', () => {
    const synth = cloneSnapshot(makeBaseSnapshot());
    synth.lexemes.push({
      id: 'L-ADY-SYNTH',
      form: 'чӀых',
      dialect: 'ADY',
      pos: 'noun',
      partOfSpeech: 'noun',
      conceptId: 'EARTH',
      provenance: 'synthetic',
      senses: [{ tr: 'test', conceptId: 'EARTH' }],
    });
    expect(validateCanonicalSnapshot(synth).some((v) => v.code === 'SYNTHETIC_DIRECT_ADY')).toBe(true);

    const kbdGrapheme = cloneSnapshot(makeBaseSnapshot());
    kbdGrapheme.lexemes[1].form = 'щӀы';
    expect(validateCanonicalSnapshot(kbdGrapheme).some((v) => v.code === 'ADY_KBD_GRAPHEME_MISMATCH')).toBe(true);
  });

  it('7) meşru çok anlamlı Lexeme (5 aktif Sense) sıfır ihlalle SAFE geçer', () => {
    const base = makeBaseSnapshot();
    expect(validateCanonicalSnapshot(base)).toEqual([]);
    const report = analyzeCanonicalChangeImpact(base, cloneSnapshot(base));
    expect(report.verdict).toBe('SAFE');
    expect(report.summary.invariantViolationCount).toBe(0);
  });

  it('8) SAFE / REVIEW / BLOCK değişiklik etkisi sınıfları ve affectedTests raporu doğru çalışır', () => {
    const base = makeBaseSnapshot();
    const testContractIndex = new Map<string, string[]>([
      ['L-SH1Y', ['src/tests/MultilingualCrossDialectSearch043A.test.ts']],
      ['SOIL', ['src/tests/ConceptCheck.test.ts']],
    ]);

    // SAFE: non-semantic source/note enrichment using COMPLETE-metadata dictionaries on unlocked lexeme
    const safeNext = cloneSnapshot(base);
    safeNext.lexemes[1].sources = ['AIG (2006)', 'Huvaj TR-ADY (2007)'];
    safeNext.lexemes[1].notes = 'Verified attestation note';
    const safeReport = analyzeCanonicalChangeImpact(base, safeNext, { testContractIndex });
    expect(safeReport.verdict).toBe('SAFE');
    expect(safeReport.summary.safeCount).toBe(1);

    // REVIEW: semantic concept move hitting test contract
    const reviewNext = cloneSnapshot(base);
    reviewNext.lexemes[0].conceptId = 'SOIL';
    reviewNext.families![0].conceptIds = ['SOIL'];
    reviewNext.wordFamilies![0].conceptIds = ['SOIL'];
    const reviewReport = analyzeCanonicalChangeImpact(base, reviewNext, { testContractIndex });
    expect(reviewReport.verdict).toBe('REVIEW');
    expect(reviewReport.changes[0].affectedTests).toEqual([
      'src/tests/ConceptCheck.test.ts',
      'src/tests/MultilingualCrossDialectSearch043A.test.ts',
    ]);

    // BLOCK: single-sense mismatch
    const blockNext = cloneSnapshot(base);
    blockNext.lexemes[1].senses = [{ tr: 'yer', conceptId: 'GROUND' }];
    const blockReport = analyzeCanonicalChangeImpact(base, blockNext, { testContractIndex });
    expect(blockReport.verdict).toBe('BLOCK');
    expect(blockReport.violations.some((v) => v.code === 'SINGLE_SENSE_CONCEPT_MISMATCH')).toBe(true);
  });

  it('9) gerçek repo üzerinde canonical-impact-guard.ts salt-okunur SAFE döner', () => {
    const cliPath = path.join(process.cwd(), 'scripts', 'canonical-impact-guard.ts');
    const out = execFileSync(
      path.join(process.cwd(), 'node_modules', '.bin', process.platform === 'win32' ? 'tsx.cmd' : 'tsx'),
      [cliPath, '--base-ref', 'HEAD', '--json'],
      { encoding: 'utf-8', maxBuffer: 20 * 1024 * 1024, shell: process.platform === 'win32' },
    );
    const parsed = JSON.parse(out);
    expect(parsed.readOnly).toBe(true);
    expect(parsed.verdict).toBe('SAFE');
    expect(parsed.summary.modifiedCount).toBe(0);
    expect(parsed.summary.blockCount).toBe(0);
  }, 30000);
});
