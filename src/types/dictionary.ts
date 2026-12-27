// ============================================================
// TEMEL ANLAM / TANIM TİPLERİ
// ============================================================

export interface Meaning {
  id?: string;
  language?: string;
  lang?: string;
  text?: string;
  value?: string;
  meaning?: string;
  [key: string]: any;
}

export type TranslationMeaning = Meaning;

export interface Definition {
  id?: string;
  text?: string;
  meaning?: string;
  language?: string;
  tanim?: string;
  [key: string]: any;
}

// ============================================================
// KAYNAK TİPLERİ
// ============================================================

export interface KaynakItem {
  id?: string;
  sourceFile?: string;       // ⭐ dictionaries.json.file ile eşleşir
  file?: string;             // alternatif
  filename?: string;         // alternatif
  title?: string;
  name?: string;
  sözlük?: string;
  url?: string;
  anlam?: string;            // kaynağa özel anlam
  meaning?: string;
  definition?: string;
  yazar?: string;
  author?: string;
  yil?: string | number;
  year?: string | number;
  kaynakDil?: string;
  sourceLanguage?: string;
  hedefDil?: string;
  targetLanguage?: string;
  lehce?: string;
  dialect?: string;
  [key: string]: any;
}

// ============================================================
// DRAWER İÇERİĞİ
// ============================================================

export interface DrawerContent {
  word: string;
  cerkesce?: string;
  meanings: string[];
  dialect?: string;
  concept?: string;
  relatedTerms: string[];
  idioms: string[];
}

// ============================================================
// SÖZLÜK GİRİŞLERİ
// ============================================================

export interface TranslationEntry {
  id: string;
  lemma?: string;
  normalizedLemma?: string;
  word?: string;
  meaning?: string;
  meanings?: Meaning[];
  dialect?: string;
  groupId?: string;
  groupName?: string;
  kaynaklar?: KaynakItem[];
  cerkesce?: string;
  concept?: string;
  relatedTerms?: string[];
    ipa?: string | null;
  partOfSpeech?: string | null;
  conceptId?: string | null;
  rootIds?: string[];
  wordFamilyId?: string | null;
  dialectVariants?: { adyghe?: string; kabardian?: string } | null;
  idioms?: string[];
  [key: string]: any;
}

export type DictionaryEntry = TranslationEntry;

// ============================================================
// GRUPLAR
// ============================================================

export interface TranslationGroup {
  id: string;
  groaupId?: string;
  groupName?: string;
  entries?: TranslationEntry[];
  [key: string]: any;
}

export type LemmaGroup = TranslationGroup;

// ============================================================
// LEHÇE / DİYALEKT
// ============================================================

export type DialectCode = 'west' | 'east' | 'kabardian' | 'adyghe' | string;

// ============================================================
// GÜNÜN KELİMESİ
// ============================================================

export interface GununKelimesi {
  id: string;
  word?: string;
  meaning?: string;
  kelime?: any;
  anlam?: any;
  lehce?: string;
  lehceKodu?: 'ADY' | 'KBD' | 'COMMON' | null;
  kaynak?: string;
  tarih?: string;
  date?: string;
  ornekler?: string[];   // ⭐ YENİ
  /** Çevirili örnek çiftleri (SSOT senses.examples — metin + Türkçe çevirisi) */
  ornekCiftleri?: Array<{ metin: string; ceviri?: string | null }>;
  meta?: {
    seviye?: string;
    kategori?: string;
    notlar?: string;
    [key: string]: any;
  };
  entry?: TranslationEntry;
  [key: string]: any;
}

// ============================================================
// KELİME META / ITEM
// ============================================================

export interface KelimeMeta {
  id?: string;
  views?: number;
  likes?: number;
  [key: string]: any;
}

export interface KelimeItem {
  id: string;
  lemma?: string;
  meaning?: string;
  word?: string;
  [key: string]: any;
}

// ============================================================
// SÖZLÜK META / AKTİF SÖZLÜK
// ============================================================

export interface DictionaryMeta {
  totalEntries?: number;
  lastUpdated?: string;
  [key: string]: any;
}

export type SozlukTipi = 'kabardian' | 'adyghe' | 'general' | string;

export interface AktifSozlukItem {
  id: string;
  name: string;
  type?: SozlukTipi;
  enabled?: boolean;
  isActive?: boolean;
  [key: string]: any;
}

// ============================================================
// ADR-P4-005: KAYNAK MERKEZLİ GÖRÜNÜM TİPLERİ
// ============================================================

export interface SourceExample {
  target: string;
  translation?: string;
}

export type SourceSectionType =
  | 'roman'      // I, II, III
  | 'arabic'     // 1., 2., 3.
  | 'example'    // ◊
  | 'related'    // / veya BÜYÜK harf
  | 'suffix'     // -
  | 'plain';     // diğer

export interface SourceSection {
  type: SourceSectionType;
  label: string;
  text: string;
  children?: SourceSection[];
}

