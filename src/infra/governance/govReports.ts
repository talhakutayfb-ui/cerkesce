import fs from 'fs';
import path from 'path';

/**
 * ADR-GOV-016 — Linguistic Governance Center rapor yükleyici.
 *
 * RULE-01: UI yalnızca scripts/report-governance.mjs'nin ürettiği JSON'u
 * okur; denetim iş kuralları burada değil script'tedir.
 * RULE-03: Her rapor generatedAt taşır; eksik rapor null döner (uydurma yok).
 */

export interface HealthFill {
  wordFamilyEmpty: number;
  wordFamilyFillPct: number;
  rootEmpty: number;
  rootFillPct: number;
  arabicEmpty: number;
  arabicFillPct: number;
  ipaEmpty: number;
  conceptEmpty: number;
  conceptFillPct: number;
  withExamples: number;
  exampleCoveragePct: number;
}

export interface HealthReport {
  generatedAt: string;
  lexemes: number;
  roots: number;
  wordFamilies: number;
  duplicateIds: number;
  brokenRootRefs: number;
  brokenWordFamilyRefs: number;
  posEmpty: number;
  fill: HealthFill;
}

export interface OrphanRoot {
  id: string;
  form: string | null;
  primaryMeaning: string | null;
}

export interface RootsAuditReport {
  generatedAt: string;
  rootIdMissing: number;
  rootIdsMissing: number;
  rootIdMissingWhenRootIdsPresent: number;
  rootIdMismatch: number;
  brokenRootRefs: number;
  unusedRoots: number;
  orphanRoots: OrphanRoot[];
  unusedWordFamilies: number;
  orphanWordFamilies: OrphanWordFamily[];
  rootIdMissingSamples: string[];
}

export interface OrphanWordFamily {
  id: string;
  rootForm: string | null;
}

export interface LegacyRecordSample {
  id: string;
  conceptId: string | null;
  conceptIds: string[];
}

export interface WfDanglingSample {
  wfId: string;
  dangling: string[];
}

export interface ConceptsAuditReport {
  generatedAt: string;
  emptyConceptIds: number;
  legacyConceptIdRecords: number;
  legacyConceptIdValues: number;
  conceptIdMismatch: number;
  conceptFieldMismatch: number;
  wfDanglingConceptRefs: number;
  wfDanglingConceptValues: number;
  emptyConceptSamples: string[];
  legacyRecordSamples: LegacyRecordSample[];
  wfDanglingSamples: WfDanglingSample[];
}

export interface TranslationSample {
  id: string;
  value: string;
  hits?: string[];
}

export interface TranslationsAuditReport {
  generatedAt: string;
  trCyrillic: number;
  trArabic: number;
  enCyrillic: number;
  enArabic: number;
  ruLatinWords: number;
  /** A: TR alanında İngilizce kelime var, Türkçe karakter/Kiril yok */
  trEnglishFull: number;
  /** B: TR alanında İngilizce kelime var, Türkçe karakter veya Kiril de var (karma) */
  trEnglishMixed: number;
  trEqualsEn: number;
  trEmpty: number;
  enEmpty: number;
  arEmpty: number;
  ruEmpty: number;
  samples: {
    trCyrillic: TranslationSample[];
    trArabic: TranslationSample[];
    enCyrillic: TranslationSample[];
    enArabic: TranslationSample[];
    ruLatinWords: TranslationSample[];
    trEnglishFull: TranslationSample[];
    trEnglishMixed: TranslationSample[];
    trEqualsEn: TranslationSample[];
  };
}

export interface PosDuplicateGroup {
  form: string;
  ids: string[];
}

export interface PosAuditReport {
  generatedAt: string;
  posDistribution: Record<string, number>;
  posEmpty: number;
  invalidPos: number;
  posMismatch: number;
  formDuplicateGroups: number;
  formDuplicateRecords: number;
  duplicateGroups: PosDuplicateGroup[];
}

export interface ApazhevSample {
  id: string;
  form: string;
}

export interface MultiDialectSample {
  form: string;
  conceptId?: string;
  dialects: string[];
  ids?: string[];
}

export interface HomonymDialectEntry {
  id: string;
  dialect: string;
  conceptId: string;
}

