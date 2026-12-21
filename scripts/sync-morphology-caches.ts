#!/usr/bin/env npx tsx
/**
 * TASK-MORPH-CACHE-INTEGRITY-002
 * Morfolojik turetilmis onbellek esitleme betigi.
 *
 * Kullanim:
 *   npx tsx scripts/sync-morphology-caches.ts                     (dry-run, tum adimlar)
 *   npx tsx scripts/sync-morphology-caches.ts --apply --step=families
 *   npx tsx scripts/sync-morphology-caches.ts --apply --step=word_families
 *   npx tsx scripts/sync-morphology-caches.ts --apply --step=roots
 *   npx tsx scripts/sync-morphology-caches.ts --apply --step=all
 */
import fs from 'node:fs';
import path from 'node:path';
import { syncWordFamiliesFromLexemes } from '../src/lib/curation/syncWordFamilies';

type StepMode = 'families' | 'word_families' | 'roots' | 'all';

const ROOT_DIR = process.cwd();
const LING_DIR = path.join(ROOT_DIR, 'public', 'data', 'linguistic');
const BACKUP_ROOT = path.join(ROOT_DIR, 'storage', 'morph_cache_002_backups');

const LEXEMES_PATH = path.join(LING_DIR, 'lexemes.json');
const ROOTS_PATH = path.join(LING_DIR, 'roots.json');
const FAMILIES_PATH = path.join(LING_DIR, 'families.json');
const WORD_FAMILIES_PATH = path.join(LING_DIR, 'word_families.json');

const APPLY = process.argv.includes('--apply');
const stepArg = process.argv.find((a) => a.startsWith('--step='))?.split('=')[1] as StepMode | undefined;
const STEP: StepMode = stepArg && ['families', 'word_families', 'roots', 'all'].includes(stepArg) ? stepArg : 'all';

function isPlainObject(v: unknown): v is Record<string, any> {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function readJsonClean<T = any>(filePath: string): T {
  const raw = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '');
  return JSON.parse(raw) as T;
}

