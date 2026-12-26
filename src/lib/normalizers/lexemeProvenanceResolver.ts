/**
 * @file src/lib/normalizers/lexemeProvenanceResolver.ts
 * @description TASK-LEXEME-SOURCE-PROVENANCE-041
 * Resolves canonical lexeme `sources[]` labels against `public/data/dictionaries.json`
 * without fabricating missing author/year metadata, and formats `ipaSource` separately
 * from dictionary-attested IPA.
 */

import dictionariesRaw from '../../../public/data/dictionaries.json';

export interface ResolvedLexemeSource {
  key: string;
  rawLabel: string;
  title: string;
  author?: string;
  year?: string;
  dialectLabel?: string;
  sourceLanguage?: string;
  targetLanguage?: string;
  file?: string;
  matched: boolean;
  sourceFamily: string;
  metadataStatus: 'COMPLETE' | 'REVIEW';
  missingMetadataFields: string[];
}

export interface DictionariesRegistryAudit {
  totalEntries: number;
  completeCount: number;
  reviewCount: number;
  reviewEntries: Array<{
    key: string;
    file?: string;
    sourceId?: string;
    missingFields: string[];
  }>;
  kbdDialectVerified: Array<{ file: string; dialectLabel?: string; ok: boolean }>;
}

export interface IpaProvenanceInfo {
  label: string;
  isRuleBased: boolean;
  tooltip: string;
}

interface RawDictEntry {
  file?: string;
  sourceId?: string;
  title?: string;
  originalTitle?: string;
  author?: string;
  year?: string | number;
  dialect?: string;
  sourceLanguage?: string;
  targetLanguage?: string;
  shortLabel?: string;
  shortLabelKiril?: string;
}

const KNOWN_SOURCE_ALIASES: Record<string, string> = {
  'aig (adığece açıklamalı sözlük)': '0.Ady-Ady_AIG.json',
  'adıgece açıklamalı sözlük (aig) (2006)': '0.Ady-Ady_AIG.json',
  'адыгабзэм изэхэф гущыӀалъ (1960/2006)': '0.Ady-Ady_AIG.json',
  'aig (2006)': '0.Ady-Ady_AIG.json',
  'apaşev 2008': '1.Ady-Ady_AP.json',
  'apashev (2008)': '1.Ady-Ady_AP.json',
  'apazhev 2008': '1.Ady-Ady_AP.json',
  'kokov (2008)': '18.Kbd-Ru&En.json',
  'yamisha (2018)': '15.Kbd-En-Jonty.json',
  'yamisha (2018/2023)': '15.Kbd-En-Jonty.json',
  'abaze (2005)': '27.Tur-Ady_Abaze.json',
  '36_lsd': '36.Kbd-Rus-Aciklamali-LSD.json',
  '36.kbd-rus-aciklamali-lsd': '36.Kbd-Rus-Aciklamali-LSD.json',
  'adığece-arapça sözlük': '2.Ady-Ara.json',
  'adıgece-arapça sözlük': '2.Ady-Ara.json',
  'lash (2013)': '2.Ady-Ara.json',
  'adığece-i̇ngilizce sözlük': '3.Ady-En.json',
  'adığece-ingilizce sözlük': '3.Ady-En.json',
  'adam (adyghe-english)': '4.Ady-En_Adam.json',
  'adam shagash (2020)': '4.Ady-En_Adam.json',
  'shagash (2020)': '4.Ady-En_Adam.json',
  'shigaje adam (2020)': '4.Ady-En_Adam.json',
  'amcad camuha (1997)': '17.Kbd-En_Amjad.json',
  'kardanov (1957)': '5.Ady-Rus_Qarden.json',
  'qarden (1957)': '5.Ady-Rus_Qarden.json',
  'çerkes (1994)': '6.Ady-Rus_Sherdjes.json',
  'sherdjes (1994)': '6.Ady-Rus_Sherdjes.json',
  'tharkaho (1991)': '7.Ady-Rus_Tharkaho.json',
  'tharkaho yoxiyt (1991)': '7.Ady-Rus_Tharkaho.json',
  'тхьаркъуахъо (1991)': '7.Ady-Rus_Tharkaho.json',
  'huvaj (2007)': '8.Ady-Tur_Huvaj.json',
  'fahri huvaj (circassian to turkish 2007)': '8.Ady-Tur_Huvaj.json',
  'huvaj tr-ady (2007)': '28.Tur-Ady_Huvaj.json',
  'fahri huvaj (türkçe-adıgece sözlük)': '28.Tur-Ady_Huvaj.json',
  'tharkaho & teshu tr-ady': '29.Tur-Ady_Teshu.json',
  'hasan (1991)': '29.Tur-Ady_Teshu.json',
  'üç ciltlik adığece-rusça sözlük': '30.Ady-Rus_ThreeVolumes.json',
  'enstitüsü (2011)': '30.Ady-Rus_ThreeVolumes.json',
  'adıgey enstitüsü (2011)': '30.Ady-Rus_ThreeVolumes.json',
  'açumıj hilmi tr-ady': '31.Tu-Ady_Hilmi.json',
  'hilmi (2013)': '31.Tu-Ady_Hilmi.json',
  'adığece-rusça sözlük (1960)': '33.Ady-Rus-1960.json',
  'şıgaje (1960)': '33.Ady-Rus-1960.json',
  'bas editor (1960)': '33.Ady-Rus-1960.json',
  'sukunov (1998)': '34.Kbd-Ru&En&Tr_Sukunov.json',
  'apazhev-kokov lsd (2008)': '36.Kbd-Rus-Aciklamali-LSD.json',
  'almatus_keshokov': 'ALMATUS_KESHOKOV',
  'almatus_keshokov — alim keşokov dili sözlüğü (amaltus.com)': 'ALMATUS_KESHOKOV',
};

