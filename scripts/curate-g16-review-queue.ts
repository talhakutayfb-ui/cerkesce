#!/usr/bin/env npx tsx
/**
 * TASK-CORPUS-FINAL-CURATION-001 | G16: G5-G8 Inceleme Kuyrugu (3.262 kayit)
 *
 * Mevcut CSV karar dosyalarini okur:
 *   - g5_verified_resolution.csv (2 REVIEW -> koru)
 *   - g6_concept_resolution.csv (10 SEMANTIC_REVIEW -> legacy `concept` alanini aktif `conceptId`'ye esitle)
 *   - g7_ru_reference_resolution.csv (40 REVIEW -> koru)
 *   - g8_literal_meaning_resolution.csv (3.210 REVIEW -> 2 headword+TR + 2 EN-fragment temizligi; kalani koru)
 */
import fs from 'node:fs';
import path from 'node:path';

const APPLY = process.argv.includes('--apply');
const ROOT_DIR = process.cwd();
const LING_DIR = path.join(ROOT_DIR, 'public', 'data', 'linguistic');
const AUDIT_DIR = path.join(ROOT_DIR, 'storage', 'corpus_leak_audit_002');
const OUT_DIR = path.join(ROOT_DIR, 'storage', 'curation_final_001');
const BACKUP_ROOT = path.join(OUT_DIR, 'backups');

const LEX_PATH = path.join(LING_DIR, 'lexemes.json');
const CONCEPTS_PATH = path.join(LING_DIR, 'concepts.json');

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          cur += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function readCsv(filePath: string): Array<Record<string, string>> {
  const raw = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '');
  const lines = raw.split(/\r?\n/).filter((l) => l.length > 0);
  if (lines.length === 0) return [];
  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((ln) => {
    const cols = parseCsvLine(ln);
    const obj: Record<string, string> = {};
    for (let i = 0; i < headers.length; i++) obj[headers[i]] = cols[i] ?? '';
    return obj;
  });
}

function csvCell(v: unknown): string {
  const s = String(v ?? '').replace(/\r?\n/g, ' ');
  return `"${s.replace(/"/g, '""')}"`;
}

const lexemes = JSON.parse(fs.readFileSync(LEX_PATH, 'utf-8').replace(/^\uFEFF/, '')) as Array<Record<string, any>>;
const lexById = new Map<string, Record<string, any>>(lexemes.map((x) => [String(x.id), x]));
const concepts = JSON.parse(fs.readFileSync(CONCEPTS_PATH, 'utf-8').replace(/^\uFEFF/, '')) as Array<Record<string, any>>;
const activeConceptSet = new Set(concepts.filter((c) => c.status === 'active').map((c) => String(c.id)));

const g5 = readCsv(path.join(AUDIT_DIR, 'g5_verified_resolution.csv')).filter((r) => r.decision === 'REVIEW');
const g6 = readCsv(path.join(AUDIT_DIR, 'g6_concept_resolution.csv')).filter((r) => r.decision === 'SEMANTIC_REVIEW');
const g7 = readCsv(path.join(AUDIT_DIR, 'g7_ru_reference_resolution.csv')).filter((r) => r.decision === 'REVIEW');
const g8 = readCsv(path.join(AUDIT_DIR, 'g8_literal_meaning_resolution.csv')).filter((r) => r.decision === 'REVIEW');

const G8_EXACT_FIXES: Record<string, { before: string; after: string; note: string }> = {
  'L-YUSYF': { before: 'юсыф yusuf', after: 'Yusuf', note: 'Headword Kiril tekrari kaldirildi' },
  'L-YUNYS': { before: 'юныс yunus', after: 'Yunus', note: 'Headword Kiril tekrari kaldirildi' },
  'L-KEEGHEGUBZHYN': {
    before: 'c.f. къэгубжьын; 2. to make angry, enrage, anger, infuriate',
    after: 'c.f. къэгубжьын',
    note: 'Wiktionary EN sizinti kuyrugu temizlendi; morfolojik capraz bag korundu',
  },
  'L-XEGHETYN': {
    before: 'c.f хэтын; 2. to give the opportunity to become member in smth. ; to…',
    after: 'c.f. хэтын',
    note: 'Wiktionary EN sizinti kuyrugu temizlendi; morfolojik capraz bag korundu',
  },
};

