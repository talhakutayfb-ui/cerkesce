'use client';

import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  BookOpen, Check, Copy, Share2, X, Volume2, ChevronRight, ChevronDown,
  Languages, Zap, Users, Globe, Star, Quote, Sparkles, GitBranch,
} from 'lucide-react';
import {
  Card, Flex, Grid, Box, Text, Heading, Badge, Button, IconButton, Table, Separator, Callout,
} from '@radix-ui/themes';
import type { DialectFilterValue } from '@/components/dictionary/DialectFilter';
import type { LanguageFilterValue } from '@/components/dictionary/LanguageFilter';
import { getEtymologyMeta } from '@/components/dictionary/EtymologyFilter';
import type {
  DictionaryEntry,
  SourceContent,
  SourceSection,
  WordFamilyInfo,
} from '@/types/dictionary';
import { normalizeDrawerContent } from '@/lib/normalizers/drawerContent';
import PaylasimGorseliModal from '@/components/dictionary/PaylasimGorseliModal';
import { isPlaceholderMeaning, normalizeToSourceContents } from '@/lib/normalizers/sourceContentNormalizer';
import { formatIpaProvenance, resolveLexemeSources } from '@/lib/normalizers/lexemeProvenanceResolver';
import { toast } from 'sonner';
import {
  buildVerifiedSourceGroups,
  buildVerifiedTranslationCards,
  computeDrawerDisplayMetrics,
} from '@/lib/dictionary/displayIntegrity';
import {
  copyTextWithFallback,
  formatLexemeFullText,
} from '@/lib/dictionary/fullTextCopy';
import { SourceEntryViewer } from '@/components/dictionary/SourceEntryViewer';
import { resolveSourceMetadata } from '@/lib/normalizers/sourceMetadataResolver';
import { CorpusExplorerService } from '@/domain/discovery/services/CorpusExplorerService';
import { CorpusExplorerResult } from '@/domain/discovery/dto/CorpusExplorerDTO';
import { resolveDialectVariantDisplay } from '@/lib/linguistic/dialectVariantsHelper';
import { generateNounDeclension } from '@/lib/linguistic/declensionGenerator';
import { loadTaxoV2Uimap } from '@/lib/linguistic/taxonomyV2Uimap';
import { loadCefrUimap, type CefrUimapBadge } from '@/lib/linguistic/cefrUimap';

const FEATURED_PRIORITY = ['yamışa', 'yamisha', 'yamısha', 'şıgaje', 'abaze', 'aşemez', 'huvaj'];

const FEATURED_BY_LANG: Record<string, string[]> = {
  tr: ['huvaj', 'yamisha'],
  en: ['yamisha', 'shagash', 'gish'],
  ar: ['lash', 'yamisha'],
  ady: ['aig', 'apaşev'],
  kbd: ['yamisha', 'kardanov'],
  ru: ['Tharkaho', 'kokov', 'yamisha', 'kardanov'],
};

const FEATURED_LANG_ORDER = ['tr', 'ru', 'en', 'ar', 'ady', 'kbd'];

function cleanHtml(html: string): string {
  if (!html) return '';
  return String(html)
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
}

interface KelimeDetayDrawerProps {
  seciliKelime: DictionaryEntry | null;
  isOpen?: boolean;
  open?: boolean;
  onClose: () => void;
  metinBoyutu?: number;
  dialectFilter?: DialectFilterValue;
  languageFilter?: LanguageFilterValue;
  onConceptClick?: (word: string) => void;
}

function metaOf(source: SourceContent) {
  return resolveSourceMetadata(source.sourceId || source.sourceName || '');
}

function srcLangOf(source: SourceContent): string {
  return String(metaOf(source)?.sourceLanguage || source.sourceLanguage || '').toLowerCase();
}

function trgLangOf(source: SourceContent): string {
  return String(metaOf(source)?.targetLanguage || source.targetLanguage || '').toLowerCase();
}

function displayNameOf(source: SourceContent): string {
  const meta = metaOf(source);
  return meta?.shortLabel || meta?.author || meta?.displayName || source.sourceName || source.title || 'Kaynak';
}

function authorOf(source: SourceContent): string {
  return metaOf(source)?.author || source.author || '';
}

function yearOf(source: SourceContent): string {
  return String(metaOf(source)?.year || source.year || '');
}

function meaningCountOf(source: SourceContent): number {
  const direct = (source.meanings ?? []).length;
  if (direct) return direct;
  let n = 0;
  const walk = (secs?: SourceSection[]) => {
    secs?.forEach((sec) => {
      if (sec.type === 'arabic' || sec.type === 'plain' || !sec.type) n += 1;
      walk(sec.children);
    });
  };
  walk(source.sections);
  return n;
}

function pickFeatured(sources: SourceContent[]): SourceContent | null {
  if (!sources.length) return null;
  for (const lang of FEATURED_LANG_ORDER) {
    const langSources = sources.filter((s) => trgLangOf(s) === lang || srcLangOf(s) === lang);
    if (!langSources.length) continue;
    const priorities = FEATURED_BY_LANG[lang] || [];
    for (const p of priorities) {
      const found = langSources.find((s) =>
        (displayNameOf(s) + ' ' + authorOf(s)).toLowerCase().includes(p.toLowerCase())
      );
      if (found) return found;
    }
    return [...langSources].sort((a, b) => meaningCountOf(a) - meaningCountOf(b))[0] ?? null;
  }
  for (const p of FEATURED_PRIORITY) {
    const found = sources.find((s) => (displayNameOf(s) + ' ' + authorOf(s)).toLowerCase().includes(p));
    if (found) return found;
  }
  return [...sources].sort((a, b) => meaningCountOf(a) - meaningCountOf(b))[0] ?? null;
}

