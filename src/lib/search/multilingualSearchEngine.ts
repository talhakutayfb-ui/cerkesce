/**
 * @file src/lib/search/multilingualSearchEngine.ts
 * @description TASK-ARCHITECTURAL-EXECUTION-043A
 * Concept-mediated multilingual cross-dialect search engine over canonical
 * Lexeme / Sense / Concept data (Root/WordFamily remain strictly morphological).
 *
 * Pre-indexes glosses (including numbered sense markers and parenthetical-stripped
 * base phrases), Cyrillic forms, active Concepts, and exact TR/EN/RU/AR tokens so
 * warm queries complete in milliseconds instead of ~650 ms full linear scans.
 *
 * SEARCH-PREFIX-INDEX-001: `baslayan` mode resolves prefix form matches through a
 * sorted formNorm index with binary-search prefix ranges, and computes translation
 * buckets lazily (verbatim legacy scan, only when earlier buckets have not filled
 * the limit) instead of eagerly scanning all records on every query.
 * `tam` and `iceren` paths are untouched; result sets, ordering, and dialect
 * behavior are byte-identical to the legacy scan.
 */

import { normalizeLatinToKiril } from '@/lib/latinNormalize';
import { normKey } from '@/lib/lexemeIndex';
import { normalizePalochka } from '@/domain/utils/normalizePalochka';
import {
  resolveLexemeSources,
  type ResolvedLexemeSource,
} from '@/lib/normalizers/lexemeProvenanceResolver';
import {
  getCanonicalCacheVersion,
  getCanonicalConceptsMap,
  getCanonicalLexemes,
  type CanonicalConceptRecord,
  type CanonicalLexemeRecord,
  type CanonicalSenseRecord,
} from '@/lib/linguistic/canonicalLexemesCache';
import {
  isStaleSingleSenseLegacyClone,
  resolveCanonicalTranslation,
  resolveSenseTranslationField,
} from '@/lib/search/translationFieldResolver';

export type SearchMatchType =
  | 'exact_form'
  | 'exact_translation'
  | 'concept_counterpart'
  | 'prefix_form'
  | 'prefix_translation'
  | 'contains_form'
  | 'contains_translation'
  | 'legacy_fallback';

export type SearchConfidence = 'high' | 'medium' | 'low';

export interface MatchedSenseRef {
  index: number;
  conceptId?: string;
  tr?: string;
  en?: string;
  ru?: string;
}

export interface LexemeMatchMeta {
  matchType: SearchMatchType;
  confidence: SearchConfidence;
  matchedSense: MatchedSenseRef | null;
  provenance: 'direct' | 'cross_dialect_verified';
}

export interface StructuredSenseDTO {
  tr?: string;
  en?: string;
  ru?: string;
  ar?: string;
  conceptId?: string;
}

export interface CrossDialectMemberDTO {
  id: string;
  form: string;
  dialect: 'KBD' | 'ADY' | 'COMMON';
  ipa: string | null;
  pos: string | null;
  tr: string;
  en: string;
  ru: string;
  ar?: string;
  senses: StructuredSenseDTO[];
  resolvedSources: ResolvedLexemeSource[];
  provenance: 'direct' | 'cross_dialect_verified';
  isLemma: boolean;
  matchType: SearchMatchType;
  confidence: SearchConfidence;
  matchedSense: MatchedSenseRef | null;
}

export interface ConceptSenseBucket {
  key: string;
  pos: string;
  glossSummary: string;
  kbd: CrossDialectMemberDTO[];
  ady: CrossDialectMemberDTO[];
  common: CrossDialectMemberDTO[];
}

export interface ConceptCrossDialectMatch {
  conceptId: string;
  labelTr: string;
  labelEn: string;
  labelRu: string;
  kbd: CrossDialectMemberDTO[];
  ady: CrossDialectMemberDTO[];
  common: CrossDialectMemberDTO[];
  uniqueLexemeCount: number;
  senseBuckets: ConceptSenseBucket[];
  isPolysemous: boolean;
}

export interface MultilingualSearchResult {
  query: string;
  mode: 'tam' | 'baslayan' | 'iceren';
  lexemeMatches: CanonicalLexemeRecord[];
  conceptMatches: ConceptCrossDialectMatch[];
  exactFormMatches: CanonicalLexemeRecord[];
  lexemeMatchMeta: Map<string, LexemeMatchMeta>;
  /** Non-canonical/fallback index reference for compatibility */
  exactById: Map<string, CanonicalLexemeRecord>;
}

interface SearchRecord {
  lex: CanonicalLexemeRecord;
  idLower: string;
  formNorm: string;
  formKey: string;
  trTokens: string[];
  otherTokens: string[];
  trJoined: string;
  otherJoined: string;
  isLemma: boolean;
  formLen: number;
  dialect: 'KBD' | 'ADY' | 'COMMON';
  conceptId: string;
  sourceCount: number;
}

interface CachedSearchIndex {
  version: string;
  list: CanonicalLexemeRecord[];
  exactFormMap: Map<string, CanonicalLexemeRecord>;
  exactById: Map<string, CanonicalLexemeRecord>;
  records: SearchRecord[];
  exactTranslationMap: Map<string, SearchRecord[]>;
  exactConceptLabelMap: Map<string, string[]>;
  conceptMembersMap: Map<string, SearchRecord[]>;
  conceptsMap: Map<string, CanonicalConceptRecord>;
  /** SEARCH-PREFIX-INDEX-001: sorted formNorm entries (code-unit order) for `baslayan` prefix ranges */
  formPrefixKeys: string[];
  formPrefixRecIdx: number[];
  /** AG-DICT-FINAL-DELIVERY-088: lossless 256-bit (8 x Int32) bigram bloom filter over trJoined+otherJoined */
  translationBloom: Int32Array;
}

const BLOOM_WORDS = 8;

function addBigramsToBloom(bloom: Int32Array, base: number, s: string): void {
  const len = s.length;
  if (len < 2) return;
  let c0 = s.charCodeAt(0);
  for (let j = 1; j < len; j++) {
    const c1 = s.charCodeAt(j);
    if (c0 !== 10 && c1 !== 10) {
      const h = ((c0 * 31 + c1) ^ (c0 >>> 3)) & 255;
      bloom[base + (h >>> 5)] |= 1 << (h & 31);
    }
    c0 = c1;
  }
}

export interface BigramBloomFilter {
  wIdx: number[];
  wBit: number[];
}

export function buildBigramQueryFilter(q: string): BigramBloomFilter | null {
  if (q.length < 2) return null;
  const words = new Int32Array(BLOOM_WORDS);
  for (let j = 0; j < q.length - 1; j++) {
    const c0 = q.charCodeAt(j);
    const c1 = q.charCodeAt(j + 1);
    if (c0 === 10 || c1 === 10) continue;
    const h = ((c0 * 31 + c1) ^ (c0 >>> 3)) & 255;
    words[h >>> 5] |= 1 << (h & 31);
  }
  const wIdx: number[] = [];
  const wBit: number[] = [];
  for (let w = 0; w < BLOOM_WORDS; w++) {
    if (words[w] !== 0) {
      wIdx.push(w);
      wBit.push(words[w]);
    }
  }
  return wIdx.length > 0 ? { wIdx, wBit } : null;
}

