'use client';

import React, { useMemo, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Search, Layers, GitBranch, Sparkles, ArrowLeft, ArrowUpDown, ChevronDown, X, Filter,
} from 'lucide-react';
import KelimeDetayDrawer from '@/components/dictionary/KelimeDetayDrawer';
import { getEtymologyMeta, type EtymologyBadgeColor } from '@/components/dictionary/EtymologyFilter';
import type { DictionaryEntry } from '@/types/dictionary';
import {
  ORIGIN_OPTIONS,
  POS_OPTIONS,
  getVisibleOriginOptions,
  matchesOriginFilter,
  matchesPosFilter,
  isMultiWordLexeme,
  matchesStructureFilter,
  isNonWordOrigin,
  isVerifiedDialectMember,
  computeUniqueLexemeCount,
  computeHasBothDialects,
  matchesDialectTab,
  compareConceptsByRichest,
  computeHarmonicRichness,
  isSkewedOrBroadGroup,
  projectConceptGroupByOrigin,
  projectConceptGroupByStructure,
  projectConceptGroupByPos,
  buildConceptTitleTr,
  selectTitleCircassianForms,
  sanitizeConceptGlosses,
  scoreConceptSearchMatch,
  type ConceptMemberProvenance,
  type ConceptMemberLexeme,
  type ConceptTranslationGroup,
  type OriginFilter,
  type StructureFilter,
  type PosFilter,
  type DialectTab,
} from '@/lib/concept/kavramlarModel';

export {
  ORIGIN_OPTIONS,
  POS_OPTIONS,
  getVisibleOriginOptions,
  matchesOriginFilter,
  matchesPosFilter,
  isMultiWordLexeme,
  matchesStructureFilter,
  isNonWordOrigin,
  isVerifiedDialectMember,
  computeUniqueLexemeCount,
  computeHasBothDialects,
  matchesDialectTab,
  compareConceptsByRichest,
  computeHarmonicRichness,
  isSkewedOrBroadGroup,
  projectConceptGroupByOrigin,
  projectConceptGroupByStructure,
  projectConceptGroupByPos,
  buildConceptTitleTr,
  selectTitleCircassianForms,
  sanitizeConceptGlosses,
  scoreConceptSearchMatch,
  type ConceptMemberProvenance,
  type ConceptMemberLexeme,
  type ConceptTranslationGroup,
  type OriginFilter,
  type StructureFilter,
  type PosFilter,
  type DialectTab,
};

interface KavramlarExplorerProps {
  groups: ConceptTranslationGroup[];
  totalLexemeCount: number;
  /** Taksonomi V2 (TASK-TAXO-V2): kavram başına üst kavram çipleri (kanıtlı is_a). */
  hypernymsByConcept?: Record<string, { id: string; tr: string }[]>;
}

type SortMode = 'RICHEST' | 'TR_ASC' | 'CIRC_ASC';

const PAGE_SIZE = 20;
const MAX_CHIPS = 6;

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

