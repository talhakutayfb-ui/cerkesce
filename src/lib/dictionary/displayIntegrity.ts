/**
 * @file src/lib/dictionary/displayIntegrity.ts
 * @description AG-DICT-DICTIONARY-DISPLAY-INTEGRITY-082
 * Strict multilingual display, anti-leak verification, and deduplicated counter
 * semantics shared between dictionary detail drawer and lexeme detail views.
 *
 * Client-safe: MUST NOT import fs/path or server-only loaders.
 */

import type { DictionaryEntry, SourceContent } from '@/types/dictionary';
import type { ResolvedLexemeSource } from '@/lib/normalizers/lexemeProvenanceResolver';
import { resolveSourceMetadata } from '@/lib/normalizers/sourceMetadataResolver';
import { isPlaceholderMeaning } from '@/lib/normalizers/sourceContentNormalizer';

export const MISSING_TRANSLATION_TEXT = 'Karşılık henüz doğrulanmadı';

export const TRANSLATION_LANG_ORDER = ['tr', 'en', 'ru', 'ar'] as const;
export type TranslationLangCode = (typeof TRANSLATION_LANG_ORDER)[number];

export interface VerifiedTranslationCard {
  key: TranslationLangCode;
  tag: string;
  value: string | null;
  displayText: string;
  isVerified: boolean;
  dir: 'ltr' | 'rtl';
  boxClass: string;
  tagClass: string;
}

export interface CanonicalDialectInfo {
  code: 'ADY' | 'KBD' | 'COMMON';
  label: string;
}

export interface DrawerDisplayMetrics {
  uniqueMeaningCount: number;
  translationLanguageCount: number;
  sourceDictionaryCount: number;
  sourceRecordCount: number;
  dialect: CanonicalDialectInfo;
}

export interface VerifiedSourceLanguageGroup {
  key: string;
  label: string;
  isTranslationLang: boolean;
  meanings: string[];
  sources: SourceContent[];
}

const SYNTHETIC_SOURCE_ID_RE = /^(?:lexeme-(?:tr|en|ru|ar)|default-0)$/i;
const PLACEHOLDER_VALUE_RE = /^(?:\?+|-+|—|tanım\s+(?:bulunamadı|belirtilmemiş))$/i;
const CYRILLIC_RE = /[\u0400-\u04FF]/;
const ARABIC_RE = /[\u0600-\u06FF]/;

const CARD_META: Record<
  TranslationLangCode,
  { tag: string; dir: 'ltr' | 'rtl'; boxClass: string; tagClass: string }
> = {
  tr: {
    tag: 'TR · TÜRKÇE',
    dir: 'ltr',
    boxClass: 'border-sky-200 bg-sky-50/70 dark:border-sky-800/60 dark:bg-sky-950/30',
    tagClass: 'text-sky-700 dark:text-sky-300',
  },
  en: {
    tag: 'EN · ENGLISH',
    dir: 'ltr',
    boxClass: 'border-indigo-200 bg-indigo-50/70 dark:border-indigo-800/60 dark:bg-indigo-950/30',
    tagClass: 'text-indigo-700 dark:text-indigo-300',
  },
  ru: {
    tag: 'RU · РУССКИЙ',
    dir: 'ltr',
    boxClass: 'border-rose-200 bg-rose-50/70 dark:border-rose-800/60 dark:bg-rose-950/30',
    tagClass: 'text-rose-700 dark:text-rose-300',
  },
  ar: {
    tag: 'AR · العربية',
    dir: 'rtl',
    boxClass: 'border-amber-200 bg-amber-50/70 dark:border-amber-800/60 dark:bg-amber-950/30',
    tagClass: 'text-amber-700 dark:text-amber-300',
  },
};

export function cleanDisplayText(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  const text = String(raw)
    .replace(/&lt;.*?&gt;/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
  if (!text || PLACEHOLDER_VALUE_RE.test(text) || isPlaceholderMeaning(text)) {
    return '';
  }
  return text;
}

function normalizeTextValue(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  if (Array.isArray(raw)) {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of raw) {
      const cleaned = cleanDisplayText(item);
      if (!cleaned) continue;
      const key = cleaned.toLocaleLowerCase('tr-TR');
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(cleaned);
    }
    return out.join(', ');
  }
  return cleanDisplayText(raw);
}

