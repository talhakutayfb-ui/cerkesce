export type ConceptMemberProvenance = 'direct' | 'cross_dialect_verified' | 'synthetic';

export interface ConceptMemberLexeme {
  id: string;
  form: string;
  dialect: 'ADY' | 'KBD' | 'COMMON';
  partOfSpeech: string;
  ipa?: string;
  wordFamilyId?: string;
  rootIds?: string[];
  etymologyType?: string;
  translations: { tr: string[]; en: string[]; ru: string[]; ar: string[] };
  dialectVariants?: { adyghe?: string; kabardian?: string };
  provenance?: ConceptMemberProvenance;
  sourceLexemeId?: string;
}

export interface ConceptTranslationGroup {
  conceptId: string;
  canonicalTr?: string;
  titleCircassian: string;
  titleTr: string;
  subtitleEn: string;
  subtitleRu: string;
  adyLexemes: ConceptMemberLexeme[];
  kbdLexemes: ConceptMemberLexeme[];
  commonLexemes: ConceptMemberLexeme[];
  totalCount: number;
  uniqueLexemeCount?: number;
  hasBothDialects: boolean;
  isBroadBucket: boolean;
  searchBlob: string;
}

export type OriginFilter = 'ALL' | 'native' | 'loan' | 'loan_compound' | 'compound' | 'derived' | 'other';
export type StructureFilter = 'ALL' | 'single' | 'multi';
export type DialectTab = 'ALL' | 'BOTH' | 'ADY' | 'KBD' | 'COMMON';

export const ORIGIN_OPTIONS: Array<{ id: OriginFilter; label: string; hint: string }> = [
  { id: 'ALL', label: 'Tümü', hint: 'Tüm köken türleri' },
  { id: 'native', label: 'Öz Çerkesce', hint: 'native' },
  { id: 'loan', label: 'Alıntı', hint: 'loanword, borrowed' },
  { id: 'loan_compound', label: 'Karma alıntı', hint: 'loan_compound' },
  { id: 'compound', label: 'Birleşik', hint: 'compound' },
  { id: 'derived', label: 'Türetilmiş', hint: 'derived' },
  { id: 'other', label: 'Ek', hint: 'ek kayıtları (affix)' },
];

export function getVisibleOriginOptions(
  originCounts: Record<OriginFilter, number>,
): Array<{ id: OriginFilter; label: string; hint: string }> {
  return ORIGIN_OPTIONS.filter((opt) => opt.id !== 'other' || originCounts.other > 0);
}

export function matchesOriginFilter(etymologyType: string | undefined, filter: OriginFilter): boolean {
  if (filter === 'ALL') return true;
  const norm = (etymologyType || '').trim().toLowerCase();
  if (filter === 'native') return norm === 'native';
  if (filter === 'loan') return norm === 'loanword' || norm === 'borrowed';
  if (filter === 'loan_compound') return norm === 'loan_compound';
  if (filter === 'compound') return norm === 'compound';
  if (filter === 'derived') return norm === 'derived';
  return (
    norm !== 'native' &&
    norm !== 'loanword' &&
    norm !== 'borrowed' &&
    norm !== 'loan_compound' &&
    norm !== 'compound' &&
    norm !== 'derived'
  );
}

export function isMultiWordLexeme(lex: Pick<ConceptMemberLexeme, 'form' | 'partOfSpeech'>): boolean {
  if ((lex.partOfSpeech || '').trim().toLowerCase() === 'phrase') return true;
  return /\s+/.test((lex.form || '').trim());
}

export function matchesStructureFilter(
  lex: Pick<ConceptMemberLexeme, 'form' | 'partOfSpeech'>,
  filter: StructureFilter,
): boolean {
  if (filter === 'ALL') return true;
  const multi = isMultiWordLexeme(lex);
  return filter === 'multi' ? multi : !multi;
}

export function isNonWordOrigin(etymologyType?: string): boolean {
  const norm = (etymologyType || '').trim().toLowerCase();
  return norm === 'affix' || norm === 'unknown';
}

export function isVerifiedDialectMember(
  lex: ConceptMemberLexeme,
  targetDialect: 'ADY' | 'KBD',
): boolean {
  if (lex.provenance === 'synthetic') return false;
  if (lex.provenance === 'direct' || lex.provenance === 'cross_dialect_verified') return true;
  const suffix = targetDialect === 'ADY' ? '-ady' : '-kbd';
  return !lex.id.endsWith(suffix) && !new RegExp(`-(?:ady|kbd)-\\d+$`).test(lex.id);
}