const SOURCE_FAMILY_MAP: Record<string, string> = {
  '1.ady-ady_ap.json': 'APAZHEV_KOKOV_2008',
  '18.kbd-ru&en.json': 'APAZHEV_KOKOV_2008',
  '36.kbd-rus-aciklamali-lsd.json': 'APAZHEV_KOKOV_2008',
  '11.en-kbd-jonty.json': 'JONTY_YAMISHA',
  '13.kbd-ar-jonty.json': 'JONTY_YAMISHA',
  '14.kbd-en-2-jonty.json': 'JONTY_YAMISHA',
  '15.kbd-en-jonty.json': 'JONTY_YAMISHA',
  '19.kbd-ru-2-jonty.json': 'JONTY_YAMISHA',
  '20.kbd-ru-jonty.json': 'JONTY_YAMISHA',
  '21.kbd-tu-jonty.json': 'JONTY_YAMISHA',
  '22.ru-kbd-jonty.json': 'JONTY_YAMISHA',
  '26.tu-kbd-jonty.json': 'JONTY_YAMISHA',
  '12.en-kbd-ziwar.json': 'ZIWAR_GISH',
  '16.kbd-en-ziwar.json': 'ZIWAR_GISH',
  // TASK-090/088C: AIG 2006 (Адыгабзэм изэхэф гущӀалъ) ve Şıgaje 1960
  // (Адыгейско-русский словарь) tek editoryal gelenektir: 13.076 ortak madde,
  // ortak maddelerde ~%91 5-gram paylaşımı (Metoş bağımsız denetimi).
  // ThreeVolumes 2011 (AC_ENSTITUSU_2011) aynı enstitüde yayımlanmış olsa da
  // ayrı editoryal gelenektir (Jaccard ~0.16); haritalamaya dahil edilmez.
  '0.ady-ady_aig.json': 'AIG_SHIGAJE_1960_TRAD',
  '33.ady-rus-1960.json': 'AIG_SHIGAJE_1960_TRAD',
  '4.ady-en_adam.json': 'SHAGASH_ADAM_2020',
  '10.en-ady_adam.json': 'SHAGASH_ADAM_2020',
  '8.ady-tur_huvaj.json': 'HUVAJ_2007',
  '28.tur-ady_huvaj.json': 'HUVAJ_2007',
};

const KNOWN_KBD_MISNAMED_FILES = [
  '1.Ady-Ady_AP.json',
  '5.Ady-Rus_Qarden.json',
  '6.Ady-Rus_Sherdjes.json',
  '36.Kbd-Rus-Aciklamali-LSD.json',
];