export default function KavramlarExplorer({ groups, totalLexemeCount, hypernymsByConcept }: KavramlarExplorerProps) {
  const [query, setQuery] = useState('');
  const [originFilter, setOriginFilter] = useState<OriginFilter>('native');
  const [structureFilter, setStructureFilter] = useState<StructureFilter>('ALL');
  const [posFilter, setPosFilter] = useState<PosFilter>('ALL');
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

  const visibleOriginOptions = useMemo(() => getVisibleOriginOptions(originCounts), [originCounts]);

  const originAndStructureGroups = useMemo(() => {
    const projected: ConceptTranslationGroup[] = [];
    for (const g of groups) {
      const byOrigin = projectConceptGroupByOrigin(g, originFilter);
      if (!byOrigin) continue;
      const byStructure = projectConceptGroupByStructure(byOrigin, structureFilter);
      if (byStructure) projected.push(byStructure);
    }
    return projected;
  }, [groups, originFilter, structureFilter]);

  const posCounts = useMemo(() => {
    const counts: Record<PosFilter, number> = {
      ALL: originAndStructureGroups.length,
      noun: 0,
      verb: 0,
      adj: 0,
      adv: 0,
      other: 0,
    };
    for (const g of originAndStructureGroups) {
      const allLex = [...g.adyLexemes, ...g.kbdLexemes, ...g.commonLexemes];
      let hasNoun = false;
      let hasVerb = false;
      let hasAdj = false;
      let hasAdv = false;
      let hasOther = false;
      for (const l of allLex) {
        if (matchesPosFilter(l.partOfSpeech, 'noun')) hasNoun = true;
        else if (matchesPosFilter(l.partOfSpeech, 'verb')) hasVerb = true;
        else if (matchesPosFilter(l.partOfSpeech, 'adj')) hasAdj = true;
        else if (matchesPosFilter(l.partOfSpeech, 'adv')) hasAdv = true;
        else hasOther = true;
      }
      if (hasNoun) counts.noun += 1;
      if (hasVerb) counts.verb += 1;
      if (hasAdj) counts.adj += 1;
      if (hasAdv) counts.adv += 1;
      if (hasOther) counts.other += 1;
    }
    return counts;
  }, [originAndStructureGroups]);

  const originFilteredGroups = useMemo(() => {
    if (posFilter === 'ALL') return originAndStructureGroups;
    const projected: ConceptTranslationGroup[] = [];
    for (const g of originAndStructureGroups) {
      const byPos = projectConceptGroupByPos(g, posFilter);
      if (byPos) projected.push(byPos);
    }
    return projected;
  }, [originAndStructureGroups, posFilter]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const scored = originFilteredGroups
      .filter((g) => matchesDialectTab(g, dialectTab))
      .map((g) => ({ group: g, score: q ? scoreConceptSearchMatch(g, q) : 1 }))
      .filter((item) => item.score > 0);

    return scored
      .sort((a, b) => {
        if (sortMode === 'RICHEST') {
          if (q && b.score !== a.score) return b.score - a.score;
          return compareConceptsByRichest(a.group, b.group);
        }
        if (sortMode === 'TR_ASC') return a.group.titleTr.localeCompare(b.group.titleTr, 'tr');
        const aFirst = a.group.adyLexemes[0]?.form || a.group.kbdLexemes[0]?.form || a.group.commonLexemes[0]?.form || '';
        const bFirst = b.group.adyLexemes[0]?.form || b.group.kbdLexemes[0]?.form || b.group.commonLexemes[0]?.form || '';
        return aFirst.localeCompare(bFirst, 'ru');
      })
      .map((item) => item.group);
  }, [originFilteredGroups, query, dialectTab, sortMode]);

  const visibleGroups = useMemo(() => filteredGroups.slice(0, visibleCount), [filteredGroups, visibleCount]);
  const dialectTabCounts = useMemo(() => {
    let both = 0;
    let ady = 0;
    let kbd = 0;
    let common = 0;
    for (const g of originFilteredGroups) {
      if (g.hasBothDialects) both += 1;
      if (g.adyLexemes.length > 0) ady += 1;
      if (g.kbdLexemes.length > 0) kbd += 1;
      if (g.commonLexemes.length > 0) common += 1;
    }
    return { BOTH: both, ADY: ady, KBD: kbd, COMMON: common };
  }, [originFilteredGroups]);

  const handleOpenLexeme = useCallback(async (lex: ConceptMemberLexeme, group: ConceptTranslationGroup) => {
    const trText = lex.translations.tr.join(', ') || group.titleTr;
    const enText = lex.translations.en.join(', ') || group.subtitleEn;
    const ruText = lex.translations.ru.join(', ') || group.subtitleRu;
    const fallbackEntry: Partial<DictionaryEntry> & Pick<DictionaryEntry, 'id' | 'word' | 'dialect'> = {
      id: lex.sourceLexemeId ?? lex.id,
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
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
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
              bir kelimeye tıklayarak 37 klasik sözlükteki tüm karşılıklarını sağ panelde inceleyin.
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
          {visibleOriginOptions.map((opt) => {
            const active = originFilter === opt.id;
            const count = originCounts[opt.id];
            return (
              <button
                key={opt.id}
                type="button"
                title={opt.hint}
                aria-pressed={active}
                onClick={() => { setOriginFilter(opt.id); setVisibleCount(PAGE_SIZE); }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 ${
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
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 ${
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

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-3" role="group" aria-label="Sözcük türü filtresi">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            Tür:
          </span>
          {POS_OPTIONS.map((opt) => {
            const active = posFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                title={opt.hint}
                aria-pressed={active}
                onClick={() => { setPosFilter(opt.id); setVisibleCount(PAGE_SIZE); }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span>{opt.label}</span>
                <span className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}>
                  {posCounts[opt.id].toLocaleString('tr-TR')}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Lehçe filtresi">
            <button type="button" aria-pressed={dialectTab === 'ALL'} onClick={() => { setDialectTab('ALL'); setVisibleCount(PAGE_SIZE); }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 ${dialectTab === 'ALL' ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
              Tümü ({originFilteredGroups.length.toLocaleString('tr-TR')})
            </button>
            <button type="button" aria-pressed={dialectTab === 'BOTH'} onClick={() => { setDialectTab('BOTH'); setVisibleCount(PAGE_SIZE); }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 ${dialectTab === 'BOTH' ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              ADY ↔ KBD Çift Lehçeli ({dialectTabCounts.BOTH.toLocaleString('tr-TR')})
            </button>
            <button type="button" aria-pressed={dialectTab === 'ADY'} onClick={() => { setDialectTab('ADY'); setVisibleCount(PAGE_SIZE); }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 ${dialectTab === 'ADY' ? 'border-sky-600 bg-sky-600 text-white' : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
              Adıgece (Batı) ({dialectTabCounts.ADY.toLocaleString('tr-TR')})
            </button>
            <button type="button" aria-pressed={dialectTab === 'KBD'} onClick={() => { setDialectTab('KBD'); setVisibleCount(PAGE_SIZE); }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 ${dialectTab === 'KBD' ? 'border-purple-600 bg-purple-600 text-white' : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
              Kabardeyce (Doğu) ({dialectTabCounts.KBD.toLocaleString('tr-TR')})
            </button>
            <button type="button" aria-pressed={dialectTab === 'COMMON'} onClick={() => { setDialectTab('COMMON'); setVisibleCount(PAGE_SIZE); }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 ${dialectTab === 'COMMON' ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
              Ortak (Common) ({dialectTabCounts.COMMON.toLocaleString('tr-TR')})
            </button>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            <strong className="font-semibold text-slate-700 dark:text-slate-200">{filteredGroups.length.toLocaleString('tr-TR')}</strong> kavram grubu
          </span>
        </div>
        <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
          Not: Adıgece (Batı), Kabardeyce (Doğu) ve Ortak (Common) kayıtları kendi sütunlarında ayrı listelenir; ortak kayıtlar kartlarda tekrarlanmaz. ADY ↔ KBD rozeti yalnızca doğrulanmış her iki lehçe kaydı veya kaynaklı çapraz lehçe eşdeğerliği bulunan kavramlarda gösterilir.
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
              onClick={() => { setQuery(''); setDialectTab('ALL'); setOriginFilter('native'); setStructureFilter('ALL'); setPosFilter('ALL'); setVisibleCount(PAGE_SIZE); }}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Filtreleri Sıfırla
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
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
                className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all">
                <div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg sm:text-xl font-bold leading-snug break-words text-slate-900 dark:text-white">{group.titleCircassian}</h2>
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
                    <div className="flex shrink-0 flex-wrap items-center justify-start sm:justify-end gap-1.5">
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

                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="min-w-0 overflow-hidden rounded-xl border border-sky-100 dark:border-sky-900/50 bg-sky-50/50 dark:bg-sky-950/20 p-2.5">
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
                            const isCrossEq = lex.provenance === 'cross_dialect_verified';
                            const titleParts = [
                              isCrossEq ? 'Kaynaklı çapraz lehçe karşılığı' : undefined,
                              lex.etymologyType ? `Köken: ${lex.etymologyType}` : undefined,
                            ].filter(Boolean);
                            return (
                              <button key={lex.id} type="button" onClick={() => handleOpenLexeme(lex, group)}
                                title={titleParts.join(' · ') || undefined}
                                className="inline-flex max-w-full min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-left rounded-lg border border-sky-200 dark:border-sky-800 bg-white dark:bg-slate-900 px-2 py-1 text-[13px] font-semibold text-sky-950 dark:text-sky-100 shadow-2xs hover:bg-sky-600 hover:text-white hover:border-sky-600 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1">
                                <span className="min-w-0 max-w-full [overflow-wrap:anywhere] hyphens-none">{lex.form}</span>
                                {pos && <span className="text-[11px] font-normal opacity-70">{pos}</span>}
                                {isCrossEq && (
                                  <span className="rounded bg-emerald-100 dark:bg-emerald-950/70 px-1 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                                    eşdeğer
                                  </span>
                                )}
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

                    <div className="min-w-0 overflow-hidden rounded-xl border border-indigo-100 dark:border-indigo-900/50 bg-indigo-50/50 dark:bg-indigo-950/20 p-2.5">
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
                            const isCrossEq = lex.provenance === 'cross_dialect_verified';
                            const titleParts = [
                              isCrossEq ? 'Kaynaklı çapraz lehçe karşılığı' : undefined,
                              lex.etymologyType ? `Köken: ${lex.etymologyType}` : undefined,
                            ].filter(Boolean);
                            return (
                              <button key={lex.id} type="button" onClick={() => handleOpenLexeme(lex, group)}
                                title={titleParts.join(' · ') || undefined}
                                className="inline-flex max-w-full min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-left rounded-lg border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 px-2 py-1 text-[13px] font-semibold text-indigo-950 dark:text-indigo-100 shadow-2xs hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1">
                                <span className="min-w-0 max-w-full [overflow-wrap:anywhere] hyphens-none">{lex.form}</span>
                                {pos && <span className="text-[11px] font-normal opacity-70">{pos}</span>}
                                {isCrossEq && (
                                  <span className="rounded bg-emerald-100 dark:bg-emerald-950/70 px-1 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                                    eşdeğer
                                  </span>
                                )}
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

                    <div className="min-w-0 overflow-hidden rounded-xl border border-emerald-100 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5">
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
                                className="inline-flex max-w-full min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-left rounded-lg border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 px-2 py-1 text-[13px] font-semibold text-emerald-950 dark:text-emerald-100 shadow-2xs hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1">
                                <span className="min-w-0 max-w-full [overflow-wrap:anywhere] hyphens-none">{lex.form}</span>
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

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {(() => {
                      const uniqueCount = group.uniqueLexemeCount
                        ?? computeUniqueLexemeCount(group.adyLexemes, group.kbdLexemes, group.commonLexemes);
                      return (
                        <span title="Benzersiz kayıt, kartta gösterilen tekil Lexeme ID sayısını ifade eder (önek ve varyant kayıtları kavram detay sayfasında ayrıca listelenir). ADY / KBD / Ortak dağılımı her sütundaki doğrulanmış kayıt sayısını gösterir.">
                          <strong>{uniqueCount}</strong> benzersiz kayıt · {group.adyLexemes.length} ADY · {group.kbdLexemes.length} KBD · {group.commonLexemes.length} Ortak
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
