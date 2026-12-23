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
  translations: { tr: string[]; en: string[]; ru: string[]; ar?: string[] };
  dialectVariants?: { adyghe?: string; kabardian?: string };
  provenance?: ConceptMemberProvenance;
  sourceLexemeId?: string;
  isLemma?: boolean;
  sourceCount?: number;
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
  searchBlob?: string;
}

export type OriginFilter = 'ALL' | 'native' | 'loan' | 'loan_compound' | 'compound' | 'derived' | 'other';
export type StructureFilter = 'ALL' | 'single' | 'multi';
export type PosFilter = 'ALL' | 'noun' | 'verb' | 'adj' | 'adv' | 'other';
export type DialectTab = 'ALL' | 'BOTH' | 'ADY' | 'KBD' | 'COMMON';

export const POS_OPTIONS: Array<{ id: PosFilter; label: string; hint: string }> = [
  { id: 'ALL', label: 'Tüm Türler', hint: 'Tüm sözcük türleri' },
  { id: 'noun', label: 'İsim', hint: 'noun' },
  { id: 'verb', label: 'Fiil', hint: 'verb' },
  { id: 'adj', label: 'Sıfat', hint: 'adj, adjective' },
  { id: 'adv', label: 'Zarf', hint: 'adv, adverb' },
  { id: 'other', label: 'Diğer', hint: 'ifade, zamir, sayı, ünlem, edat, bağlaç vb.' },
];

export function matchesPosFilter(partOfSpeech: string | undefined, filter: PosFilter): boolean {
  if (filter === 'ALL') return true;
  const norm = (partOfSpeech || '').trim().toLowerCase();
  if (filter === 'noun') return norm === 'noun';
  if (filter === 'verb') return norm === 'verb' || norm === 'transitive verb' || norm === 'intransitive verb';
  if (filter === 'adj') return norm === 'adj' || norm === 'adjective';
  if (filter === 'adv') return norm === 'adv' || norm === 'adverb';
  return (
    norm !== 'noun' &&
    norm !== 'verb' &&
    norm !== 'transitive verb' &&
    norm !== 'intransitive verb' &&
    norm !== 'adj' &&
    norm !== 'adjective' &&
    norm !== 'adv' &&
    norm !== 'adverb'
  );
}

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
  if (filter === 'native') return norm === 'native' || norm === 'inherited';
  if (filter === 'loan') return norm === 'loanword' || norm === 'borrowed';
  if (filter === 'loan_compound') return norm === 'loan_compound';
  if (filter === 'compound') return norm === 'compound';
  if (filter === 'derived') return norm === 'derived' || norm === 'affix';
  return (
    norm !== 'native' &&
    norm !== 'inherited' &&
    norm !== 'affix' &&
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
  const verifiedCommon = group.commonLexemes.filter((l) => l.provenance !== 'synthetic').length;
  const effAdy = verifiedAdy + verifiedCommon;
  const effKbd = verifiedKbd + verifiedCommon;
  return Math.max(effAdy, effKbd) / Math.max(1, Math.min(effAdy, effKbd)) >= 6;
}