function resolveSourceFamily(key: string): string {
  const norm = key.trim().toLowerCase();
  return SOURCE_FAMILY_MAP[norm] ?? norm.toUpperCase();
}

function cleanYear(year: unknown): string | undefined {
  if (year === null || year === undefined) return undefined;
  const s = String(year).trim();
  if (!s || s === '—' || s === '-' || s === 'unknown') return undefined;
  return s;
}

function formatDialectLabel(dialect?: string): string | undefined {
  const d = String(dialect || '').trim().toLowerCase();
  if (!d) return undefined;
  if (d === 'western' || d === 'ady' || d === 'bati' || d === 'batı') return 'Batı (ADY)';
  if (d === 'dogu' || d === 'doğu' || d === 'kbd' || d === 'eastern') return 'Doğu (KBD)';
  if (d === 'common' || d === 'ortak' || d === 'both') return 'Ortak (COMMON)';
  return undefined;
}

function buildLookupIndex(): Map<string, RawDictEntry> {
  const map = new Map<string, RawDictEntry>();
  const list = Array.isArray(dictionariesRaw) ? (dictionariesRaw as RawDictEntry[]) : [];
  for (const item of list) {
    if (item.file) {
      map.set(item.file.trim().toLowerCase(), item);
      map.set(item.file.trim().toLowerCase().replace(/\.json$/, ''), item);
    }
    if (item.sourceId) {
      map.set(item.sourceId.trim().toLowerCase(), item);
    }
    if (item.shortLabel) {
      const k = item.shortLabel.trim().toLowerCase();
      if (!map.has(k)) map.set(k, item);
    }
  }
  return map;
}

let cachedIndex: Map<string, RawDictEntry> | null = null;

function getIndex(): Map<string, RawDictEntry> {
  if (!cachedIndex) cachedIndex = buildLookupIndex();
  return cachedIndex;
}

export function resolveLexemeSources(sources?: string[] | null): ResolvedLexemeSource[] {
  if (!Array.isArray(sources) || sources.length === 0) return [];
  const index = getIndex();
  const seenKeys = new Set<string>();
  const out: ResolvedLexemeSource[] = [];

  for (const raw of sources) {
    if (typeof raw !== 'string') continue;
    const rawLabel = raw.trim();
    if (!rawLabel) continue;
    const lower = rawLabel.toLowerCase();
    const aliasTarget = KNOWN_SOURCE_ALIASES[lower];
    const match =
      (aliasTarget ? index.get(aliasTarget.toLowerCase()) : undefined) ||
      index.get(lower) ||
      index.get(lower.replace(/\.json$/, ''));

    if (match) {
      const dedupKey = (match.file || match.sourceId || match.title || rawLabel).trim().toLowerCase();
      if (seenKeys.has(dedupKey)) continue;
      seenKeys.add(dedupKey);
      const author = match.author ? String(match.author).trim() || undefined : undefined;
      const year = cleanYear(match.year);
      const dialectLabel = formatDialectLabel(match.dialect);
      const sourceLanguage = match.sourceLanguage ? String(match.sourceLanguage).trim().toLowerCase() || undefined : undefined;
      const targetLanguage = match.targetLanguage ? String(match.targetLanguage).trim().toLowerCase() || undefined : undefined;
      const title = match.title || rawLabel;
      const missingMetadataFields: string[] = [];
      if (!title) missingMetadataFields.push('title');
      if (!author) missingMetadataFields.push('author');
      if (!year) missingMetadataFields.push('year');
      if (!dialectLabel) missingMetadataFields.push('dialect');
      out.push({
        key: dedupKey,
        rawLabel,
        title,
        author,
        year,
        dialectLabel,
        sourceLanguage,
        targetLanguage,
        file: match.file,
        matched: true,
        sourceFamily: resolveSourceFamily(match.file || match.sourceId || dedupKey),
        metadataStatus: missingMetadataFields.length === 0 ? 'COMPLETE' : 'REVIEW',
        missingMetadataFields,
      });
    } else {
      const dedupKey = `raw:${lower}`;
      if (seenKeys.has(dedupKey)) continue;
      seenKeys.add(dedupKey);
      out.push({
        key: dedupKey,
        rawLabel,
        title: rawLabel,
        matched: false,
        sourceFamily: `UNMATCHED:${lower}`,
        metadataStatus: 'REVIEW',
        missingMetadataFields: ['unmatched_dictionary', 'author', 'year', 'dialect'],
      });
    }
  }

  return out;
}