export function computeUniqueLexemeCount(
  adyLexemes: readonly ConceptMemberLexeme[],
  kbdLexemes: readonly ConceptMemberLexeme[],
  commonLexemes: readonly ConceptMemberLexeme[],
): number {
  const uniqueIds = new Set<string>();
  for (const lex of adyLexemes) {
    uniqueIds.add(lex.sourceLexemeId ?? lex.id.replace(/-(?:ady|kbd)(?:-\d+)?$/, ''));
  }
  for (const lex of kbdLexemes) {
    uniqueIds.add(lex.sourceLexemeId ?? lex.id.replace(/-(?:ady|kbd)(?:-\d+)?$/, ''));
  }
  for (const lex of commonLexemes) {
    uniqueIds.add(lex.sourceLexemeId ?? lex.id.replace(/-(?:ady|kbd)(?:-\d+)?$/, ''));
  }
  return uniqueIds.size;
}

export function computeHasBothDialects(
  adyLexemes: readonly ConceptMemberLexeme[],
  kbdLexemes: readonly ConceptMemberLexeme[],
  _commonLexemes: readonly ConceptMemberLexeme[],
): boolean {
  const hasVerifiedAdy = adyLexemes.some((l) => isVerifiedDialectMember(l, 'ADY'));
  if (!hasVerifiedAdy) return false;
  return kbdLexemes.some((l) => isVerifiedDialectMember(l, 'KBD'));
}

export function matchesDialectTab(group: ConceptTranslationGroup, tab: DialectTab): boolean {
  if (tab === 'ALL') return true;
  if (tab === 'BOTH') return group.hasBothDialects;
  if (tab === 'ADY') return group.adyLexemes.length > 0;
  if (tab === 'KBD') return group.kbdLexemes.length > 0;
  return group.commonLexemes.length > 0;
}

export function isSkewedOrBroadGroup(
  group: Pick<ConceptTranslationGroup, 'adyLexemes' | 'kbdLexemes' | 'commonLexemes' | 'totalCount' | 'isBroadBucket'>,
): boolean {
  if (group.isBroadBucket) return true;
  const total = group.totalCount || (group.adyLexemes.length + group.kbdLexemes.length + group.commonLexemes.length);
  if (total < 20) return false;
  const verifiedAdy = group.adyLexemes.filter((l) => isVerifiedDialectMember(l, 'ADY')).length;
  const verifiedKbd = group.kbdLexemes.filter((l) => isVerifiedDialectMember(l, 'KBD')).length;
  return Math.max(verifiedAdy, verifiedKbd) / Math.max(1, Math.min(verifiedAdy, verifiedKbd)) >= 6;
}

export function computeHarmonicRichness(
  group: Pick<ConceptTranslationGroup, 'adyLexemes' | 'kbdLexemes' | 'commonLexemes'>,
): { harmonic: number; minVerified: number; verifiedAdy: number; verifiedKbd: number } {
  const verifiedAdy = group.adyLexemes.filter((l) => isVerifiedDialectMember(l, 'ADY')).length;
  const verifiedKbd = group.kbdLexemes.filter((l) => isVerifiedDialectMember(l, 'KBD')).length;
  const commonCount = group.commonLexemes.length;
  const effAdy = verifiedAdy + commonCount;
  const effKbd = verifiedKbd + commonCount;
  if (effAdy === 0 || effKbd === 0) {
    return { harmonic: 0, minVerified: 0, verifiedAdy, verifiedKbd };
  }
  return {
    harmonic: (2 * effAdy * effKbd) / (effAdy + effKbd),
    minVerified: Math.min(effAdy, effKbd),
    verifiedAdy,
    verifiedKbd,
  };
}

export function compareConceptsByRichest(a: ConceptTranslationGroup, b: ConceptTranslationGroup): number {
  const aDemoted = isSkewedOrBroadGroup(a);
  const bDemoted = isSkewedOrBroadGroup(b);
  if (aDemoted !== bDemoted) return Number(aDemoted) - Number(bDemoted);
  if (b.hasBothDialects !== a.hasBothDialects) return Number(b.hasBothDialects) - Number(a.hasBothDialects);

  const aScore = computeHarmonicRichness(a);
  const bScore = computeHarmonicRichness(b);
  if (bScore.harmonic !== aScore.harmonic) return bScore.harmonic - aScore.harmonic;
  if (bScore.minVerified !== aScore.minVerified) return bScore.minVerified - aScore.minVerified;

  const aUnique = a.uniqueLexemeCount ?? computeUniqueLexemeCount(a.adyLexemes, a.kbdLexemes, a.commonLexemes);
  const bUnique = b.uniqueLexemeCount ?? computeUniqueLexemeCount(b.adyLexemes, b.kbdLexemes, b.commonLexemes);
  if (bUnique !== aUnique) return bUnique - aUnique;
  if (b.totalCount !== a.totalCount) return b.totalCount - a.totalCount;
  return a.titleTr.localeCompare(b.titleTr, 'tr');
}

