#!/usr/bin/env npx tsx
/**
 * TASK-CORPUS-FINAL-CURATION-001 | G14: Turkce `meaning` Temizligi
 *
 * Yalnızca `meaning` alaninda Kiril karakteri bulunan kayitlari inceler;
 * temiz `translations.tr` veya `senses[].tr` tanigiyla `meaning` alanini duzeltir.
 * `literalMeaning`, `explanations`, `translations`, `conceptId`, `rootId`, `wordFamilyId` DEGISMEZ.
 */
import fs from 'node:fs';
import path from 'node:path';

const APPLY = process.argv.includes('--apply');
const ROOT_DIR = process.cwd();
const LING_DIR = path.join(ROOT_DIR, 'public', 'data', 'linguistic');
const OUT_DIR = path.join(ROOT_DIR, 'storage', 'curation_final_001');
const BACKUP_ROOT = path.join(OUT_DIR, 'backups');
const LEX_PATH = path.join(LING_DIR, 'lexemes.json');

const CYRILLIC_RE = /[\u0400-\u04FF]/;
const PLACEHOLDERS = new Set(['', '?', '??', '???', '-', '--', '...']);

function csvCell(v: unknown): string {
  const s = String(v ?? '').replace(/\r?\n/g, ' ');
  return `"${s.replace(/"/g, '""')}"`;
}

function cleanTrCandidate(raw: unknown): string {
  const s = Array.isArray(raw)
    ? raw.map((x) => String(x ?? '').trim()).filter(Boolean).join(', ')
    : typeof raw === 'string'
      ? raw.trim()
      : '';
  if (!s || PLACEHOLDERS.has(s) || CYRILLIC_RE.test(s)) return '';
  return s;
}

const rawText = fs.readFileSync(LEX_PATH, 'utf-8').replace(/^\uFEFF/, '');
const lexemes = JSON.parse(rawText) as Array<Record<string, any>>;

let inspectedWithCyrillic = 0;
let fixedViaTranslationsTr = 0;
let fixedViaSenseTr = 0;
let remainingAmbiguous = 0;
const reviewRows: string[] = ['lexemeId,form,currentMeaning,translationsTr,reason'];
const samples: Array<{ id: string; before: string; after: string }> = [];

for (let i = 0; i < lexemes.length; i++) {
  const lx = lexemes[i];
  const m = lx.meaning;
  if (typeof m !== 'string' || !CYRILLIC_RE.test(m)) continue;
  inspectedWithCyrillic += 1;

  let replacement = cleanTrCandidate(lx.translations?.tr);
  let sourceTag: 'translations.tr' | 'senses.tr' | null = replacement ? 'translations.tr' : null;

  if (!replacement && Array.isArray(lx.senses)) {
    for (const s of lx.senses) {
      if (s && typeof s === 'object') {
        const cand = cleanTrCandidate(s.tr ?? s.gloss ?? s.definition);
        if (cand) {
          replacement = cand;
          sourceTag = 'senses.tr';
          break;
        }
      }
    }
  }

  if (replacement) {
    if (samples.length < 5) {
      samples.push({ id: String(lx.id), before: m.slice(0, 60), after: replacement.slice(0, 60) });
    }
    if (APPLY) lx.meaning = replacement;
    if (sourceTag === 'translations.tr') fixedViaTranslationsTr += 1;
    else fixedViaSenseTr += 1;
  } else {
    remainingAmbiguous += 1;
    reviewRows.push(
      [csvCell(lx.id), csvCell(lx.form), csvCell(m), csvCell(lx.translations?.tr), csvCell('NO_CLEAN_TR_EVIDENCE')].join(','),
    );
  }

  if (inspectedWithCyrillic % 500 === 0) {
    const rssMB = Math.round(process.memoryUsage().rss / 1024 / 1024);
    console.error(`[G14 progress] processed=${inspectedWithCyrillic} rss=${rssMB}MB`);
  }
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const reviewCsv = path.join(OUT_DIR, 'g14_meaning_review.csv');
fs.writeFileSync(reviewCsv, reviewRows.join('\n') + '\n', 'utf-8');

let backupPath: string | null = null;
if (APPLY && (fixedViaTranslationsTr + fixedViaSenseTr) > 0) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const bDir = path.join(BACKUP_ROOT, `g14_${stamp}`);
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
      totalLexemes: lexemes.length,
      inspectedWithCyrillic,
      fixedTotal: fixedViaTranslationsTr + fixedViaSenseTr,
      fixedViaTranslationsTr,
      fixedViaSenseTr,
      remainingAmbiguous,
      reviewCsv: path.relative(ROOT_DIR, reviewCsv).replace(/\\/g, '/'),
      backupPath: backupPath ? path.relative(ROOT_DIR, backupPath).replace(/\\/g, '/') : null,
      samples,
    },
    null,
    2,
  ),
);