/**
 * Kaynak merkezli görünüm için her bir sözlük kaynağını temsil eder.
 * TEK TANIM (ADR-P4-005).
 */
export interface SourceContent {
  sourceId: string;
  sourceName: string;
  title?: string;
  author?: string;
  year?: string | number;
  sourceLanguage?: string;
  targetLanguage?: string;
  dialect?: string;
  meanings: string[];
  sections?: SourceSection[];
  examples?: SourceExample[];
  notes?: string;
}

export function isSourceContent(value: unknown): value is SourceContent {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;

  return (
    typeof obj.sourceId === 'string' &&
    typeof obj.sourceName === 'string' &&
    Array.isArray(obj.meanings)
  );
}

export function isSourceContentArray(value: unknown): value is SourceContent[] {
  return Array.isArray(value) && value.every(isSourceContent);
}
// ============================================================
// TEST FIXTURES ICIN TIP TANIMLARI
// ============================================================

export interface MeaningItem {
  id: string;
  text: string;
  language: string;
  definition?: string;
  example?: string;
  context?: string;
}

export interface LemmaEntry {
  id: string;
  lemma: string;
  normalizedLemma?: string;
  meanings: MeaningItem[];
  language: string;
  dialect?: string;
  groupId?: string;
  partOfSpeech?: string;
  etymology?: string;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}




/** Level 2 concept-concept semantik iliski turleri (TASK-GOV-GRAPH-001). */
export type ConceptRelationType = 'antonym' | 'related' | 'semantic_field';

// ============================================================
// CLIENT-LIGHTWEIGHT-INDEX-001: ONERI VE KELIME AILESI TIPLERI
// ============================================================

export interface SearchSuggestionItem {
  id: string;
  word: string;
  dialect: string;
  conceptId?: string;
  meaningTr?: string;
  meaningEn?: string;
  meaningRu?: string;
  matchType?: string;
  confidence?: string;
}

export interface FamilyLexemeMember {
  id: string;
  form: string;
  literalMeaning?: string;
  partOfSpeech?: string;
  etymologyType?: string;
  dialect?: string | null;
  conceptId?: string | null;
  rootIds?: string[];
}

export interface WordFamilyInfo {
  id: string;
  rootForm?: string;
  etymologyType?: string;
  members: FamilyLexemeMember[];
}

// ============================================================
// AG-DICT-HOMEPAGE-DESIGN-081: ANA SAYFA TIPLERI
// ============================================================

export type PosFilterValue = 'ALL' | 'noun' | 'verb' | 'adjective' | 'adverb' | 'other';

export interface HomepageLanguageCoverage {
  code: 'TR' | 'EN' | 'RU' | 'AR';
  label: string;
  nativeLabel: string;
  filled: number;
  fillPct: number;
  sampleQuery: string;
  sampleLabel: string;
}

export interface HomepageDialectScope {
  code: 'ADY' | 'KBD' | 'COMMON';
  label: string;
  shortLabel: string;
  count: number;
}

export interface HomepageCorpusStats {
  generatedAt: string | null;
  lexemes: number | null;
  roots: number | null;
  wordFamilies: number | null;
  activeConcepts: number | null;
  languages: HomepageLanguageCoverage[];
  dialects: HomepageDialectScope[];
}

export interface HomepageFeaturedLexeme {
  id: string;
  form: string;
  dialect: 'ADY' | 'KBD' | 'COMMON';
  partOfSpeech: string | null;
  posCategory: Exclude<PosFilterValue, 'ALL'>;
  tr: string;
  en?: string;
  ru?: string;
  ar?: string;
  ipa?: string | null;
  latin?: string | null;
  example?: { text: string; translation?: string | null } | null;
  conceptId?: string | null;
  rootIds?: string[];
  wordFamilyId?: string | null;
  etymologyType?: string | null;
  dialectVariants?: { adyghe?: string; kabardian?: string } | null;
}

export interface HomepageInitialData {
  stats: HomepageCorpusStats;
  featured: HomepageFeaturedLexeme[];
}

// ============================================================
// ÇEVİRİ ALANI SÖZLEŞMESİ (AG-DICT-TRANSLATION-CONTRACT-108A)
// ============================================================

export type TranslationLangCode = 'tr' | 'en' | 'ru' | 'ar';

export interface TranslationFieldCarrier {
  translations?: unknown;
  tr?: unknown;
  en?: unknown;
  ru?: unknown;
  ar?: unknown;
  meaning?: unknown;
  gloss?: unknown;
  lang?: unknown;
}

export interface ResolveCanonicalTranslationOptions {
  /**
   * When `record.translations` is a valid plain object and `translations[lang]` is empty/absent:
   * - `false` (default): for non-TR languages (`en`, `ru`, `ar`), return `''` to prevent
   *   unverified `LEGACY_ONLY_TRANS_EMPTY` homonyms (e.g. `L-ZEKHUM.ru`) from entering search.
   * - `true`: allow falling back to legacy top-level `record[lang]`.
   */
  allowLegacyFallback?: boolean;
}