function sleepSync(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function writeCompactAtomic(filePath: string, data: unknown): void {
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  let renamed = false;
  try {
    fs.writeFileSync(tmpPath, JSON.stringify(data), 'utf-8');
    let lastErr: unknown;
    for (const waitMs of [0, 150, 350, 750, 1200]) {
      if (waitMs > 0) sleepSync(waitMs);
      try {
        fs.renameSync(tmpPath, filePath);
        renamed = true;
        return;
      } catch (err) {
        const code = (err as NodeJS.ErrnoException)?.code;
        if (code === 'EPERM' || code === 'EBUSY' || code === 'EACCES') {
          lastErr = err;
        } else {
          throw err;
        }
      }
    }
    throw lastErr;
  } finally {
    if (!renamed && fs.existsSync(tmpPath)) {
      try {
        fs.unlinkSync(tmpPath);
      } catch {
        // ignore cleanup errors
      }
    }
  }
}

function ensureBackupDir(): string {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dir = path.join(BACKUP_ROOT, stamp);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function sameSortedUnique(prev: unknown, expected: string[]): boolean {
  if (!Array.isArray(prev) || prev.length !== expected.length) return false;
  const expSet = new Set(expected);
  const seen = new Set<string>();
  for (const x of prev) {
    if (typeof x !== 'string' || !expSet.has(x) || seen.has(x)) return false;
    seen.add(x);
  }
  return seen.size === expSet.size;
}

function sameDialects(prev: unknown, expected: Record<string, number>): boolean {
  if (!isPlainObject(prev)) return false;
  const prevKeys = Object.keys(prev).sort();
  const expKeys = Object.keys(expected).sort();
  if (prevKeys.length !== expKeys.length) return false;
  for (let i = 0; i < prevKeys.length; i++) {
    if (prevKeys[i] !== expKeys[i]) return false;
    if (prev[prevKeys[i]] !== expected[expKeys[i]]) return false;
  }
  return true;
}

function calcExpectedDialects(members: any[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const m of members) {
    const d = typeof m?.dialect === 'string' ? m.dialect.trim() : '';
    if (!d) continue;
    counts[d] = (counts[d] || 0) + 1;
  }
  const sorted: Record<string, number> = {};
  for (const k of Object.keys(counts).sort()) {
    sorted[k] = counts[k];
  }
  return sorted;
}

function calcExpectedConcepts(members: any[]): string[] {
  const s = new Set<string>();
  for (const m of members) {
    const cid = typeof m?.conceptId === 'string' ? m.conceptId.trim() : '';
    if (cid) s.add(cid);
  }
  return Array.from(s).sort();
}

function calcExpectedLexemeIds(members: any[]): string[] {
  const s = new Set<string>();
  for (const m of members) {
    const id = typeof m?.id === 'string' ? m.id.trim() : '';
    if (id) s.add(id);
  }
  return Array.from(s).sort();
}

function calcExpectedFamilyRootIds(members: any[], rootIdSet: Set<string>): string[] {
  const s = new Set<string>();
  for (const m of members) {
    const rids = Array.isArray(m?.rootIds) ? m.rootIds : [];
    if (rids.length > 0) {
      for (const r of rids) {
        if (typeof r === 'string' && rootIdSet.has(r)) s.add(r);
      }
    } else if (typeof m?.rootId === 'string' && rootIdSet.has(m.rootId)) {
      s.add(m.rootId);
    }
  }
  return Array.from(s).sort();
}

const lexemes = readJsonClean<any[]>(LEXEMES_PATH);
const roots = readJsonClean<any[]>(ROOTS_PATH);
const families = readJsonClean<any[]>(FAMILIES_PATH);
const wordFamiliesRaw = readJsonClean<any>(WORD_FAMILIES_PATH);
const wordFamilies = Array.isArray(wordFamiliesRaw) ? wordFamiliesRaw : (wordFamiliesRaw.families ?? []);

const rootIdSet = new Set<string>(roots.map((r) => String(r.id)));
const membersByWf = new Map<string, any[]>();
const primaryByRoot = new Map<string, any[]>();

for (const lx of lexemes) {
  if (typeof lx?.wordFamilyId === 'string' && lx.wordFamilyId) {
    const arr = membersByWf.get(lx.wordFamilyId) ?? [];
    arr.push(lx);
    membersByWf.set(lx.wordFamilyId, arr);
  }
  if (typeof lx?.rootId === 'string' && lx.rootId) {
    const arr = primaryByRoot.get(lx.rootId) ?? [];
    arr.push(lx);
    primaryByRoot.set(lx.rootId, arr);
  }
}

const backupDir = APPLY ? ensureBackupDir() : null;
const report: Record<string, any> = {
  mode: APPLY ? 'APPLY' : 'DRY_RUN',
  step: STEP,
  backupDir,
  counts: {
    lexemes: lexemes.length,
    roots: roots.length,
    families: families.length,
    wordFamilies: wordFamilies.length,
  },
};

if (STEP === 'families' || STEP === 'all') {
  let updatedRecords = 0;
  let lexemeIdsFixed = 0;
  let lexemeCountFixed = 0;
  let dialectsFixed = 0;
  let conceptIdsFixed = 0;
  let rootIdsFixed = 0;
  let rootCountFixed = 0;

  for (const f of families) {
    const members = membersByWf.get(String(f.id)) ?? [];
    const expLexemeIds = calcExpectedLexemeIds(members);
    const expLexemeCount = members.length;
    const expDialects = calcExpectedDialects(members);
    const expConcepts = calcExpectedConcepts(members);
    const expRootIds = calcExpectedFamilyRootIds(members, rootIdSet);
    const expRootCount = expRootIds.length;

    let changed = false;
    if (
      Array.isArray(f.lexemeIds)
        ? !sameSortedUnique(f.lexemeIds, expLexemeIds)
        : expLexemeIds.length > 0
    ) {
      f.lexemeIds = expLexemeIds;
      lexemeIdsFixed++;
      changed = true;
    }
    if (f.lexemeCount !== expLexemeCount) {
      f.lexemeCount = expLexemeCount;
      lexemeCountFixed++;
      changed = true;
    }
    if (!sameDialects(f.dialects, expDialects)) {
      f.dialects = expDialects;
      dialectsFixed++;
      changed = true;
    }
    if (!sameSortedUnique(f.conceptIds, expConcepts)) {
      f.conceptIds = expConcepts;
      conceptIdsFixed++;
      changed = true;
    }
    if (!sameSortedUnique(f.rootIds, expRootIds)) {
      f.rootIds = expRootIds;
      rootIdsFixed++;
      changed = true;
    }
    if (f.rootCount !== expRootCount) {
      f.rootCount = expRootCount;
      rootCountFixed++;
      changed = true;
    }
    if (changed) updatedRecords++;
  }

  if (APPLY && updatedRecords > 0 && backupDir) {
    fs.copyFileSync(FAMILIES_PATH, path.join(backupDir, 'families.json'));
    writeCompactAtomic(FAMILIES_PATH, families);
  }

  report.families = {
    updatedRecords,
    lexemeIdsFixed,
    lexemeCountFixed,
    dialectsFixed,
    conceptIdsFixed,
    rootIdsFixed,
    rootCountFixed,
  };
}

if (STEP === 'word_families' || STEP === 'all') {
  // ADR-GOV-018: word_families.json yalnizca syncWordFamiliesFromLexemes ile yazilir.
  const wfSummary = syncWordFamiliesFromLexemes(lexemes, undefined, {
    normalizeSchema: true,
    cacheSyncOnly: true,
    dryRun: !APPLY,
    backupDir: APPLY ? backupDir : null,
  });
  report.word_families = wfSummary;
}

if (STEP === 'roots' || STEP === 'all') {
  let updatedRecords = 0;
  let lexemeIdsFixed = 0;
  let wfLexemeIdsFixed = 0;
  let conceptIdsFixed = 0;
  let conceptIdsAdded = 0;
  let totalLexemesFixed = 0;

  for (const r of roots) {
    const primaryMembers = primaryByRoot.get(String(r.id)) ?? [];
    const expLexemeIds = calcExpectedLexemeIds(primaryMembers);

    let changed = false;
    if (
      Array.isArray(r.lexemeIds)
        ? !sameSortedUnique(r.lexemeIds, expLexemeIds)
        : expLexemeIds.length > 0
    ) {
      r.lexemeIds = expLexemeIds;
      lexemeIdsFixed++;
      changed = true;
    }

    if (isPlainObject(r.wordFamily)) {
      const expConcepts = calcExpectedConcepts(primaryMembers);

      if (
        Array.isArray(r.wordFamily.lexemeIds)
          ? !sameSortedUnique(r.wordFamily.lexemeIds, expLexemeIds)
          : expLexemeIds.length > 0
      ) {
        r.wordFamily.lexemeIds = expLexemeIds;
        wfLexemeIdsFixed++;
        changed = true;
      }

      if (!Array.isArray(r.wordFamily.conceptIds)) {
        r.wordFamily.conceptIds = expConcepts;
        conceptIdsAdded++;
        conceptIdsFixed++;
        changed = true;
      } else if (!sameSortedUnique(r.wordFamily.conceptIds, expConcepts)) {
        r.wordFamily.conceptIds = expConcepts;
        conceptIdsFixed++;
        changed = true;
      }

      if (isPlainObject(r.wordFamily.productivity) && 'totalLexemes' in r.wordFamily.productivity) {
        if (r.wordFamily.productivity.totalLexemes !== primaryMembers.length) {
          r.wordFamily.productivity.totalLexemes = primaryMembers.length;
          totalLexemesFixed++;
          changed = true;
        }
      }
    }

    if (changed) updatedRecords++;
  }

  if (APPLY && updatedRecords > 0 && backupDir) {
    fs.copyFileSync(ROOTS_PATH, path.join(backupDir, 'roots.json'));
    writeCompactAtomic(ROOTS_PATH, roots);
  }

  report.roots = {
    updatedRecords,
    lexemeIdsFixed,
    wfLexemeIdsFixed,
    conceptIdsFixed,
    conceptIdsAdded,
    totalLexemesFixed,
  };
}

const FORBIDDEN_FREQ_KEYS = new Set([
  'corpusFrequency',
  'frequency',
  'freq',
  'corpusFrequencyKbd',
  'corpusFrequencyAdy',
  'adyFreq',
  'kbdFreq',
  'mostFrequentLexemeId',
]);
let remainingFreqFields = 0;
const countFreqKeys = (node: unknown) => {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) countFreqKeys(item);
    return;
  }
  for (const [k, v] of Object.entries(node)) {
    if (FORBIDDEN_FREQ_KEYS.has(k)) remainingFreqFields += 1;
    else if (v && typeof v === 'object') countFreqKeys(v);
  }
};
countFreqKeys(lexemes);
countFreqKeys(families);
countFreqKeys(wordFamilies);
countFreqKeys(roots);

report.frequencyPolicyAudit = {
  forbiddenFrequencyFieldsRemaining: remainingFreqFields,
  frequenciesModified: false,
};

console.log(JSON.stringify(report, null, 2));
