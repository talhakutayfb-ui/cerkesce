/**
 * @file src/lib/search/multilingualSearchEngine.ts
 * @description TASK-ARCHITECTURAL-EXECUTION-043A
 * Concept-mediated multilingual cross-dialect search engine over canonical
 * Lexeme / Sense / Concept data (Root/WordFamily remain strictly morphological).
 *
 * Pre-indexes glosses (including numbered sense markers and parenthetical-stripped
 * base phrases), Cyrillic forms, active Concepts, and exact TR/EN/RU/AR tokens so
 * warm queries complete in milliseconds instead of ~650 ms full linear scans.
 */

import { normalizeLatinToKiril } from '@/lib/latinNormalize';
import { buildLexemeIndex, normKey } from '@/lib/lexemeIndex';
import { normalizePalochka } from '@/domain/utils/normalizePalochka';
import {
  resolveLexemeSources,
  type ResolvedLexemeSource,
} from '@/lib/normalizers/lexemeProvenanceResolver';
import {
  getCanonicalConceptsMap,
  getCanonicalLexemes,
  getCanonicalLexemesMtime,
  type CanonicalConceptRecord,
  type CanonicalLexemeRecord,
  type CanonicalSenseRecord,
} from '@/lib/linguistic/canonicalLexemesCache';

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
}

export interface MultilingualSearchResult {
  query: string;
  mode: 'tam' | 'baslayan' | 'iceren';
  lexemeMatches: CanonicalLexemeRecord[];
  conceptMatches: ConceptCrossDialectMatch[];
  exactFormMatches: CanonicalLexemeRecord[];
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
  mtime: number;
  list: CanonicalLexemeRecord[];
  lexemeIndex: Map<string, CanonicalLexemeRecord>;
  exactById: Map<string, CanonicalLexemeRecord>;
  records: SearchRecord[];
  exactTranslationMap: Map<string, SearchRecord[]>;
  exactConceptLabelMap: Map<string, string[]>;
  conceptMembersMap: Map<string, SearchRecord[]>;
  conceptsMap: Map<string, CanonicalConceptRecord>;
}

const NUMBERED_SENSE_SPLIT_RE = /(?:^|\s)\d+[.)]\s*/g;
const PAREN_RE = /\([^)]*\)/g;
const GLOSS_SEP_RE = /[;,/]+/;
const EN_INFINITIVE_RE = /^to\s+(.+)$/i;
const ADY_EXCLUSIVE_GRAPHEMES_RE = /(?:чъ|жъ|шъ|чӀ|шӀ)/i;
const KBD_EXCLUSIVE_GRAPHEMES_RE = /(?:кхъ|щӀ|фӀ)/i;

let cachedIndex: CachedSearchIndex | null = null;

/** Fast exact Turkish lowercase avoiding ~150k ICU Locale allocations during index build. */
export function toLowerTr(s: string): string {
  return s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
}

function formatField(val: unknown): string {
  if (!val) return '';
  if (Array.isArray(val)) return val.map((v) => String(v || '').trim()).filter(Boolean).join(', ');
  return String(val).trim();
}

function normalizeToken(raw: string, locale: 'tr' | 'en'): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  return locale === 'tr' ? toLowerTr(cleaned) : cleaned.toLowerCase();
}

