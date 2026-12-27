import type { ResolvedLexemeSource } from '@/lib/normalizers/lexemeProvenanceResolver';
import { resolveCanonicalTranslation } from '@/lib/search/translationFieldResolver';

export type AramaDialect = 'KBD' | 'ADY' | 'COMMON';
export type AramaDialectFilter = 'all' | 'adyghe' | 'kabardian';
export type AramaConfidence = 'high' | 'medium' | 'low';

export interface AramaMatchedSense {
  index: number;
  conceptId?: string;
  tr?: string;
  en?: string;
  ru?: string;
}

export interface AramaLexemeResult {
  id: string;
  form: string;
  tr: string;
  en: string;
  ru: string;
  ipa: string;
  ipaSource?: string;
  partOfSpeech: string;
  dialect: AramaDialect;
  conceptId?: string;
  matchedSense: AramaMatchedSense | null;
  confidence?: AramaConfidence;
  matchType?: string;
  provenance?: string;
  resolvedSources: ResolvedLexemeSource[];
}

export interface AramaConceptMember {
  id: string;
  form: string;
  dialect: AramaDialect;
  tr: string;
  en: string;
  ru: string;
  pos: string;
  confidence?: AramaConfidence;
  matchedSense: AramaMatchedSense | null;
  resolvedSources: ResolvedLexemeSource[];
}

export interface AramaConceptMatch {
  conceptId: string;
  labelTr: string;
  labelEn: string;
  labelRu: string;
  kbd: AramaConceptMember[];
  ady: AramaConceptMember[];
  common: AramaConceptMember[];
  uniqueLexemeCount: number;
  isPolysemous: boolean;
}

function asString(v: unknown): string {
  if (typeof v === 'string') return v;
  return v == null ? '' : String(v);
}

function normalizeDialect(raw: unknown, id: string): AramaDialect {
  const s = asString(raw).trim().toUpperCase();
  if (s === 'KBD') return 'KBD';
  if (s === 'ADY') return 'ADY';
  if (s === 'COMMON') return 'COMMON';
  if (id.includes('ADY')) return 'ADY';
  if (id.includes('KBD')) return 'KBD';
  return 'COMMON';
}

function normalizeConfidence(raw: unknown): AramaConfidence | undefined {
  const s = asString(raw).trim().toLowerCase();
  if (s === 'high' || s === 'medium' || s === 'low') return s;
  return undefined;
}

function normalizeMatchedSense(raw: unknown): AramaMatchedSense | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const index = typeof o.index === 'number' ? o.index : 0;
  const conceptId = asString(o.conceptId).trim() || undefined;
  const tr = asString(o.tr).trim() || undefined;
  const en = asString(o.en).trim() || undefined;
  const ru = asString(o.ru).trim() || undefined;
  if (!conceptId && !tr && !en && !ru) return null;
  return { index, ...(conceptId ? { conceptId } : {}), ...(tr ? { tr } : {}), ...(en ? { en } : {}), ...(ru ? { ru } : {}) };
}

function normalizeResolvedSources(raw: unknown): ResolvedLexemeSource[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is ResolvedLexemeSource => Boolean(item && typeof item === 'object' && 'title' in item));
}

export function normalizeAramaResult(raw: Record<string, unknown>): AramaLexemeResult {
  const id = asString(raw.id ?? raw.lexemeId ?? raw.form);
  const tr =
    resolveCanonicalTranslation(raw, 'tr') ||
    asString(raw.turkish ?? raw.meaning_tr);
  const en = resolveCanonicalTranslation(raw, 'en', { allowLegacyFallback: true });
  const ru = resolveCanonicalTranslation(raw, 'ru', { allowLegacyFallback: true });
  const conceptId = asString(raw.conceptId).trim() || undefined;
  const ipaSource = asString(raw.ipaSource).trim() || undefined;
  const matchType = asString(raw.matchType).trim() || undefined;
  const provenance = asString(raw.provenance).trim() || undefined;

  return {
    id,
    form: asString(raw.form ?? raw.headword ?? raw.lexeme),
    tr,
    en,
    ru,
    ipa: asString(raw.ipa ?? raw.pronunciation),
    ...(ipaSource ? { ipaSource } : {}),
    partOfSpeech: asString(raw.pos ?? raw.partOfSpeech),
    dialect: normalizeDialect(raw.dialect ?? raw.lehce, id),
    ...(conceptId ? { conceptId } : {}),
    matchedSense: normalizeMatchedSense(raw.matchedSense),
    confidence: normalizeConfidence(raw.confidence),
    ...(matchType ? { matchType } : {}),
    ...(provenance ? { provenance } : {}),
    resolvedSources: normalizeResolvedSources(raw.resolvedSources),
  };
}