function extractMeanings(source: SourceContent, limit = 3): string[] {
  const direct = (source.meanings ?? []).map(cleanHtml).filter((m) => Boolean(m) && !isPlaceholderMeaning(m));
  if (direct.length) {
    const expanded: string[] = [];
    for (const m of direct) {
      if (expanded.length >= limit) break;
      if (m.length > 150) {
        const parts = m.split(/[.;·]\s+/).filter(Boolean);
        for (const p of parts) {
          if (expanded.length >= limit) break;
          expanded.push(p.length > 150 ? p.slice(0, 150) + '...' : p);
        }
      } else {
        expanded.push(m);
      }
    }
    return expanded.slice(0, limit);
  }
  const out: string[] = [];
  const walk = (secs?: SourceSection[]) => {
    secs?.forEach((sec) => {
      if (out.length >= limit) return;
      if (sec.type === 'arabic' || sec.type === 'plain' || !sec.type) {
        const t = cleanHtml(sec.text || '');
        if (t) out.push(t.length > 150 ? t.slice(0, 150) + '...' : t);
      }
      walk(sec.children);
    });
  };
  walk(source.sections);
  return out.slice(0, limit);
}

function extractExample(source: SourceContent): string | null {
  const walk = (secs?: SourceSection[]): string | null => {
    if (!secs) return null;
    for (const sec of secs) {
      if (sec.type === 'example') {
        const t = cleanHtml(sec.text || '');
        if (t) return t;
      }
      const nested = walk(sec.children);
      if (nested) return nested;
    }
    return null;
  };
  const fromSections = walk(source.sections);
  if (fromSections) return fromSections;
  return (source.meanings ?? []).map(cleanHtml).find((m) => m.includes('◊') || m.includes('—')) ?? null;
}

const familyCache = new Map<string, WordFamilyInfo | null>();

async function loadWordFamilyById(
  wfId: string,
  signal?: AbortSignal
): Promise<WordFamilyInfo | null> {
  if (familyCache.has(wfId)) return familyCache.get(wfId) ?? null;
  const res = await fetch(
    `/api/sozluk/family/${encodeURIComponent(wfId)}?view=drawer`,
    { signal }
  );
  if (res.status === 404) {
    familyCache.set(wfId, null);
    return null;
  }
  if (!res.ok) {
    throw new Error(`Aile verisi yüklenemedi (HTTP ${res.status})`);
  }
  const data = await res.json();
  if (!data || !Array.isArray(data.members)) {
    throw new Error('Geçersiz aile verisi yanıtı');
  }
  const info: WordFamilyInfo = {
    id: String(data.id || wfId),
    rootForm: data.rootForm || undefined,
    etymologyType: data.etymologyType || undefined,
    members: data.members,
  };
  familyCache.set(wfId, info);
  return info;
}

function SectionHead({ icon, children, extra }: { icon: React.ReactNode; children: React.ReactNode; extra?: React.ReactNode }) {
  return (
    <Flex align="center" justify="between" gap="2">
      <Heading as="h3" size="3" weight="bold">
        <Flex align="center" gap="2">{icon}{children}</Flex>
      </Heading>
      {extra}
    </Flex>
  );
}