const PARSER_ARTIFACT_RE =
  /(?:имасд\.|лъым\.|каузатив\s+к|прич\.\s*>|зап\.-адыг\.|conjunction\s+definitions:|:\s*см\.?$|^\d+\.\s+[а-яё]+$)/i;
const DIALECT_NOISE_TAG_RE =
  /\s*\((?:Batı\s+(?:Adıgece|Çerkesçesi)|Doğu\s+Çerkesçesi|Adı?gece|West\s+Circassian|East\s+Circassian)\)/gi;

function hasUnbalancedDelimiter(text: string): boolean {
  let parens = 0;
  for (const ch of text) {
    if (ch === '(') parens += 1;
    else if (ch === ')') parens -= 1;
    if (parens < 0) return true;
  }
  if (parens !== 0) return true;
  const openGuillemet = (text.match(/«/g) || []).length;
  const closeGuillemet = (text.match(/»/g) || []).length;
  return openGuillemet !== closeGuillemet;
}

export function sanitizeConceptGlosses(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of values) {
    const cleaned = String(raw || '').replace(DIALECT_NOISE_TAG_RE, '').trim();
    if (!cleaned) continue;
    if (PARSER_ARTIFACT_RE.test(cleaned)) continue;
    if (hasUnbalancedDelimiter(cleaned)) continue;
    const key = cleaned.toLocaleLowerCase('tr');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
  }
  return out;
}

export function scoreConceptSearchMatch(group: ConceptTranslationGroup, rawQuery: string): number {
  const q = rawQuery.trim().toLocaleLowerCase('tr');
  if (!q) return 1;
  if (!group.searchBlob.includes(q)) return 0;

  if (group.conceptId.toLocaleLowerCase('tr') === q) return 1000;
  if (group.canonicalTr && group.canonicalTr.trim().toLocaleLowerCase('tr') === q) return 960;
  if (group.titleTr.trim().toLocaleLowerCase('tr') === q) return 940;

  const titleTrParts = group.titleTr.split(/[,;]/).map((s) => s.trim().toLocaleLowerCase('tr'));
  if (titleTrParts[0] === q) return 900;
  if (titleTrParts.includes(q)) return 850;

  const allLexemes = [...group.adyLexemes, ...group.kbdLexemes, ...group.commonLexemes];
  const qRu = rawQuery.trim().toLocaleLowerCase('ru');
  if (allLexemes.some((l) => l.form.toLocaleLowerCase('ru') === qRu)) return 800;

  const enParts = group.subtitleEn.split(/[,;]/).map((s) => s.trim().toLocaleLowerCase('tr'));
  const ruParts = group.subtitleRu.split(/[,;]/).map((s) => s.trim().toLocaleLowerCase('ru'));
  if (enParts.includes(q) || ruParts.includes(qRu)) return 750;

  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const wordRe = new RegExp(`(?:^|[\\s,;()«»"'])${escaped}(?:$|[\\s,;()«»"'])`, 'i');

  if (wordRe.test(group.titleTr) || wordRe.test(group.subtitleEn) || wordRe.test(group.subtitleRu)) {
    return 500;
  }

  for (const lex of allLexemes) {
    for (const arr of [lex.translations.tr, lex.translations.en, lex.translations.ru]) {
      for (const item of arr) {
        const lower = item.trim().toLocaleLowerCase('tr');
        if (lower === q) return 400;
        if (wordRe.test(lower)) return 250;
      }
    }
  }

  if (group.conceptId.toLocaleLowerCase('tr').includes(q)) return 150;
  if (allLexemes.some((l) => l.form.toLocaleLowerCase('ru').includes(qRu))) return 120;

  return 20;
}

