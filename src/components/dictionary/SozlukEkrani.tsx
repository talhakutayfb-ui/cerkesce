'use client';

import { useState, useCallback, useMemo, useRef } from 'react';
import {
  Box,
  Flex,
  Button,
  Text,
  Heading,
  Callout,
  Spinner,
} from '@radix-ui/themes';
import { MagnifyingGlassIcon, InfoCircledIcon } from '@radix-ui/react-icons';
import SearchBox from '@/components/dictionary/SearchBox';
import SozlukWorkspaceShell from '@/components/dictionary/SozlukWorkspaceShell';
import KelimeKarti from '@/components/dictionary/KelimeKarti';
import KelimeDetayDrawer from '@/components/dictionary/KelimeDetayDrawer';
import GununKelimesiKart from '@/components/dictionary/GununKelimesiKart';
import {
  type DialectFilterValue,
} from '@/components/dictionary/DialectFilter';
import {
  type LanguageFilterValue,
} from '@/components/dictionary/LanguageFilter';
import {
  type EtymologyFilterValue,
  normalizeEtymologyCategory,
} from '@/components/dictionary/EtymologyFilter';
import FilterDropdown from '@/components/dictionary/FilterDropdown';
import AramaGecmisi from '@/components/dictionary/AramaGecmisi';
import { normalizeDialect } from '@/lib/normalizers/dialectNormalizer';
import { normalizeLanguage } from '@/lib/normalizers/languageNormalizer';
import { resolveSourceMetadata } from '@/lib/normalizers/sourceMetadataResolver';
import { useAramaGecmisi } from '@/hooks/useAramaGecmisi';
import type { KelimeItem } from '@/components/dictionary/KelimeKarti';
import { useKaydedilenler } from '@/hooks/useKaydedilenler';
import { useKlavyeKisayollari } from '@/hooks/useKlavyeKisayollari';
import type {
  DictionaryEntry,
  HomepageFeaturedLexeme,
  HomepageInitialData,
  PosFilterValue,
} from '@/types/dictionary';
import CircassianMotifDivider from '@/components/homepage/CircassianMotifDivider';
import CorpusStatsBar from '@/components/homepage/CorpusStatsBar';
import FeaturedLexemeGrid from '@/components/homepage/FeaturedLexemeGrid';
import MultilingualShowcase from '@/components/homepage/MultilingualShowcase';
import { normalizePosCategory } from '@/lib/homepage/posUtils';

const POS_FILTER_OPTIONS: ReadonlyArray<{ value: PosFilterValue; label: string }> = [
  { value: 'ALL', label: 'Tümü' },
  { value: 'noun', label: 'İsim' },
  { value: 'verb', label: 'Fiil' },
  { value: 'adjective', label: 'Sıfat' },
  { value: 'adverb', label: 'Zarf' },
  { value: 'other', label: 'Diğer' },
];

export interface SozlukEkraniProps {
  initialData?: HomepageInitialData;
}