export function extractNormalizedGlossTokens(val: unknown, locale: 'tr' | 'en'): string[] {
  if (!val) return [];
  const rawItems = Array.isArray(val) ? val : [val];
  const out: string[] = [];
  const seen = new Set<string>();

  const pushTok = (s: string) => {
    const t = normalizeToken(s, locale);
    if (!t || t.length < 1 || seen.has(t)) return;
    seen.add(t);
    out.push(t);
  };

  for (const item of rawItems) {
    if (!item || typeof item !== 'string') continue;
    // Split numbered senses like "1. Earth (planet) 2. soil, ground"
    const numberedParts = item.split(NUMBERED_SENSE_SPLIT_RE);
    for (const part of numberedParts) {
      if (!part.trim()) continue;
      for (const chunk of part.split(GLOSS_SEP_RE)) {
        const trimmed = chunk.trim();
        if (!trimmed) continue;
        pushTok(trimmed);
        if (trimmed.includes('(') && trimmed.includes(')')) {
          const base = trimmed.replace(PAREN_RE, ' ').replace(/\s+/g, ' ').trim();
          if (base && base !== trimmed) pushTok(base);
        }
        if (locale === 'en') {
          const inf = EN_INFINITIVE_RE.exec(trimmed);
          if (inf?.[1]) {
            const bare = inf[1].replace(PAREN_RE, ' ').replace(/\s+/g, ' ').trim();
            if (bare) pushTok(bare);
          }
        }
      }
    }
  }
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
  for (const raw of lex.senses) {
    if (!raw || typeof raw !== 'object') continue;
    const s = raw as CanonicalSenseRecord;
    const dto: StructuredSenseDTO = {};
    const tr = formatField(s.tr ?? (s.lang === 'tr' ? s.gloss : undefined));
    const en = formatField(s.en ?? (s.lang === 'en' ? s.gloss : undefined));
    const ru = formatField(s.ru ?? (s.lang === 'ru' ? s.gloss : undefined));
    const ar = formatField(s.ar ?? s.translations?.ar ?? (s.lang === 'ar' ? s.gloss : undefined));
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
  return a.idLower.localeCompare(b.idLower);
}

function ensureSearchIndex(): CachedSearchIndex {
  const mtime = getCanonicalLexemesMtime();
  if (cachedIndex && mtime === cachedIndex.mtime && mtime > 0) {
    return cachedIndex;
  }

  const allLex = getCanonicalLexemes();
  const list = allLex.filter((l) => l && l.status !== 'uncertain');
  const lexemeIndex = buildLexemeIndex(list as unknown as Parameters<typeof buildLexemeIndex>[0]) as unknown as Map<string, CanonicalLexemeRecord>;
  const conceptsMap = getCanonicalConceptsMap();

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

  for (const lex of list) {
    exactById.set(lex.id, lex);
    const formNorm = normalizePalochka(String(lex.form || lex.headword || '')).toLowerCase();
    const formKey = formNorm ? normKey(formNorm) : '';

    const trTokensSet = new Set<string>();
    const otherTokensSet = new Set<string>();

    const addTokens = (val: unknown, target: Set<string>, locale: 'tr' | 'en') => {
      for (const t of extractNormalizedGlossTokens(val, locale)) {
        target.add(t);
      }
    };

    const trVal = lex.translations?.tr;
    const enVal = lex.translations?.en;
    const ruVal = lex.translations?.ru;
    const arVal = lex.translations?.ar;

    addTokens(trVal, trTokensSet, 'tr');
    if (lex.tr && lex.tr !== trVal) addTokens(lex.tr, trTokensSet, 'tr');
    if (lex.meaning && lex.meaning !== trVal && lex.meaning !== lex.tr) addTokens(lex.meaning, trTokensSet, 'tr');

    addTokens(enVal, otherTokensSet, 'en');
    if (lex.en && lex.en !== enVal) addTokens(lex.en, otherTokensSet, 'en');
    addTokens(ruVal, otherTokensSet, 'en');
    if (lex.ru && lex.ru !== ruVal) addTokens(lex.ru, otherTokensSet, 'en');
    addTokens(arVal, otherTokensSet, 'en');
    if (lex.ar && lex.ar !== arVal) addTokens(lex.ar, otherTokensSet, 'en');
    if (lex.literalMeaning) addTokens(lex.literalMeaning, otherTokensSet, 'en');

    if (Array.isArray(lex.senses)) {
      for (const s of lex.senses) {
        if (!s || typeof s !== 'object') continue;
        if (s.tr && s.tr !== trVal && s.tr !== lex.tr) addTokens(s.tr, trTokensSet, 'tr');
        if (s.en && s.en !== enVal && s.en !== lex.en) addTokens(s.en, otherTokensSet, 'en');
        if (s.ru && s.ru !== ruVal && s.ru !== lex.ru) addTokens(s.ru, otherTokensSet, 'en');
        const sar = s.ar ?? s.translations?.ar;
        if (sar && sar !== arVal && sar !== lex.ar) addTokens(sar, otherTokensSet, 'en');
      }
    }

    const trTokens = Array.from(trTokensSet);
    const otherTokens = Array.from(otherTokensSet);
    const dialect = resolveCanonicalDialect(lex);
    const conceptId = typeof lex.conceptId === 'string' ? lex.conceptId.trim() : '';

    const rec: SearchRecord = {
      lex,
      idLower: String(lex.id || '').toLowerCase(),
      formNorm,
      formKey,
      trTokens,
      otherTokens,
      trJoined: trTokens.join('\n'),
      otherJoined: otherTokens.join('\n'),
      isLemma: lex.isLemma === true,
      formLen: String(lex.form || '').length,
      dialect,
      conceptId,
      sourceCount: getSourceCount(lex),
    };
    records.push(rec);

    for (const t of trTokens) addExactTok(t, rec);
    for (const t of otherTokens) addExactTok(t, rec);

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

  for (const [cid, c] of conceptsMap.entries()) {
    if (c.status && c.status !== 'active') continue;
    for (const t of extractNormalizedGlossTokens(c.tr, 'tr')) addConceptLabel(t, cid);
    for (const t of extractNormalizedGlossTokens(c.en, 'en')) addConceptLabel(t, cid);
    for (const t of extractNormalizedGlossTokens(c.ru, 'en')) addConceptLabel(t, cid);
    addConceptLabel(cid.toLowerCase(), cid);
  }

  cachedIndex = {
    mtime,
    list,
    lexemeIndex,
    exactById,
    records,
    exactTranslationMap,
    exactConceptLabelMap,
    conceptMembersMap,
    conceptsMap,
  };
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

function toMemberDTO(
  rec: SearchRecord,
  overrideDialect?: 'KBD' | 'ADY',
  overrideForm?: string,
  provenance: 'direct' | 'cross_dialect_verified' = 'direct',
): CrossDialectMemberDTO {
  const lex = rec.lex;
  const translations = lex.translations || {};
  return {
    id: overrideDialect ? `${lex.id}-${overrideDialect.toLowerCase()}` : lex.id,
    form: overrideForm ?? lex.form,
    dialect: overrideDialect ?? rec.dialect,
    ipa: typeof lex.ipa === 'string' && lex.ipa ? lex.ipa : null,
    pos: typeof (lex.pos || lex.partOfSpeech) === 'string' ? String(lex.pos || lex.partOfSpeech) : null,
    tr: formatField(translations.tr ?? lex.tr ?? lex.meaning),
    en: formatField(translations.en ?? lex.en),
    ru: formatField(translations.ru ?? lex.ru),
    ...(formatField(translations.ar ?? lex.ar) ? { ar: formatField(translations.ar ?? lex.ar) } : {}),
    senses: extractStructuredSenses(lex),
    resolvedSources: resolveCanonicalLexemeSources(lex),
    provenance,
    isLemma: rec.isLemma,
  };
}

function buildConceptCrossDialectMatch(
  conceptId: string,
  idx: CachedSearchIndex,
  maxPerDialect = 8,
): ConceptCrossDialectMatch | null {
  const concept = idx.conceptsMap.get(conceptId);
  if (concept && concept.status && concept.status !== 'active') return null;

  const members = idx.conceptMembersMap.get(conceptId);
  if (!members || members.length === 0) return null;

  const kbd: CrossDialectMemberDTO[] = [];
  const ady: CrossDialectMemberDTO[] = [];
  const common: CrossDialectMemberDTO[] = [];
  const seenKbd = new Set<string>();
  const seenAdy = new Set<string>();
  const seenCommon = new Set<string>();
  const uniqueIds = new Set<string>();

  for (const rec of members) {
    uniqueIds.add(rec.lex.id);
    const fk = rec.formKey;
    if (rec.dialect === 'KBD') {
      if (!seenKbd.has(fk) && kbd.length < maxPerDialect) {
        seenKbd.add(fk);
        kbd.push(toMemberDTO(rec));
      }
    } else if (rec.dialect === 'ADY') {
      if (!seenAdy.has(fk) && ady.length < maxPerDialect) {
        seenAdy.add(fk);
        ady.push(toMemberDTO(rec));
      }
    } else {
      // COMMON lexemes appear strictly ONCE in `common` (never duplicated into kbd/ady)
      if (!seenCommon.has(fk) && common.length < maxPerDialect) {
        seenCommon.add(fk);
        common.push(toMemberDTO(rec));
      }
    }
  }

  // Only attested crossDialectEquivalents (NEVER unverified synthetic dialectVariants)
  for (const rec of members) {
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
        ady.push(toMemberDTO(rec, 'ADY', form, 'cross_dialect_verified'));
      }
    }
    if (rec.dialect !== 'KBD' && Array.isArray(eq.kabardian)) {
      for (const rawForm of eq.kabardian) {
        if (kbd.length >= maxPerDialect) break;
        const form = normalizePalochka(String(rawForm || '').trim());
        const fk = normKey(form.toLowerCase());
        if (!fk || seenKbd.has(fk) || !isVerifiedCrossDialect(form, rec.lex.form, 'KBD')) continue;
        seenKbd.add(fk);
        kbd.push(toMemberDTO(rec, 'KBD', form, 'cross_dialect_verified'));
      }
    }
  }

  const labelEn =
    (typeof concept?.en === 'string' && concept.en.trim()) ||
    members.find((m) => formatField(m.lex.translations?.en))?.lex.translations?.en?.toString() ||
    '';
  const labelRu =
    (typeof concept?.ru === 'string' && concept.ru.trim()) ||
    members.find((m) => formatField(m.lex.translations?.ru))?.lex.translations?.ru?.toString() ||
    '';

  return {
    conceptId,
    labelTr: (typeof concept?.tr === 'string' && concept.tr.trim()) || conceptId,
    labelEn: formatField(labelEn),
    labelRu: formatField(labelRu),
    kbd,
    ady,
    common,
    uniqueLexemeCount: uniqueIds.size,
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
  pushExact(idx.lexemeIndex.get(normKey(q)));
  if (qAlt) pushExact(idx.lexemeIndex.get(normKey(qAlt)));
  if (qNoPal) pushExact(idx.lexemeIndex.get(normKey(qNoPal)));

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
    exactMatchedConcepts.add(rec.conceptId);
    bumpConcept(rec.conceptId, rec.isLemma ? 55 : 10);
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
  for (const cid of rankedConceptIds) {
    const cm = buildConceptCrossDialectMatch(cid, idx, 8);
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
  const translationStarts: SearchRecord[] = [];
  const translationContains: SearchRecord[] = [];

  if (mode !== 'tam') {
    const allowContains = mode === 'iceren' || rawLower.length >= 3;
    const allowCircContains = mode === 'iceren' && q.length >= 2;
    const maxBucket = limit * 4;

    for (const rec of idx.records) {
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
  const push = (lx: CanonicalLexemeRecord) => {
    if (!lx || seen.has(lx.id) || lexemeMatches.length >= limit) return;
    seen.add(lx.id);
    lexemeMatches.push(lx);
  };

  for (const lx of exactFormMatches) push(lx);
  for (const rec of promotedExact) push(rec.lex);
  for (const rec of translationExact) push(rec.lex);
  for (const rec of circassianStarts) push(rec.lex);
  for (const rec of translationStarts) push(rec.lex);
  for (const rec of circassianContains) push(rec.lex);
  for (const rec of translationContains) push(rec.lex);

  return {
    query: trimmed,
    mode,
    lexemeMatches,
    conceptMatches,
    exactFormMatches,
    exactById: idx.exactById,
  };
}

export function clearMultilingualSearchCache(): void {
  cachedIndex = null;
}