function OneCikanAciklama({ source }: { source: SourceContent }) {
  const meanings = extractMeanings(source, 3);
  const example = extractExample(source);
  const totalMeanings = meaningCountOf(source);
  const sl = srcLangOf(source).toUpperCase();
  const tl = trgLangOf(source).toUpperCase();
  const mono = sl === tl;
  if (!meanings.length) return null;

  return (
    <section className="space-y-2" aria-label="Öne çıkan açıklama">
      <SectionHead
        icon={<Sparkles size={16} className="text-[var(--jade-9)]" aria-hidden="true" />}
        extra={<Badge size="1" color="jade" variant="soft" highContrast>Kaynak özeti</Badge>}
      >
        Öne Çıkan Açıklama
      </SectionHead>
      <Card size="2" variant="surface">
        <Flex direction="column" gap="2">
          {meanings.map((m, i) => (
            <Flex key={i} gap="2" align="start">
              <Text size="2" weight="bold" color="jade" highContrast>{i + 1}.</Text>
              <Text size="2" weight="medium">{m}</Text>
            </Flex>
          ))}
          {totalMeanings > meanings.length && (
            <Text size="1" weight="bold" color="jade" highContrast>+{totalMeanings - meanings.length} anlam daha (aşağıda)</Text>
          )}
          {example && (
            <Callout.Root size="1" color="gray" variant="soft">
              <Callout.Icon><Quote size={12} aria-hidden="true" /></Callout.Icon>
              <Callout.Text className="italic">{example}</Callout.Text>
            </Callout.Root>
          )}
          <Separator size="4" />
          <Flex align="center" justify="between" gap="2">
            <Flex align="center" gap="2" className="min-w-0 flex-1">
              <BookOpen size={12} className="shrink-0 text-[var(--jade-11)]" aria-hidden="true" />
              <Text size="1" weight="medium" className="truncate">
                {authorOf(source) ? `${authorOf(source)} ` : ''}
                {yearOf(source) ? `(${yearOf(source)}) · ` : ''}
                {displayNameOf(source)}
              </Text>
            </Flex>
            {sl && (
              <Badge size="1" color="jade" variant="soft" highContrast className="font-mono shrink-0">
                {mono ? sl : `${sl}→${tl}`}
              </Badge>
            )}
          </Flex>
        </Flex>
      </Card>
    </section>
  );
}
export default function KelimeDetayDrawer({
  seciliKelime,
  isOpen,
  open,
  onClose,
  metinBoyutu = 16,
  onConceptClick,
}: KelimeDetayDrawerProps) {
  const [corpusData, setCorpusData] = useState<CorpusExplorerResult | null>(null);
  const [familyInfo, setFamilyInfo] = useState<WordFamilyInfo | null>(null);
  const [familyError, setFamilyError] = useState<string | null>(null);
  const [hierarchy, setHierarchy] = useState<{
    hypernyms: { conceptId: string; label?: string; source?: string }[];
    hyponyms: { conceptId: string; label?: string; source?: string }[];
  } | null>(null);
  // TASK-CEFR-UI-005: CEFR pedagojik rozetleri (kayıt yoksa null — bölüm gizlenir).
  const [cefrBadges, setCefrBadges] = useState<CefrUimapBadge[] | null>(null);
  const [showAllFamily, setShowAllFamily] = useState(false);
  const [declensionOpen, setDeclensionOpen] = useState(false);
  const [familyOpen, setFamilyOpen] = useState(false);
  const [familyFilter, setFamilyFilter] = useState('');
  const [kopyalandi, setKopyalandi] = useState(false);
  const [manualCopyText, setManualCopyText] = useState<string | null>(null);
  const [paylasimAcik, setPaylasimAcik] = useState(false);
  const [hasSpeechSupport, setHasSpeechSupport] = useState(false);
  const [openLang, setOpenLang] = useState<string | null>(null);
  const [openSrc, setOpenSrc] = useState<string | null>(null);
  const corpusExplorerServiceRef = useRef<CorpusExplorerService | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const kapatBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) setHasSpeechSupport(true);
  }, []);

  useEffect(() => {
    if (!corpusExplorerServiceRef.current) corpusExplorerServiceRef.current = new CorpusExplorerService();
    fetch('/data/dictionaries.json')
      .then((r) => r.json())
      .then((dicts) => corpusExplorerServiceRef.current?.loadDictionaries(dicts))
      .catch((e) => console.warn('CorpusExplorerService: dictionaries yuklenemedi', e));
  }, []);

  // Taksonomi V2 (TASK-TAXO-V2): kavramın üst/alt kavramlarını statik UI-map'ten çözümle.
  // Not: production'da /api/* express-api'ye rewrite edildiği için (next.config.ts)
  // istemci tarafı /data altındaki statik dosyaları kullanır (dictionaries.json deseni).
  useEffect(() => {
    const conceptId = seciliKelime?.conceptId ? String(seciliKelime.conceptId).trim().toUpperCase() : '';
    if (!conceptId) { setHierarchy(null); setCefrBadges(null); return; }
    let iptal = false;
    // TASK-CEFR-UI-005: CEFR pedagojik rozetleri de aynı Lexeme.conceptId bağlantısıyla
    // statik UI-map'ten çözümlenir (modül düzeyi tek indirme — kart/panel başına istek yok).
    loadCefrUimap().then((m) => { if (!iptal) setCefrBadges(m?.[conceptId] ?? null); });
    loadTaxoV2Uimap().then((concepts) => {
      if (iptal) return;
      const rec = concepts?.[conceptId];
      setHierarchy(rec && (rec.hypernyms?.length || rec.hyponyms?.length)
        ? {
            hypernyms: (rec.hypernyms || []).map((x) => ({ conceptId: x.id, label: x.tr })),
            hyponyms: (rec.hyponyms || []).map((x) => ({ conceptId: x.id, label: x.tr })),
          }
        : null);
    });
    return () => { iptal = true; };
  }, [seciliKelime?.conceptId]);

  useEffect(() => {
    if (!corpusExplorerServiceRef.current || !seciliKelime) { setCorpusData(null); return; }
    const word = seciliKelime.lemma || seciliKelime.word || '';
    if (!word) { setCorpusData(null); return; }
    const sc = normalizeToSourceContents(seciliKelime);
    const allLangs = new Set<string>();
    const validSources: SourceContent[] = [];
    let totalMeanings = 0;
    for (const source of sc) {
      const realMeanings = (source.meanings || []).map(cleanHtml).filter((m) => Boolean(m) && !isPlaceholderMeaning(m));
      if (!realMeanings.length) continue;
      validSources.push(source);
      totalMeanings += realMeanings.length;
      if (source.sourceLanguage) allLangs.add(source.sourceLanguage);
      if (source.targetLanguage) allLangs.add(source.targetLanguage);
    }
    setCorpusData({
      word,
      meaningCount: totalMeanings,
      languages: Array.from(allLangs),
      dictionaries: validSources.map((s) => ({
        file: s.sourceId || s.sourceName || '',
        title: s.sourceName || s.title || '',
        sourceLanguage: s.sourceLanguage || '',
        targetLanguage: s.targetLanguage || '',
        dialect: s.dialect || '',
        year: String(s.year || ''),
        author: s.author || '',
      })),
      totalDictionaries: validSources.length,
    });
  }, [seciliKelime]);

  const isDrawerOpen = open ?? isOpen ?? false;

  useEffect(() => {
    setShowAllFamily(false);
    setFamilyError(null);
    const wfId = seciliKelime?.wordFamilyId;
    if (!wfId) {
      setFamilyInfo(null);
      return;
    }
    if (!isDrawerOpen) return;
    const controller = new AbortController();
    let cancelled = false;
    loadWordFamilyById(wfId, controller.signal)
      .then((info) => {
        if (!cancelled) {
          setFamilyInfo(info);
          setFamilyError(null);
        }
      })
      .catch((err) => {
        if (cancelled || err?.name === 'AbortError') return;
        setFamilyInfo(null);
        setFamilyError('Sözcük ailesi üyeleri şu anda yüklenemedi.');
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [isDrawerOpen, seciliKelime?.wordFamilyId]);

  useEffect(() => {
    if (isDrawerOpen) {
      setOpenLang(null);
      setOpenSrc(null);
      setDeclensionOpen(false);
      setFamilyOpen(false);
      setFamilyFilter('');
    }
  }, [isDrawerOpen, seciliKelime]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isDrawerOpen) {
      window.addEventListener('keydown', handleKeyDown);
      const timer = setTimeout(() => kapatBtnRef.current?.focus(), 50);
      return () => { clearTimeout(timer); window.removeEventListener('keydown', handleKeyDown); };
    }
  }, [isDrawerOpen, onClose]);

  const content = useMemo(() => (seciliKelime ? normalizeDrawerContent(seciliKelime) : null), [seciliKelime]);
  const sourceContents = useMemo(() => (seciliKelime ? normalizeToSourceContents(seciliKelime) : []), [seciliKelime]);

  function extractShortMeaning(text: string): string | null {
    const t = cleanHtml(text);
    if (!t || t.length > 120) return null;
    if (t.includes('букв.') || t.includes('посл.') || t.includes('перен.') || t.includes('погов.') || t.includes('нар.') || t.includes('◊') || t.includes('△')) return null;
    const first = t.split(/[;,/·•]/)[0].trim();
    if (!first || first.length < 2 || first.length > 60) return null;
    return first;
  }

  const resolvedSources = useMemo(() => {
    if (!seciliKelime) return [];
    const entryAny = seciliKelime as {
      sources?: string[];
      dictionaryEvidence?: { sources?: string[] };
      resolvedSources?: ReturnType<typeof resolveLexemeSources>;
    };
    const preResolved = Array.isArray(entryAny.resolvedSources) ? entryAny.resolvedSources : [];
    if (preResolved.length > 0) return preResolved;
    const combinedRaw = [
      ...(Array.isArray(entryAny.sources) ? entryAny.sources : []),
      ...(Array.isArray(entryAny.dictionaryEvidence?.sources) ? entryAny.dictionaryEvidence.sources : []),
    ].filter((s): s is string => typeof s === 'string' && s.trim().length > 0);
    return resolveLexemeSources(combinedRaw);
  }, [seciliKelime]);

  const lexemeLangCards = useMemo(
    () => (seciliKelime ? buildVerifiedTranslationCards(seciliKelime, sourceContents) : []),
    [seciliKelime, sourceContents],
  );

  const trReference = lexemeLangCards.find((c) => c.key === 'tr')?.value || '';

  const verifiedSourceGroups = useMemo(
    () => buildVerifiedSourceGroups(sourceContents, trReference),
    [sourceContents, trReference],
  );

  const displayMetrics = useMemo(
    () =>
      seciliKelime
        ? computeDrawerDisplayMetrics(seciliKelime, sourceContents, resolvedSources, lexemeLangCards)
        : null,
    [seciliKelime, sourceContents, resolvedSources, lexemeLangCards],
  );

  const renderedDictCount = useMemo(() => {
    const ids = new Set<string>();
    for (const grp of verifiedSourceGroups) {
      for (const s of grp.sources) {
        const key = s.sourceId || s.sourceName;
        if (key) ids.add(key);
      }
    }
    return ids.size;
  }, [verifiedSourceGroups]);
  if (!isDrawerOpen || !seciliKelime || !content || !displayMetrics) return null;

  const targetWord = content.cerkesce || content.word;
  const dinle = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(targetWord);
    u.lang = 'ru-RU';
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  };

  const paylas = () => {
    setPaylasimAcik(true);
  };

  const panoyaKopyala = async () => {
    const fullText = formatLexemeFullText({
      entry: seciliKelime,
      translationCards: lexemeLangCards,
      metrics: displayMetrics,
      resolvedSources,
      sourceContents,
      conceptLabelTr: (seciliKelime as Record<string, unknown>).conceptLabelTr as string | undefined,
      hierarchy,
      cefrBadges,
      familyInfo,
      declension,
      origin: typeof window !== 'undefined' ? window.location.origin : undefined,
    });

    const result = await copyTextWithFallback(fullText);
    if (result.ok) {
      setManualCopyText(null);
      setKopyalandi(true);
      toast.success('Tüm sözlük bilgileri kopyalandı');
      setTimeout(() => setKopyalandi(false), 2000);
    } else {
      setManualCopyText(fullText);
      toast.error(result.error || 'Kopyalama başarısız oldu. Metni manuel olarak kopyalayabilirsiniz.');
    }
  };