function isSyntheticSource(src: SourceContent): boolean {
  return SYNTHETIC_SOURCE_ID_RE.test(String(src.sourceId || '').trim());
}

function stripSourceIndexSuffix(raw: string): string {
  return raw.replace(/-\d+$/, '').trim();
}

function getExplicitTargetLanguage(src: SourceContent): string {
  const fromSrc = String(src.targetLanguage || '').trim().toLowerCase();
  const baseId = stripSourceIndexSuffix(String(src.sourceId || ''));
  const meta = resolveSourceMetadata(baseId || src.sourceName || '');
  const fromMeta = String(meta?.targetLanguage || '').trim().toLowerCase();
  return fromMeta || fromSrc;
}

function isTranslationLangCode(lang: string): lang is TranslationLangCode {
  return lang === 'tr' || lang === 'en' || lang === 'ru' || lang === 'ar';
}

function extractCandidateForLang(
  entry: DictionaryEntry,
  sourceContents: SourceContent[],
  lang: TranslationLangCode,
): string {
  const rec = entry as Record<string, unknown>;
  const trans =
    rec.translations && typeof rec.translations === 'object'
      ? (rec.translations as Record<string, unknown>)
      : null;

  // 1) Canonical translations.<lang>
  if (trans && Object.prototype.hasOwnProperty.call(trans, lang)) {
    const val = normalizeTextValue(trans[lang]);
    if (val) return val;
    // Explicit empty string in translations.<lang> marks non-TR field as unverified
    if (lang !== 'tr' && (trans[lang] === '' || (Array.isArray(trans[lang]) && (trans[lang] as unknown[]).length === 0))) {
      return '';
    }
  }

  // 2) Top-level entry.<lang>
  const topVal = normalizeTextValue(rec[lang]);
  if (topVal) return topVal;

  // 3) Structured senses[i].<lang>
  if (Array.isArray(rec.senses)) {
    const senseValues: string[] = [];
    const seen = new Set<string>();
    for (const rawSense of rec.senses) {
      if (!rawSense || typeof rawSense !== 'object') continue;
      const s = rawSense as Record<string, unknown>;
      const sTrans =
        s.translations && typeof s.translations === 'object'
          ? (s.translations as Record<string, unknown>)
          : null;
      const cleaned = normalizeTextValue(s[lang] ?? sTrans?.[lang]);
      if (!cleaned) continue;
      const key = cleaned.toLocaleLowerCase('tr-TR');
      if (seen.has(key)) continue;
      seen.add(key);
      senseValues.push(cleaned);
    }
    if (senseValues.length > 0) return senseValues.join('; ');
  }

  // 4) literalMeaning is strictly Turkish-only
  if (lang === 'tr') {
    const lit = normalizeTextValue(rec.literalMeaning);
    if (lit) return lit;
  }

  // 5) Real non-synthetic source whose explicit targetLanguage matches EXACTLY
  const fromSources: string[] = [];
  const seenSrc = new Set<string>();
  for (const src of sourceContents) {
    if (isSyntheticSource(src)) continue;
    const tl = getExplicitTargetLanguage(src);
    if (tl !== lang) continue;
    for (const m of src.meanings || []) {
      const cleaned = cleanDisplayText(m);
      if (!cleaned) continue;
      const key = cleaned.toLocaleLowerCase('tr-TR');
      if (seenSrc.has(key)) continue;
      seenSrc.add(key);
      fromSources.push(cleaned);
    }
  }
  return fromSources.join('; ');
}

function rejectCrossLanguageLeak(
  lang: TranslationLangCode,
  candidate: string,
  trValue: string,
): string {
  if (!candidate) return '';
  if (lang === 'tr') return candidate;

  const sameAsTr =
    Boolean(trValue) &&
    candidate.toLocaleLowerCase('tr-TR') === trValue.toLocaleLowerCase('tr-TR');

  if (lang === 'ru') {
    // Russian text leaking straight from Turkish with no Cyrillic script is a bug
    if (sameAsTr && !CYRILLIC_RE.test(candidate)) return '';
    if (!CYRILLIC_RE.test(candidate) && candidate === trValue) return '';
  }

  if (lang === 'ar') {
    // Arabic text without Arabic script matching Turkish verbatim is a leak
    if (sameAsTr && !ARABIC_RE.test(candidate)) return '';
    if (!ARABIC_RE.test(candidate) && candidate === trValue) return '';
  }

  return candidate;
}

