'use client';

import React, { useMemo, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Search, Layers, GitBranch, Sparkles, ArrowLeft, ArrowUpDown, ChevronDown, X, Filter,
} from 'lucide-react';
import KelimeDetayDrawer from '@/components/dictionary/KelimeDetayDrawer';
import { getEtymologyMeta, type EtymologyBadgeColor } from '@/components/dictionary/EtymologyFilter';
import type { DictionaryEntry } from '@/types/dictionary';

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
}

export interface ConceptTranslationGroup {
  conceptId: string;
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

interface KavramlarExplorerProps {
  groups: ConceptTranslationGroup[];
  totalLexemeCount: number;
  /** Taksonomi V2 (TASK-TAXO-V2): kavram başına üst kavram çipleri (kanıtlı is_a). */
  hypernymsByConcept?: Record<string, { id: string; tr: string }[]>;
}

export type OriginFilter = 'ALL' | 'native' | 'loan' | 'loan_compound' | 'compound' | 'derived' | 'other';
export type StructureFilter = 'ALL' | 'single' | 'multi';
type DialectTab = 'ALL' | 'BOTH' | 'ADY' | 'KBD';
type SortMode = 'RICHEST' | 'TR_ASC' | 'CIRC_ASC';

const PAGE_SIZE = 20;
const MAX_CHIPS = 6;

const ORIGIN_OPTIONS: Array<{ id: OriginFilter; label: string; hint: string }> = [
  { id: 'ALL', label: 'Tümü', hint: 'Tüm köken türleri' },
  { id: 'native', label: 'Öz Çerkesce', hint: 'native' },
  { id: 'loan', label: 'Alıntı', hint: 'loanword, borrowed' },
  { id: 'loan_compound', label: 'Karma alıntı', hint: 'loan_compound' },
  { id: 'compound', label: 'Birleşik', hint: 'compound' },
  { id: 'derived', label: 'Türetilmiş', hint: 'derived' },
  { id: 'other', label: 'Ek', hint: 'ek kayıtları (affix)' },
];

const STRUCTURE_OPTIONS: Array<{ id: StructureFilter; label: string; hint: string }> = [
  { id: 'ALL', label: 'Tüm Yapılar', hint: 'Tekil sözcükler ve çok sözcüklü ifadeler' },
  { id: 'single', label: 'Tekil Sözcük', hint: 'Tek sözcükten oluşan madde başları' },
  { id: 'multi', label: 'Çok Sözcüklü İfade', hint: 'Birden fazla sözcükten oluşan ifadeler ve birleşik fiiller' },
];

const POS_TR: Record<string, string> = {
  noun: 'isim', verb: 'fiil', 'transitive verb': 'geçişli fiil', 'intransitive verb': 'geçişsiz fiil',
  adjective: 'sıfat', adj: 'sıfat', adverb: 'zarf', adv: 'zarf', pronoun: 'zamir', pron: 'zamir',
  numeral: 'sayı', num: 'sayı', phrase: 'kalıp ifade', prefix: 'önek',
  particle: 'edat', part: 'edat', interjection: 'ünlem', interj: 'ünlem',
  conjunction: 'bağlaç', conj: 'bağlaç', adposition: 'ilgeç', adp: 'ilgeç', propn: 'özel isim',
};

export function matchesOriginFilter(etymologyType: string | undefined, filter: OriginFilter): boolean {
  if (filter === 'ALL') return true;
  const norm = (etymologyType || '').trim().toLowerCase();
  if (filter === 'native') return norm === 'native';
  if (filter === 'loan') return norm === 'loanword' || norm === 'borrowed';
  if (filter === 'loan_compound') return norm === 'loan_compound';
  if (filter === 'compound') return norm === 'compound';
  if (filter === 'derived') return norm === 'derived';
  // 'Ek' (other): mevcut kapsam yalnızca affix; varyant/hibrit/ifade/belirsiz kayıtlar burada —
  // compound/derived artık kendi filtrelerinde (TASK-KAVRAMLAR-ORIGIN-SPLIT).
  return norm !== 'native' && norm !== 'loanword' && norm !== 'borrowed' && norm !== 'loan_compound' && norm !== 'compound' && norm !== 'derived';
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

/**
 * TASK-KAVRAMLAR-ORIGIN-SPLIT: kart rozetinde tek "diğer" yerine GERÇEK tür.
 * Sınıflandırma kanonik etymologyType değerlerine göre; bilinmeyen → "belirsiz".
 */
function getShortOriginTag(etymologyType?: string): string | null {
  const norm = (etymologyType || '').trim().toLowerCase();
  if (!norm || norm === 'native') return null;
  if (norm === 'borrowed') return 'tarihsel ödünç';
  if (norm === 'loanword') return 'alıntı';
  if (norm === 'loan_compound') return 'karma';
  if (norm === 'compound') return 'birleşik';
  if (norm === 'derived') return 'türetilmiş';
  if (norm === 'variant') return 'varyant';
  if (norm === 'affix') return 'ek';
  if (norm === 'hybrid') return 'hibrit';
  if (norm === 'proper_noun') return 'özel isim';
  if (norm === 'phrase') return 'ifade';
  return 'belirsiz';
}

/**
 * TASK-KAVRAMLAR-ORIGIN-SPLIT: sözcük olmayan köken kayıtları (ekler ve
 * işlenmemiş/belirsiz kök parçaları) normal kelime kartlarından AYRILIR;
 * kolon altında kompakt "Ek" satırında gösterilir.
 */
export function isNonWordOrigin(etymologyType?: string): boolean {
  const norm = (etymologyType || '').trim().toLowerCase();
  return norm === 'affix' || norm === 'unknown';
}

// Renkler EtymologyFilter.tsx (ADR-GOV-017) paletine hizalanır; derived/compound
// yapısal etiketlerini korur ve yeşil renk tek başına yerli köken kanıtı sayılmaz.
const ETYMOLOGY_BADGE_CLASSES: Record<EtymologyBadgeColor, string> = {
  jade: 'rounded bg-emerald-100 dark:bg-emerald-950/70 px-1 text-[10px] font-medium text-emerald-800 dark:text-emerald-300',
  orange: 'rounded bg-orange-100 dark:bg-orange-950/70 px-1 text-[10px] font-medium text-orange-800 dark:text-orange-300',
  plum: 'rounded bg-purple-100 dark:bg-purple-950/70 px-1 text-[10px] font-medium text-purple-800 dark:text-purple-300',
  sky: 'rounded bg-sky-100 dark:bg-sky-950/70 px-1 text-[10px] font-medium text-sky-800 dark:text-sky-300',
  amber: 'rounded bg-amber-100 dark:bg-amber-950/70 px-1 text-[10px] font-medium text-amber-800 dark:text-amber-300',
};

function getOriginTagBadgeClass(etymologyType?: string): string {
  const meta = getEtymologyMeta(etymologyType);
  if (meta) return ETYMOLOGY_BADGE_CLASSES[meta.color];
  return 'rounded bg-slate-200/80 dark:bg-slate-700 px-1 text-[10px] font-medium text-slate-700 dark:text-slate-300';
}

const LOAN_ETYMOLOGY_SET = new Set(['loanword', 'borrowed', 'loan_compound']);

export function computeUniqueLexemeCount(
  adyLexemes: readonly ConceptMemberLexeme[],
  kbdLexemes: readonly ConceptMemberLexeme[],
  commonLexemes: readonly ConceptMemberLexeme[],
): number {
  const uniqueIds = new Set<string>();
  for (const lex of adyLexemes) {
    uniqueIds.add(lex.id.replace(/-(?:ady|kbd)$/, ''));
  }
  for (const lex of kbdLexemes) {
    uniqueIds.add(lex.id.replace(/-(?:ady|kbd)$/, ''));
  }
  for (const lex of commonLexemes) {
    uniqueIds.add(lex.id.replace(/-(?:ady|kbd)$/, ''));
  }
  return uniqueIds.size;
}

export function computeHasBothDialects(
  adyLexemes: readonly ConceptMemberLexeme[],
  kbdLexemes: readonly ConceptMemberLexeme[],
  commonLexemes: readonly ConceptMemberLexeme[],
): boolean {
  const commonBaseIds = new Set(commonLexemes.map((l) => l.id));

  const hasIndependentAdy = adyLexemes.some((l) => {
    if (!l.id.endsWith('-ady')) return true;
    const baseId = l.id.slice(0, -4);
    if (commonBaseIds.has(baseId)) return false;
    const etym = (l.etymologyType || '').trim().toLowerCase();
    return !LOAN_ETYMOLOGY_SET.has(etym);
  });

  if (!hasIndependentAdy) return false;

  return kbdLexemes.some((l) => {
    if (!l.id.endsWith('-kbd')) return true;
    const baseId = l.id.slice(0, -4);
    if (commonBaseIds.has(baseId)) return false;
    const etym = (l.etymologyType || '').trim().toLowerCase();
    return !LOAN_ETYMOLOGY_SET.has(etym);
  });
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

  const totalCount = adyLexemes.length + kbdLexemes.length;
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

  const filteredTr = Array.from(new Set(allLexemes.flatMap((l) => l.translations.tr)));
  const filteredEn = Array.from(new Set(allLexemes.flatMap((l) => l.translations.en)));
  const filteredRu = Array.from(new Set(allLexemes.flatMap((l) => l.translations.ru)));

  const cleanTr = filteredTr.filter((t) => !/\d/.test(t));
  const titleTr = (cleanTr.length > 0 ? cleanTr : filteredTr).slice(0, 3).join(', ')
    || filteredEn.slice(0, 2).join(', ')
    || group.titleTr;
  const subtitleEn = filteredEn.slice(0, 3).join(', ');
  const subtitleRu = filteredRu.slice(0, 3).join(', ');

  const searchBlob = [
    group.conceptId,
    ...filteredTr,
    ...filteredEn,
    ...filteredRu,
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
    const hasBothDialects = computeHasBothDialects(group.adyLexemes, group.kbdLexemes, group.commonLexemes);
    const uniqueLexemeCount = group.uniqueLexemeCount ?? computeUniqueLexemeCount(group.adyLexemes, group.kbdLexemes, group.commonLexemes);
    if (hasBothDialects === group.hasBothDialects && group.uniqueLexemeCount === uniqueLexemeCount) {
      return group;
    }
    return { ...group, hasBothDialects, uniqueLexemeCount };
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

export default function KavramlarExplorer({ groups, totalLexemeCount, hypernymsByConcept }: KavramlarExplorerProps) {
  const [query, setQuery] = useState('');
  const [originFilter, setOriginFilter] = useState<OriginFilter>('native');
  const [structureFilter, setStructureFilter] = useState<StructureFilter>('ALL');
  const [dialectTab, setDialectTab] = useState<DialectTab>('ALL');
  const [sortMode, setSortMode] = useState<SortMode>('RICHEST');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [selectedEntry, setSelectedEntry] = useState<DictionaryEntry | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const originCounts = useMemo(() => {
    const counts: Record<OriginFilter, number> = {
      ALL: groups.length,
      native: 0,
      loan: 0,
      loan_compound: 0,
      compound: 0,
      derived: 0,
      other: 0,
    };
    for (const g of groups) {
      const allLex = [...g.adyLexemes, ...g.kbdLexemes, ...g.commonLexemes];
      let hasNative = false;
      let hasLoan = false;
      let hasLoanCompound = false;
      let hasCompound = false;
      let hasDerived = false;
      let hasOther = false;
      for (const l of allLex) {
        if (matchesOriginFilter(l.etymologyType, 'native')) hasNative = true;
        else if (matchesOriginFilter(l.etymologyType, 'loan')) hasLoan = true;
        else if (matchesOriginFilter(l.etymologyType, 'loan_compound')) hasLoanCompound = true;
        else if (matchesOriginFilter(l.etymologyType, 'compound')) hasCompound = true;
        else if (matchesOriginFilter(l.etymologyType, 'derived')) hasDerived = true;
        else hasOther = true;
      }
      if (hasNative) counts.native += 1;
      if (hasLoan) counts.loan += 1;
      if (hasLoanCompound) counts.loan_compound += 1;
      if (hasCompound) counts.compound += 1;
      if (hasDerived) counts.derived += 1;
      if (hasOther) counts.other += 1;
    }
    return counts;
  }, [groups]);

  const originFilteredGroups = useMemo(() => {
    const projected: ConceptTranslationGroup[] = [];
    for (const g of groups) {
      const byOrigin = projectConceptGroupByOrigin(g, originFilter);
      if (!byOrigin) continue;
      const byStructure = projectConceptGroupByStructure(byOrigin, structureFilter);
      if (byStructure) projected.push(byStructure);
    }
    return projected;
  }, [groups, originFilter, structureFilter]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = originFilteredGroups.filter((g) => {
      if (dialectTab === 'BOTH' && !g.hasBothDialects) return false;
      if (dialectTab === 'ADY' && g.adyLexemes.length === 0 && g.commonLexemes.length === 0) return false;
      if (dialectTab === 'KBD' && g.kbdLexemes.length === 0 && g.commonLexemes.length === 0) return false;
      return !q || g.searchBlob.includes(q);
    });

    return [...filtered].sort((a, b) => {
      if (sortMode === 'RICHEST') {
        if (a.isBroadBucket !== b.isBroadBucket) return Number(a.isBroadBucket) - Number(b.isBroadBucket);
        if (b.hasBothDialects !== a.hasBothDialects) return Number(b.hasBothDialects) - Number(a.hasBothDialects);
        const aUnique = a.uniqueLexemeCount ?? computeUniqueLexemeCount(a.adyLexemes, a.kbdLexemes, a.commonLexemes);
        const bUnique = b.uniqueLexemeCount ?? computeUniqueLexemeCount(b.adyLexemes, b.kbdLexemes, b.commonLexemes);
        if (bUnique !== aUnique) return bUnique - aUnique;
        if (b.totalCount !== a.totalCount) return b.totalCount - a.totalCount;
        return a.titleTr.localeCompare(b.titleTr, 'tr');
      }
      if (sortMode === 'TR_ASC') return a.titleTr.localeCompare(b.titleTr, 'tr');
      const aFirst = a.adyLexemes[0]?.form || a.kbdLexemes[0]?.form || a.commonLexemes[0]?.form || '';
      const bFirst = b.adyLexemes[0]?.form || b.kbdLexemes[0]?.form || b.commonLexemes[0]?.form || '';
      return aFirst.localeCompare(bFirst, 'ru');
    });
  }, [originFilteredGroups, query, dialectTab, sortMode]);

  const visibleGroups = useMemo(() => filteredGroups.slice(0, visibleCount), [filteredGroups, visibleCount]);
  const bothDialectCount = useMemo(
    () => originFilteredGroups.filter((g) => g.hasBothDialects).length,
    [originFilteredGroups],
  );

  const handleOpenLexeme = useCallback(async (lex: ConceptMemberLexeme, group: ConceptTranslationGroup) => {
    const trText = lex.translations.tr.join(', ') || group.titleTr;
    const enText = lex.translations.en.join(', ') || group.subtitleEn;
    const ruText = lex.translations.ru.join(', ') || group.subtitleRu;
    const fallbackEntry: Partial<DictionaryEntry> & Pick<DictionaryEntry, 'id' | 'word' | 'dialect'> = {
      id: lex.id,
      word: lex.form,
      spelling: lex.form,
      kelime: lex.form,
      dialect: lex.dialect,
      partOfSpeech: lex.partOfSpeech,
      ipa: lex.ipa,
      wordFamilyId: lex.wordFamilyId,
      rootIds: lex.rootIds,
      etymologyType: lex.etymologyType as DictionaryEntry['etymologyType'],
      conceptId: group.conceptId,
      dialectVariants: lex.dialectVariants,
      translations: lex.translations,
      definitions: [
        ...(trText ? [{ lang: 'tr', meaning: trText, tanim: trText, source: 'Kavram Veritabanı' }] : []),
        ...(enText ? [{ lang: 'en', meaning: enText, tanim: enText, source: 'Kavram Veritabanı' }] : []),
        ...(ruText ? [{ lang: 'ru', meaning: ruText, tanim: ruText, source: 'Kavram Veritabanı' }] : []),
      ],
    };
    const fallback = fallbackEntry as DictionaryEntry;

    setSelectedEntry(fallback);
    setDrawerOpen(true);

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(lex.form)}&limit=5`);
      if (!res.ok) return;
      const data = await res.json();
      const items: DictionaryEntry[] = Array.isArray(data?.results) ? data.results : Array.isArray(data) ? data : [];
      const exact = items.find((it) => String(it.word || it.spelling || it.kelime || '').trim() === lex.form) || items[0];
      if (exact) {
        setSelectedEntry({
          ...fallback, ...exact,
          dialectVariants: exact.dialectVariants || fallback.dialectVariants,
          conceptId: group.conceptId,
        } as DictionaryEntry);
      }
    } catch { }
  }, []);

  const activeOriginOption = ORIGIN_OPTIONS.find((o) => o.id === originFilter) || ORIGIN_OPTIONS[1];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                Kavram &amp; Çeviri Grupları
              </span>
              <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                {groups.length.toLocaleString('tr-TR')} Kavram • {totalLexemeCount.toLocaleString('tr-TR')} Kayıt
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Çerkesce Kavram ve Lehçe Grupları
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Ortak anlam çekirdeğine sahip Adıgece (Batı) ve Kabardeyce (Doğu) kelimeleri yan yana karşılaştırın;
              bir kelimeye tıklayarak 35 klasik sözlükteki tüm karşılıklarını sağ panelde inceleyin.
            </p>
          </div>

          <Link
            href="/sozluk"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Ana Sözlüğe Dön
          </Link>
        </div>
      </div>

      <div className="mb-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setVisibleCount(PAGE_SIZE); }}
              placeholder="Türkçe anlam (örn. boşuna, su, kalp, dargın), Kirilce kelime veya kavram kodu ara..."
              className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 pl-10 pr-10 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => { setQuery(''); setVisibleCount(PAGE_SIZE); }}
                aria-label="Aramayı temizle"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="relative flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" aria-hidden="true" />
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="h-11 w-full sm:w-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 pl-10 pr-8 text-sm font-medium text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:outline-none"
            >
              <option value="RICHEST">En Zengin Lehçe Eşleşmesi</option>
              <option value="TR_ASC">Türkçe Anlam (A-Z)</option>
              <option value="CIRC_ASC">Kirilce Alfabetik (А-Ӏ)</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-3.5" role="group" aria-label="Etimolojik köken filtresi">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            <Filter className="h-3 w-3" aria-hidden="true" />
            Köken:
          </span>
          {ORIGIN_OPTIONS.map((opt) => {
            const active = originFilter === opt.id;
            const count = originCounts[opt.id];
            return (
              <button
                key={opt.id}
                type="button"
                title={opt.hint}
                aria-pressed={active}
                onClick={() => { setOriginFilter(opt.id); setVisibleCount(PAGE_SIZE); }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? opt.id === 'native'
                      ? 'bg-emerald-600 text-white'
                      : opt.id === 'loan'
                        ? 'bg-amber-600 text-white'
                        : opt.id === 'loan_compound'
                          ? 'bg-rose-600 text-white'
                          : 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span>{opt.label}</span>
                <span className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}>
                  {count.toLocaleString('tr-TR')}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-3" role="group" aria-label="Sözcük yapısı filtresi">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            Yapı:
          </span>
          {STRUCTURE_OPTIONS.map((opt) => {
            const active = structureFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                title={opt.hint}
                aria-pressed={active}
                onClick={() => { setStructureFilter(opt.id); setVisibleCount(PAGE_SIZE); }}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => { setDialectTab('ALL'); setVisibleCount(PAGE_SIZE); }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${dialectTab === 'ALL' ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'}`}>
              Tümü ({originFilteredGroups.length.toLocaleString('tr-TR')})
            </button>
            <button type="button" onClick={() => { setDialectTab('BOTH'); setVisibleCount(PAGE_SIZE); }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${dialectTab === 'BOTH' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'}`}>
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              ADY + KBD Çift Lehçeli ({bothDialectCount.toLocaleString('tr-TR')})
            </button>
            <button type="button" onClick={() => { setDialectTab('ADY'); setVisibleCount(PAGE_SIZE); }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${dialectTab === 'ADY' ? 'bg-sky-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'}`}>
              Adıgece (Batı)
            </button>
            <button type="button" onClick={() => { setDialectTab('KBD'); setVisibleCount(PAGE_SIZE); }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${dialectTab === 'KBD' ? 'bg-purple-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'}`}>
              Kabardeyce (Doğu)
            </button>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            <strong className="font-semibold text-slate-700 dark:text-slate-200">{filteredGroups.length.toLocaleString('tr-TR')}</strong> kavram grubu
          </span>
        </div>
        <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
          Not: Benzersiz kayıt sayısı tekil Lexeme ID üzerinden hesaplanır; Ortak (Common) kayıtlar her iki lehçe sütununda da listelendiği için ADY ve KBD lehçe üyelikleri kesişimlidir.
        </p>
      </div>

      {visibleGroups.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center shadow-xs">
          <p className="text-base font-semibold">Aradığınız ölçüte uygun kavram grubu bulunamadı.</p>
          {originFilter !== 'ALL' && (
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Aktif köken filtresi: <strong>{activeOriginOption.label}</strong> ({activeOriginOption.hint}). Diğer kökenlerdeki kayıtları görmek için tüm kökenleri açabilirsiniz.
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {originFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => { setOriginFilter('ALL'); setVisibleCount(PAGE_SIZE); }}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100"
              >
                Tüm Kökenleri Göster
              </button>
            )}
            <button
              type="button"
              onClick={() => { setQuery(''); setDialectTab('ALL'); setOriginFilter('native'); setStructureFilter('ALL'); setVisibleCount(PAGE_SIZE); }}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Filtreleri Sıfırla
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {visibleGroups.map((group) => {
            const isExpanded = !!expandedCards[group.conceptId];
            const adyShown = isExpanded ? group.adyLexemes : group.adyLexemes.slice(0, MAX_CHIPS);
            const kbdShown = isExpanded ? group.kbdLexemes : group.kbdLexemes.slice(0, MAX_CHIPS);
            const adyHidden = group.adyLexemes.length - adyShown.length;
            const kbdHidden = group.kbdLexemes.length - kbdShown.length;
            const commonShown = isExpanded ? group.commonLexemes : group.commonLexemes.slice(0, MAX_CHIPS);
            const commonHidden = group.commonLexemes.length - commonShown.length;

            return (
              <article key={group.conceptId}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h2 className="text-xl font-bold leading-snug text-slate-900 dark:text-white">{group.titleCircassian}</h2>
                        <p className="mt-0.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                          {group.titleTr}
                        </p>
                        {(hypernymsByConcept?.[group.conceptId]?.length ?? 0) > 0 && (
                          <p className="mt-1 flex flex-wrap items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
                            <span aria-hidden="true">↑</span>
                            {hypernymsByConcept![group.conceptId].slice(0, 3).map((h) => (
                              <Link
                                key={h.id}
                                href={`/kavram/${encodeURIComponent(h.id)}`}
                                title={`Üst kavram: ${h.id}`}
                                className="rounded-md border border-violet-200 bg-violet-50 px-1.5 py-0.5 font-medium text-violet-700 hover:bg-violet-100 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-300 dark:hover:bg-violet-900/40"
                              >
                                {h.tr}
                              </Link>
                            ))}
                            {hypernymsByConcept![group.conceptId].length > 3 && (
                              <Link
                                href={`/kavram/${encodeURIComponent(group.conceptId)}`}
                                title={`${hypernymsByConcept![group.conceptId].length - 3} üst kavram daha`}
                                className="font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                              >
                                +{hypernymsByConcept![group.conceptId].length - 3}
                              </Link>
                            )}
                          </p>
                        )}
                        {(group.subtitleEn || group.subtitleRu) && (
                          <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                            {[group.subtitleEn, group.subtitleRu].filter(Boolean).join(' • ')}
                          </p>
                        )}
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                      {group.hasBothDialects && (
                        <span className="rounded-md bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                          ADY ↔ KBD
                        </span>
                      )}
                      <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {group.conceptId}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="min-w-0 overflow-hidden rounded-xl border border-sky-100 dark:border-sky-900/50 bg-sky-50/50 dark:bg-sky-950/20 p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[11px] font-bold tracking-wider text-sky-700 dark:text-sky-300 uppercase">Adıgece (Batı)</span>
                        <span className="rounded-full bg-sky-100 dark:bg-sky-900/70 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                          {group.adyLexemes.length}
                        </span>
                      </div>
                      {adyShown.length === 0 ? <p className="text-xs italic text-slate-400">Kayıt bulunmuyor</p> : (
                        <>
                        <div className="flex flex-wrap gap-1.5">
                          {adyShown.filter((lex) => !isNonWordOrigin(lex.etymologyType)).map((lex) => {
                            const pos = POS_TR[lex.partOfSpeech.toLowerCase()] || lex.partOfSpeech;
                            const originTag = originFilter === 'ALL' ? getShortOriginTag(lex.etymologyType) : null;
                            return (
                              <button key={lex.id} type="button" onClick={() => handleOpenLexeme(lex, group)}
                                title={lex.etymologyType ? `Köken: ${lex.etymologyType}` : undefined}
                                className="inline-flex max-w-full flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-left rounded-lg border border-sky-200 dark:border-sky-800 bg-white dark:bg-slate-900 px-2.5 py-1 text-sm font-semibold text-sky-950 dark:text-sky-100 shadow-2xs hover:bg-sky-600 hover:text-white hover:border-sky-600 transition-colors cursor-pointer">
                                <span className="break-words min-w-0">{lex.form}</span>
                                {pos && <span className="text-[11px] font-normal opacity-70">{pos}</span>}
                                {originTag && (
                                  <span className={getOriginTagBadgeClass(lex.etymologyType)}>
                                    {originTag}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                          {adyHidden > 0 && (
                            <button type="button" onClick={() => setExpandedCards((p) => ({ ...p, [group.conceptId]: true }))}
                              className="rounded-lg border border-dashed border-sky-300 dark:border-sky-700 px-2.5 py-1 text-xs font-medium text-sky-700 dark:text-sky-300 hover:bg-sky-100/70">
                              +{adyHidden} daha
                            </button>
                          )}
                        </div>
                        {adyShown.some((lex) => isNonWordOrigin(lex.etymologyType)) && (
                          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
                            Ek: {adyShown.filter((lex) => isNonWordOrigin(lex.etymologyType)).map((lex) => lex.form).join(', ')}
                          </p>
                        )}
                        </>
                      )}
                    </div>

                    <div className="min-w-0 overflow-hidden rounded-xl border border-indigo-100 dark:border-indigo-900/50 bg-indigo-50/50 dark:bg-indigo-950/20 p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[11px] font-bold tracking-wider text-indigo-700 dark:text-indigo-300 uppercase">Kabardeyce (Doğu)</span>
                        <span className="rounded-full bg-indigo-100 dark:bg-indigo-900/70 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                          {group.kbdLexemes.length}
                        </span>
                      </div>
                      {kbdShown.length === 0 ? <p className="text-xs italic text-slate-400">Kayıt bulunmuyor</p> : (
                        <>
                        <div className="flex flex-wrap gap-1.5">
                          {kbdShown.filter((lex) => !isNonWordOrigin(lex.etymologyType)).map((lex) => {
                            const pos = POS_TR[lex.partOfSpeech.toLowerCase()] || lex.partOfSpeech;
                            const originTag = originFilter === 'ALL' ? getShortOriginTag(lex.etymologyType) : null;
                            return (
                              <button key={lex.id} type="button" onClick={() => handleOpenLexeme(lex, group)}
                                title={lex.etymologyType ? `Köken: ${lex.etymologyType}` : undefined}
                                className="inline-flex max-w-full flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-left rounded-lg border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 px-2.5 py-1 text-sm font-semibold text-indigo-950 dark:text-indigo-100 shadow-2xs hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-colors cursor-pointer">
                                <span className="break-words min-w-0">{lex.form}</span>
                                {pos && <span className="text-[11px] font-normal opacity-70">{pos}</span>}
                                {originTag && (
                                  <span className={getOriginTagBadgeClass(lex.etymologyType)}>
                                    {originTag}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                          {kbdHidden > 0 && (
                            <button type="button" onClick={() => setExpandedCards((p) => ({ ...p, [group.conceptId]: true }))}
                              className="rounded-lg border border-dashed border-indigo-300 dark:border-indigo-700 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100/70">
                              +{kbdHidden} daha
                            </button>
                          )}
                        </div>
                        {kbdShown.some((lex) => isNonWordOrigin(lex.etymologyType)) && (
                          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
                            Ek: {kbdShown.filter((lex) => isNonWordOrigin(lex.etymologyType)).map((lex) => lex.form).join(', ')}
                          </p>
                        )}
                        </>
                      )}
                    </div>

                    <div className="min-w-0 overflow-hidden rounded-xl border border-emerald-100 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[11px] font-bold tracking-wider text-emerald-700 dark:text-emerald-300 uppercase">Ortak (Common)</span>
                        <span className="rounded-full bg-emerald-100 dark:bg-emerald-900/70 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                          {group.commonLexemes.length}
                        </span>
                      </div>
                      {commonShown.length === 0 ? <p className="text-xs italic text-slate-400">Kayıt bulunmuyor</p> : (
                        <>
                        <div className="flex flex-wrap gap-1.5">
                          {commonShown.filter((lex) => !isNonWordOrigin(lex.etymologyType)).map((lex) => {
                            const pos = POS_TR[lex.partOfSpeech.toLowerCase()] || lex.partOfSpeech;
                            const originTag = originFilter === 'ALL' ? getShortOriginTag(lex.etymologyType) : null;
                            return (
                              <button key={lex.id} type="button" onClick={() => handleOpenLexeme(lex, group)}
                                title={lex.etymologyType ? `Köken: ${lex.etymologyType}` : undefined}
                                className="inline-flex max-w-full flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-left rounded-lg border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 px-2.5 py-1 text-sm font-semibold text-emerald-950 dark:text-emerald-100 shadow-2xs hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-colors cursor-pointer">
                                <span className="break-words min-w-0">{lex.form}</span>
                                {pos && <span className="text-[11px] font-normal opacity-70">{pos}</span>}
                                {originTag && (
                                  <span className={getOriginTagBadgeClass(lex.etymologyType)}>
                                    {originTag}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                          {commonHidden > 0 && (
                            <button type="button" onClick={() => setExpandedCards((p) => ({ ...p, [group.conceptId]: true }))}
                              className="rounded-lg border border-dashed border-emerald-300 dark:border-emerald-700 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100/70">
                              +{commonHidden} daha
                            </button>
                          )}
                        </div>
                        {commonShown.some((lex) => isNonWordOrigin(lex.etymologyType)) && (
                          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
                            Ek: {commonShown.filter((lex) => isNonWordOrigin(lex.etymologyType)).map((lex) => lex.form).join(', ')}
                          </p>
                        )}
                        </>
                      )}
                    </div>

                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {(() => {
                      const uniqueCount = group.uniqueLexemeCount
                        ?? computeUniqueLexemeCount(group.adyLexemes, group.kbdLexemes, group.commonLexemes);
                      return (
                        <span title="Benzersiz kayıt tekil Lexeme ID sayısını, lehçe üyeliği ADY/KBD sütunlarına yansıyan kayıt sayısını gösterir.">
                          <strong>{uniqueCount}</strong> benzersiz kayıt · Lehçe üyeliği: {group.adyLexemes.length} ADY / {group.kbdLexemes.length} KBD
                          {group.commonLexemes.length > 0 ? ` (${group.commonLexemes.length} Ortak)` : ''}
                        </span>
                      );
                    })()}
                    {isExpanded && (
                      <button type="button" onClick={() => setExpandedCards((p) => ({ ...p, [group.conceptId]: false }))}
                        className="font-medium text-slate-600 dark:text-slate-300 hover:underline">
                        Daralt
                      </button>
                    )}
                  </div>
                  <Link
                    href={`/kavram-agi/${encodeURIComponent(group.conceptId.toLowerCase())}`}
                    className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                    Kavram Grafiği →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {visibleCount < filteredGroups.length && (
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-xs hover:bg-slate-50">
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
            Daha Fazla Göster ({(filteredGroups.length - visibleCount).toLocaleString('tr-TR')} kavram kaldı)
          </button>
        </div>
      )}

      <KelimeDetayDrawer
        seciliKelime={selectedEntry}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onConceptClick={(word) => { setQuery(word.trim()); setVisibleCount(PAGE_SIZE); setDrawerOpen(false); }}
      />
    </div>
  );
}