const variantDisplay = resolveDialectVariantDisplay({
    form: targetWord,
    dialect: seciliKelime.dialect,
    dialectVariants: seciliKelime.dialectVariants,
  });
  const posLower = String(seciliKelime.partOfSpeech || '').toLowerCase();
  const isNoun = /[а-яА-ЯӀӏ]/.test(targetWord) && (!posLower || posLower.includes('noun') || posLower.includes('щыӀэцӀэ'));
  const declension = isNoun ? generateNounDeclension(targetWord) : null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="drawer-title" className="fixed inset-0 z-[9999] flex justify-end">
      <div onClick={onClose} aria-hidden="true" className="fixed inset-0 bg-black/60 backdrop-blur-sm cursor-pointer" />
      <Box
        ref={drawerRef}
        style={{ fontSize: `${metinBoyutu}px`, backgroundColor: 'var(--color-background)' }}
        className="relative z-10 w-full max-w-[540px] h-full shadow-2xl flex flex-col border-l border-[var(--gray-6)]"
      >
        <Flex align="center" justify="between" p="4" className="border-b border-[var(--gray-6)] shrink-0 sticky top-0 z-20" style={{ backgroundColor: 'var(--color-panel-solid)' }}>
          <Heading id="drawer-title" as="h2" size="6" weight="bold" color="orange" highContrast className="truncate">{content.word}</Heading>
          <IconButton ref={kapatBtnRef} type="button" variant="ghost" color="gray" size="2" onClick={onClose} aria-label="Detay çekmecesini kapat">
            <X size={20} aria-hidden="true" />
          </IconButton>
        </Flex>

        {(displayMetrics.uniqueMeaningCount > 0 || displayMetrics.translationLanguageCount > 0 || displayMetrics.sourceDictionaryCount > 0) && (
          <Flex
            data-testid="drawer-metrics-bar"
            wrap="wrap"
            align="center"
            gap="3"
            px="4"
            py="2"
            className="border-b border-[var(--amber-6)] shrink-0"
            style={{ backgroundColor: 'var(--amber-2)' }}
          >
            <Text size="1" weight="medium">{displayMetrics.uniqueMeaningCount} benzersiz anlam</Text>
            <Text size="1" weight="medium">{displayMetrics.translationLanguageCount} çeviri dili</Text>
            <Text size="1" weight="medium">{displayMetrics.sourceDictionaryCount} kaynak sözlük</Text>
            {displayMetrics.sourceRecordCount > displayMetrics.sourceDictionaryCount && (
              <Text size="1" color="gray">{displayMetrics.sourceRecordCount} kaynak kaydı</Text>
            )}
            <Text size="1" color="gray">Lehçe: {displayMetrics.dialect.label}</Text>
          </Flex>
        )}

        <Box className="flex-1 overflow-y-auto p-4 sm:p-5 pb-28 space-y-5">
          <Flex wrap="wrap" gap="2">
            <Badge size="1" color="indigo" variant="soft" highContrast>{displayMetrics.dialect.label}</Badge>
            {seciliKelime.partOfSpeech && (
              <Badge size="1" color="gray" variant="surface" highContrast>{seciliKelime.partOfSpeech.toUpperCase()}</Badge>
            )}
            {seciliKelime.ipa && (
              <Badge size="1" color="cyan" variant="soft" highContrast className="font-mono">[{seciliKelime.ipa}]</Badge>
            )}
            {(() => {
              const ipaInfo = seciliKelime.ipa ? formatIpaProvenance((seciliKelime as { ipaSource?: string }).ipaSource) : null;
              return ipaInfo ? (
                <Badge size="1" color={ipaInfo.isRuleBased ? 'amber' : 'teal'} variant="outline" title={ipaInfo.tooltip}>
                  {ipaInfo.label}
                </Badge>
              ) : null;
            })()}
            {(() => {
              const etymBadge = getEtymologyMeta(seciliKelime.etymologyType);
              return etymBadge ? (
                <Badge size="1" color={etymBadge.color} variant="soft" highContrast>
                  {etymBadge.label}
                </Badge>
              ) : null;
            })()}
          </Flex>

          {variantDisplay && variantDisplay.hasDifference && (
            <section className="space-y-2" aria-label="Diyalekt karşılıkları">
              <SectionHead icon={<Languages size={16} className="text-[var(--orange-9)]" aria-hidden="true" />} extra={<Badge size="1" color="indigo" variant="soft" highContrast>Huvaj &amp; AIG</Badge>}>
                Diyalekt Karşılıkları
              </SectionHead>
              <Card size="2" variant="surface">
                <Flex direction="column" gap="2">
                  <Flex wrap="wrap" align="center" gap="2">
                    <Badge size="1" color="amber" variant="solid" highContrast>ADY</Badge>
                    <Text size="3" weight="bold">{variantDisplay.adyghePrimary}</Text>
                    {variantDisplay.adygheAlternatives.map((alt) => (
                      <Badge key={alt.form} size="1" color="gray" variant="soft">alt: <strong>{alt.form}</strong> ({alt.sourceLabel})</Badge>
                    ))}
                  </Flex>
                  <Flex wrap="wrap" align="center" gap="2">
                    <Badge size="1" color="sky" variant="solid" highContrast>KBD</Badge>
                    <Text size="3" weight="bold">{variantDisplay.kabardianPrimary}</Text>
                  </Flex>
                </Flex>
              </Card>
            </section>
          )}

          {lexemeLangCards.length > 0 && (
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" aria-label="Temel dil karşılıkları">
              {lexemeLangCards.map((card) => (
                <div
                  key={card.key}
                  data-lang={card.key}
                  data-verified={card.isVerified ? 'true' : 'false'}
                  dir={card.isVerified ? card.dir : 'ltr'}
                  className={`rounded-xl border px-3.5 py-2.5 transition-colors ${card.boxClass}`}
                >
                  <div className={`text-[11px] font-bold tracking-wider uppercase ${card.tagClass}`}>
                    {card.tag}
                  </div>
                  <div
                    className={
                      card.isVerified
                        ? 'mt-1 text-sm font-bold leading-snug text-[var(--gray-12)] break-words'
                        : 'mt-1 text-xs font-normal italic leading-snug text-[var(--gray-10)] break-words'
                    }
                  >
                    {card.displayText}
                  </div>
                </div>
              ))}
            </section>
          )}

          {verifiedSourceGroups.length > 0 && (
            <section className="space-y-2" aria-label="Çok dilli karşılıklar ve sözlük kaynakları">
              <SectionHead
                icon={<Globe size={16} className="text-[var(--orange-9)]" aria-hidden="true" />}
                extra={<Badge size="1" color="orange" variant="soft" highContrast><BookOpen size={10} aria-hidden="true" />{renderedDictCount} kaynak sözlük</Badge>}
              >
                Sözlük Kaynakları
              </SectionHead>

              <Card size="1" variant="surface">
                <Flex direction="column">
                  {verifiedSourceGroups.map((grp, idx) => {
                    const langKey = grp.key;
                    const isNative = !grp.isTranslationLang;
                    const isLangOpen = openLang === langKey;
                    const langLabel = grp.label;
                    return (
                      <Box key={langKey}>
                        {idx > 0 && <Separator size="4" />}
                        <Flex align="center" gap="2" px="2" py="2">
                          <span className="w-5 shrink-0 text-center text-sm" aria-hidden="true">
                            {isNative ? <Star size={13} className="fill-amber-500 text-amber-500 inline" /> : <Globe size={13} className="text-[var(--sky-10)] inline" />}
                          </span>
                          <Badge size="1" color={isLangOpen ? 'orange' : isNative ? 'amber' : 'sky'} variant="soft" highContrast className="w-10 justify-center shrink-0 font-mono">
                            {langLabel}
                          </Badge>
                          <Box className="min-w-0 flex-1">
                            <Text size="2" weight={isNative ? 'bold' : 'medium'} className="block break-words">
                              {grp.meanings.slice(0, 3).map(cleanHtml).join(' · ')}
                              {grp.meanings.length > 3 && ` +${grp.meanings.length - 3}`}
                            </Text>
                          </Box>
                          <IconButton type="button" size="1" variant="ghost" color="gray" onClick={() => navigator.clipboard.writeText(grp.meanings.join(', '))} aria-label={`${langLabel} karşılıklarını kopyala`}>
                            <Copy size={12} aria-hidden="true" />
                          </IconButton>
                          <Button type="button" size="1" variant={isLangOpen ? 'solid' : 'soft'} color={isLangOpen ? 'orange' : isNative ? 'amber' : 'gray'} highContrast aria-expanded={isLangOpen} onClick={() => { setOpenLang(isLangOpen ? null : langKey); setOpenSrc(null); }}>
                            <BookOpen size={10} aria-hidden="true" />
                            {grp.sources.length}
                            <ChevronRight size={11} className={`transition-transform ${isLangOpen ? 'rotate-90' : ''}`} aria-hidden="true" />
                          </Button>
                        </Flex>

                        {isLangOpen && (
                          <Box pl="5" pr="2" pb="2" className="space-y-1">
                            {grp.sources.map((s) => {
                              const meta = metaOf(s);
                              const srcKey = s.sourceId || s.sourceName;
                              const sOpen = openSrc === srcKey;
                              const src = meta?.sourceLanguage?.toUpperCase() || s.sourceLanguage?.toUpperCase() || '??';
                              const trg = meta?.targetLanguage?.toUpperCase() || s.targetLanguage?.toUpperCase() || '??';
                              const isMono = src === trg;
                              const author = meta?.author || s.sourceName || s.title || 'Bilinmeyen';
                              const year = meta?.year || '';
                              return (
                                <Box key={srcKey} className="border-t border-[var(--gray-5)] pt-1">
                                  <button type="button" onClick={() => setOpenSrc(sOpen ? null : srcKey)} aria-expanded={sOpen} className="flex w-full items-start gap-2 py-1.5 px-2 rounded text-left hover:bg-[var(--gray-3)] focus-visible:outline-2 focus-visible:outline-[var(--accent-8)]">
                                    <ChevronDown size={12} className={`mt-1 shrink-0 transition-transform ${sOpen ? '' : '-rotate-90'}`} aria-hidden="true" />
                                    <Box className="min-w-0 flex-1">
                                      <Text as="div" size="1" weight="bold" className="truncate">{author} {year ? `(${year})` : ''}</Text>
                                      <Text as="div" size="1" color="gray" className="truncate">{meta?.displayName || s.title || s.sourceName}</Text>
                                    </Box>
                                    <Badge size="1" color={isMono ? 'amber' : 'gray'} variant="soft" className="font-mono shrink-0">{isMono ? src : `${src}→${trg}`}</Badge>
                                  </button>
                                  {sOpen && (
                                    <Box pl="5" py="1" className="space-y-1">
                                      {(s.meanings || []).slice(0, 8).map((m, mIdx) => (
                                        <Text key={mIdx} as="p" size="1" className="border-l-2 border-[var(--orange-8)] pl-2">{mIdx + 1}. {cleanHtml(m)}</Text>
                                      ))}
                                    </Box>
                                  )}
                                </Box>
                              );
                            })}
                          </Box>
                        )}
                      </Box>
                    );
                  })}
                </Flex>
              </Card>
            </section>
          )}

          {resolvedSources.length > 0 && (
            <SourceEntryViewer
              word={targetWord}
              resolvedSources={resolvedSources}
              attestationCount={displayMetrics.sourceRecordCount}
              sectionTitle="Sözlük Tanıklıkları"
            />
          )}

          {declension && (
            <Card size="1" variant="surface">
              <button
                type="button"
                onClick={() => setDeclensionOpen((v) => !v)}
                aria-expanded={declensionOpen}
                className="flex w-full items-center justify-between gap-2 py-1 px-1 text-left"
              >
                <Flex align="center" gap="2">
                  <BookOpen size={15} className="text-[var(--jade-9)]" aria-hidden="true" />
                  <Text size="2" weight="bold">Склонение (İsim Çekimi)</Text>
                  <Badge size="1" color="gray" variant="soft">Закъуэ / Куэд</Badge>
                </Flex>
                <ChevronDown
                  size={15}
                  className={`text-[var(--gray-10)] transition-transform ${declensionOpen ? '' : '-rotate-90'}`}
                  aria-hidden="true"
                />
              </button>
              {declensionOpen && (
                <Box pt="2">
                  <Table.Root size="1" variant="ghost">
                    <Table.Header>
                      <Table.Row>
                        <Table.ColumnHeaderCell>Hal</Table.ColumnHeaderCell>
                        <Table.ColumnHeaderCell>Tekil Belirtili</Table.ColumnHeaderCell>
                        <Table.ColumnHeaderCell>Çoğul Belirtili</Table.ColumnHeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {declension.map((row) => (
                        <Table.Row key={row.caseNameCircassian}>
                          <Table.RowHeaderCell>
                            <Text as="div" weight="bold" size="1">{row.caseNameCircassian}</Text>
                            <Text as="div" size="1" color="gray">{row.caseNameTr}</Text>
                          </Table.RowHeaderCell>
                          <Table.Cell>{row.singularDefinite}</Table.Cell>
                          <Table.Cell>{row.pluralDefinite}</Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </Box>
              )}
            </Card>
          )}

          {hierarchy && (hierarchy.hypernyms.length > 0 || hierarchy.hyponyms.length > 0) && (
            <Card size="1" variant="surface" style={{ borderLeft: '4px solid var(--green-8)' }}>
              <Flex direction="column" gap="2" py="1" px="1">
                <Flex justify="between" align="center">
                  <Flex align="center" gap="2">
                    <GitBranch size={15} className="text-[var(--purple-9)]" aria-hidden="true" />
                    <Text size="2" weight="bold" color="green">Kavram</Text>
                  </Flex>
                  <Badge size="1" color="orange" variant="soft">
                    {String(seciliKelime.conceptId || '')}
                  </Badge>
                </Flex>
                {hierarchy.hypernyms.length > 0 && (
                  <Flex gap="2" align="center" wrap="wrap">
                    <Text size="1" color="gray">Üst kavram</Text>
                    {hierarchy.hypernyms.slice(0, 3).map((h) => (
                      <Link
                        key={`ust-${h.conceptId}`}
                        href={`/kavram/${encodeURIComponent(h.conceptId)}`}
                        style={{ textDecoration: 'none' }}
                      >
                        <Badge
                          size="1"
                          color="violet"
                          variant="soft"
                          title={`Üst kavram: ${h.conceptId}${h.source ? ` · ${h.source}` : ''}`}
                        >
                          ↑ {h.label || h.conceptId}
                        </Badge>
                      </Link>
                    ))}
                    {hierarchy.hypernyms.length > 3 && (
                      <Link href={`/kavram/${encodeURIComponent(String(seciliKelime.conceptId || ''))}`} style={{ textDecoration: 'none' }}>
                        <Badge size="1" color="gray" variant="soft">
                          +{hierarchy.hypernyms.length - 3}
                        </Badge>
                      </Link>
                    )}
                  </Flex>
                )}
                <Separator size="4" />
                <Flex gap="1" wrap="wrap" align="center">
                  <Text size="1" color="gray" mr="1">Alt kavramlar</Text>
                  {hierarchy.hyponyms.length === 0 ? (
                    <Text size="1" color="gray">Alt kavram yok</Text>
                  ) : (
                    <>
                      {hierarchy.hyponyms.slice(0, 8).map((h) => (
                        <Link
                          key={`alt-${h.conceptId}`}
                          href={`/kavram/${encodeURIComponent(h.conceptId)}`}
                          style={{ textDecoration: 'none' }}
                        >
                          <Badge
                            size="1"
                            color="cyan"
                            variant="soft"
                            title={`Alt kavram: ${h.conceptId}${h.source ? ` · ${h.source}` : ''}`}
                          >
                            ↓ {h.label || h.conceptId}
                          </Badge>
                        </Link>
                      ))}
                      {hierarchy.hyponyms.length > 8 && (
                        <Link href={`/kavram/${encodeURIComponent(String(seciliKelime.conceptId || ''))}`} style={{ textDecoration: 'none' }}>
                          <Badge size="1" color="gray" variant="soft">
                            +{hierarchy.hyponyms.length - 8} alt kavram
                          </Badge>
                        </Link>
                      )}
                    </>
                  )}
                </Flex>
                <Link
                  href={`/kavram/${encodeURIComponent(String(seciliKelime.conceptId || ''))}`}
                  style={{ textDecoration: 'none' }}
                >
                  <Badge size="1" color="green" variant="solid">
                    Kavram detayına git →
                  </Badge>
                </Link>
              </Flex>
            </Card>
          )}

          {/* TASK-CEFR-UI-005 — CEFR pedagojik rozetleri: Lexeme.conceptId bağlantısıyla
              statik UI-map'ten; kayıt yoksa kart render edilmez (sahte düzey yok).
              Mevcut morfoloji/aile/kavram/lehçe panellerinden BAĞIMSIZ kompakt kart. */}
          {cefrBadges && cefrBadges.length > 0 && (() => {
            const levels = [...new Set(cefrBadges.map((b) => b.level))];
            const levelColor = (level: string): 'green' | 'blue' | 'purple' =>
              level.startsWith('A') ? 'green' : level.startsWith('B') ? 'blue' : 'purple';
            const nonTax = cefrBadges.filter((b) => b.taxonomyStatus && b.taxonomyStatus !== 'LINKED');
            const REASON_TR: Record<string, string> = {
              pronoun_or_interrogative: 'zamir · soru sözcüğü',
              conjunction_adposition_or_discourse_adverb: 'bağlaç · edat · söylem zarfı',
              adjective_quantifier_or_phrase_modifier: 'sıfat · niceleyici · ifade değiştirici',
            };
            const reasons = [...new Set(nonTax.map((b) => b.taxonomyExclusionReason).filter(Boolean))] as string[];
            const functional = reasons.length > 0 && reasons.every(
              (r) => r === 'pronoun_or_interrogative' || r === 'conjunction_adposition_or_discourse_adverb',
            );
            return (
              <Card size="1" variant="surface">
                <Flex direction="column" gap="1" py="1" px="1">
                  <Flex justify="between" align="center">
                    <Text size="2" weight="bold" color="grass">Dil Öğrenme Düzeyi</Text>
                    <Badge size="1" color="gray" variant="soft">CEFR</Badge>
                  </Flex>
                  <Flex gap="1" wrap="wrap" align="center">
                    {levels.map((level) => {
                      const themes = cefrBadges.filter((b) => b.level === level).map((b) => b.cefrId).filter(Boolean);
                      return (
                        <Badge
                          key={level}
                          size="1"
                          variant="soft"
                          color={levelColor(level)}
                          title={`Düzey ${level}${themes.length ? ` · Tema: ${themes.join(', ')}` : ''} · CEFR pedagojik sınıflandırması`}
                        >
                          {level}
                        </Badge>
                      );
                    })}
                  </Flex>
                  {nonTax.length > 0 && (
                    <Text size="1" color="gray">
                      {functional
                        ? 'İşlevsel sözcük: taksonomik IS-A hiyerarşisine dahil edilmez.'
                        : 'Taksonomi dışı: kavramın eksik olduğu anlamına gelmez.'}{' '}
                      {reasons.length > 0 && `(${reasons.map((r) => REASON_TR[r] ?? r).join(', ')})`}
                    </Text>
                  )}
                </Flex>
              </Card>
            );
          })()}

          {(seciliKelime.rootIds?.length || seciliKelime.wordFamilyId || seciliKelime.conceptId) && (
            <Card size="1" variant="surface">
              <button
                type="button"
                onClick={() => setFamilyOpen((v) => !v)}
                aria-expanded={familyOpen}
                className="flex w-full items-center justify-between gap-2 py-1 px-1 text-left"
              >
                <Flex align="center" gap="2" wrap="wrap">
                  <Users size={15} className="text-[var(--purple-9)]" aria-hidden="true" />
                  <Text size="2" weight="bold">Kök &amp; Türev Ailesi</Text>
                  {familyInfo?.rootForm && (
                    <Badge size="1" color="jade" variant="soft" highContrast>
                      Kök: {familyInfo.rootForm}
                    </Badge>
                  )}
                  {familyInfo && familyInfo.members.length > 0 && (
                    <Badge size="1" color="purple" variant="soft" highContrast>
                      {familyInfo.members.length} üye
                    </Badge>
                  )}
                </Flex>
                <ChevronDown
                  size={15}
                  className={`shrink-0 text-[var(--gray-10)] transition-transform ${familyOpen ? '' : '-rotate-90'}`}
                  aria-hidden="true"
                />
              </button>

              {familyOpen && (
                <Flex direction="column" gap="2.5" pt="3">
                  <Flex wrap="wrap" gap="2" className="pb-2 border-b border-[var(--gray-5)]">
                    {seciliKelime.rootIds?.length ? (
                      <Badge size="1" color="jade" variant="outline" className="font-mono">
                        Kök ID: {seciliKelime.rootIds.join(', ')}
                      </Badge>
                    ) : null}
                    {seciliKelime.wordFamilyId ? (
                      <Badge size="1" color="purple" variant="outline" className="font-mono">
                        Aile: {seciliKelime.wordFamilyId}
                      </Badge>
                    ) : null}
                    {seciliKelime.conceptId ? (
                      <Badge size="1" color="orange" variant="outline" className="font-mono">
                        Kavram: {seciliKelime.conceptId}
                      </Badge>
                    ) : null}
                  </Flex>

                  {familyError && (
                    <Callout.Root size="1" color="red" variant="soft" role="alert">
                      <Callout.Text>{familyError}</Callout.Text>
                    </Callout.Root>
                  )}

                  {familyInfo && familyInfo.members.length > 0 && (() => {
                    const qf = familyFilter.trim().toLowerCase();
                    const filteredMembers = qf
                      ? familyInfo.members.filter(
                          (m) =>
                            m.form.toLowerCase().includes(qf) ||
                            (m.literalMeaning || '').toLowerCase().includes(qf)
                        )
                      : familyInfo.members;
                    const visibleMembers = showAllFamily || qf ? filteredMembers : filteredMembers.slice(0, 14);
return (
                      <>
                        {familyInfo.members.length > 8 && (
                          <input
                            type="text"
                            value={familyFilter}
                            onChange={(e) => setFamilyFilter(e.target.value)}
                            placeholder={`${familyInfo.members.length} türev içinde ara...`}
                            className="w-full rounded-md border border-[var(--gray-6)] bg-[var(--color-background)] px-2.5 py-1 text-xs outline-none focus:border-[var(--purple-8)]"
                          />
                        )}
                        <Flex wrap="wrap" gap="1.5">
                          {visibleMembers.map((m) => {
                            const isCurrent = m.form === targetWord || m.id === seciliKelime.id;
                            const isRoot = familyInfo.rootForm && m.form.toLowerCase() === familyInfo.rootForm.toLowerCase();
                            return (
                              <Button
                                key={m.id}
                                type="button"
                                size="1"
                                variant={isCurrent ? 'solid' : isRoot ? 'surface' : 'soft'}
                                color={isCurrent ? 'purple' : isRoot ? 'jade' : 'gray'}
                                highContrast
                                title={m.literalMeaning || m.form}
                                onClick={() => {
                                  if (!isCurrent && m.form && onConceptClick) onConceptClick(m.form);
                                }}
                              >
                                {m.form}
                                {m.literalMeaning ? ` · ${m.literalMeaning.slice(0, 22)}` : ''}
                              </Button>
                            );
                          })}
                        </Flex>
                        {!qf && filteredMembers.length > 14 && (
                          <Button
                            type="button"
                            size="1"
                            variant="ghost"
                            color="purple"
                            onClick={() => setShowAllFamily((v) => !v)}
                          >
                            {showAllFamily
                              ? 'Daralt'
                              : `Tümünü göster (+${filteredMembers.length - 14} türev)`}
                          </Button>
                        )}
                      </>
                    );
                  })()}
                </Flex>
              )}
            </Card>
          )}
        </Box>

        <PaylasimGorseliModal
          isOpen={paylasimAcik}
          onClose={() => setPaylasimAcik(false)}
          kelime={{
            id: seciliKelime.id,
            baslik: 'ÇERKESÇE SÖZLÜK',
            kelime: targetWord,
            anlam:
              lexemeLangCards.find((c) => c.key === 'tr' && c.isVerified)?.value ||
              lexemeLangCards.find((c) => c.isVerified)?.value ||
              '',
            lehce: displayMetrics.dialect.label,
            kaynak: resolvedSources[0]
              ? `${resolvedSources[0].title}${resolvedSources[0].year && /^\d{4}$/.test(String(resolvedSources[0].year)) && !/^0+$/.test(String(resolvedSources[0].year)) ? ` (${resolvedSources[0].year})` : ''}`
              : null,
            kaynaklar: resolvedSources.map((s) => s.title),
            tarih: new Date().toLocaleDateString('tr-TR', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            }),
            ornekCiftleri: Array.isArray((seciliKelime as Record<string, unknown>).examples)
              ? ((seciliKelime as Record<string, unknown>).examples as Array<unknown>)
                  .map((ex) => {
                    if (typeof ex === 'string') return { metin: ex, ceviri: null, kaynak: null };
                    if (ex && typeof ex === 'object') {
                      const e = ex as Record<string, unknown>;
                      const metin = String(e.text ?? e.sentence ?? e.ady ?? e.kbd ?? '').trim();
                      const ceviri = e.tr ? String(e.tr).trim() : e.translation ? String(e.translation).trim() : null;
                      const kaynak = e.source ? String(e.source).trim() : null;
                      return metin ? { metin, ceviri, kaynak } : null;
                    }
                    return null;
                  })
                  .filter((x): x is { metin: string; ceviri: string | null; kaynak: string | null } => Boolean(x))
                  .slice(0, 3)
              : undefined,
            ornekler: sourceContents
              .flatMap((s) => (s.meanings || []).filter((m) => m.includes('◊') || m.includes('—')))
              .slice(0, 3),
          }}
        />

        <Flex gap="2" p="3" className="absolute inset-x-0 bottom-0 z-20 border-t border-[var(--gray-6)]" style={{ backgroundColor: 'var(--color-panel-solid)' }}>
          <Button type="button" size="2" variant="soft" color="gray" highContrast onClick={panoyaKopyala} className="flex-1">
            {kopyalandi ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {kopyalandi ? 'Kopyalandı' : 'Kopyala'}
          </Button>
          <Button type="button" size="2" variant="soft" color="indigo" highContrast onClick={dinle} disabled={!hasSpeechSupport} className="flex-1">
            <Volume2 size={16} aria-hidden="true" />
            Dinle
          </Button>
          <Button type="button" size="2" variant="solid" color="orange" highContrast onClick={paylas} className="flex-1">
            <Share2 size={16} aria-hidden="true" />
            Paylaş
          </Button>
        </Flex>

        {manualCopyText !== null && (
          <Box
            p="3"
            className="absolute inset-x-3 bottom-16 z-30 rounded-xl border border-[var(--gray-7)] shadow-xl space-y-2"
            style={{ backgroundColor: 'var(--color-panel-solid)' }}
          >
            <Flex align="center" justify="between" gap="2">
              <Text size="1" weight="bold">Manuel Kopyalama</Text>
              <Button type="button" size="1" variant="ghost" color="gray" onClick={() => setManualCopyText(null)}>
                Kapat
              </Button>
            </Flex>
            <textarea
              readOnly
              value={manualCopyText}
              aria-label="Manuel kopyalama metni"
              rows={5}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded-lg border border-[var(--gray-6)] bg-[var(--color-background)] p-2 text-xs font-mono"
            />
          </Box>
        )}
      </Box>
    </div>
  );
}
