#!/usr/bin/env npx tsx
/**
 * TASK-MORPH-CACHE-INTEGRITY-002 / FREQUENCY REMOVAL
 * Kanonik sozluk dosyalarindaki tarihsel korpus frekans alanlarini
 * once data/corpus/frequency/ altina arsivler, ardindan yedek alip kaldirir.
 *
 * Kullanim:
 *   npx tsx scripts/archive-and-remove-frequencies.ts          (dry-run)
 *   npx tsx scripts/archive-and-remove-frequencies.ts --apply  (arsivle + yedekle + kaldir)
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { syncWordFamiliesFromLexemes } from '../src/lib/curation/syncWordFamilies';

const APPLY = process.argv.includes('--apply');
const ROOT_DIR = process.cwd();
const LING_DIR = path.join(ROOT_DIR, 'public', 'data', 'linguistic');
const CORPUS_FREQ_DIR = path.join(ROOT_DIR, 'data', 'corpus', 'frequency');
const ARCHIVE_PATH = path.join(CORPUS_FREQ_DIR, 'historical_lexicon_frequencies_2026-12-18.json');
const BACKUP_ROOT = path.join(ROOT_DIR, 'storage', 'freq_removal_002_backups');

const LEXEMES_PATH = path.join(LING_DIR, 'lexemes.json');
const FAMILIES_PATH = path.join(LING_DIR, 'families.json');
const WORD_FAMILIES_PATH = path.join(LING_DIR, 'word_families.json');
const ROOTS_PATH = path.join(LING_DIR, 'roots.json');

interface ArchivedFrequencyRecord {
  file: 'lexemes.json' | 'families.json' | 'word_families.json' | 'roots.json';
  recordType: 'lexeme' | 'family' | 'word_family' | 'root';
  id: string;
  form: string | null;
  dialect: string | null;
  fieldName: string;
  value: unknown;
  sourceCorpus: string | null;
  archivedAt: string;
}

function isPlainObject(v: unknown): v is Record<string, any> {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function readJsonClean<T = any>(filePath: string): T {
  const raw = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '');
  return JSON.parse(raw) as T;
}

function writeCompactAtomic(filePath: string, data: unknown): void {
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data), 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

function getHeadSha(): string {
  try {
    return execSync('git rev-parse HEAD', { encoding: 'utf-8' }).trim();
  } catch {
    return 'unknown';
  }
}

const archivedAt = new Date().toISOString();
const baseCommit = getHeadSha();

const lexemes = readJsonClean<any[]>(LEXEMES_PATH);
const families = readJsonClean<any[]>(FAMILIES_PATH);
const wfRaw = readJsonClean<any>(WORD_FAMILIES_PATH);
const wordFamilies: any[] = Array.isArray(wfRaw) ? wfRaw : (wfRaw.families ?? []);
const roots = readJsonClean<any[]>(ROOTS_PATH);

const records: ArchivedFrequencyRecord[] = [];
const fieldCounts: Record<string, { total: number; nonZero: number }> = {};

function pushArchive(
  file: ArchivedFrequencyRecord['file'],
  recordType: ArchivedFrequencyRecord['recordType'],
  id: string,
  form: string | null,
  dialect: string | null,
  fieldName: string,
  value: unknown,
  sourceCorpus: string | null = null,
) {
  const key = `${file}:${fieldName}`;
  if (!fieldCounts[key]) fieldCounts[key] = { total: 0, nonZero: 0 };
  fieldCounts[key].total += 1;
  if (typeof value === 'number' ? value !== 0 : Boolean(value)) {
    fieldCounts[key].nonZero += 1;
  }
  records.push({
    file,
    recordType,
    id,
    form,
    dialect,
    fieldName,
    value,
    sourceCorpus,
    archivedAt,
  });
}

// 1. Lexemes taraması
const LEXEME_FREQ_FIELDS = ['corpusFrequency', 'frequency', 'freq', 'corpusFrequencyKbd', 'corpusFrequencyAdy'] as const;
for (const lx of lexemes) {
  const id = String(lx?.id || '');
  const form = typeof lx?.form === 'string' ? lx.form : null;
  const dialect = typeof lx?.dialect === 'string' ? lx.dialect : null;
  for (const field of LEXEME_FREQ_FIELDS) {
    if (field in lx) {
      pushArchive('lexemes.json', 'lexeme', id, form, dialect, field, lx[field], null);
      if (APPLY) delete lx[field];
    }
  }
}

// 2. Families taraması
for (const fam of families) {
  const id = String(fam?.id || '');
  const dialects = isPlainObject(fam?.dialects) ? Object.keys(fam.dialects).join(',') || null : null;
  if ('corpusFrequency' in fam) {
    pushArchive('families.json', 'family', id, null, dialects, 'corpusFrequency', fam.corpusFrequency, null);
    if (APPLY) delete fam.corpusFrequency;
  }
  if (isPlainObject(fam?.productivity) && 'corpusFrequency' in fam.productivity) {
    pushArchive('families.json', 'family', id, null, dialects, 'productivity.corpusFrequency', fam.productivity.corpusFrequency, null);
    if (APPLY) delete fam.productivity.corpusFrequency;
  }
}

// 3. Word Families taraması
for (const wf of wordFamilies) {
  const id = String(wf?.id || '');
  const form = typeof wf?.rootForm === 'string' ? wf.rootForm : null;
  if ('corpusFrequency' in wf) {
    pushArchive('word_families.json', 'word_family', id, form, null, 'corpusFrequency', wf.corpusFrequency, null);
  }
  if (isPlainObject(wf?.productivity)) {
    if ('corpusFrequency' in wf.productivity) {
      pushArchive('word_families.json', 'word_family', id, form, null, 'productivity.corpusFrequency', wf.productivity.corpusFrequency, null);
    }
    if ('mostFrequentLexemeId' in wf.productivity) {
      pushArchive('word_families.json', 'word_family', id, form, null, 'productivity.mostFrequentLexemeId', wf.productivity.mostFrequentLexemeId, null);
    }
  }
}

// 4. Roots taraması
for (const r of roots) {
  const id = String(r?.id || '');
  const form = typeof r?.form === 'string' ? r.form : null;
  if ('corpusFrequency' in r) {
    pushArchive('roots.json', 'root', id, form, null, 'corpusFrequency', r.corpusFrequency, null);
    if (APPLY) delete r.corpusFrequency;
  }
  if (isPlainObject(r?.productivity)) {
    for (const rf of ['corpusFrequency', 'adyFreq', 'kbdFreq'] as const) {
      if (rf in r.productivity) {
        pushArchive('roots.json', 'root', id, form, rf === 'adyFreq' ? 'ADY' : rf === 'kbdFreq' ? 'KBD' : null, `productivity.${rf}`, r.productivity[rf], null);
        if (APPLY) delete r.productivity[rf];
      }
    }
  }
  if (isPlainObject(r?.wordFamily) && isPlainObject(r.wordFamily.productivity) && 'corpusFrequency' in r.wordFamily.productivity) {
    pushArchive('roots.json', 'root', id, form, null, 'wordFamily.productivity.corpusFrequency', r.wordFamily.productivity.corpusFrequency, null);
    if (APPLY) delete r.wordFamily.productivity.corpusFrequency;
  }
}

let backupDir: string | null = null;
let wfSummary: any = null;

if (APPLY) {
  // Adim A: Once arsiv dosyasi yazilir (kayip riski sifir)
  fs.mkdirSync(CORPUS_FREQ_DIR, { recursive: true });
  const archivePayload = {
    archivedAt,
    baseCommit,
    taskId: 'TASK-MORPH-CACHE-INTEGRITY-002 / FREQUENCY REMOVAL',
    knownCorpusMetadata: {
      corpusName: 'adiga-ai/circassian-parallel-corpus',
      version: 'v1.0',
      metadataFile: 'data/corpus/metadata.json',
      note: 'Per-record source provenance is set to null where not explicitly recorded on the dictionary entry; corpus metadata reflects data/corpus/metadata.json.',
    },
    summary: {
      totalFieldEntries: records.length,
      byFileAndField: fieldCounts,
    },
    records,
  };
  writeCompactAtomic(ARCHIVE_PATH, archivePayload);

  // Adim B: Yedekler gitignored storage altina alinir
  const stamp = archivedAt.replace(/[:.]/g, '-');
  backupDir = path.join(BACKUP_ROOT, stamp);
  fs.mkdirSync(backupDir, { recursive: true });
  fs.copyFileSync(LEXEMES_PATH, path.join(backupDir, 'lexemes.json'));
  fs.copyFileSync(FAMILIES_PATH, path.join(backupDir, 'families.json'));
  fs.copyFileSync(ROOTS_PATH, path.join(backupDir, 'roots.json'));

  // Adim C: lexemes, families, roots yazilir; word_families ADR-GOV-018 yetkili hattindan yazilir
  writeCompactAtomic(LEXEMES_PATH, lexemes);
  writeCompactAtomic(FAMILIES_PATH, families);
  wfSummary = syncWordFamiliesFromLexemes(lexemes, undefined, {
    normalizeSchema: true,
    cacheSyncOnly: true,
    stripFrequencies: true,
    dryRun: false,
    backupDir,
  });
  writeCompactAtomic(ROOTS_PATH, roots);
} else {
  wfSummary = syncWordFamiliesFromLexemes(lexemes, undefined, {
    normalizeSchema: true,
    cacheSyncOnly: true,
    stripFrequencies: true,
    dryRun: true,
    backupDir: null,
  });
}

console.log(
  JSON.stringify(
    {
      mode: APPLY ? 'APPLY' : 'DRY_RUN',
      baseCommit,
      archivePath: APPLY ? path.relative(ROOT_DIR, ARCHIVE_PATH).replace(/\\/g, '/') : null,
      backupDir: backupDir ? path.relative(ROOT_DIR, backupDir).replace(/\\/g, '/') : null,
      totalArchivedFieldEntries: records.length,
      byFileAndField: fieldCounts,
      wordFamiliesSync: wfSummary,
    },
    null,
    2,
  ),
);
