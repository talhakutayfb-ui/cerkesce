#!/usr/bin/env npx tsx
/**
 * TASK-CORPUS-FINAL-CURATION-001 | G17: Morfolojik Sema Istisnalari
 *
 * - word_families.json (ADR-GOV-018 yetkili syncWordFamiliesFromLexemes uzerinden):
 *   10 bozuk nesne-disi `productivity` degerini (`null`/`0`) `{ totalLexemes }` yapar;
 *   48 kayittaki eski `productivity.lexemeCount` / `conceptCount` ciftlemelerini temizler;
 *   255 eksik `productivity` blogunu yapay olarak uretmez.
 * - roots.json:
 *   `R-KUE.wordFamily.productivity.lemmaCount` degerini gercek `isLemma === true` sayisina (43) esitler;
 *   430 `wordFamily`-siz koke yapay blok eklemez.
 * - `WF-BYULLYETYEN` karari aynen korunur.
 */
import fs from 'node:fs';
import path from 'node:path';
import { syncWordFamiliesFromLexemes } from '../src/lib/curation/syncWordFamilies';

const APPLY = process.argv.includes('--apply');
const ROOT_DIR = process.cwd();
const LING_DIR = path.join(ROOT_DIR, 'public', 'data', 'linguistic');
const BACKUP_ROOT = path.join(ROOT_DIR, 'storage', 'curation_final_001', 'backups');

const LEX_PATH = path.join(LING_DIR, 'lexemes.json');
const ROOTS_PATH = path.join(LING_DIR, 'roots.json');
const WF_PATH = path.join(LING_DIR, 'word_families.json');

function readJsonClean<T = any>(p: string): T {
  return JSON.parse(fs.readFileSync(p, 'utf-8').replace(/^\uFEFF/, '')) as T;
}

function isPlainObject(v: unknown): v is Record<string, any> {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

const lexemes = readJsonClean<any[]>(LEX_PATH);
const roots = readJsonClean<any[]>(ROOTS_PATH);
const wfs = readJsonClean<any[]>(WF_PATH);

const missingProdCount = wfs.filter((w) => !('productivity' in w)).length;
const missingRootWfCount = roots.filter((r) => !isPlainObject(r.wordFamily)).length;

let backupDir: string | null = null;
if (APPLY) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  backupDir = path.join(BACKUP_ROOT, `g17_${stamp}`);
  fs.mkdirSync(backupDir, { recursive: true });
  fs.copyFileSync(ROOTS_PATH, path.join(backupDir, 'roots.json'));
}

// 1. ADR-GOV-018 yetkili word_families.json guncellemesi
const wfSummary = syncWordFamiliesFromLexemes(lexemes, undefined, {
  cacheSyncOnly: true,
  stripFrequencies: true,
  fixProductivityExceptions: true,
  dryRun: !APPLY,
  backupDir,
});

// 2. roots.json: mevcut wordFamily.productivity.lemmaCount esitlemesi (ornegin R-KUE: 1 -> 43)
const primaryLemmasByRoot = new Map<string, number>();
for (const lx of lexemes) {
  if (lx?.rootId && lx?.isLemma === true) {
    primaryLemmasByRoot.set(lx.rootId, (primaryLemmasByRoot.get(lx.rootId) ?? 0) + 1);
  }
}

let rootLemmaUpdated = 0;
const rootLemmaChanges: Array<{ id: string; before: number; after: number }> = [];
for (const r of roots) {
  const prod = r?.wordFamily?.productivity;
  if (isPlainObject(prod) && 'lemmaCount' in prod) {
    const expected = primaryLemmasByRoot.get(String(r.id)) ?? 0;
    if (prod.lemmaCount !== expected) {
      rootLemmaChanges.push({ id: String(r.id), before: prod.lemmaCount, after: expected });
      if (APPLY) prod.lemmaCount = expected;
      rootLemmaUpdated += 1;
    }
  }
}

if (APPLY && rootLemmaUpdated > 0) {
  const tmp = `${ROOTS_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(roots), 'utf-8');
  fs.renameSync(tmp, ROOTS_PATH);
}

console.log(
  JSON.stringify(
    {
      mode: APPLY ? 'APPLY' : 'DRY_RUN',
      wordFamiliesSync: wfSummary,
      rootLemmaUpdated,
      rootLemmaChanges,
      preservedMissingProductivityWFs: missingProdCount,
      preservedRootsWithoutWordFamily: missingRootWfCount,
      backupDir: backupDir ? path.relative(ROOT_DIR, backupDir).replace(/\\/g, '/') : null,
    },
    null,
    2,
  ),
);