const remainingRows: string[] = ['sourceGroup,lexemeId,form,field,subCategory,decision,rationale'];
let g6Fixed = 0;
let g8Fixed = 0;
let totalReviewed = 0;

// G5 (2 REVIEW)
for (const r of g5) {
  totalReviewed += 1;
  remainingRows.push(
    [csvCell('G5'), csvCell(r.lexemeId), csvCell(r.form), csvCell(r.field), csvCell('REVIEW'), csvCell('KEEP_REVIEW'), csvCell(r.rationale)].join(','),
  );
}

// G6 (10 SEMANTIC_REVIEW -> legacy `concept` sync to verified active `conceptId`)
for (const r of g6) {
  totalReviewed += 1;
  const lx = lexById.get(r.lexemeId);
  const cid = String(lx?.conceptId || '');
  if (lx && cid && activeConceptSet.has(cid) && lx.concept !== cid) {
    if (APPLY) lx.concept = cid;
    g6Fixed += 1;
  } else {
    remainingRows.push(
      [csvCell('G6'), csvCell(r.lexemeId), csvCell(r.form), csvCell('concept'), csvCell('SEMANTIC_REVIEW'), csvCell('KEEP_REVIEW'), csvCell(r.rationale)].join(','),
    );
  }
}

// G7 (40 REVIEW)
for (const r of g7) {
  totalReviewed += 1;
  remainingRows.push(
    [csvCell('G7'), csvCell(r.lexemeId), csvCell(r.form), csvCell('translations.ru'), csvCell('RU_SEE_STUB'), csvCell('KEEP_REVIEW'), csvCell(r.rationale)].join(','),
  );
}

// G8 (3.210 REVIEW)
for (const r of g8) {
  totalReviewed += 1;
  const lx = lexById.get(r.lexemeId);
  const fix = G8_EXACT_FIXES[r.lexemeId];
  if (lx && fix && String(lx.literalMeaning || '').trim() === fix.before) {
    if (APPLY) lx.literalMeaning = fix.after;
    g8Fixed += 1;
  } else {
    remainingRows.push(
      [
        csvCell('G8'),
        csvCell(r.lexemeId),
        csvCell(r.form),
        csvCell('literalMeaning'),
        csvCell(r.subCategory),
        csvCell('KEEP_REVIEW'),
        csvCell(r.rationale),
      ].join(','),
    );
  }
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const remCsvPath = path.join(OUT_DIR, 'g16_review_remaining.csv');
fs.writeFileSync(remCsvPath, remainingRows.join('\n') + '\n', 'utf-8');

let backupPath: string | null = null;
if (APPLY && (g6Fixed > 0 || g8Fixed > 0)) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const bDir = path.join(BACKUP_ROOT, `g16_${stamp}`);
  fs.mkdirSync(bDir, { recursive: true });
  backupPath = path.join(bDir, 'lexemes.json');
  fs.copyFileSync(LEX_PATH, backupPath);

  const tmp = `${LEX_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(lexemes), 'utf-8');
  fs.renameSync(tmp, LEX_PATH);
}

console.log(
  JSON.stringify(
    {
      mode: APPLY ? 'APPLY' : 'DRY_RUN',
      totalReviewed,
      breakdown: { g5: g5.length, g6: g6.length, g7: g7.length, g8: g8.length },
      appliedTotal: g6Fixed + g8Fixed,
      g6LegacyConceptSynced: g6Fixed,
      g8LiteralMeaningCleaned: g8Fixed,
      preservedInReview: remainingRows.length - 1,
      remainingCsv: path.relative(ROOT_DIR, remCsvPath).replace(/\\/g, '/'),
      backupPath: backupPath ? path.relative(ROOT_DIR, backupPath).replace(/\\/g, '/') : null,
    },
    null,
    2,
  ),
);
