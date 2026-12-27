/**
 * @file src/lib/search/translationFieldResolver.ts
 * @description AG-DICT-TRANSLATION-CONTRACT-108A / 108-IMPLEMENTATION
 * Canonical translation field priority resolver shared by the multilingual search engine
 * and dictionary consumers.
 *
 * Canonical contract:
 *   - Lexeme level: `record.translations[lang]` is canonical.
 *     - When `translations` is a valid plain object:
 *       1. Non-empty `translations[lang]` ALWAYS wins.
 *       2. For `tr` only (mandatory language): fall back to `record.tr`, then `record.meaning`.
 *       3. For `en` / `ru` / `ar`: return `''` unless `options.allowLegacyFallback === true`
 *          (prevents unverified `LEGACY_ONLY_TRANS_EMPTY` homonyms from polluting search).
 *     - When `translations` is missing/malformed: safe fallback to `record[lang]`
 *       (plus `record.meaning` for `tr`).
 *   - Sense level: `s.tr`, `s.en`, `s.ru` remain valid sense contract fields;
 *     for `s.ar`, `s.translations?.ar ?? s.ar` takes priority.
 *   - Single-sense stale-clone guard (`isStaleSingleSenseLegacyClone`): suppresses
 *     legacy top-level values mirrored verbatim into the lone `senses[0][lang]`
 *     when canonical `translations[lang]` disagrees or intentionally leaves it empty.
 */

import type {
  ResolveCanonicalTranslationOptions,
  TranslationFieldCarrier,
  TranslationLangCode,
} from '@/types/dictionary';

export const TRANSLATION_LANG_CODES: readonly TranslationLangCode[] = ['tr', 'en', 'ru', 'ar'] as const;

const PLACEHOLDER_VALUES = new Set(['', '?', '??', '???', '-', '--', '—']);

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return val !== null && typeof val === 'object' && !Array.isArray(val);
}

/**
 * Formats a scalar string or array of strings cleanly.
 * Rejects placeholders and safely ignores unexpected objects/primitives.
 */
export function formatTranslationField(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string') {
    const trimmed = val.trim();
    return PLACEHOLDER_VALUES.has(trimmed) ? '' : trimmed;
  }
  if (Array.isArray(val)) {
    const parts: string[] = [];
    for (const item of val) {
      if (typeof item !== 'string') continue;
      const trimmed = item.trim();
      if (trimmed && !PLACEHOLDER_VALUES.has(trimmed)) {
        parts.push(trimmed);
      }
    }
    return parts.join(', ');
  }
  return '';
}

/**
 * Canonical lexeme-level translation resolver (Phase A).
 *
 * Defaults to strict mode (`allowLegacyFallback: false`) when a valid `translations`
 * object exists so unverified `LEGACY_ONLY_TRANS_EMPTY` non-TR fields do not leak
 * into search indexes. Pass `{ allowLegacyFallback: true }` only for display/compatibility
 * callers that explicitly allow legacy fallback.
 */
export function resolveCanonicalTranslation(
  record: TranslationFieldCarrier | null | undefined,
  lang: TranslationLangCode,
  options?: ResolveCanonicalTranslationOptions,
): string {
  if (!record || typeof record !== 'object') return '';

  const trans = isPlainRecord(record.translations) ? record.translations : null;
  if (trans) {
    const canonical = formatTranslationField(trans[lang]);
    if (canonical) return canonical;

    if (lang === 'tr') {
      const legacyTr = formatTranslationField(record.tr);
      if (legacyTr) return legacyTr;
      return formatTranslationField(record.meaning);
    }

    if (options?.allowLegacyFallback === true) {
      return formatTranslationField(record[lang]);
    }

    return '';
  }

  // Missing or malformed `translations` object: safe legacy fallback
  const legacy = formatTranslationField(record[lang]);
  if (legacy) return legacy;

  if (lang === 'tr') {
    return formatTranslationField(record.meaning);
  }

  return '';
}

/**
 * Backward-compatible 108A resolver allowing legacy top-level fallback when
 * `translations[lang]` is empty or missing.
 */
export function resolveTranslationField(
  record: TranslationFieldCarrier | null | undefined,
  lang: TranslationLangCode,
): string {
  return resolveCanonicalTranslation(record, lang, { allowLegacyFallback: true });
}

/**
 * Resolves a sense-level translation field preserving the existing `senses[]`
 * contract (`s.tr`, `s.en`, `s.ru` remain valid; `s.translations?.ar ?? s.ar`
 * prioritizes canonical Arabic).
 */
export function resolveSenseTranslationField(
  sense: TranslationFieldCarrier | null | undefined,
  lang: TranslationLangCode,
): string {
  if (!sense || typeof sense !== 'object') return '';

  const trans = isPlainRecord(sense.translations) ? sense.translations : null;
  if (trans) {
    const canonical = formatTranslationField(trans[lang]);
    if (canonical) return canonical;
  }

  const legacy = formatTranslationField(sense[lang]);
  if (legacy) return legacy;

  if (sense.lang === lang) {
    return formatTranslationField(sense.gloss);
  }

  return '';
}

/**
 * Returns `true` only when a single-sense lexeme's lone `senses[0][lang]` is a verbatim
 * mirror of a stale/unverified legacy top-level `lex[lang]` that conflicts with (or is
 * intentionally omitted from) the canonical `lex.translations[lang]`.
 *
 * Multi-sense entries (`senseCount !== 1`) and explicit `sense.translations[lang]`
 * values are NEVER suppressed.
 */
export function isStaleSingleSenseLegacyClone(
  lex: TranslationFieldCarrier | null | undefined,
  sense: TranslationFieldCarrier | null | undefined,
  lang: TranslationLangCode,
  senseCount: number,
): boolean {
  if (senseCount !== 1 || !lex || !sense || typeof lex !== 'object' || typeof sense !== 'object') {
    return false;
  }
  const sTrans = isPlainRecord(sense.translations) ? sense.translations : null;
  if (sTrans && formatTranslationField(sTrans[lang])) {
    return false;
  }
  const legacyTop = formatTranslationField(lex[lang]);
  if (!legacyTop) return false;
  const senseVal = formatTranslationField(sense[lang]);
  if (!senseVal || senseVal !== legacyTop) return false;
  const canonicalTop = resolveCanonicalTranslation(lex, lang);
  return legacyTop !== canonicalTop;
}