function normalizeConceptMember(raw: unknown, fallbackDialect: AramaDialect): AramaConceptMember | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const id = asString(o.id).trim();
  const form = asString(o.form).trim();
  if (!id || !form) return null;
  return {
    id,
    form,
    dialect: normalizeDialect(o.dialect ?? fallbackDialect, id),
    tr: asString(o.tr),
    en: asString(o.en),
    ru: asString(o.ru),
    pos: asString(o.pos),
    confidence: normalizeConfidence(o.confidence),
    matchedSense: normalizeMatchedSense(o.matchedSense),
    resolvedSources: normalizeResolvedSources(o.resolvedSources),
  };
}

export function normalizeAramaConceptMatches(raw: unknown): AramaConceptMatch[] {
  if (!Array.isArray(raw)) return [];
  const out: AramaConceptMatch[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const conceptId = asString(o.conceptId).trim();
    if (!conceptId) continue;
    const kbd = (Array.isArray(o.kbd) ? o.kbd : [])
      .map((m) => normalizeConceptMember(m, 'KBD'))
      .filter((m): m is AramaConceptMember => m !== null);
    const ady = (Array.isArray(o.ady) ? o.ady : [])
      .map((m) => normalizeConceptMember(m, 'ADY'))
      .filter((m): m is AramaConceptMember => m !== null);
    const common = (Array.isArray(o.common) ? o.common : [])
      .map((m) => normalizeConceptMember(m, 'COMMON'))
      .filter((m): m is AramaConceptMember => m !== null);
    const uniqueIds = new Set([...kbd, ...ady, ...common].map((m) => m.id));
    const reportedUnique = typeof o.uniqueLexemeCount === 'number' ? o.uniqueLexemeCount : uniqueIds.size;
    out.push({
      conceptId,
      labelTr: asString(o.labelTr),
      labelEn: asString(o.labelEn),
      labelRu: asString(o.labelRu),
      kbd,
      ady,
      common,
      uniqueLexemeCount: Math.max(uniqueIds.size, reportedUnique),
      isPolysemous: o.isPolysemous === true,
    });
  }
  return out;
}

/**
 * Strictly filters by attested dialect identity — NEVER synthesizes missing forms.
 */
export function filterAramaResultsByDialect(
  results: AramaLexemeResult[],
  filter: AramaDialectFilter,
): AramaLexemeResult[] {
  if (filter === 'all') return results;
  if (filter === 'adyghe') return results.filter((r) => r.dialect === 'ADY' || r.dialect === 'COMMON');
  return results.filter((r) => r.dialect === 'KBD' || r.dialect === 'COMMON');
}

export function formatConfidenceLabel(
  confidence?: AramaConfidence,
): { label: string; color: 'jade' | 'amber' | 'gray' } | null {
  if (confidence === 'high') return { label: 'Yüksek güven', color: 'jade' };
  if (confidence === 'medium') return { label: 'Orta güven', color: 'amber' };
  if (confidence === 'low') return { label: 'Düşük güven', color: 'gray' };
  return null;
}

export function formatDialectBadge(dialect: AramaDialect): { label: string; color: 'blue' | 'green' | 'indigo' } {
  if (dialect === 'ADY') return { label: 'ADY', color: 'blue' };
  if (dialect === 'KBD') return { label: 'KBD', color: 'green' };
  return { label: 'COMMON', color: 'indigo' };
}
