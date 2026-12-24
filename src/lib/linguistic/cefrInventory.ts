/** Kanonik verileri sunucuda birleştirir. JSON dosyalarına YAZMAZ (karar #9). */
import fs from 'node:fs';
import path from 'node:path';
import { getCanonicalLexemes } from './canonicalLexemesCache';
import type { CefrInventoryResult, CefrInventoryRow, FieldSource } from './cefrInventoryModel';

// app/api/admin/curation/route.ts ile birebir aynı yol kurulumu (F3 kanıtı).
const DATA_DIR = path.join(process.cwd(), 'public', 'data', 'linguistic');
const MAX_FORMS = 3;

type UimapRecord = {
  level?: string; section?: string; taxonomyStatus?: string; isCrossLevelRepeat?: boolean;
};
type UimapFile = { derivedFrom?: string; concepts: Record<string, UimapRecord[]> };
type ConceptRecord = { id?: string; tr?: string; en?: string };
type LexemeLike = {
  form?: string; conceptId?: string; concept?: string; dialect?: string; isLemma?: boolean;
  translations?: Record<string, unknown>;
  dialectVariants?: { kabardian?: string; adyghe?: string };
};

function readJson<T>(name: string): T {
  const raw = fs.readFileSync(path.join(DATA_DIR, name), 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw) as T;
}

const clean = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

function pushUnique(list: string[], value: string) {
  if (value && !list.includes(value)) list.push(value);
}

function firstTranslation(pool: LexemeLike[], lang: string): string {
  for (const lx of pool) {
    const t = clean(lx.translations?.[lang]);
    if (t) return t;
  }
  return '';
}

/** dialectVariants yoksa (1335 lexeme) dialect enum'ından türetir — H8 ile doğrulanmış şema. */
function collectForms(lexemes: LexemeLike[], variantKey: 'kabardian' | 'adyghe', dialectTag: string) {
  const ordered = [...lexemes].sort(
    (a, b) => Number(b.isLemma === true) - Number(a.isLemma === true),
  );
  const exact: string[] = [];
  const byDialect: string[] = [];
  const common: string[] = [];
  for (const lx of ordered) {
    const dv = lx.dialectVariants;
    if (dv) pushUnique(exact, clean(dv[variantKey]));
    const form = clean(lx.form);
    if (!form) continue;
    const tag = clean(lx.dialect).toUpperCase();
    if (tag === dialectTag) pushUnique(byDialect, form);
    else if (tag === 'COMMON') pushUnique(common, form);
  }
  if (exact.length) return { forms: exact.slice(0, MAX_FORMS), source: 'variants' as FieldSource };
  if (byDialect.length) return { forms: byDialect.slice(0, MAX_FORMS), source: 'dialect' as FieldSource };
  if (common.length) return { forms: common.slice(0, MAX_FORMS), source: 'common' as FieldSource };
  return { forms: [] as string[], source: null as FieldSource };
}

const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const levelRank = (l: string) => {
  const i = LEVEL_ORDER.indexOf(l);
  return i === -1 ? LEVEL_ORDER.length : i;
};

export function buildCefrInventory(): CefrInventoryResult {
  const uimap = readJson<UimapFile>('cefr_uimap.json');
  const rawConcepts = readJson<ConceptRecord[] | { concepts?: ConceptRecord[] }>('concepts.json');
  const conceptList = Array.isArray(rawConcepts) ? rawConcepts : (rawConcepts.concepts ?? []);

  const conceptById = new Map<string, ConceptRecord>();
  for (const c of conceptList) {
    const id = clean(c.id);
    if (id) conceptById.set(id, c);
  }

  // Anahtar semantiği H8 probe'u ile birebir aynı: conceptId ?? concept.
  const lexemeIndex = new Map<string, LexemeLike[]>();
  for (const lx of getCanonicalLexemes() as unknown as LexemeLike[]) {
    const key = clean(lx.conceptId) || clean(lx.concept);
    if (!key) continue;
    const bucket = lexemeIndex.get(key);
    if (bucket) bucket.push(lx);
    else lexemeIndex.set(key, [lx]);
  }

  const rows: CefrInventoryRow[] = [];
  const sections = new Set<string>();
  const statuses = new Set<string>();
  const levels: Record<string, number> = {};
  const missing = { tr: 0, en: 0, kbd: 0, ady: 0, lexemes: 0 };
  let multiRecordConcepts = 0;
  let crossLevelRepeats = 0;

  for (const [conceptId, records] of Object.entries(uimap.concepts)) {
    const con = conceptById.get(conceptId);
    const lexemes = lexemeIndex.get(conceptId) ?? [];
    if (records.length > 1) multiRecordConcepts++;
    if (!lexemes.length) missing.lexemes++;

    const lemmaPool = lexemes.filter((l) => l.isLemma === true);
    const pool = lemmaPool.length ? lemmaPool : lexemes;

    const trConcept = clean(con?.tr);
    const enConcept = clean(con?.en);
    const trLex = trConcept ? '' : firstTranslation(pool, 'tr');
    const enLex = enConcept ? '' : firstTranslation(pool, 'en');
    if (!trConcept && !trLex) missing.tr++;
    if (!enConcept && !enLex) missing.en++;

    const kbd = collectForms(lexemes, 'kabardian', 'KBD');
    const ady = collectForms(lexemes, 'adyghe', 'ADY');
    if (!kbd.forms.length) missing.kbd++;
    if (!ady.forms.length) missing.ady++;

    for (const [recIdx, rec] of records.entries()) {
      const level = clean(rec.level);
      const section = clean(rec.section);
      const taxonomyStatus = clean(rec.taxonomyStatus);
      levels[level] = (levels[level] ?? 0) + 1;
      if (section) sections.add(section);
      if (taxonomyStatus) statuses.add(taxonomyStatus);
      if (rec.isCrossLevelRepeat === true) crossLevelRepeats++;

      rows.push({
        key: `${conceptId}::${level}::${section}`,
        rowId: `${conceptId}::${recIdx}`,
        conceptId, level, section, taxonomyStatus,
        isCrossLevelRepeat: rec.isCrossLevelRepeat === true,
        recordCount: records.length,
        tr: trConcept || trLex,
        trSource: trConcept ? 'concept' : trLex ? 'lexeme' : null,
        en: enConcept || enLex,
        enSource: enConcept ? 'concept' : enLex ? 'lexeme' : null,
        kbd: kbd.forms, kbdSource: kbd.source,
        ady: ady.forms, adySource: ady.source,
        lexemeCount: lexemes.length,
      });
    }
  }

  rows.sort((a, b) =>
    levelRank(a.level) - levelRank(b.level) ||
    a.section.localeCompare(b.section, 'tr') ||
    a.conceptId.localeCompare(b.conceptId, 'tr'),
  );

  return {
    generatedAt: new Date().toISOString(),
    summary: {
      recordCount: rows.length,
      conceptCount: Object.keys(uimap.concepts).length,
      multiRecordConcepts,
      crossLevelRepeats,
      levels,
      sections: [...sections].sort((a, b) => a.localeCompare(b, 'tr')),
      taxonomyStatuses: [...statuses].sort(),
      missing,
      derivedFrom: clean(uimap.derivedFrom) || 'public/data/linguistic/cefr_uimap.json',
    },
    rows,
  };
}