/**
 * Builds the 4 strict language cards (TR, EN, RU, AR).
 * Missing translations render MISSING_TRANSLATION_TEXT and NEVER fall back to TR.
 */
export function buildVerifiedTranslationCards(
  entry: DictionaryEntry,
  sourceContents: SourceContent[],
): VerifiedTranslationCard[] {
  const trRaw = extractCandidateForLang(entry, sourceContents, 'tr');

  return TRANSLATION_LANG_ORDER.map((key) => {
    const meta = CARD_META[key];
    const candidate =
      key === 'tr' ? trRaw : extractCandidateForLang(entry, sourceContents, key);
    const verified = rejectCrossLanguageLeak(key, candidate, trRaw);
    const isVerified = Boolean(verified);

    return {
      key,
      tag: meta.tag,
      value: isVerified ? verified : null,
      displayText: isVerified ? verified : MISSING_TRANSLATION_TEXT,
      isVerified,
      dir: meta.dir,
      boxClass: meta.boxClass,
      tagClass: meta.tagClass,
    };
  });
}

/**
 * Normalizes canonical dialect separately from translation languages.
 */
export function normalizeCanonicalDialectLabel(
  dialect?: string | null,
  id?: string | null,
): CanonicalDialectInfo {
  const raw = String(dialect || '').trim().toUpperCase();
  if (raw === 'COMMON' || raw === 'ORTAK') {
    return { code: 'COMMON', label: 'Ortak (COMMON)' };
  }
  if (raw === 'ADY' || raw === 'WESTERN' || raw === 'BATI' || raw === 'ADYGHE') {
    return { code: 'ADY', label: 'Batı (ADY)' };
  }
  if (raw === 'KBD' || raw === 'EASTERN' || raw === 'DOGU' || raw === 'DOĞU' || raw === 'KABARDIAN') {
    return { code: 'KBD', label: 'Doğu (KBD)' };
  }
  const idUpper = String(id || '').toUpperCase();
  if (idUpper.includes('KBD')) return { code: 'KBD', label: 'Doğu (KBD)' };
  if (idUpper.includes('ADY')) return { code: 'ADY', label: 'Batı (ADY)' };
  return { code: 'COMMON', label: 'Ortak (COMMON)' };
}

/**
 * Groups ONLY real non-synthetic SourceContent records with non-empty verified meanings.
 * Never injects synthetic lexeme-* fallback dictionaries and never mixes dialects into
 * translationLanguageCount.
 */
export function buildVerifiedSourceGroups(
  sourceContents: SourceContent[],
  trReference = '',
): VerifiedSourceLanguageGroup[] {
  const grouped = new Map<string, { meanings: string[]; seen: Set<string>; sources: SourceContent[] }>();

  for (const src of sourceContents) {
    if (isSyntheticSource(src)) continue;
    const tl = getExplicitTargetLanguage(src);
    if (!tl) continue;

    const validMeanings: string[] = [];
    for (const m of src.meanings || []) {
      const cleaned = cleanDisplayText(m);
      if (!cleaned) continue;
      if (isTranslationLangCode(tl)) {
        const checked = rejectCrossLanguageLeak(tl, cleaned, trReference);
        if (!checked) continue;
        validMeanings.push(checked);
      } else {
        validMeanings.push(cleaned);
      }
    }
    if (!validMeanings.length) continue;

    let bucket = grouped.get(tl);
    if (!bucket) {
      bucket = { meanings: [], seen: new Set<string>(), sources: [] };
      grouped.set(tl, bucket);
    }
    for (const m of validMeanings) {
      const norm = m.toLocaleLowerCase('tr-TR');
      if (bucket.seen.has(norm)) continue;
      bucket.seen.add(norm);
      bucket.meanings.push(m);
    }
    bucket.sources.push(src);
  }

  const ORDER = ['tr', 'en', 'ru', 'ar', 'ady', 'kbd'];
  const keys = [
    ...ORDER.filter((k) => grouped.has(k)),
    ...Array.from(grouped.keys()).filter((k) => !ORDER.includes(k)),
  ];

  return keys.map((key) => {
    const bucket = grouped.get(key)!;
    const isTranslationLang = isTranslationLangCode(key);
    return {
      key,
      label: key.toUpperCase(),
      isTranslationLang,
      meanings: bucket.meanings,
      sources: bucket.sources,
    };
  });
}