export function matchesBigramFilter(
  bloom: Int32Array,
  base: number,
  filter: BigramBloomFilter | null,
): boolean {
  if (!filter) return true;
  const { wIdx, wBit } = filter;
  for (let j = 0; j < wIdx.length; j++) {
    if ((bloom[base + wIdx[j]] & wBit[j]) !== wBit[j]) return false;
  }
  return true;
}

const NUMBERED_SENSE_SPLIT_RE = /(?:^|\s)\d+[.)]\s*/g;
const DIGIT_RE = /\d/;
const PAREN_RE = /\([^)]*\)/g;
const GLOSS_SEP_RE = /[;,/]+/;
const EN_INFINITIVE_RE = /^to\s+(.+)$/i;
const PLACEHOLDER_MEANINGS = new Set(['?', '??', '???', '-', '--', '']);
const ADY_EXCLUSIVE_GRAPHEMES_RE = /(?:чъ|жъ|шъ|чӀ|шӀ)/i;
const KBD_EXCLUSIVE_GRAPHEMES_RE = /(?:кхъ|щӀ|фӀ)/i;

let cachedIndex: CachedSearchIndex | null = null;
let indexBuildCount = 0;
let lastBuildMs = 0;
let lastHeapDeltaMb = 0;
let lastAuxBuildMs = 0;

export function getSearchIndexStats(): {
  buildCount: number;
  version: string | null;
  recordCount: number;
  lastBuildMs: number;
  lastHeapDeltaMb: number;
  lastAuxBuildMs: number;
  formPrefixEntries: number;
} {
  return {
    buildCount: indexBuildCount,
    version: cachedIndex?.version ?? null,
    recordCount: cachedIndex?.records.length ?? 0,
    lastBuildMs,
    lastHeapDeltaMb,
    lastAuxBuildMs,
    formPrefixEntries: cachedIndex?.formPrefixKeys.length ?? 0,
  };
}

/** Fast exact Turkish lowercase avoiding regex passes & ICU Locale allocations. */
export function toLowerTr(s: string): string {
  if (!s.includes('I') && !s.includes('İ')) return s.toLowerCase();
  return s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
}

function formatField(val: unknown): string {
  if (!val) return '';
  if (Array.isArray(val)) return val.map((v) => String(v || '').trim()).filter(Boolean).join(', ');
  return String(val).trim();
}

function normalizeToken(raw: string, locale: 'tr' | 'en'): string {
  const needsCollapse = raw.includes('  ') || raw.includes('\t') || raw.includes('\n');
  const cleaned = needsCollapse ? raw.replace(/\s+/g, ' ').trim() : raw.trim();
  if (!cleaned) return '';
  return locale === 'tr' ? toLowerTr(cleaned) : cleaned.toLowerCase();
}

function collectGlossTokensInto(
  val: unknown,
  locale: 'tr' | 'en',
  target: Set<string>,
  ordered?: string[],
): void {
  if (!val) return;
  const rawItems = Array.isArray(val) ? val : [val];

  const pushTok = (s: string) => {
    const t = normalizeToken(s, locale);
    if (!t || target.has(t)) return;
    target.add(t);
    if (ordered) ordered.push(t);
  };

  for (let i = 0; i < rawItems.length; i++) {
    const item = rawItems[i];
    if (!item || typeof item !== 'string') continue;
    const numberedParts = DIGIT_RE.test(item) ? item.split(NUMBERED_SENSE_SPLIT_RE) : [item];
    for (let p = 0; p < numberedParts.length; p++) {
      const part = numberedParts[p];
      if (!part) continue;
      const chunks = part.includes(';') || part.includes(',') || part.includes('/') ? part.split(GLOSS_SEP_RE) : [part];
      for (let c = 0; c < chunks.length; c++) {
        const trimmed = chunks[c].trim();
        if (!trimmed) continue;
        pushTok(trimmed);
        if (trimmed.includes('(') && trimmed.includes(')')) {
          const base = trimmed.replace(PAREN_RE, ' ');
          if (base && base !== trimmed) pushTok(base);
        }
        if (
          locale === 'en' &&
          trimmed.length > 3 &&
          (trimmed.charCodeAt(0) === 116 || trimmed.charCodeAt(0) === 84) &&
          (trimmed.charCodeAt(1) === 111 || trimmed.charCodeAt(1) === 79) &&
          trimmed.charCodeAt(2) === 32
        ) {
          const inf = EN_INFINITIVE_RE.exec(trimmed);
          if (inf?.[1]) {
            const bare = inf[1].includes('(') ? inf[1].replace(PAREN_RE, ' ') : inf[1];
            if (bare) pushTok(bare);
          }
        }
      }
    }
  }
}

export function extractNormalizedGlossTokens(val: unknown, locale: 'tr' | 'en'): string[] {
  if (!val) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  collectGlossTokensInto(val, locale, seen, out);
  return out;
}

function resolveCanonicalDialect(lex: CanonicalLexemeRecord): 'KBD' | 'ADY' | 'COMMON' {
  const raw = String(lex.dialect || '').trim().toUpperCase();
  if (raw === 'KBD') return 'KBD';
  if (raw === 'ADY') return 'ADY';
  if (raw === 'COMMON') return 'COMMON';
  const id = String(lex.id || '');
  if (id.includes('KBD')) return 'KBD';
  if (id.includes('ADY')) return 'ADY';
  return 'COMMON';
}

export function extractStructuredSenses(lex: CanonicalLexemeRecord): StructuredSenseDTO[] {
  if (!Array.isArray(lex.senses) || lex.senses.length === 0) return [];
  const out: StructuredSenseDTO[] = [];
  const senseCount = lex.senses.length;
  for (const raw of lex.senses) {
    if (!raw || typeof raw !== 'object') continue;
    const s = raw as CanonicalSenseRecord;
    const dto: StructuredSenseDTO = {};
    const tr = isStaleSingleSenseLegacyClone(lex, s, 'tr', senseCount) ? '' : resolveSenseTranslationField(s, 'tr');
    const en = isStaleSingleSenseLegacyClone(lex, s, 'en', senseCount) ? '' : resolveSenseTranslationField(s, 'en');
    const ru = isStaleSingleSenseLegacyClone(lex, s, 'ru', senseCount) ? '' : resolveSenseTranslationField(s, 'ru');
    const ar = isStaleSingleSenseLegacyClone(lex, s, 'ar', senseCount) ? '' : resolveSenseTranslationField(s, 'ar');
    const conceptId = typeof s.conceptId === 'string' && s.conceptId.trim() ? s.conceptId.trim() : undefined;
    if (tr) dto.tr = tr;
    if (en) dto.en = en;
    if (ru) dto.ru = ru;
    if (ar) dto.ar = ar;
    if (conceptId) dto.conceptId = conceptId;
    if (dto.tr || dto.en || dto.ru || dto.ar || dto.conceptId) {
      out.push(dto);
    }
  }
  return out;
}