export function computeHarmonicRichness(
  group: Pick<ConceptTranslationGroup, 'adyLexemes' | 'kbdLexemes' | 'commonLexemes'>,
): { harmonic: number; minVerified: number; verifiedAdy: number; verifiedKbd: number } {
  const verifiedAdy = group.adyLexemes.filter((l) => isVerifiedDialectMember(l, 'ADY')).length;
  const verifiedKbd = group.kbdLexemes.filter((l) => isVerifiedDialectMember(l, 'KBD')).length;
  const commonCount = group.commonLexemes.filter((l) => l.provenance !== 'synthetic').length;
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
  const conceptIdCmp = a.conceptId.localeCompare(b.conceptId, 'en');
  if (conceptIdCmp !== 0) return conceptIdCmp;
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

function splitTopLevelGlossTokens(raw: string): string[] {
  return String(raw || '')
    .split(/[,;](?![^()]*\))/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function buildConceptTitleTr(
  canonicalTr: string | undefined,
  conceptId: string,
  candidateGlosses: readonly string[],
  fallbackEn: readonly string[] = [],
  fallbackLabel = '',
  maxTokens = 3,
): string {
  const seen = new Set<string>();
  const out: string[] = [];

  const pushUnique = (token: string) => {
    const trimmed = token.trim();
    if (!trimmed) return;
    const key = trimmed.toLocaleLowerCase('tr');
    if (seen.has(key)) return;
    seen.add(key);
    out.push(trimmed);
  };

  if (canonicalTr && canonicalTr.trim() && canonicalTr.trim() !== conceptId) {
    for (const token of splitTopLevelGlossTokens(canonicalTr)) {
      pushUnique(token);
    }
  }

  for (const gloss of candidateGlosses) {
    if (out.length >= maxTokens) break;
    for (const token of splitTopLevelGlossTokens(gloss)) {
      if (out.length >= maxTokens) break;
      pushUnique(token);
    }
  }

  return out.join(', ') || fallbackEn.slice(0, 2).join(', ') || fallbackLabel;
}

export function selectTitleCircassianForms(
  lexemes: readonly ConceptMemberLexeme[],
  options?: { curatedWords?: readonly string[]; canonicalTr?: string; maxCount?: number },
): string[] {
  const maxCount = options?.maxCount ?? 3;
  if (maxCount <= 0) return [];

  const selected: string[] = [];
  const selectedKeys = new Set<string>();
  const eligibleFormKeys = new Set<string>();

  for (const lex of lexemes) {
    if (lex.provenance === 'synthetic' || isNonWordOrigin(lex.etymologyType)) continue;
    const trimmed = (lex.form || '').trim();
    if (trimmed) eligibleFormKeys.add(trimmed.toLocaleLowerCase('ru'));
  }

  if (options?.curatedWords?.length) {
    for (const raw of options.curatedWords) {
      if (selected.length >= maxCount) break;
      const trimmed = String(raw || '').trim();
      if (!trimmed) continue;
      const key = trimmed.toLocaleLowerCase('ru');
      if (selectedKeys.has(key)) continue;
      if (lexemes.length === 0 || eligibleFormKeys.has(key)) {
        selectedKeys.add(key);
        selected.push(trimmed);
      }
    }
  }

  if (selected.length >= maxCount || lexemes.length === 0) {
    return selected;
  }

  const canonicalTokens = new Set<string>();
  if (options?.canonicalTr) {
    for (const token of splitTopLevelGlossTokens(options.canonicalTr)) {
      canonicalTokens.add(token.toLocaleLowerCase('tr'));
    }
  }

  const bestByForm = new Map<string, { form: string; score: number }>();

  for (const lex of lexemes) {
    const form = (lex.form || '').trim();
    if (!form) continue;
    const key = form.toLocaleLowerCase('ru');
    if (selectedKeys.has(key)) continue;

    let score = 0;
    if (lex.provenance === 'synthetic' || isNonWordOrigin(lex.etymologyType)) {
      score = -1000;
    } else {
      const singleWord = !isMultiWordLexeme(lex);
      if (singleWord) score += 120;

      const srcCount = lex.sourceCount ?? 0;
      if (srcCount > 0) {
        score += 60 + Math.min(srcCount, 5) * 8;
      }

      if (lex.id.startsWith('L-VERIFIED-')) score += 35;
      else if (lex.id.startsWith('L-AUTO-') || lex.id.startsWith('L-KBDNEW-')) score -= 25;

      if (lex.isLemma === true) score += 40;

      const etym = (lex.etymologyType || '').trim().toLowerCase();
      if (etym === 'native') score += 30;
      else if (etym === 'loanword' || etym === 'borrowed') score += 15;
      else if (etym === 'derived') score += 5;
      else if (etym === 'compound' || etym === 'loan_compound') score -= 20;

      if (canonicalTokens.size > 0) {
        const hasExactCanonicalMatch = lex.translations.tr.some((trGloss) =>
          splitTopLevelGlossTokens(trGloss).some((tok) => canonicalTokens.has(tok.toLocaleLowerCase('tr'))),
        );
        if (hasExactCanonicalMatch) score += 50;
      }

      if (singleWord) {
        score += Math.max(0, 18 - form.length) * 3;
      }

      if (lex.provenance !== 'cross_dialect_verified') score += 10;
    }

    const existing = bestByForm.get(key);
    if (!existing || score > existing.score || (score === existing.score && form.length < existing.form.length)) {
      bestByForm.set(key, { form, score });
    }
  }

  const ranked = Array.from(bestByForm.values()).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.form.length !== b.form.length) return a.form.length - b.form.length;
    return a.form.localeCompare(b.form, 'ru');
  });

  for (const item of ranked) {
    if (selected.length >= maxCount) break;
    const key = item.form.toLocaleLowerCase('ru');
    if (selectedKeys.has(key)) continue;
    selectedKeys.add(key);
    selected.push(item.form);
  }

  return selected;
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