function getCanonicalSourceIdentity(src: SourceContent): string {
  const baseId = stripSourceIndexSuffix(String(src.sourceId || ''));
  const meta = resolveSourceMetadata(baseId || src.sourceName || '');
  if (meta?.file) return stripSourceIndexSuffix(meta.file).toLowerCase();
  if (baseId && baseId.toLowerCase() !== 'src') return baseId.toLowerCase();
  return String(src.sourceName || src.title || '').trim().toLowerCase();
}

/**
 * Computes strictly separated, deduplicated metrics for the detail drawer:
 * - uniqueMeaningCount: unique normalized meanings (never summed across duplicate sources)
 * - translationLanguageCount: verified TR/EN/RU/AR languages only (0..4, never ADY/KBD)
 * - sourceDictionaryCount: deduplicated real source dictionaries (no synthetic lexeme-*)
 * - sourceRecordCount: total attested source records (when higher than unique dicts)
 * - dialect: separate canonical dialect label
 */
export function computeDrawerDisplayMetrics(
  entry: DictionaryEntry,
  sourceContents: SourceContent[],
  resolvedSources: ResolvedLexemeSource[],
  translationCards: VerifiedTranslationCard[],
): DrawerDisplayMetrics {
  const rec = entry as Record<string, unknown>;

  // 1) uniqueMeaningCount
  let uniqueMeaningCount = 0;
  if (Array.isArray(rec.senses) && rec.senses.length > 0) {
    const seenSenses = new Set<string>();
    for (const rawSense of rec.senses) {
      if (!rawSense || typeof rawSense !== 'object') continue;
      const s = rawSense as Record<string, unknown>;
      const sig =
        cleanDisplayText(s.tr) ||
        cleanDisplayText(s.en) ||
        cleanDisplayText(s.ru) ||
        cleanDisplayText(s.ar);
      if (!sig) continue;
      seenSenses.add(sig.toLocaleLowerCase('tr-TR'));
    }
    uniqueMeaningCount = seenSenses.size;
  }

  if (uniqueMeaningCount === 0) {
    const primaryCard =
      translationCards.find((c) => c.key === 'tr' && c.isVerified) ||
      translationCards.find((c) => c.isVerified);
    if (primaryCard?.value) {
      const parts = primaryCard.value
        .split(/\s*;\s*/)
        .map((p) => cleanDisplayText(p))
        .filter(Boolean);
      const seenParts = new Set(parts.map((p) => p.toLocaleLowerCase('tr-TR')));
      uniqueMeaningCount = seenParts.size || 1;
    }
  }

  // 2) translationLanguageCount: strictly verified TR/EN/RU/AR (0..4)
  const translationLanguageCount = translationCards.filter((c) => c.isVerified).length;

  // 3) sourceDictionaryCount: deduplicated real dictionaries (exclude synthetic lexeme-*)
  let sourceDictionaryCount = 0;
  if (resolvedSources.length > 0) {
    const keys = new Set(
      resolvedSources
        .map((s) => String(s.key || '').trim().toLowerCase())
        .filter(Boolean),
    );
    sourceDictionaryCount = keys.size;
  } else {
    const keys = new Set<string>();
    for (const src of sourceContents) {
      if (isSyntheticSource(src)) continue;
      const key = getCanonicalSourceIdentity(src);
      if (key) keys.add(key);
    }
    sourceDictionaryCount = keys.size;
  }

  // 4) sourceRecordCount: total attested source records
  const evidenceCount =
    rec.dictionaryEvidence &&
    typeof rec.dictionaryEvidence === 'object' &&
    typeof (rec.dictionaryEvidence as Record<string, unknown>).sourceCount === 'number'
      ? Number((rec.dictionaryEvidence as Record<string, unknown>).sourceCount)
      : 0;
  const rawNonSyntheticCount = sourceContents.filter((s) => !isSyntheticSource(s)).length;
  const sourceRecordCount = Math.max(sourceDictionaryCount, evidenceCount, rawNonSyntheticCount);

  // 5) dialect: kept strictly separate from translationLanguageCount
  const dialect = normalizeCanonicalDialectLabel(
    (entry.dialect || (rec.lehce as string) || null) as string | null,
    entry.id,
  );

  return {
    uniqueMeaningCount,
    translationLanguageCount,
    sourceDictionaryCount,
    sourceRecordCount,
    dialect,
  };
}