export function collectCanonicalSourceLabels(lex: CanonicalLexemeRecord): string[] {
  const labels: string[] = [];
  const seen = new Set<string>();
  const push = (val: unknown) => {
    if (typeof val !== 'string') return;
    const trimmed = val.trim();
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    labels.push(trimmed);
  };
  if (Array.isArray(lex.sources)) {
    for (const s of lex.sources) push(s);
  }
  if (Array.isArray(lex.dictionaryEvidence?.sources)) {
    for (const s of lex.dictionaryEvidence.sources) push(s);
  }
  return labels;
}

export function resolveCanonicalLexemeSources(lex: CanonicalLexemeRecord): ResolvedLexemeSource[] {
  return resolveLexemeSources(collectCanonicalSourceLabels(lex));
}

function getSourceCount(lex: CanonicalLexemeRecord): number {
  const ev = typeof lex.dictionaryEvidence?.sourceCount === 'number'
    ? lex.dictionaryEvidence.sourceCount
    : Array.isArray(lex.dictionaryEvidence?.sources)
      ? lex.dictionaryEvidence.sources.length
      : 0;
  const direct = Array.isArray(lex.sources) ? lex.sources.length : 0;
  return Math.max(ev, direct);
}

function rankSearchRecord(a: SearchRecord, b: SearchRecord): number {
  const aLemma = a.isLemma ? 1 : 0;
  const bLemma = b.isLemma ? 1 : 0;
  if (bLemma !== aLemma) return bLemma - aLemma;
  const lenDiff = a.formLen - b.formLen;
  if (lenDiff !== 0) return lenDiff;
  if (b.sourceCount !== a.sourceCount) return b.sourceCount - a.sourceCount;
  return a.idLower < b.idLower ? -1 : a.idLower > b.idLower ? 1 : 0;
}

function registerExactForm(
  map: Map<string, CanonicalLexemeRecord>,
  key: string,
  candidate: CanonicalLexemeRecord,
  isPrimaryForm: boolean,
): void {
  if (!key) return;
  const prev = map.get(key);
  if (!prev) {
    map.set(key, candidate);
    return;
  }
  const prevPrimary = normKey(prev.form) === key ? 1 : 0;
  const nextPrimary = isPrimaryForm ? 1 : 0;
  if (nextPrimary !== prevPrimary) {
    if (nextPrimary > prevPrimary) map.set(key, candidate);
    return;
  }
  const pid = prev.id || '';
  const nid = candidate.id || '';
  if (nid < pid) map.set(key, candidate);
}

// --- SEARCH-PREFIX-INDEX-001: prefix range helpers (code-unit order, consistent with default sort) ---