export interface HomonymDialectSample {
  form: string;
  entries: HomonymDialectEntry[];
}

export interface DialectAuditReport {
  generatedAt: string;
  dialectDistribution: Record<string, number>;
  invalidDialect: number;
  apazhevMarked: number;
  apazhevAdy: number;
  apazhevSamples: ApazhevSample[];
  multiDialectForms: number;
  crossDialectPairs: Record<string, number>;
  multiDialectSamples: MultiDialectSample[];
  homonymCrossDialectForms?: number;
  homonymSamples?: HomonymDialectSample[];
}

/** Rapor dosyasını okur; yoksa/hatalıysa null döner. */
export function loadGovReport<T>(name: string): T | null {
  try {
    const file = path.join(process.cwd(), 'public', 'admin-reports', name);
    const raw = fs.readFileSync(file, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/** ISO zaman damgasını Türkçe kısa gösterime çevirir. */
export function formatGeneratedAt(iso: string): string {
  try {
    return new Date(iso).toLocaleString('tr-TR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

/**
 * ADR-GOV-016 — Seçenek D: Bayatlık göstergesi.
 *
 * lexemes.json dosyasının değiştirilme zamanı raporun generatedAt'inden
 * yeniyse rapor bayattır. Bu yalnızca bir UYARI üretir; hesap yapılmaz
 * (RULE-05) ve ekran yine salt okunurdur.
 */
export function isGovReportStale(report: { generatedAt: string }): boolean {
  try {
    const lexemesFile = path.join(
      process.cwd(), 'public', 'data', 'linguistic', 'lexemes.json',
    );
    const lexMtime = fs.statSync(lexemesFile).mtimeMs;
    const generated = Date.parse(report.generatedAt);
    if (!Number.isFinite(generated)) return false;
    // 1 sn tolerans: aynı anda üretilen rapor ile yazım çakışması
    return lexMtime > generated + 1000;
  } catch {
    return false;
  }
}

// ===========================================================================
// AG-DICT-DATA-HEALTH-032 — DataHealthV2 Sözleşmesi (schemaVersion: data-health-v2)
// ===========================================================================

export type DialectFilterKey = 'ALL' | 'ADY' | 'KBD' | 'COMMON';

export interface FieldFillMetric {
  filled: number;
  absent: number;
  empty: number;
  totalMissing: number;
  fillPct: number;
}

export interface DialectHealthSlice {
  dialect: DialectFilterKey;
  lexemes: number;
  brokenRefs: number;
  fill: {
    root: FieldFillMetric;
    wordFamily: FieldFillMetric;
    concept: FieldFillMetric;
    tr: FieldFillMetric;
    en: FieldFillMetric;
    ru: FieldFillMetric;
    ar: FieldFillMetric;
    examples: FieldFillMetric;
    ipa: FieldFillMetric;
  };
}

export interface DataHealthStructuralIntegrity {
  duplicateLexemeIds: number;
  brokenRootRefs: number;
  brokenWordFamilyRefs: number;
  brokenConceptRefs: number;
  brokenMorphemeRefs: number;
  duplicateMorphemeIds: number;
  invalidDerivationLinks: number;
  totalStructuralErrors: number;
  emptyRootLinksNotAnError: number;
  emptyWordFamilyLinksNotAnError: number;
}

export interface M3InventoryHealth {
  v1FrozenCount: number | null;
  v2Total: number;
  v2Confirmed: number;
  v2Proposed: number;
  v2Hold: number;
  v2AdygheScope: number;
  v2BothScope: number;
  v2KabardianScope: number;
  v2UnspecifiedScope: number;
  v2AdygheEquivalents: number;
  liveIntegrationStatus: 'NO-GO';
}

export interface AdyEvidence031Health {
  available: boolean;
  taskId: 'AG-DICT-ADY-MORPH-EVIDENCE-031';
  lastVerifiedDate: string | null;
  candidates453Total: number | null;
  explicit104Total: number | null;
  confirmedNewAdygheMorphemes: number | null;
  duplicateMatches453: number | null;
  duplicateMatches104: number | null;
  proposedCount: number | null;
  reviewCount: number | null;
  holdCount: number | null;
  uniqueOpenDecisionKeys?: number | null;
  homonymConflictsCount: number | null;
  falsePositives453: number | null;
}

export interface DataHealthEvidenceStatus {
  lexemeSourceAttestation: {
    attested: number;
    unattested: number;
    attestationPct: number;
    disclaimer: string;
  };
  canonicalMorphemeLinkedLexemes: number;
  m3Inventory: M3InventoryHealth;
  adyEvidence031: AdyEvidence031Health;
  /** Küresel 48k+ kaynak çelişki defteri yoksa null (asla 0 olarak gösterilmez). */
  globalSourceConflictLedger: number | null;
  lastVerificationDate: string | null;
}

export interface DataHealthV3SourceTraceability {
  lexemesWithSources: number;
  lexemesWithSourcesPct: number;
  lexemesWithDerivationSource: number;
  lexemesWithDerivationSourcePct: number;
  lexemesWithExamples: number;
  lexemesWithExamplesSource: number;
  totalExamples: number;
  examplesWithSource: number;
  relatedConceptsLiveEdges: number;
  taxonomyV2Edges: number | null;
}

export interface DataHealthV3EvidenceLevels {
  sourceAttestation: {
    count: number;
    pct: number;
    label: string;
  };
  morphologicalEvidence: {
    morphemeLinkedLexemes: number;
    derivationRootLinkedLexemes: number;
    m3V2Confirmed: number;
  };
  multilingualFill: {
    enPct: number;
    ruPct: number;
    arPct: number;
    examplesPct: number;
    disclaimer: string;
  };
}

export interface DataHealthV3ReviewHoldSummary {
  m3V2Proposed: number;
  m3V2Hold: number;
  ady031UniqueOpenKeys: number | null;
  emptyRootLinks: number;
  emptyWordFamilyLinks: number;
  emptyExamples: number;
  emptyTranslations: {
    en: number;
    ru: number;
    ar: number;
  };
  placeholderDerivationRootsWithEmptyRootId: number;
}

export interface DataHealthV3M3SafetyStatus {
  v1FrozenCount: number | null;
  v2Total: number;
  v2Confirmed: number;
  v2Proposed: number;
  v2Hold: number;
  v1V2DeltaCount: number | null;
  liveIntegrationStatus: 'NO-GO';
  brokenDerivationMorphemeRefs: number;
  invalidDerivationLinks: number;
  inflectionHandlerAuditGuarded: boolean;
  v2BuilderWriteProtected: boolean;
}

export interface DataHealthV3Governance {
  version: 'v3';
  sourceTraceability: DataHealthV3SourceTraceability;
  evidenceLevels: DataHealthV3EvidenceLevels;
  reviewHoldSummary: DataHealthV3ReviewHoldSummary;
  m3SafetyStatus: DataHealthV3M3SafetyStatus;
}

export interface DataHealthV2Report {
  schemaVersion: 'data-health-v2';
  generatedAt: string;
  gitCommit: string | null;
  lexemes: number;
  roots: number;
  wordFamilies: number;
  activeConcepts: number;
  otherOrInvalidDialectCount: number;
  structuralIntegrity: DataHealthStructuralIntegrity;
  byDialect: Record<DialectFilterKey, DialectHealthSlice>;
  evidence: DataHealthEvidenceStatus;
  v3Governance?: DataHealthV3Governance;
}

function isFiniteNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function isValidPct(v: unknown): boolean {
  return isFiniteNum(v) && v >= 0 && v <= 100;
}

function isValidFieldMetric(m: unknown): m is FieldFillMetric {
  if (!m || typeof m !== 'object') return false;
  const x = m as Record<string, unknown>;
  return (
    isFiniteNum(x.filled) &&
    isFiniteNum(x.absent) &&
    isFiniteNum(x.empty) &&
    isFiniteNum(x.totalMissing) &&
    isValidPct(x.fillPct)
  );
}

/** Runtime type guard: eksik/bozuk data-health.json dosyalarını güvenle reddeder. */
export function isValidDataHealthV2Report(data: unknown): data is DataHealthV2Report {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  if (d.schemaVersion !== 'data-health-v2') return false;
  if (typeof d.generatedAt !== 'string' || !Number.isFinite(Date.parse(d.generatedAt))) return false;
  if (d.gitCommit !== null && typeof d.gitCommit !== 'string') return false;
  if (!isFiniteNum(d.lexemes) || !isFiniteNum(d.roots) || !isFiniteNum(d.wordFamilies)) return false;

  const si = d.structuralIntegrity as Record<string, unknown> | undefined;
  if (!si || typeof si !== 'object') return false;
  for (const key of [
    'duplicateLexemeIds',
    'brokenRootRefs',
    'brokenWordFamilyRefs',
    'brokenConceptRefs',
    'brokenMorphemeRefs',
    'duplicateMorphemeIds',
    'invalidDerivationLinks',
    'totalStructuralErrors',
    'emptyRootLinksNotAnError',
    'emptyWordFamilyLinksNotAnError',
  ]) {
    if (!isFiniteNum(si[key])) return false;
  }

  const byDialect = d.byDialect as Record<string, unknown> | undefined;
  if (!byDialect || typeof byDialect !== 'object') return false;
  if ('ADG' in byDialect) return false;
  for (const dk of ['ALL', 'ADY', 'KBD', 'COMMON'] as const) {
    const slice = byDialect[dk] as Record<string, unknown> | undefined;
    if (!slice || typeof slice !== 'object' || !isFiniteNum(slice.lexemes) || !isFiniteNum(slice.brokenRefs)) {
      return false;
    }
    const fill = slice.fill as Record<string, unknown> | undefined;
    if (!fill || typeof fill !== 'object') return false;
    for (const fk of ['root', 'wordFamily', 'concept', 'tr', 'en', 'ru', 'ar', 'examples', 'ipa'] as const) {
      if (!isValidFieldMetric(fill[fk])) return false;
    }
  }

  const ev = d.evidence as Record<string, unknown> | undefined;
  if (!ev || typeof ev !== 'object') return false;
  const att = ev.lexemeSourceAttestation as Record<string, unknown> | undefined;
  if (!att || !isFiniteNum(att.attested) || !isFiniteNum(att.unattested) || !isValidPct(att.attestationPct)) {
    return false;
  }
  const m3 = ev.m3Inventory as Record<string, unknown> | undefined;
  if (!m3 || !isFiniteNum(m3.v2Total) || m3.liveIntegrationStatus !== 'NO-GO') return false;
  const e031 = ev.adyEvidence031 as Record<string, unknown> | undefined;
  if (!e031 || typeof e031.available !== 'boolean') return false;
  return true;
}

function isNullableFiniteNum(v: unknown): boolean {
  return v === null || isFiniteNum(v);
}

/** WP 057: Geriye dönük uyumlu Data Health V3 yönetişim katmanı doğrulaması. */
export function isValidDataHealthV3Report(
  data: unknown,
): data is DataHealthV2Report & { v3Governance: DataHealthV3Governance } {
  if (!isValidDataHealthV2Report(data)) return false;
  const v3 = (data as unknown as Record<string, unknown>).v3Governance as Record<string, unknown> | undefined;
  if (!v3 || typeof v3 !== 'object' || v3.version !== 'v3') return false;

  const st = v3.sourceTraceability as Record<string, unknown> | undefined;
  if (
    !st ||
    !isFiniteNum(st.lexemesWithSources) ||
    !isValidPct(st.lexemesWithSourcesPct) ||
    !isFiniteNum(st.lexemesWithDerivationSource) ||
    !isValidPct(st.lexemesWithDerivationSourcePct) ||
    !isFiniteNum(st.lexemesWithExamples) ||
    !isFiniteNum(st.lexemesWithExamplesSource) ||
    !isFiniteNum(st.totalExamples) ||
    !isFiniteNum(st.examplesWithSource) ||
    !isFiniteNum(st.relatedConceptsLiveEdges) ||
    !isNullableFiniteNum(st.taxonomyV2Edges)
  ) {
    return false;
  }

  const el = v3.evidenceLevels as Record<string, unknown> | undefined;
  const sa = el?.sourceAttestation as Record<string, unknown> | undefined;
  const me = el?.morphologicalEvidence as Record<string, unknown> | undefined;
  const mf = el?.multilingualFill as Record<string, unknown> | undefined;
  if (
    !sa || !isFiniteNum(sa.count) || !isValidPct(sa.pct) || typeof sa.label !== 'string' ||
    !me || !isFiniteNum(me.morphemeLinkedLexemes) || !isFiniteNum(me.derivationRootLinkedLexemes) || !isFiniteNum(me.m3V2Confirmed) ||
    !mf || !isValidPct(mf.enPct) || !isValidPct(mf.ruPct) || !isValidPct(mf.arPct) || !isValidPct(mf.examplesPct) || typeof mf.disclaimer !== 'string'
  ) {
    return false;
  }

  const rh = v3.reviewHoldSummary as Record<string, unknown> | undefined;
  const et = rh?.emptyTranslations as Record<string, unknown> | undefined;
  if (
    !rh ||
    !isFiniteNum(rh.m3V2Proposed) ||
    !isFiniteNum(rh.m3V2Hold) ||
    !isNullableFiniteNum(rh.ady031UniqueOpenKeys) ||
    !isFiniteNum(rh.emptyRootLinks) ||
    !isFiniteNum(rh.emptyWordFamilyLinks) ||
    !isFiniteNum(rh.emptyExamples) ||
    !isFiniteNum(rh.placeholderDerivationRootsWithEmptyRootId) ||
    !et || !isFiniteNum(et.en) || !isFiniteNum(et.ru) || !isFiniteNum(et.ar)
  ) {
    return false;
  }

  const m3s = v3.m3SafetyStatus as Record<string, unknown> | undefined;
  if (
    !m3s ||
    !isNullableFiniteNum(m3s.v1FrozenCount) ||
    !isFiniteNum(m3s.v2Total) ||
    !isFiniteNum(m3s.v2Confirmed) ||
    !isFiniteNum(m3s.v2Proposed) ||
    !isFiniteNum(m3s.v2Hold) ||
    !isNullableFiniteNum(m3s.v1V2DeltaCount) ||
    m3s.liveIntegrationStatus !== 'NO-GO' ||
    !isFiniteNum(m3s.brokenDerivationMorphemeRefs) ||
    !isFiniteNum(m3s.invalidDerivationLinks) ||
    typeof m3s.inflectionHandlerAuditGuarded !== 'boolean' ||
    typeof m3s.v2BuilderWriteProtected !== 'boolean'
  ) {
    return false;
  }

  return true;
}

/** data-health.json dosyasını şema doğrulamasıyla okur; eksik veya geçersizse null döner. */
export function loadDataHealthV2Report(): {
  report: DataHealthV2Report | null;
  status: 'ok' | 'missing' | 'invalid';
} {
  try {
    const file = path.join(process.cwd(), 'public', 'admin-reports', 'data-health.json');
    if (!fs.existsSync(file)) return { report: null, status: 'missing' };
    const raw = fs.readFileSync(file, 'utf-8').replace(/^\uFEFF/, '');
    const parsed: unknown = JSON.parse(raw);
    if (!isValidDataHealthV2Report(parsed)) return { report: null, status: 'invalid' };
    return { report: parsed, status: 'ok' };
  } catch {
    return { report: null, status: 'invalid' };
  }
}

/**
 * data-health.json bayatlık denetimi.
 * Birim testleri deterministik olsun diye opsiyonel dataMtimesMs dizisi kabul eder.
 */
export function isDataHealthStale(
  report: { generatedAt: string },
  dataMtimesMs?: number[],
): boolean {
  try {
    const generated = Date.parse(report.generatedAt);
    if (!Number.isFinite(generated)) return false;
    if (Array.isArray(dataMtimesMs)) {
      if (dataMtimesMs.length === 0) return false;
      const latest = Math.max(...dataMtimesMs.filter((n) => Number.isFinite(n)));
      return latest > generated + 1000;
    }
    const lingDir = path.join(process.cwd(), 'public', 'data', 'linguistic');
    const tracked = [
      'lexemes.json',
      'roots.json',
      'word_families.json',
      'concepts.json',
      'morphemes_v2.json',
    ];
    let latest = 0;
    for (const fn of tracked) {
      const fp = path.join(lingDir, fn);
      if (fs.existsSync(fp)) {
        const m = fs.statSync(fp).mtimeMs;
        if (m > latest) latest = m;
      }
    }
    return latest > generated + 1000;
  } catch {
    return false;
  }
}
