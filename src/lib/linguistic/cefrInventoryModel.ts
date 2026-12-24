/** CEFR envanter model + filtre. node:fs İÇERMEZ (istemcide import edilebilir). */

export type FieldSource = 'concept' | 'lexeme' | 'variants' | 'dialect' | 'common' | null;

export type CefrInventoryRow = {
  key: string;
  rowId: string;
  conceptId: string;
  level: string;
  section: string;
  taxonomyStatus: string;
  isCrossLevelRepeat: boolean;
  recordCount: number;
  tr: string;
  trSource: FieldSource;
  en: string;
  enSource: FieldSource;
  kbd: string[];
  kbdSource: FieldSource;
  ady: string[];
  adySource: FieldSource;
  lexemeCount: number;
};

export type CefrInventorySummary = {
  recordCount: number;
  conceptCount: number;
  multiRecordConcepts: number;
  crossLevelRepeats: number;
  levels: Record<string, number>;
  sections: string[];
  taxonomyStatuses: string[];
  missing: { tr: number; en: number; kbd: number; ady: number; lexemes: number };
  derivedFrom: string;
};

export type CefrInventoryResult = {
  generatedAt: string;
  summary: CefrInventorySummary;
  rows: CefrInventoryRow[];
};

export type CefrFilterQuery = {
  q: string;
  level: string;
  section: string;
  taxonomyStatus: string;
  onlyMissing: '' | 'tr' | 'en' | 'kbd' | 'ady';
};

export const EMPTY_FILTER: CefrFilterQuery = {
  q: '', level: '', section: '', taxonomyStatus: '', onlyMissing: '',
};

const norm = (v: string) => v.toLocaleLowerCase('tr-TR').trim();
const has = (v: string) => typeof v === 'string' && v.trim().length > 0;

/** Tek filtre kaynağı: tablo VE dışa aktarım bunu çağırır (kabul #9). */
export function applyCefrFilters(rows: CefrInventoryRow[], f: CefrFilterQuery): CefrInventoryRow[] {
  const q = norm(f.q);
  return rows.filter((r) => {
    if (f.level && r.level !== f.level) return false;
    if (f.section && r.section !== f.section) return false;
    if (f.taxonomyStatus && r.taxonomyStatus !== f.taxonomyStatus) return false;
    if (f.onlyMissing === 'tr' && has(r.tr)) return false;
    if (f.onlyMissing === 'en' && has(r.en)) return false;
    if (f.onlyMissing === 'kbd' && r.kbd.length > 0) return false;
    if (f.onlyMissing === 'ady' && r.ady.length > 0) return false;
    if (!q) return true;
    const hay = norm([r.conceptId, r.tr, r.en, r.kbd.join(' '), r.ady.join(' ')].join(' '));
    return hay.includes(q);
  });
}