function lowerBoundKey(keys: string[], target: string): number {
  let lo = 0;
  let hi = keys.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (keys[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/**
 * Collect record indices of sorted form entries starting with `variant`, excluding the exact
 * `variant` entry itself — reproducing the legacy scan's `form.startsWith(v) && form !== v`
 * semantics per variant (q / qAlt / qNoPal). Prefix matches are contiguous from lowerBound.
 */
function collectFormPrefixMatches(keys: string[], recIdxs: number[], variant: string, out: Set<number>): void {
  let i = lowerBoundKey(keys, variant);
  while (i < keys.length && keys[i].startsWith(variant)) {
    if (keys[i] !== variant) out.add(recIdxs[i]);
    i++;
  }
}

function ensureSearchIndex(): CachedSearchIndex {
  const version = getCanonicalCacheVersion();
  if (cachedIndex && version === cachedIndex.version) {
    return cachedIndex;
  }
  const allLex = getCanonicalLexemes();
  const conceptsMap = getCanonicalConceptsMap();
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const h0 = process.memoryUsage().heapUsed;
  indexBuildCount += 1;

  const list = allLex.filter((l) => l && l.status !== 'uncertain');

  const exactFormMap = new Map<string, CanonicalLexemeRecord>();
  const exactById = new Map<string, CanonicalLexemeRecord>();
  const records: SearchRecord[] = [];
  const exactTranslationMap = new Map<string, SearchRecord[]>();
  const conceptMembersMap = new Map<string, SearchRecord[]>();

  const addExactTok = (tok: string, rec: SearchRecord) => {
    const arr = exactTranslationMap.get(tok);
    if (arr) {
      if (arr[arr.length - 1] !== rec) arr.push(rec);
    } else {
      exactTranslationMap.set(tok, [rec]);
    }
  };

  const translationBloom = new Int32Array(list.length * BLOOM_WORDS);
  const trTokensSet = new Set<string>();
  const otherTokensSet = new Set<string>();

  for (let i = 0; i < list.length; i++) {
    const lex = list[i];
    exactById.set(lex.id, lex);
    const formNorm = normalizePalochka(String(lex.form || lex.headword || '')).toLowerCase();
    const formKey = formNorm ? normKey(formNorm) : '';
    if (formKey) {
      registerExactForm(exactFormMap, formKey, lex, true);
    }
    if (typeof lex.literalMeaning === 'string') {
      const lmTrim = lex.literalMeaning.trim();
      if (lmTrim && !PLACEHOLDER_MEANINGS.has(lmTrim)) {
        const parts = lmTrim.includes(',') ? lmTrim.split(',') : [lmTrim];
        for (let p = 0; p < parts.length; p++) {
          const pk = normKey(parts[p]);
          if (pk && pk !== formKey) registerExactForm(exactFormMap, pk, lex, false);
        }
      }
    }

    trTokensSet.clear();
    otherTokensSet.clear();

    const trVal = resolveCanonicalTranslation(lex, 'tr');
    const enVal = resolveCanonicalTranslation(lex, 'en');
    const ruVal = resolveCanonicalTranslation(lex, 'ru');
    const arVal = resolveCanonicalTranslation(lex, 'ar');

    collectGlossTokensInto(trVal, 'tr', trTokensSet);
    collectGlossTokensInto(enVal, 'en', otherTokensSet);
    collectGlossTokensInto(ruVal, 'en', otherTokensSet);
    collectGlossTokensInto(arVal, 'en', otherTokensSet);
    if (lex.literalMeaning) collectGlossTokensInto(lex.literalMeaning, 'en', otherTokensSet);

    if (Array.isArray(lex.senses)) {
      const senseCount = lex.senses.length;
      for (let si = 0; si < senseCount; si++) {
        const s = lex.senses[si];
        if (!s || typeof s !== 'object') continue;
        const sTr = isStaleSingleSenseLegacyClone(lex, s, 'tr', senseCount) ? '' : resolveSenseTranslationField(s, 'tr');
        const sEn = isStaleSingleSenseLegacyClone(lex, s, 'en', senseCount) ? '' : resolveSenseTranslationField(s, 'en');
        const sRu = isStaleSingleSenseLegacyClone(lex, s, 'ru', senseCount) ? '' : resolveSenseTranslationField(s, 'ru');
        const sAr = isStaleSingleSenseLegacyClone(lex, s, 'ar', senseCount) ? '' : resolveSenseTranslationField(s, 'ar');
        if (sTr && sTr !== trVal) collectGlossTokensInto(sTr, 'tr', trTokensSet);
        if (sEn && sEn !== enVal) collectGlossTokensInto(sEn, 'en', otherTokensSet);
        if (sRu && sRu !== ruVal) collectGlossTokensInto(sRu, 'en', otherTokensSet);
        if (sAr && sAr !== arVal) collectGlossTokensInto(sAr, 'en', otherTokensSet);
      }
    }

    const trTokens = Array.from(trTokensSet);
    const otherTokens = Array.from(otherTokensSet);
    const trJoined = trTokens.join('\n');
    const otherJoined = otherTokens.join('\n');
    const bloomBase = records.length << 3;
    addBigramsToBloom(translationBloom, bloomBase, trJoined);
    addBigramsToBloom(translationBloom, bloomBase, otherJoined);
    const dialect = resolveCanonicalDialect(lex);
    const conceptId = typeof lex.conceptId === 'string' ? lex.conceptId.trim() : '';

    const rec: SearchRecord = {
      lex,
      idLower: String(lex.id || '').toLowerCase(),
      formNorm,
      formKey,
      trTokens,
      otherTokens,
      trJoined,
      otherJoined,
      isLemma: lex.isLemma === true,
      formLen: String(lex.form || '').length,
      dialect,
      conceptId,
      sourceCount: getSourceCount(lex),
    };
    records.push(rec);

    for (let t = 0; t < trTokens.length; t++) addExactTok(trTokens[t], rec);
    for (let t = 0; t < otherTokens.length; t++) addExactTok(otherTokens[t], rec);

    if (conceptId) {
      const cb = conceptMembersMap.get(conceptId);
      if (cb) cb.push(rec);
      else conceptMembersMap.set(conceptId, [rec]);
    }
  }

  // Sort concept member buckets once so cross-dialect displays prioritize attested core lemmas
  for (const bucket of conceptMembersMap.values()) {
    bucket.sort(rankSearchRecord);
  }

  // Index Concept labels (TR/EN/RU) -> active conceptIds
  const exactConceptLabelMap = new Map<string, string[]>();
  const addConceptLabel = (tok: string, cid: string) => {
    const arr = exactConceptLabelMap.get(tok);
    if (arr) {
      if (!arr.includes(cid)) arr.push(cid);
    } else {
      exactConceptLabelMap.set(tok, [cid]);
    }
  };

  const cTrSet = new Set<string>();
  const cOtherSet = new Set<string>();
  for (const [cid, c] of conceptsMap.entries()) {
    if (c.status && c.status !== 'active') continue;
    cTrSet.clear();
    cOtherSet.clear();
    collectGlossTokensInto(c.tr, 'tr', cTrSet);
    collectGlossTokensInto(c.en, 'en', cOtherSet);
    collectGlossTokensInto(c.ru, 'en', cOtherSet);
    for (const t of cTrSet) addConceptLabel(t, cid);
    for (const t of cOtherSet) addConceptLabel(t, cid);
    addConceptLabel(cid.toLowerCase(), cid);
  }

  // --- SEARCH-PREFIX-INDEX-001: sorted formNorm index for the `baslayan` fast path ---
  // Code-unit ordered entries for O(log n + k) prefix ranges; semantics identical to the
  // legacy linear scan (per-variant exact-form exclusion, record order, first maxBucket).
  const tAux0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const formEntries: Array<{ k: string; i: number }> = [];
  for (let i = 0; i < records.length; i++) {
    const fn = records[i].formNorm;
    if (fn) formEntries.push({ k: fn, i });
  }
  formEntries.sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : a.i - b.i));
  const formPrefixKeys = new Array<string>(formEntries.length);
  const formPrefixRecIdx = new Array<number>(formEntries.length);
  for (let e = 0; e < formEntries.length; e++) {
    formPrefixKeys[e] = formEntries[e].k;
    formPrefixRecIdx[e] = formEntries[e].i;
  }

  lastAuxBuildMs = Math.round(((typeof performance !== 'undefined' ? performance.now() : Date.now()) - tAux0) * 10) / 10;

  cachedIndex = {
    version,
    list,
    exactFormMap,
    exactById,
    records,
    exactTranslationMap,
    exactConceptLabelMap,
    conceptMembersMap,
    conceptsMap,
    formPrefixKeys,
    formPrefixRecIdx,
    translationBloom,
  };
  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  lastBuildMs = Math.round((t1 - t0) * 10) / 10;
  lastHeapDeltaMb = Math.round(((process.memoryUsage().heapUsed - h0) / 1048576) * 10) / 10;
  return cachedIndex;
}

function isVerifiedCrossDialect(candidate: string, primaryForm: string, target: 'ADY' | 'KBD'): boolean {
  const ck = normKey(normalizePalochka(candidate).toLowerCase());
  const pk = normKey(normalizePalochka(primaryForm).toLowerCase());
  if (!ck || ck === pk) return false;
  if (target === 'KBD' && ADY_EXCLUSIVE_GRAPHEMES_RE.test(candidate)) return false;
  if (target === 'ADY' && KBD_EXCLUSIVE_GRAPHEMES_RE.test(candidate)) return false;
  return true;
}

const RECIPROCAL_EN_RE = /\beach other\b/i;
const STANDALONE_OTHER_RE = /(?:^|[\s,;/()])[oö]ther(?:s)?(?:$|[\s,;/()])|(?:^|[\s,;/()])(?:öteki|diğer)(?:$|[\s,;/()])/i;

function normalizePosBucket(rawPos: string | null | undefined): string {
  const p = String(rawPos || '').trim().toLowerCase();
  if (p === 'noun') return 'noun';
  if (p === 'verb' || p === 'transitive verb' || p === 'intransitive verb') return 'verb';
  if (p === 'adj' || p === 'adjective' || p === 'adv' || p === 'adverb') return 'modifier';
  if (p === 'num' || p === 'numeral') return 'num';
  if (p === 'pron' || p === 'pronoun') return 'pron';
  if (p === 'interj' || p === 'interjection' || p === 'part' || p === 'particle') return 'interj';
  return p || 'other';
}

export function findMatchedSense(
  lex: CanonicalLexemeRecord,
  rawLower: string,
  rawEnLower: string,
): MatchedSenseRef | null {
  if (!Array.isArray(lex.senses) || lex.senses.length === 0) return null;
  const structured = extractStructuredSenses(lex);
  if (structured.length === 0) return null;

  if (rawLower || rawEnLower) {
    for (let i = 0; i < structured.length; i++) {
      const s = structured[i];
      const trToks = s.tr ? extractNormalizedGlossTokens(s.tr, 'tr') : [];
      const enToks = s.en ? extractNormalizedGlossTokens(s.en, 'en') : [];
      const ruToks = s.ru ? extractNormalizedGlossTokens(s.ru, 'en') : [];
      const arToks = s.ar ? extractNormalizedGlossTokens(s.ar, 'en') : [];
      if (
        (rawLower && trToks.includes(rawLower)) ||
        (rawEnLower && (enToks.includes(rawEnLower) || ruToks.includes(rawEnLower) || arToks.includes(rawEnLower)))
      ) {
        return { index: i, ...(s.conceptId ? { conceptId: s.conceptId } : {}), ...(s.tr ? { tr: s.tr } : {}), ...(s.en ? { en: s.en } : {}), ...(s.ru ? { ru: s.ru } : {}) };
      }
    }
    for (let i = 0; i < structured.length; i++) {
      const s = structured[i];
      const trLow = s.tr ? toLowerTr(s.tr) : '';
      const enLow = s.en ? s.en.toLowerCase() : '';
      const ruLow = s.ru ? s.ru.toLowerCase() : '';
      if (
        (rawLower && trLow.includes(rawLower)) ||
        (rawEnLower && (enLow.includes(rawEnLower) || ruLow.includes(rawEnLower)))
      ) {
        return { index: i, ...(s.conceptId ? { conceptId: s.conceptId } : {}), ...(s.tr ? { tr: s.tr } : {}), ...(s.en ? { en: s.en } : {}), ...(s.ru ? { ru: s.ru } : {}) };
      }
    }
  }

  // Never guess among multiple senses when none matched the query
  if (structured.length === 1) {
    const s = structured[0];
    if (!s.conceptId || !lex.conceptId || s.conceptId === lex.conceptId) {
      return { index: 0, ...(s.conceptId ? { conceptId: s.conceptId } : {}), ...(s.tr ? { tr: s.tr } : {}), ...(s.en ? { en: s.en } : {}), ...(s.ru ? { ru: s.ru } : {}) };
    }
  }
  return null;
}

export function computeSearchConfidence(
  matchType: SearchMatchType,
  sourceCount: number,
  provenance: 'direct' | 'cross_dialect_verified' = 'direct',
): SearchConfidence {
  if (matchType === 'legacy_fallback' || matchType === 'contains_form' || matchType === 'contains_translation') {
    return 'low';
  }
  if (matchType === 'exact_form' || matchType === 'exact_translation') {
    return sourceCount > 0 ? 'high' : 'medium';
  }
  if (matchType === 'concept_counterpart') {
    if (provenance === 'cross_dialect_verified') return sourceCount > 0 ? 'medium' : 'low';
    return sourceCount > 0 ? 'medium' : 'low';
  }
  // prefix_form / prefix_translation
  return sourceCount > 0 ? 'medium' : 'low';
}

function isReciprocalOnlyOtherLeak(rec: SearchRecord): boolean {
  const en = resolveCanonicalTranslation(rec.lex, 'en');
  const tr = resolveCanonicalTranslation(rec.lex, 'tr');
  if (!RECIPROCAL_EN_RE.test(en)) return false;
  const cleanedEn = en.replace(/\beach other\b/gi, ' ');
  return !STANDALONE_OTHER_RE.test(cleanedEn) && !STANDALONE_OTHER_RE.test(tr);
}

function rankConceptMemberForConcept(conceptId: string) {
  if (conceptId === 'PUT') {
    return (a: SearchRecord, b: SearchRecord): number => {
      const aCaus = /^causative/i.test(resolveCanonicalTranslation(a.lex, 'en')) ? 1 : 0;
      const bCaus = /^causative/i.test(resolveCanonicalTranslation(b.lex, 'en')) ? 1 : 0;
      if (aCaus !== bCaus) return aCaus - bCaus;
      const aLen = a.formLen;
      const bLen = b.formLen;
      if (aLen !== bLen) return aLen - bLen;
      return rankSearchRecord(a, b);
    };
  }
  return rankSearchRecord;
}

function toMemberDTO(
  rec: SearchRecord,
  options: {
    matchType: SearchMatchType;
    rawLower: string;
    rawEnLower: string;
    overrideDialect?: 'KBD' | 'ADY';
    overrideForm?: string;
    provenance?: 'direct' | 'cross_dialect_verified';
  },
): CrossDialectMemberDTO {
  const lex = rec.lex;
  const provenance = options.provenance ?? 'direct';
  const arText = resolveCanonicalTranslation(lex, 'ar');
  const resolvedSources = resolveCanonicalLexemeSources(lex);
  const effectiveSourceCount = Math.max(rec.sourceCount, resolvedSources.length);
  return {
    id: options.overrideDialect ? `${lex.id}-${options.overrideDialect.toLowerCase()}` : lex.id,
    form: options.overrideForm ?? lex.form,
    dialect: options.overrideDialect ?? rec.dialect,
    ipa: typeof lex.ipa === 'string' && lex.ipa ? lex.ipa : null,
    pos: typeof (lex.pos || lex.partOfSpeech) === 'string' ? String(lex.pos || lex.partOfSpeech) : null,
    tr: resolveCanonicalTranslation(lex, 'tr'),
    en: resolveCanonicalTranslation(lex, 'en'),
    ru: resolveCanonicalTranslation(lex, 'ru'),
    ...(arText ? { ar: arText } : {}),
    senses: extractStructuredSenses(lex),
    resolvedSources,
    provenance,
    isLemma: rec.isLemma,
    matchType: options.matchType,
    confidence: computeSearchConfidence(options.matchType, effectiveSourceCount, provenance),
    matchedSense: findMatchedSense(lex, options.rawLower, options.rawEnLower),
  };
}

function buildSenseBuckets(
  kbd: CrossDialectMemberDTO[],
  ady: CrossDialectMemberDTO[],
  common: CrossDialectMemberDTO[],
): ConceptSenseBucket[] {
  const bucketMap = new Map<string, ConceptSenseBucket>();
  const addMember = (m: CrossDialectMemberDTO, col: 'kbd' | 'ady' | 'common') => {
    const key = normalizePosBucket(m.pos);
    let b = bucketMap.get(key);
    if (!b) {
      b = {
        key,
        pos: m.pos || key,
        glossSummary: m.tr || m.en || m.ru || '',
        kbd: [],
        ady: [],
        common: [],
      };
      bucketMap.set(key, b);
    }
    b[col].push(m);
  };
  for (const m of kbd) addMember(m, 'kbd');
  for (const m of ady) addMember(m, 'ady');
  for (const m of common) addMember(m, 'common');
  return Array.from(bucketMap.values());
}

function buildConceptCrossDialectMatch(
  conceptId: string,
  idx: CachedSearchIndex,
  ctx: {
    rawLower: string;
    rawEnLower: string;
    translationExactSet: Set<SearchRecord>;
    exactFormSeen: Set<string>;
  },
  maxPerDialect = 8,
): ConceptCrossDialectMatch | null {
  const concept = idx.conceptsMap.get(conceptId);
  if (concept && concept.status && concept.status !== 'active') return null;

  let members = idx.conceptMembersMap.get(conceptId);
  if (!members || members.length === 0) return null;

  // Exclude reciprocal-only "each other" verb leaks from OTHER
  if (conceptId === 'OTHER') {
    members = members.filter((m) => !isReciprocalOnlyOtherLeak(m));
    if (members.length === 0) return null;
  }

  const sorter = rankConceptMemberForConcept(conceptId);
  const matchingMembers: SearchRecord[] = [];
  const otherMembers: SearchRecord[] = [];
  for (const rec of members) {
    const isDirectHit =
      ctx.exactFormSeen.has(rec.lex.id) ||
      ctx.translationExactSet.has(rec) ||
      (ctx.rawLower.length >= 2 && rec.trJoined.includes(ctx.rawLower)) ||
      (ctx.rawEnLower.length >= 2 && rec.otherJoined.includes(ctx.rawEnLower));
    if (isDirectHit) matchingMembers.push(rec);
    else otherMembers.push(rec);
  }
  matchingMembers.sort(sorter);
  otherMembers.sort(sorter);

  const matchedPosSet = new Set(matchingMembers.map((m) => normalizePosBucket(String(m.lex.pos || m.lex.partOfSpeech || ''))));
  const hasMatchingKbd = matchingMembers.some((m) => m.dialect === 'KBD');
  const hasMatchingAdy = matchingMembers.some((m) => m.dialect === 'ADY');
  const hasMatchingCommon = matchingMembers.some((m) => m.dialect === 'COMMON');

  // If the query directly matched members of this Concept, keep selection POS-coherent
  // and exclude unrelated bucket noise (e.g. L-AMIN/L-MASHIN in ONE, adv iyi in WELL for "kuyu").
  const candidatePool: Array<{ rec: SearchRecord; matchType: SearchMatchType }> = [];
  if (matchingMembers.length > 0) {
    for (const rec of matchingMembers) {
      const mt: SearchMatchType = ctx.exactFormSeen.has(rec.lex.id)
        ? 'exact_form'
        : ctx.translationExactSet.has(rec)
          ? 'exact_translation'
          : 'concept_counterpart';
      candidatePool.push({ rec, matchType: mt });
    }
    for (const rec of otherMembers) {
      const posKey = normalizePosBucket(String(rec.lex.pos || rec.lex.partOfSpeech || ''));
      if (!matchedPosSet.has(posKey)) continue;
      if (!rec.isLemma || rec.sourceCount <= 0) continue;
      const missingDialectSlot =
        (rec.dialect === 'KBD' && !hasMatchingKbd) ||
        (rec.dialect === 'ADY' && !hasMatchingAdy) ||
        (rec.dialect === 'COMMON' && !hasMatchingCommon);
      if (missingDialectSlot) {
        candidatePool.push({ rec, matchType: 'concept_counterpart' });
      }
    }
  } else {
    for (const rec of members) {
      candidatePool.push({ rec, matchType: 'concept_counterpart' });
    }
  }

  const kbd: CrossDialectMemberDTO[] = [];
  const ady: CrossDialectMemberDTO[] = [];
  const common: CrossDialectMemberDTO[] = [];
  const seenKbd = new Set<string>();
  const seenAdy = new Set<string>();
  const seenCommon = new Set<string>();
  const uniqueIds = new Set<string>();

  for (const { rec, matchType } of candidatePool) {
    uniqueIds.add(rec.lex.id);
    const fk = rec.formKey;
    const dtoOpts = { matchType, rawLower: ctx.rawLower, rawEnLower: ctx.rawEnLower };
    if (rec.dialect === 'KBD') {
      if (!seenKbd.has(fk) && kbd.length < maxPerDialect) {
        seenKbd.add(fk);
        kbd.push(toMemberDTO(rec, dtoOpts));
      }
    } else if (rec.dialect === 'ADY') {
      if (!seenAdy.has(fk) && ady.length < maxPerDialect) {
        seenAdy.add(fk);
        ady.push(toMemberDTO(rec, dtoOpts));
      }
    } else {
      // COMMON lexemes appear strictly ONCE in `common` (never duplicated into kbd/ady)
      if (!seenCommon.has(fk) && common.length < maxPerDialect) {
        seenCommon.add(fk);
        common.push(toMemberDTO(rec, dtoOpts));
      }
    }
  }

  // Only attested crossDialectEquivalents (NEVER unverified synthetic dialectVariants)
  for (const { rec } of candidatePool) {
    if (rec.dialect === 'COMMON') continue;
    const eq = rec.lex.crossDialectEquivalents;
    if (!eq) continue;
    if (rec.dialect !== 'ADY' && Array.isArray(eq.adyghe)) {
      for (const rawForm of eq.adyghe) {
        if (ady.length >= maxPerDialect) break;
        const form = normalizePalochka(String(rawForm || '').trim());
        const fk = normKey(form.toLowerCase());
        if (!fk || seenAdy.has(fk) || !isVerifiedCrossDialect(form, rec.lex.form, 'ADY')) continue;
        seenAdy.add(fk);
        ady.push(
          toMemberDTO(rec, {
            matchType: 'concept_counterpart',
            rawLower: ctx.rawLower,
            rawEnLower: ctx.rawEnLower,
            overrideDialect: 'ADY',
            overrideForm: form,
            provenance: 'cross_dialect_verified',
          }),
        );
      }
    }
    if (rec.dialect !== 'KBD' && Array.isArray(eq.kabardian)) {
      for (const rawForm of eq.kabardian) {
        if (kbd.length >= maxPerDialect) break;
        const form = normalizePalochka(String(rawForm || '').trim());
        const fk = normKey(form.toLowerCase());
        if (!fk || seenKbd.has(fk) || !isVerifiedCrossDialect(form, rec.lex.form, 'KBD')) continue;
        seenKbd.add(fk);
        kbd.push(
          toMemberDTO(rec, {
            matchType: 'concept_counterpart',
            rawLower: ctx.rawLower,
            rawEnLower: ctx.rawEnLower,
            overrideDialect: 'KBD',
            overrideForm: form,
            provenance: 'cross_dialect_verified',
          }),
        );
      }
    }
  }

  const labelEn =
    (typeof concept?.en === 'string' && concept.en.trim()) ||
    members.map((m) => resolveCanonicalTranslation(m.lex, 'en')).find(Boolean) ||
    '';
  const labelRu =
    (typeof concept?.ru === 'string' && concept.ru.trim()) ||
    members.map((m) => resolveCanonicalTranslation(m.lex, 'ru')).find(Boolean) ||
    '';

  const senseBuckets = buildSenseBuckets(kbd, ady, common);

  return {
    conceptId,
    labelTr: (typeof concept?.tr === 'string' && concept.tr.trim()) || conceptId,
    labelEn: formatField(labelEn),
    labelRu: formatField(labelRu),
    kbd,
    ady,
    common,
    uniqueLexemeCount: uniqueIds.size,
    senseBuckets,
    isPolysemous: senseBuckets.length > 1,
  };
}

function conceptMatchesQueryDirectly(rec: SearchRecord, rawLower: string, rawEnLower: string): boolean {
  return rec.trTokens.includes(rawLower) || rec.otherTokens.includes(rawEnLower);
}

export function searchMultilingualCrossDialect(
  rawQuery: string,
  options?: { mode?: 'tam' | 'baslayan' | 'iceren'; limit?: number },
): MultilingualSearchResult {
  const mode = options?.mode ?? 'baslayan';
  const limit = Math.max(1, Math.min(100, options?.limit ?? 40));
  const idx = ensureSearchIndex();

  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return {
      query: '',
      mode,
      lexemeMatches: [],
      conceptMatches: [],
      exactFormMatches: [],
      lexemeMatchMeta: new Map(),
      exactById: idx.exactById,
    };
  }

  const hasCyrillic = /[\u0400-\u04FF]/.test(trimmed);
  const q = hasCyrillic
    ? normalizePalochka(trimmed).toLowerCase()
    : normalizePalochka(normalizeLatinToKiril(trimmed)).toLowerCase();
  const qAlt = q.includes('е') ? q.replace(/е/g, 'э') : q.includes('э') ? q.replace(/э/g, 'е') : null;
  const qNoPal = qAlt ? qAlt.replace(/Ӏ(?!.*Ӏ)/, '') : q.includes('Ӏ') ? q.replace(/Ӏ(?!.*Ӏ)/, '') : null;

  const rawLower = toLowerTr(trimmed);
  const rawEnLower = trimmed.toLowerCase();

  // O(1) exact Cyrillic form lookup
  const exactFormMatches: CanonicalLexemeRecord[] = [];
  const exactFormSeen = new Set<string>();
  const pushExact = (candidate: CanonicalLexemeRecord | undefined) => {
    if (candidate && !exactFormSeen.has(candidate.id)) {
      exactFormSeen.add(candidate.id);
      exactFormMatches.push(candidate);
    }
  };
  pushExact(idx.exactFormMap.get(normKey(q)));
  if (qAlt) pushExact(idx.exactFormMap.get(normKey(qAlt)));
  if (qNoPal) pushExact(idx.exactFormMap.get(normKey(qNoPal)));

  // O(1) exact translation match lookup (TR + EN/RU/AR)
  const translationExactSet = new Set<SearchRecord>();
  for (const rec of idx.exactTranslationMap.get(rawLower) ?? []) translationExactSet.add(rec);
  if (rawEnLower !== rawLower) {
    for (const rec of idx.exactTranslationMap.get(rawEnLower) ?? []) translationExactSet.add(rec);
  }
  const translationExact = Array.from(translationExactSet).sort(rankSearchRecord);

  // Concept-mediated cross-dialect matching (from exact translation hits & corroborated concept labels)
  const matchedConceptScore = new Map<string, number>();
  const exactMatchedConcepts = new Set<string>();
  const bumpConcept = (cid: string, delta: number) => {
    if (!cid) return;
    const c = idx.conceptsMap.get(cid);
    if (c && c.status && c.status !== 'active') return;
    matchedConceptScore.set(cid, (matchedConceptScore.get(cid) ?? 0) + delta);
  };

  for (const rec of translationExact) {
    if (!rec.conceptId) continue;
    // Skip reciprocal-only "each other" verb matches from bumping OTHER
    if (rec.conceptId === 'OTHER' && isReciprocalOnlyOtherLeak(rec)) continue;
    exactMatchedConcepts.add(rec.conceptId);
    bumpConcept(rec.conceptId, rec.isLemma ? 55 : 10);
    // Boost core exact numeral matches (e.g., Turkish "bir" -> ONE / L-ZY num)
    const recPos = normalizePosBucket(String(rec.lex.pos || rec.lex.partOfSpeech || ''));
    if (recPos === 'num' && rec.conceptId === 'ONE' && rec.isLemma) {
      bumpConcept(rec.conceptId, 60);
    }
    if (conceptMatchesQueryDirectly(rec, rawLower, rawEnLower)) {
      bumpConcept(rec.conceptId, rec.dialect === 'KBD' || rec.dialect === 'ADY' ? 20 : 15);
    }
  }
  const conceptLabelHits = new Set<string>([
    ...(idx.exactConceptLabelMap.get(rawLower) ?? []),
    ...(rawEnLower !== rawLower ? (idx.exactConceptLabelMap.get(rawEnLower) ?? []) : []),
  ]);
  for (const cid of conceptLabelHits) {
    if (cid.toLowerCase() === rawEnLower) {
      bumpConcept(cid, 120);
    } else if (exactMatchedConcepts.has(cid)) {
      bumpConcept(cid, 40);
    } else {
      // Uncorroborated concept label alone must never outrank attested lexemes
      bumpConcept(cid, 15);
    }
  }
  // If exact Cyrillic query resolved to a known lexeme, also surface its Concept cross-dialect card
  for (const lx of exactFormMatches) {
    if (typeof lx.conceptId === 'string' && lx.conceptId.trim()) {
      bumpConcept(lx.conceptId.trim(), 120);
    }
  }

  const rankedConceptIds = Array.from(matchedConceptScore.entries())
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return a[0].localeCompare(b[0]);
    })
    .slice(0, 5)
    .map(([cid]) => cid);

  const conceptMatches: ConceptCrossDialectMatch[] = [];
  const matchCtx = { rawLower, rawEnLower, translationExactSet, exactFormSeen };
  for (const cid of rankedConceptIds) {
    const cm = buildConceptCrossDialectMatch(cid, idx, matchCtx, 8);
    if (cm) conceptMatches.push(cm);
  }

  // Promote attested core KBD/ADY counterparts of the top matched Concept when query matches translations
  const promotedExact: SearchRecord[] = [];
  const promotedIds = new Set<string>();
  if (conceptMatches.length > 0 && translationExact.length > 0) {
    const topConcept = conceptMatches[0];
    const topMembers = idx.conceptMembersMap.get(topConcept.conceptId) ?? [];
    const primaryKbd = topMembers.find((m) => m.dialect === 'KBD' && m.isLemma && translationExactSet.has(m));
    const primaryAdy = topMembers.find((m) => m.dialect === 'ADY' && m.isLemma && translationExactSet.has(m));
    const primaryCommon = topMembers.find((m) => m.dialect === 'COMMON' && m.isLemma && translationExactSet.has(m));
    for (const p of [primaryAdy, primaryKbd, primaryCommon]) {
      if (p && !promotedIds.has(p.lex.id)) {
        promotedIds.add(p.lex.id);
        promotedExact.push(p);
      }
    }
  }

  const circassianStarts: SearchRecord[] = [];
  const circassianContains: SearchRecord[] = [];
  let translationStarts: SearchRecord[] = [];
  let translationContains: SearchRecord[] = [];

  if (mode === 'baslayan') {
    // SEARCH-PREFIX-INDEX-001: prefix form matches via the sorted formNorm index +
    // binary-search ranges. Identical semantics to the legacy full scan: per-variant
    // exact-form exclusion (q / qAlt / qNoPal), record (scan) order, and only the
    // first maxBucket matches.
    const maxBucket = limit * 4;
    const formHitIdx = new Set<number>();
    collectFormPrefixMatches(idx.formPrefixKeys, idx.formPrefixRecIdx, q, formHitIdx);
    if (qAlt) collectFormPrefixMatches(idx.formPrefixKeys, idx.formPrefixRecIdx, qAlt, formHitIdx);
    if (qNoPal) collectFormPrefixMatches(idx.formPrefixKeys, idx.formPrefixRecIdx, qNoPal, formHitIdx);
    if (formHitIdx.size > 0) {
      const ordered = Array.from(formHitIdx).sort((a, b) => a - b);
      const capped = ordered.length > maxBucket ? ordered.slice(0, maxBucket) : ordered;
      for (let c = 0; c < capped.length; c++) circassianStarts.push(idx.records[capped[c]]);
    }
  } else if (mode === 'iceren') {
    const allowContains = mode === 'iceren' || rawLower.length >= 3;
    const allowCircContains = mode === 'iceren' && q.length >= 2;
    const maxBucket = limit * 4;
    const trBloom = buildBigramQueryFilter(rawLower);
    const enBloom = rawEnLower !== rawLower ? buildBigramQueryFilter(rawEnLower) : trBloom;

    for (let i = 0; i < idx.records.length; i++) {
      const rec = idx.records[i];
      const form = rec.formNorm;
      if (form) {
        if (
          (form.startsWith(q) && form !== q) ||
          (qAlt && form.startsWith(qAlt) && form !== qAlt) ||
          (qNoPal && form.startsWith(qNoPal) && form !== qNoPal)
        ) {
          if (circassianStarts.length < maxBucket) circassianStarts.push(rec);
        } else if (allowCircContains && form.includes(q)) {
          if (circassianContains.length < maxBucket) circassianContains.push(rec);
        }
      }

      if (translationExactSet.has(rec)) continue;
      const base = i << 3;
      if (
        !matchesBigramFilter(idx.translationBloom, base, trBloom) &&
        (enBloom === trBloom || !matchesBigramFilter(idx.translationBloom, base, enBloom))
      ) {
        continue;
      }

      if (rec.trJoined.includes(rawLower) || rec.otherJoined.includes(rawEnLower)) {
        let isStart = false;
        for (const t of rec.trTokens) {
          if (t.startsWith(rawLower) || t.split(/\s+/).some((w) => w.startsWith(rawLower))) {
            isStart = true;
            break;
          }
        }
        if (!isStart) {
          for (const t of rec.otherTokens) {
            if (t.startsWith(rawEnLower) || t.split(/\s+/).some((w) => w.startsWith(rawEnLower))) {
              isStart = true;
              break;
            }
          }
        }
        if (isStart) {
          translationStarts.push(rec);
        } else if (allowContains) {
          translationContains.push(rec);
        }
      }
    }

    translationStarts.sort(rankSearchRecord);
    translationContains.sort(rankSearchRecord);
  }

  const seen = new Set<string>();
  const lexemeMatches: CanonicalLexemeRecord[] = [];
  const lexemeMatchMeta = new Map<string, LexemeMatchMeta>();
  const push = (lx: CanonicalLexemeRecord, matchType: SearchMatchType) => {
    if (!lx || seen.has(lx.id) || lexemeMatches.length >= limit) return;
    seen.add(lx.id);
    lexemeMatches.push(lx);
    lexemeMatchMeta.set(lx.id, {
      matchType,
      confidence: computeSearchConfidence(matchType, getSourceCount(lx), 'direct'),
      matchedSense: findMatchedSense(lx, rawLower, rawEnLower),
      provenance: 'direct',
    });
  };

  for (const lx of exactFormMatches) push(lx, 'exact_form');
  for (const rec of promotedExact) push(rec.lex, 'exact_translation');
  for (const rec of translationExact) push(rec.lex, 'exact_translation');
  for (const rec of circassianStarts) push(rec.lex, 'prefix_form');

  // SEARCH-PREFIX-INDEX-001: for `baslayan`, translation buckets are computed lazily — only
  // when earlier buckets (exact forms, exact/promoted translations, prefix forms) have not
  // filled the limit. The scan itself is the verbatim legacy translation logic, so bucket
  // contents and ordering are identical to the previous eager behavior.
  if (mode === 'baslayan' && lexemeMatches.length < limit) {
    const allowContains = rawLower.length >= 3;
    const trBloom = buildBigramQueryFilter(rawLower);
    const enBloom = rawEnLower !== rawLower ? buildBigramQueryFilter(rawEnLower) : trBloom;
    for (let i = 0; i < idx.records.length; i++) {
      const base = i << 3;
      if (
        !matchesBigramFilter(idx.translationBloom, base, trBloom) &&
        (enBloom === trBloom || !matchesBigramFilter(idx.translationBloom, base, enBloom))
      ) {
        continue;
      }
      const rec = idx.records[i];
      if (translationExactSet.has(rec)) continue;

      if (rec.trJoined.includes(rawLower) || rec.otherJoined.includes(rawEnLower)) {
        let isStart = false;
        for (const t of rec.trTokens) {
          if (t.startsWith(rawLower) || t.split(/\s+/).some((w) => w.startsWith(rawLower))) {
            isStart = true;
            break;
          }
        }
        if (!isStart) {
          for (const t of rec.otherTokens) {
            if (t.startsWith(rawEnLower) || t.split(/\s+/).some((w) => w.startsWith(rawEnLower))) {
              isStart = true;
              break;
            }
          }
        }
        if (isStart) {
          translationStarts.push(rec);
        } else if (allowContains) {
          translationContains.push(rec);
        }
      }
    }

    translationStarts.sort(rankSearchRecord);
    translationContains.sort(rankSearchRecord);
  }
  for (const rec of translationStarts) push(rec.lex, 'prefix_translation');
  for (const rec of circassianContains) push(rec.lex, 'contains_form');
  for (const rec of translationContains) push(rec.lex, 'contains_translation');

  return {
    query: trimmed,
    mode,
    lexemeMatches,
    conceptMatches,
    exactFormMatches,
    lexemeMatchMeta,
    exactById: idx.exactById,
  };
}

export function clearMultilingualSearchCache(): void {
  cachedIndex = null;
}