function rebuildProjectedGroup(
  group: ConceptTranslationGroup,
  adyLexemes: ConceptMemberLexeme[],
  kbdLexemes: ConceptMemberLexeme[],
  commonLexemes: ConceptMemberLexeme[],
): ConceptTranslationGroup | null {
  if (adyLexemes.length === 0 && kbdLexemes.length === 0 && commonLexemes.length === 0) {
    return null;
  }

  const totalCount = adyLexemes.length + kbdLexemes.length + commonLexemes.length;
  const uniqueLexemeCount = computeUniqueLexemeCount(adyLexemes, kbdLexemes, commonLexemes);
  const hasBothDialects = computeHasBothDialects(adyLexemes, kbdLexemes, commonLexemes);
  const allLexemes = [...adyLexemes, ...kbdLexemes, ...commonLexemes];
  const allForms = allLexemes.map((l) => l.form);
  const matchingFormSet = new Set(allForms);

  const existingTitleForms = group.titleCircassian
    .split(' • ')
    .map((s) => s.trim())
    .filter((s) => matchingFormSet.has(s));
  const fallbackForms = Array.from(new Set(allForms)).slice(0, 3);
  const titleCircassian = (existingTitleForms.length > 0 ? existingTitleForms : fallbackForms).slice(0, 3).join(' • ')
    || group.titleCircassian;

  const filteredTr = sanitizeConceptGlosses(allLexemes.flatMap((l) => l.translations.tr));
  const filteredEn = sanitizeConceptGlosses(allLexemes.flatMap((l) => l.translations.en));
  const filteredRu = sanitizeConceptGlosses(allLexemes.flatMap((l) => l.translations.ru));

  const cleanTr = filteredTr.filter((t) => !/\d/.test(t));
  const rawList = cleanTr.length > 0 ? cleanTr : filteredTr;
  const trCandidates =
    group.canonicalTr && group.canonicalTr !== group.conceptId
      ? [
          group.canonicalTr,
          ...rawList.filter((t) => t.toLocaleLowerCase('tr') !== group.canonicalTr!.toLocaleLowerCase('tr')),
        ]
      : rawList;
  const titleTr = trCandidates.slice(0, 3).join(', ')
    || filteredEn.slice(0, 2).join(', ')
    || group.titleTr;
  const subtitleEn = filteredEn.slice(0, 3).join(', ');
  const subtitleRu = filteredRu.slice(0, 3).join(', ');

  const searchBlob = [
    group.conceptId,
    ...allLexemes.flatMap((l) => l.translations.tr),
    ...allLexemes.flatMap((l) => l.translations.en),
    ...allLexemes.flatMap((l) => l.translations.ru),
    ...allForms,
  ].join(' ').toLowerCase();

  return {
    ...group,
    titleCircassian,
    titleTr,
    subtitleEn,
    subtitleRu,
    adyLexemes,
    kbdLexemes,
    commonLexemes,
    totalCount,
    uniqueLexemeCount,
    hasBothDialects,
    isBroadBucket: uniqueLexemeCount > 50,
    searchBlob,
  };
}

export function projectConceptGroupByOrigin(
  group: ConceptTranslationGroup,
  originFilter: OriginFilter,
): ConceptTranslationGroup | null {
  if (originFilter === 'ALL') {
    const totalCount = group.adyLexemes.length + group.kbdLexemes.length + group.commonLexemes.length;
    const hasBothDialects = computeHasBothDialects(group.adyLexemes, group.kbdLexemes, group.commonLexemes);
    const uniqueLexemeCount = group.uniqueLexemeCount ?? computeUniqueLexemeCount(group.adyLexemes, group.kbdLexemes, group.commonLexemes);
    if (
      hasBothDialects === group.hasBothDialects &&
      group.uniqueLexemeCount === uniqueLexemeCount &&
      group.totalCount === totalCount
    ) {
      return group;
    }
    return { ...group, totalCount, hasBothDialects, uniqueLexemeCount };
  }

  const adyLexemes = group.adyLexemes.filter((l) => matchesOriginFilter(l.etymologyType, originFilter));
  const kbdLexemes = group.kbdLexemes.filter((l) => matchesOriginFilter(l.etymologyType, originFilter));
  const commonLexemes = group.commonLexemes.filter((l) => matchesOriginFilter(l.etymologyType, originFilter));

  return rebuildProjectedGroup(group, adyLexemes, kbdLexemes, commonLexemes);
}

export function projectConceptGroupByStructure(
  group: ConceptTranslationGroup,
  structureFilter: StructureFilter,
): ConceptTranslationGroup | null {
  if (structureFilter === 'ALL') return group;

  const adyLexemes = group.adyLexemes.filter((l) => matchesStructureFilter(l, structureFilter));
  const kbdLexemes = group.kbdLexemes.filter((l) => matchesStructureFilter(l, structureFilter));
  const commonLexemes = group.commonLexemes.filter((l) => matchesStructureFilter(l, structureFilter));

  return rebuildProjectedGroup(group, adyLexemes, kbdLexemes, commonLexemes);
}