const searchBlobCache = new WeakMap<ConceptTranslationGroup, string>();

export function getGroupSearchBlob(group: ConceptTranslationGroup): string {
  if (typeof group.searchBlob === 'string') return group.searchBlob;
  const cached = searchBlobCache.get(group);
  if (cached !== undefined) return cached;
  const allLexemes = [...group.adyLexemes, ...group.kbdLexemes, ...group.commonLexemes];
  const parts: string[] = [group.conceptId];
  if (group.canonicalTr) parts.push(group.canonicalTr);
  if (group.titleTr) parts.push(group.titleTr);
  if (group.subtitleEn) parts.push(group.subtitleEn);
  if (group.subtitleRu) parts.push(group.subtitleRu);
  for (const lex of allLexemes) {
    if (lex.form) parts.push(lex.form);
    for (const arr of [lex.translations.tr, lex.translations.en, lex.translations.ru]) {
      for (const s of arr) {
        if (s) parts.push(s);
      }
    }
  }
  const built = parts.join(' ').toLowerCase();
  searchBlobCache.set(group, built);
  return built;
}

export function scoreConceptSearchMatch(group: ConceptTranslationGroup, rawQuery: string): number {
  const q = rawQuery.trim().toLocaleLowerCase('tr');
  if (!q) return 1;
  if (!getGroupSearchBlob(group).includes(q)) return 0;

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
  const selectedTitleForms = existingTitleForms.length > 0
    ? existingTitleForms.slice(0, 3)
    : selectTitleCircassianForms(allLexemes, { canonicalTr: group.canonicalTr, maxCount: 3 });
  const titleCircassian = selectedTitleForms.join(' • ') || group.titleCircassian;

  const filteredTr = sanitizeConceptGlosses(allLexemes.flatMap((l) => l.translations.tr));
  const filteredEn = sanitizeConceptGlosses(allLexemes.flatMap((l) => l.translations.en));
  const filteredRu = sanitizeConceptGlosses(allLexemes.flatMap((l) => l.translations.ru));

  const cleanTr = filteredTr.filter((t) => !/\d/.test(t));
  const rawList = cleanTr.length > 0 ? cleanTr : filteredTr;
  const titleTr = buildConceptTitleTr(
    group.canonicalTr,
    group.conceptId,
    rawList,
    filteredEn,
    group.titleTr,
    3,
  );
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

export function projectConceptGroupByPos(
  group: ConceptTranslationGroup,
  posFilter: PosFilter,
): ConceptTranslationGroup | null {
  if (posFilter === 'ALL') return group;

  const adyLexemes = group.adyLexemes.filter((l) => matchesPosFilter(l.partOfSpeech, posFilter));
  const kbdLexemes = group.kbdLexemes.filter((l) => matchesPosFilter(l.partOfSpeech, posFilter));
  const commonLexemes = group.commonLexemes.filter((l) => matchesPosFilter(l.partOfSpeech, posFilter));

  return rebuildProjectedGroup(group, adyLexemes, kbdLexemes, commonLexemes);
}