/**
 * TASK-051: Counts independent source families so duplicate editions/mirrors
 * (e.g., Apaşev/Kokov/LSD, Jonty Yamisha variants) are never double-counted.
 */
export function countIndependentSourceFamilies(resolved: ResolvedLexemeSource[]): number {
  const families = new Set<string>();
  for (const s of resolved) {
    if (!s || !s.sourceFamily) continue;
    families.add(s.sourceFamily);
  }
  return families.size;
}

/**
 * TASK-051: Strictly read-only audit of `public/data/dictionaries.json`.
 */
export function auditDictionariesRegistry(): DictionariesRegistryAudit {
  const list = Array.isArray(dictionariesRaw) ? (dictionariesRaw as RawDictEntry[]) : [];
  const reviewEntries: DictionariesRegistryAudit['reviewEntries'] = [];
  let completeCount = 0;

  for (const d of list) {
    const missingFields: string[] = [];
    if (!d.title || !String(d.title).trim()) missingFields.push('title');
    if (!d.author || !String(d.author).trim()) missingFields.push('author');
    if (!cleanYear(d.year)) missingFields.push('year');
    if (!formatDialectLabel(d.dialect)) missingFields.push('dialect');
    if (!d.shortLabel || !String(d.shortLabel).trim()) missingFields.push('shortLabel');
    if (missingFields.length === 0) {
      completeCount += 1;
    } else {
      reviewEntries.push({
        key: String(d.file || d.sourceId || d.title || 'unknown'),
        file: d.file,
        sourceId: d.sourceId,
        missingFields,
      });
    }
  }

  const index = getIndex();
  const kbdDialectVerified = KNOWN_KBD_MISNAMED_FILES.map((file) => {
    const entry = index.get(file.toLowerCase());
    const dialectLabel = entry ? formatDialectLabel(entry.dialect) : undefined;
    return {
      file,
      dialectLabel,
      ok: dialectLabel === 'Doğu (KBD)',
    };
  });

  return {
    totalEntries: list.length,
    completeCount,
    reviewCount: reviewEntries.length,
    reviewEntries,
    kbdDialectVerified,
  };
}

export function formatIpaProvenance(ipaSource?: string | null): IpaProvenanceInfo | null {
  if (typeof ipaSource !== 'string') return null;
  const key = ipaSource.trim().toLowerCase();
  if (!key) return null;

  if (key === 'alphabet-ady-016') {
    return {
      label: 'Kural tabanlı IPA (alphabet-ady-016)',
      isRuleBased: true,
      tooltip: 'Adığece alfabe-grafem kurallarından üretilmiştir; sözlük IPA tanıklığı değildir.',
    };
  }
  if (key === 'form-derived') {
    return {
      label: 'Biçim tabanlı IPA',
      isRuleBased: true,
      tooltip: 'Yazılı biçimden türetilmiştir; sözlük IPA tanıklığı değildir.',
    };
  }
  if (key === 'root-derived') {
    return {
      label: 'Kök tabanlı IPA',
      isRuleBased: true,
      tooltip: 'Kök verisinden türetilmiştir; sözlük IPA tanıklığı değildir.',
    };
  }
  if (key === 'phonemic-ady') {
    return {
      label: 'Fonemik IPA (ADY)',
      isRuleBased: true,
      tooltip: 'Adığece fonemik dönüşümle üretilmiştir; doğrudan sözlük IPA tanıklığı değildir.',
    };
  }
  if (key === 'west-ipa-cache') {
    return {
      label: 'Batı IPA önbelleği',
      isRuleBased: false,
      tooltip: 'Önceden doğrulanmış Batı Çerkesçesi IPA önbelleğinden alınmıştır.',
    };
  }
  return {
    label: `IPA kaynağı: ${ipaSource.trim()}`,
    isRuleBased: false,
    tooltip: 'Kayıt üzerinde belirtilen IPA kaynağı.',
  };
}
