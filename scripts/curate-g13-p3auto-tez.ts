#!/usr/bin/env npx tsx
/**
 * TASK-CORPUS-FINAL-CURATION-001 | G13: P3 Otomatik Lemma ve Kök Güvenilirliği
 *
 * Kullanim:
 *   npx tsx scripts/curate-g13-p3auto-tez.ts          (dry-run + audit CSV)
 *   npx tsx scripts/curate-g13-p3auto-tez.ts --apply  (yedekle + uygula + indeks esitle)
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { syncWordFamiliesFromLexemes } from '../src/lib/curation/syncWordFamilies';

const APPLY = process.argv.includes('--apply');
const ROOT_DIR = process.cwd();
const LING_DIR = path.join(ROOT_DIR, 'public', 'data', 'linguistic');
const OUT_DIR = path.join(ROOT_DIR, 'storage', 'curation_final_001');
const BACKUP_ROOT = path.join(OUT_DIR, 'backups');

const LEX_PATH = path.join(LING_DIR, 'lexemes.json');
const ROOTS_PATH = path.join(LING_DIR, 'roots.json');
const FAM_PATH = path.join(LING_DIR, 'families.json');

function readJsonClean<T = any>(p: string): T {
  return JSON.parse(fs.readFileSync(p, 'utf-8').replace(/^\uFEFF/, '')) as T;
}

function writeCompactAtomic(p: string, data: unknown): void {
  const tmp = `${p}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data), 'utf-8');
  fs.renameSync(tmp, p);
}

function csvCell(v: unknown): string {
  const s = String(v ?? '').replace(/\r?\n/g, ' ');
  return `"${s.replace(/"/g, '""')}"`;
}

// G13 kanitli kok/aile ve POS kararlari (kaynak tanigiyla dogrulanmis)
const VERIFIED_REASSIGNMENTS: Record<
  string,
  { rootId: string; wordFamilyId: string; evidence: string }
> = {
  'L-TEZIS': {
    rootId: 'R-LOAN-RUS',
    wordFamilyId: 'WF-LOAN-RUS',
    evidence: 'Rusca/uluslararasi tezis (thesis) alintisi (1.Ady-Ady_AP, 20.Kbd-Ru-Jonty, 36.Kbd-Rus-LSD, Keshokov)',
  },
  'L-VERIFIED-00166': {
    rootId: 'R-ZEGH',
    wordFamilyId: 'WF-ZEGH',
    evidence: 'Morfolojik ayrisma te- + zeghen (R-ZEGH, 36.Kbd-Rus-LSD / explanations: Техуэн, увы1эп1э щыгъуэтын)',
  },
  'L-KBD-04292': {
    rootId: 'R-KWA',
    wordFamilyId: 'WF-KWA',
    evidence: 'Morfolojik ayrisma te- + ze- + k1wexhyn (R-KWA, 8.Ady-Tur_Huvaj / 36.Kbd-Rus-LSD: зек1уэн)',
  },
  'L-TEZYGHEGUSHXUE': {
    rootId: 'R-GU',
    wordFamilyId: 'WF-GU',
    evidence: 'Morfolojik ayrisma te- + zy- + ghe- + gushkhwe (R-GU, 15/20/21.Kbd-Jonty)',
  },
};

const VERIFIED_POS_FIXES: Record<string, { pos: string; evidence: string }> = {
  'L-ZETEZ': {
    pos: 'adj',
    evidence: '5.Ady-Rus_Qarden: "прил. сложенный, сваленный в кучу" (mevcut pos=noun -> adj)',
  },
};

const UNVERIFIED_P3_AUTO_IDS = new Set(['L-FOSH', 'L-DEL', 'L-KHUERE', 'L-IUZH', 'L-NOS']);

const lexemes = readJsonClean<any[]>(LEX_PATH);
const roots = readJsonClean<any[]>(ROOTS_PATH);
const families = readJsonClean<any[]>(FAM_PATH);

const rootIdSet = new Set(roots.map((r) => String(r.id)));
const famIdSet = new Set(families.map((f) => String(f.id)));

// Verify all targets exist in canonical registries
for (const [lid, spec] of Object.entries(VERIFIED_REASSIGNMENTS)) {
  if (!rootIdSet.has(spec.rootId) || !famIdSet.has(spec.wordFamilyId)) {
    throw new Error(`Eksik hedef registry kaydi (${lid}): root=${spec.rootId}, wf=${spec.wordFamilyId}`);
  }
}

const auditRows: string[] = [
  ['lexemeId', 'form', 'dialect', 'curPos', 'curRootId', 'curWordFamilyId', 'classification', 'action', 'evidence'].join(','),
];

const touchedRootIds = new Set<string>();
const touchedFamilyIds = new Set<string>();
let rootReassigned = 0;
let posFixed = 0;

for (const lx of lexemes) {
  const id = String(lx.id || '');
  const isP3 = JSON.stringify(lx).includes('P3_AUTO');
  const isTez = lx.rootId === 'R-TEZ' || lx.wordFamilyId === 'WF-TEZ';
  if (!isP3 && !isTez) continue;

  const prevRoot = lx.rootId || '';
  const prevWf = lx.wordFamilyId || '';
  const prevPos = lx.pos || '';
  let classification = 'SOURCE_VERIFIED_KEEP';
  let action = 'KEEP';
  let evidence = lx.notes || '';

  if (id in VERIFIED_REASSIGNMENTS) {
    const spec = VERIFIED_REASSIGNMENTS[id];
    classification = 'FIX_ROOT_WF_VERIFIED';
    action = `REASSIGN_ROOT:${prevRoot}->${spec.rootId}|WF:${prevWf}->${spec.wordFamilyId}`;
    evidence = spec.evidence;
    if (lx.rootId !== spec.rootId || lx.wordFamilyId !== spec.wordFamilyId) {
      if (APPLY) {
        lx.rootId = spec.rootId;
        lx.rootIds = [spec.rootId];
        lx.wordFamilyId = spec.wordFamilyId;
        if (lx.derivation && typeof lx.derivation === 'object' && Array.isArray(lx.derivation.rootIds)) {
          lx.derivation.rootIds = [spec.rootId];
        }
      }
      touchedRootIds.add(prevRoot);
      touchedRootIds.add(spec.rootId);
      touchedFamilyIds.add(prevWf);
      touchedFamilyIds.add(spec.wordFamilyId);
      rootReassigned += 1;
    }
  } else if (id in VERIFIED_POS_FIXES) {
    const spec = VERIFIED_POS_FIXES[id];
    classification = 'FIX_POS_VERIFIED';
    action = `FIX_POS:${prevPos}->${spec.pos}`;
    evidence = spec.evidence;
    if (lx.pos !== spec.pos || lx.partOfSpeech !== spec.pos) {
      if (APPLY) {
        lx.pos = spec.pos;
        lx.partOfSpeech = spec.pos;
      }
      posFixed += 1;
    }
  } else if (UNVERIFIED_P3_AUTO_IDS.has(id)) {
    classification = 'UNVERIFIED_P3_AUTO_LEMMA';
    action = 'KEEP_REVIEW_NO_DELETE';
    evidence = 'Yerel sozluklerde dogrudan madde basi tanigi bulunamadi; silme yasagi uyarinca incelemede korunur.';
  } else if (isTez) {
    classification = id === 'L-TEZYR' ? 'TEZ_CORE_KEEP' : 'TEZ_AMBIGUOUS_KEEP_REVIEW';
    action = 'KEEP';
  }

  auditRows.push(
    [
      csvCell(id),
      csvCell(lx.form),
      csvCell(lx.dialect),
      csvCell(prevPos),
      csvCell(prevRoot),
      csvCell(prevWf),
      csvCell(classification),
      csvCell(action),
      csvCell(evidence),
    ].join(','),
  );
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const auditCsvPath = path.join(OUT_DIR, 'g13_p3auto_tez_audit.csv');
fs.writeFileSync(auditCsvPath, auditRows.join('\n') + '\n', 'utf-8');

let backupDir: string | null = null;
let wfSyncSummary: any = null;

if (APPLY && (rootReassigned > 0 || posFixed > 0)) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  backupDir = path.join(BACKUP_ROOT, `g13_${stamp}`);
  fs.mkdirSync(backupDir, { recursive: true });
  fs.copyFileSync(LEX_PATH, path.join(backupDir, 'lexemes.json'));
  fs.copyFileSync(ROOTS_PATH, path.join(backupDir, 'roots.json'));
  fs.copyFileSync(FAM_PATH, path.join(backupDir, 'families.json'));

  // 1. lexemes.json yaz
  writeCompactAtomic(LEX_PATH, lexemes);

  // 2. roots.json uye listelerini guncelle (lexemeIds + wordFamily.lexemeIds)
  const membersByRoot = new Map<string, string[]>();
  const membersByWf = new Map<string, string[]>();
  for (const lx of lexemes) {
    if (lx.rootId) {
      const arr = membersByRoot.get(lx.rootId) ?? [];
      arr.push(lx.id);
      membersByRoot.set(lx.rootId, arr);
    }
    if (lx.wordFamilyId) {
      const arr = membersByWf.get(lx.wordFamilyId) ?? [];
      arr.push(lx.id);
      membersByWf.set(lx.wordFamilyId, arr);
    }
  }
  for (const r of roots) {
    if (!touchedRootIds.has(r.id)) continue;
    const expected = membersByRoot.get(r.id) ?? [];
    r.lexemeIds = expected;
    if (r.wordFamily && typeof r.wordFamily === 'object') {
      r.wordFamily.lexemeIds = expected;
    }
  }
  writeCompactAtomic(ROOTS_PATH, roots);

  // 3. families.json lexemeIds guncelle
  for (const f of families) {
    if (!touchedFamilyIds.has(f.id)) continue;
    f.lexemeIds = membersByWf.get(f.id) ?? [];
  }
  writeCompactAtomic(FAM_PATH, families);

  // 4. ADR-GOV-018: word_families.json yalniz syncWordFamiliesFromLexemes ile guncellenir
  wfSyncSummary = syncWordFamiliesFromLexemes(lexemes, touchedFamilyIds, {
    cacheSyncOnly: true,
    stripFrequencies: true,
    dryRun: false,
    backupDir,
  });

  // 5. Turetilmis sayac/conceptIds/dialects/rootIds onbelleklerini esitle
  execFileSync('npx', ['tsx', 'scripts/sync-morphology-caches.ts', '--apply', '--step=all'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
}

console.log(
  JSON.stringify(
    {
      mode: APPLY ? 'APPLY' : 'DRY_RUN',
      auditedRecords: auditRows.length - 1,
      rootReassigned,
      posFixed,
      touchedRootIds: Array.from(touchedRootIds).sort(),
      touchedFamilyIds: Array.from(touchedFamilyIds).sort(),
      auditCsv: path.relative(ROOT_DIR, auditCsvPath).replace(/\\/g, '/'),
      backupDir: backupDir ? path.relative(ROOT_DIR, backupDir).replace(/\\/g, '/') : null,
      wfSyncSummary,
    },
    null,
    2,
  ),
);