export default function SozlukEkrani({ initialData }: SozlukEkraniProps = {}) {
  const [sonuclar, setSonuclar] = useState<KelimeItem[]>([]);
  const [yukleniyor, setYukleniyor] = useState<boolean>(false);
  const [aramaHatasi, setAramaHatasi] = useState<string>('');
  const [seciliKelime, setSeciliKelime] = useState<DictionaryEntry | null>(null);
  const [drawerAcik, setDrawerAcik] = useState<boolean>(false);
  const [aramaMetni, setAramaMetni] = useState<string>('');
  const [externalQuery, setExternalQuery] = useState<string>('');
  const [tumunuGoster, setTumunuGoster] = useState<boolean>(false);
  const [klavyeAcik, setKlavyeAcik] = useState<boolean>(false);
  const aramaInputRef = useRef<HTMLInputElement>(null);

  const [dialectFilter, setDialectFilter] = useState<DialectFilterValue>('ALL');
  const [languageFilter, setLanguageFilter] = useState<LanguageFilterValue>('ALL');
  const [etymologyFilter, setEtymologyFilter] = useState<EtymologyFilterValue>('ALL');
  const [posFilter, setPosFilter] = useState<PosFilterValue>('ALL');

  const { kayitliMi, kayitToggle } = useKaydedilenler();

  useKlavyeKisayollari({
    onEscape: () => {
      setDrawerAcik(false);
    },
  });

  const {
    gecmis,
    ekle: gecmiseEkle,
    sil: gecmistenSil,
    temizle: gecmisiTemizle,
  } = useAramaGecmisi();

  const handleSearch = useCallback(
    async (query: string, mode: string = 'baslayan') => {
      if (!query.trim()) {
        setSonuclar([]);
        setAramaMetni('');
        setAramaHatasi('');
        return;
      }

      setYukleniyor(true);
      setAramaHatasi('');
      setAramaMetni(query);
      setExternalQuery(query);
      setTumunuGoster(false);
      setDialectFilter('ALL');
      setLanguageFilter('ALL');
      setEtymologyFilter('ALL');
      setPosFilter('ALL');

      gecmiseEkle(query);

      try {
        const cleanQuery = query.trim();
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(cleanQuery)}&mode=${mode}`
        );
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();

        if (data.success && data.results && Array.isArray(data.results)) {
          const results: KelimeItem[] = data.results.map(
            (entry: any, idx: number) => {
              const word =
                entry.form ||
                entry.spelling ||
                entry.word ||
                entry.kelime ||
                entry.headword ||
                entry.lemma ||
                entry.dialectVariants?.adyghe ||
                entry.dialectVariants?.kabardian ||
                '';

              const anlamlarSet = new Set<string>();

              if (Array.isArray(entry.meanings)) {
                entry.meanings.forEach((m: any) => {
                  const text = m?.text || m?.value || m?.meaning || '';
                  if (text.trim()) anlamlarSet.add(text.trim());
                });
              }

              if (Array.isArray(entry.definitions)) {
                entry.definitions.forEach((d: any) => {
                  const text = d?.meaning || d?.tanim || d?.text || '';
                  if (text.trim()) anlamlarSet.add(text.trim());
                });
              }

              if (Array.isArray(entry.kaynaklar)) {
                entry.kaynaklar.forEach((k: any) => {
                  const text = k?.anlam || k?.meaning || '';
                  if (text.trim()) anlamlarSet.add(text.trim());
                });
              }

              const rawTrList = Array.isArray(entry.translations?.tr)
                ? entry.translations.tr
                : typeof entry.tr === 'string'
                  ? [entry.tr]
                  : [];
              rawTrList.forEach((t: any) => {
                if (typeof t === 'string' && t.trim()) anlamlarSet.add(t.trim());
              });

              const multiLangCandidates = [
                entry.tr,
                entry.anlam,
                entry.translation,
                entry.definition,
                entry.meaning,
                entry.tanim,
                entry.literalMeaning,
                entry.en,
                Array.isArray(entry.translations?.en)
                  ? entry.translations.en.join(', ')
                  : entry.translations?.en,
                entry.ru,
                Array.isArray(entry.translations?.ru)
                  ? entry.translations.ru.join(', ')
                  : entry.translations?.ru,
                entry.ar,
                Array.isArray(entry.translations?.ar)
                  ? entry.translations.ar.join(', ')
                  : entry.translations?.ar,
              ];
              multiLangCandidates.forEach((cand) => {
                if (typeof cand === 'string' && cand.trim()) {
                  anlamlarSet.add(cand.trim());
                }
              });

              const anlamlar = Array.from(anlamlarSet);
              const verifiedTr = [
                typeof entry.translations?.tr === 'string'
                  ? entry.translations.tr
                  : Array.isArray(entry.translations?.tr)
                    ? entry.translations.tr.join(', ')
                    : '',
                typeof entry.tr === 'string' ? entry.tr : '',
                typeof entry.literalMeaning === 'string' ? entry.literalMeaning : '',
              ].find((v) => v.trim().length > 0)?.trim() || '';
              const ilkAnlam = verifiedTr || anlamlar[0] || '';

              const kaynakDialect = entry.kaynaklar?.[0]?.sourceFile
                ? resolveSourceMetadata(entry.kaynaklar[0].sourceFile).dialect
                : null;
              const resolvedDialect = entry.dialect || entry.lehce || kaynakDialect || 'ADY';

              return {
                id: entry.id || `${query}-${idx}`,
                kelime: word,
                form: entry.form || word,
                madde: entry.headword || entry.form || word,
                anlam: ilkAnlam,
                ilkAnlam,
                literalMeaning: entry.literalMeaning || undefined,
                anlamlar,
                kaynaklar: entry.kaynaklar || [],
                lehce: resolvedDialect,
                dialect: resolvedDialect,
                rootIds: entry.rootIds || [],
                rootForm: entry.rootForm || null,
                wordFamilyId: entry.wordFamilyId || null,
                etymologyType: entry.etymologyType || null,
                conceptId: entry.conceptId || null,
                ipa: entry.ipa || null,
                ipaSource: entry.ipaSource || null,
                partOfSpeech: entry.partOfSpeech || null,
                dialectVariants: entry.dialectVariants || null,
                tr: typeof entry.tr === 'string' ? entry.tr : undefined,
                en: typeof entry.en === 'string' ? entry.en : undefined,
                ru: typeof entry.ru === 'string' ? entry.ru : undefined,
                ar: typeof entry.ar === 'string' ? entry.ar : undefined,
                translations: entry.translations || undefined,
                senses: Array.isArray(entry.senses) ? entry.senses : undefined,
                sources: Array.isArray(entry.sources) ? entry.sources : undefined,
                resolvedSources: Array.isArray(entry.resolvedSources) ? entry.resolvedSources : undefined,
                dictionaryEvidence: entry.dictionaryEvidence || undefined,
                examples: Array.isArray(entry.examples) ? entry.examples : undefined,
                derivation: entry.derivation && typeof entry.derivation === 'object' ? entry.derivation : undefined,
                conceptLabelTr: typeof entry.conceptLabelTr === 'string' ? entry.conceptLabelTr : null,
              };
            }
          );

          setSonuclar(results);
        } else {
          setSonuclar([]);
        }
      } catch (error) {
        console.error('Arama hatası:', error);
        setAramaHatasi('Arama şu anda tamamlanamadı. Bağlantınızı kontrol edip tekrar deneyin.');
        setSonuclar([]);
      } finally {
        setYukleniyor(false);
      }
    },
    [gecmiseEkle]
  );

  const handleKelimeSec = (kelime: KelimeItem) => {
    const dictionaryEntry: DictionaryEntry = {
      id: kelime.id,
      word: kelime.kelime,
      meaning: kelime.anlam || kelime.ilkAnlam || '',
      anlam: kelime.anlam || kelime.ilkAnlam || '',
      definition: kelime.anlam || kelime.ilkAnlam || '',
      tanim: kelime.anlam || kelime.ilkAnlam || '',
      definitions:
        kelime.anlamlar?.map((anlam) => ({ meaning: anlam, tanim: anlam })) || [],
      kaynaklar: kelime.kaynaklar || [],
      lehce: kelime.lehce || 'ADY',
      dialect: kelime.lehce || 'ADY',
      group: kelime.kaynaklar?.[0] as any,
      rootIds: kelime.rootIds || [],
      rootForm: kelime.rootForm || null,
      wordFamilyId: kelime.wordFamilyId || null,
      etymologyType: kelime.etymologyType || null,
      conceptId: kelime.conceptId || null,
      ipa: kelime.ipa || null,
      ipaSource: kelime.ipaSource || undefined,
      partOfSpeech: kelime.partOfSpeech || null,
      dialectVariants: kelime.dialectVariants || null,
      literalMeaning: kelime.literalMeaning || undefined,
      tr: kelime.tr,
      en: kelime.en,
      ru: kelime.ru,
      ar: kelime.ar,
      translations: kelime.translations,
      senses: kelime.senses,
      sources: kelime.sources,
      resolvedSources: kelime.resolvedSources,
      dictionaryEvidence: kelime.dictionaryEvidence,
      examples: kelime.examples,
      derivation: kelime.derivation,
      conceptLabelTr: kelime.conceptLabelTr,
    };

    setSeciliKelime(dictionaryEntry);
    setDrawerAcik(true);
  };

  const handleFeaturedSelect = (item: HomepageFeaturedLexeme) => {
    const allMeanings = [item.tr, item.en, item.ru, item.ar].filter(
      (v): v is string => typeof v === 'string' && v.trim().length > 0
    );
    const dictionaryEntry: DictionaryEntry = {
      id: item.id,
      word: item.form,
      meaning: item.tr,
      anlam: item.tr,
      definition: item.tr,
      tanim: item.tr,
      definitions: allMeanings.map((meaning) => ({ meaning, tanim: meaning })),
      kaynaklar: [],
      lehce: item.dialect,
      dialect: item.dialect,
      rootIds: item.rootIds || [],
      wordFamilyId: item.wordFamilyId || null,
      etymologyType: item.etymologyType || null,
      conceptId: item.conceptId || null,
      ipa: item.ipa || null,
      partOfSpeech: item.partOfSpeech || null,
      dialectVariants: item.dialectVariants || null,
      tr: item.tr,
      en: item.en,
      ru: item.ru,
      ar: item.ar,
      translations: {
        tr: item.tr,
        en: item.en,
        ru: item.ru,
        ar: item.ar,
      },
    };
    setSeciliKelime(dictionaryEntry);
    setDrawerAcik(true);
  };

  const filtrelenmisSonuclar = useMemo(() => {
    return sonuclar.filter((kelime) => {
      if (dialectFilter !== 'ALL') {
        const canonical = normalizeDialect(kelime.lehce);
        if (canonical !== dialectFilter) return false;
      }

      if (posFilter !== 'ALL') {
        if (normalizePosCategory(kelime.partOfSpeech) !== posFilter) return false;
      }

      if (etymologyFilter !== 'ALL') {
        const canonicalEtym = normalizeEtymologyCategory(kelime.etymologyType);
        if (canonicalEtym !== etymologyFilter) return false;
      }

      if (languageFilter !== 'ALL') {
        const ilkKaynak = kelime.kaynaklar?.[0];
        const targetLang = ilkKaynak?.sourceFile
          ? resolveSourceMetadata(ilkKaynak.sourceFile).targetLanguage
          : null;
        const canonical = normalizeLanguage(targetLang);
        if (canonical !== languageFilter) return false;
      }

      return true;
    });
  }, [sonuclar, dialectFilter, posFilter, languageFilter, etymologyFilter]);

  const filtrelenmisOneCikanlar = useMemo(() => {
    const list = initialData?.featured ?? [];
    if (posFilter === 'ALL') return list;
    return list.filter((item) => item.posCategory === posFilter);
  }, [initialData?.featured, posFilter]);

  const activePosLabel =
    posFilter === 'ALL'
      ? null
      : (POS_FILTER_OPTIONS.find((opt) => opt.value === posFilter)?.label ?? null);

  const etymologyCounts = useMemo(() => {
    const counts: Record<EtymologyFilterValue, number> = {
      ALL: sonuclar.length,
      native: 0,
      borrowed: 0,
      loanword: 0,
      proper_noun: 0,
      affix: 0,
    };

    sonuclar.forEach((kelime) => {
      const cat = normalizeEtymologyCategory(kelime.etymologyType);
      if (cat) counts[cat]++;
    });

    return counts;
  }, [sonuclar]);

  const dialectCounts = useMemo(() => {
    const counts: Record<DialectFilterValue, number> = {
      ALL: sonuclar.length,
      ADY: 0,
      KBD: 0,
    };

    sonuclar.forEach((kelime) => {
      const canonical = normalizeDialect(kelime.lehce);
      if (canonical === 'ADY') counts.ADY++;
      else if (canonical === 'KBD') counts.KBD++;
    });

    return counts;
  }, [sonuclar]);

  const languageCounts = useMemo(() => {
    const counts: Record<LanguageFilterValue, number> = {
      ALL: sonuclar.length,
      TR: 0,
      EN: 0,
      RU: 0,
      AR: 0,
      CIRC: 0,
      MULTI: 0,
    };

    sonuclar.forEach((kelime) => {
      const ilkKaynak = kelime.kaynaklar?.[0];
      const targetLang = ilkKaynak?.sourceFile
        ? resolveSourceMetadata(ilkKaynak.sourceFile).targetLanguage
        : null;
      const canonical = normalizeLanguage(targetLang);

      if (canonical === 'TR') counts.TR++;
      else if (canonical === 'EN') counts.EN++;
      else if (canonical === 'RU') counts.RU++;
      else if (canonical === 'AR') counts.AR++;
    });

    return counts;
  }, [sonuclar]);

  const bosArama = sonuclar.length === 0 && !aramaMetni && !yukleniyor;
  const goruntulenenSonuclar = tumunuGoster
    ? filtrelenmisSonuclar
    : filtrelenmisSonuclar.slice(0, 3);
  const dahaFazlaSonucVarmi =
    filtrelenmisSonuclar.length > 3 && !tumunuGoster;

  return (
    <SozlukWorkspaceShell
      activeTab="sozluk"
      eyebrow="ÇERKESÇE SÖZLÜK VE DİL KORPUSU"
      title="Çerkesçe Sözlük"
      description="Batı Adığece (ADY) ve Doğu Çerkesçesi / Kabardeyce (KBD) söz varlığını Türkçe, İngilizce, Rusça ve Arapça karşılıklarıyla araştırın; ortak akıllı klavye ve Latin–Kiril dönüştürücüyü kullanın."
      helpTitle="Sözlük Kullanım Rehberi"
      helpDescription="Arama, lehçe ayrımı ve klavye kısayolları"
      helpContent={
        <>
          <p>
            <strong>Dört dilli arama:</strong> Türkçe (TR), İngilizce (EN), Rusça (RU), Arapça (AR) veya Çerkesçe (Kiril/Latin) yazarak arama yapabilirsiniz.
          </p>
          <p>
            <strong>Lehçe ayrımı:</strong> <strong>ADY</strong> (Batı Adığece), <strong>KBD</strong> (Doğu Çerkesçesi / Kabardeyce) ve <strong>Ortak (COMMON)</strong> kayıtlar birbirinden bağımsız sınıflandırılır.
          </p>
          <p>
            <strong>Akıllı klavye:</strong> Klavye düğmesiyle açılır, arama kutusundaki imleç konumunu koruyarak karakter ekler ve <code>Esc</code> tuşuyla kapanır.
          </p>
          <p>
            <strong>Sözcük türü filtreleri:</strong> <em>İsim, Fiil, Sıfat, Zarf, Diğer</em> çipleri hem öne çıkan kayıtları hem canlı sonuçları filtreler.
          </p>
        </>
      }
    >
      <Flex direction="column" gap="4" width="100%">
        <CircassianMotifDivider />

        {/* Merkezi Arama Kartı + Sözcük Türü Filtreleri (1120px ana içerik genişliğiyle hizalı) */}
        <section
          aria-label="Sözlük arama alanı"
          className="w-full min-w-0 overflow-hidden rounded-[var(--ds-radius-card)] border border-[var(--ds-border)] bg-[var(--ds-surface)] p-4 sm:p-[var(--ds-pad-card)] shadow-sm space-y-[var(--ds-gap)]"
        >
          <SearchBox
            onSearch={handleSearch}
            externalQuery={externalQuery}
            inputRef={aramaInputRef}
            klavyeAcik={klavyeAcik}
            setKlavyeAcik={setKlavyeAcik}
            filterSlot={
              sonuclar.length > 1 ? (
                <FilterDropdown
                  activeCount={
                    (dialectFilter !== 'ALL' ? 1 : 0) +
                    (languageFilter !== 'ALL' ? 1 : 0)
                  }
                  dialectFilter={dialectFilter}
                  onDialectChange={setDialectFilter}
                  dialectCounts={dialectCounts}
                  languageFilter={languageFilter}
                  onLanguageChange={setLanguageFilter}
                  languageCounts={languageCounts}
                />
              ) : null
            }
          />

          <div
            role="group"
            aria-label="Sözcük türü filtreleri"
            className="flex flex-wrap items-center gap-2 border-t border-[var(--ds-border)]/70 pt-3"
          >
            <span className="mr-1 text-xs font-medium text-[var(--ds-text-muted)]">
              Sözcük türü:
            </span>
            {POS_FILTER_OPTIONS.map(({ value, label }) => {
              const active = posFilter === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setPosFilter(value);
                    setTumunuGoster(false);
                  }}
                  className={`inline-flex h-[var(--ds-h-filter)] items-center rounded-full px-3.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                    active
                      ? 'bg-[var(--ds-accent)] text-white shadow-sm hover:bg-[var(--ds-accent-hover)]'
                      : 'border border-[var(--ds-border)] bg-[var(--ds-bg)] text-[var(--ds-text)] hover:border-[var(--ds-accent)] hover:text-[var(--ds-accent)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </section>

        {gecmis.length > 0 && !aramaMetni && (
          <AramaGecmisi
            gecmis={gecmis}
            onSec={(sorgu) => {
              handleSearch(sorgu, 'baslayan');
            }}
            onSil={gecmistenSil}
            onTemizle={gecmisiTemizle}
          />
        )}

        {bosArama && initialData?.stats && (
          <MultilingualShowcase
            stats={initialData.stats}
            onSampleSearch={(q) => handleSearch(q, 'tam')}
          />
        )}

        {bosArama && initialData?.featured && initialData.featured.length > 0 && (
          <FeaturedLexemeGrid
            items={filtrelenmisOneCikanlar}
            activePosLabel={activePosLabel}
            onSelect={handleFeaturedSelect}
            onSearchWord={(word) => handleSearch(word, 'tam')}
          />
        )}

        {bosArama && (
          <Box>
            <GununKelimesiKart />
          </Box>
        )}

        {bosArama && initialData?.stats && (
          <CorpusStatsBar stats={initialData.stats} />
        )}

        {yukleniyor && (
          <Flex
            direction="column"
            align="center"
            justify="center"
            gap="2"
            py="6"
            role="status"
            aria-live="polite"
          >
            <Spinner size="3" />
            <Text size="2" color="gray" weight="medium">
              Sözlükte aranıyor...
            </Text>
          </Flex>
        )}

        {sonuclar.length > 0 && (
          <Flex align="center" justify="between" px="1">
            <Heading as="h2" size="3" weight="bold" role="status" aria-live="polite">
              Sonuçlar ({filtrelenmisSonuclar.length}
              {(dialectFilter !== 'ALL' || languageFilter !== 'ALL' || etymologyFilter !== 'ALL') &&
                ` / ${sonuclar.length}`}
              )
            </Heading>
          </Flex>
        )}

        <Flex direction="column" gap="2" role="region" aria-label="Arama sonuçları">
          {goruntulenenSonuclar.map((kelime, index) => (
            <KelimeKarti
              key={kelime.id ?? `kelime-${index}`}
              data={kelime}
              onClick={() => handleKelimeSec(kelime)}
              favoriMi={kayitliMi(kelime.id)}
              onFavoriToggle={() =>
                kayitToggle({
                  id: kelime.id,
                  kelime: kelime.kelime,
                  anlam: kelime.anlam || kelime.ilkAnlam || '',
                  lehce: kelime.lehce,
                  tarih: new Date().toISOString(),
                })
              }
            />
          ))}
        </Flex>

        {!yukleniyor &&
          aramaMetni &&
          sonuclar.length > 0 &&
          filtrelenmisSonuclar.length === 0 && (
            <Callout.Root color="amber" variant="surface" role="status">
              <Callout.Icon>
                <InfoCircledIcon aria-hidden="true" />
              </Callout.Icon>
              <Callout.Text>
                Bu lehçe veya dil filtresinde eşleşen sonuç bulunamadı. Farklı bir filtre seçmeyi deneyin.
              </Callout.Text>
            </Callout.Root>
          )}

        {dahaFazlaSonucVarmi && (
          <Flex justify="center" pt="1">
            <Button
              type="button"
              variant="solid"
              color="jade"
              size="2"
              highContrast
              onClick={() => setTumunuGoster(true)}
            >
              Tüm Sonuçları Göster ({filtrelenmisSonuclar.length - 3} daha)
            </Button>
          </Flex>
        )}

        {aramaHatasi && (
          <Callout.Root color="red" variant="soft" role="alert">
            <Callout.Icon>
              <InfoCircledIcon aria-hidden="true" />
            </Callout.Icon>
            <Callout.Text>{aramaHatasi}</Callout.Text>
          </Callout.Root>
        )}

        {!yukleniyor && !aramaHatasi && aramaMetni && sonuclar.length === 0 && (
          <Callout.Root color="gray" variant="surface" role="status">
            <Callout.Icon>
              <MagnifyingGlassIcon aria-hidden="true" />
            </Callout.Icon>
            <Callout.Text>
              <strong>&ldquo;{aramaMetni}&rdquo;</strong> için sonuç bulunamadı. Yazımı veya klavye düzenini kontrol edip tekrar deneyin.
            </Callout.Text>
          </Callout.Root>
        )}

        <KelimeDetayDrawer
          isOpen={drawerAcik}
          onClose={() => setDrawerAcik(false)}
          seciliKelime={seciliKelime}
          onConceptClick={(word) => {
            setDrawerAcik(false);
            handleSearch(word, 'tam');
          }}
        />
      </Flex>
    </SozlukWorkspaceShell>
  );
}

