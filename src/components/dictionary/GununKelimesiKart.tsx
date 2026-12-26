'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';
import { Button, Flex, Heading, Text } from '@radix-ui/themes';
import {
  Share2,
  BookmarkPlus,
  BookmarkCheck,
  Library,
  RefreshCw,
  Copy,
  ChevronDown,
  AlertCircle,
  BookOpen,
} from 'lucide-react';

import {
  selectDailyWord,
  selectMultipleDailyWords,
  getTodayDateString,
  formatDailyWordSource,
} from '@/utils/dailyWordEngine';
import { gununKelimesiHavuzuYukle } from '@/lib/gununKelimesi/kaynak';
import { cleanHtml } from '@/lib/paylasimGorseli';
import PaylasimGorseliModal from '@/components/dictionary/PaylasimGorseliModal';
import BildirimAyar from '@/components/dictionary/BildirimAyar';
import { RadixTooltip } from '@/components/ui/radix';
import { useKaydedilenler } from '@/hooks/useKaydedilenler';
import type { GununKelimesi } from '@/types/dictionary';
import type { RawDictionaryEntry } from '@/utils/dailyWordEngine';

interface GununKelimesiKartProps {
  veri?: GununKelimesi;
  className?: string;
}

const DIALECT_BADGE_CLS: Record<'ADY' | 'KBD' | 'COMMON', string> = {
  ADY: 'border-amber-200 bg-amber-50 text-amber-900',
  KBD: 'border-sky-200 bg-sky-50 text-sky-900',
  COMMON: 'border-emerald-200 bg-emerald-50 text-emerald-900',
};

function formatDisplayDate(isoDate?: string): string | null {
  if (!isoDate) return null;
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return isoDate;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function msUntilNextLocalMidnight(): number {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
  return Math.max(1000, next.getTime() - now.getTime());
}

/**
 * AG-DICT-DAILY-WORD-081D — Günün Kelimesi kartı.
 * Açık lavanta/beyaz yüzey, soluk Çerkes motifi, kanonik ADY/KBD rozeti,
 * kaynaklı örnek cümle, gerçek hata/boş veri durumu ve otomatik gün değişimi.
 * Sahte yedek sözcük, sahte seslendirme veya sahte sayaç içermez.
 */
export default function GununKelimesiKart({
  veri,
  className = '',
}: GununKelimesiKartProps) {
  const [havuz, setHavuz] = useState<RawDictionaryEntry[]>([]);
  const [activeDate, setActiveDate] = useState<string>(() => getTodayDateString());
  const [bugunKelimesi, setBugunKelimesi] = useState<GununKelimesi | null>(veri ?? null);
  const [digerKelimeler, setDigerKelimeler] = useState<GununKelimesi[]>([]);
  const [acikKelimeId, setAcikKelimeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(!veri);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const { kayitliMi, kayitToggle } = useKaydedilenler();
  const saved = bugunKelimesi ? kayitliMi(bugunKelimesi.id) : false;
  const [shareLoading, setShareLoading] = useState(false);
  const [gorselModalAcik, setGorselModalAcik] = useState(false);

  // Havuzu gerçek kaynaktan yükle; hata veya boş veride sahte sözcük üretme
  useEffect(() => {
    let cancelled = false;

    if (veri) {
      setBugunKelimesi(veri);
      setLoadError(null);
      setLoading(false);
      return () => {
        cancelled = true;
      };
    }

    const load = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const kelimeler = await gununKelimesiHavuzuYukle();
        if (cancelled) return;
        setHavuz(kelimeler);
        if (kelimeler.length === 0) {
          setBugunKelimesi(null);
          setDigerKelimeler([]);
        }
      } catch (error) {
        if (cancelled) return;
        console.error('Günün kelimesi havuzu yüklenemedi:', error);
        setHavuz([]);
        setBugunKelimesi(null);
        setDigerKelimeler([]);
        setLoadError('Günün kelimesi kaynağı şu anda yüklenemedi. Lütfen tekrar deneyin.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [veri, reloadTick]);

  // Havuz veya tarih değiştiğinde günün kelimesini deterministik olarak yeniden seç
  useEffect(() => {
    if (veri || havuz.length === 0) return;
    const selected = selectDailyWord(havuz, activeDate);
    setBugunKelimesi(selected);
    const digerleri = selectMultipleDailyWords(havuz, 6, activeDate)
      .filter((k) => k.id !== selected?.id)
      .slice(0, 4);
    setDigerKelimeler(digerleri);
    setAcikKelimeId(null);
  }, [veri, havuz, activeDate]);

  // Yerel gece yarısı geçişi ve sekme görünür olduğunda otomatik tarih güncellemesi
  useEffect(() => {
    if (veri) return;
    const syncDate = () => {
      const today = getTodayDateString();
      setActiveDate((prev) => (prev === today ? prev : today));
    };

    let timer: ReturnType<typeof setTimeout>;
    const scheduleMidnight = () => {
      timer = setTimeout(() => {
        syncDate();
        scheduleMidnight();
      }, msUntilNextLocalMidnight());
    };
    scheduleMidnight();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') syncDate();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [veri]);

  const handleShare = useCallback(async () => {
    if (!bugunKelimesi) return;
    setShareLoading(true);

    const ornekMetni =
      bugunKelimesi.ornekCiftleri && bugunKelimesi.ornekCiftleri.length > 0
        ? bugunKelimesi.ornekCiftleri
            .map(
              (c) =>
                `  • ${cleanHtml(c.metin)}${c.ceviri ? `\n    (${cleanHtml(c.ceviri)})` : ''}`
            )
            .join('\n')
        : bugunKelimesi.ornekler && bugunKelimesi.ornekler.length > 0
          ? bugunKelimesi.ornekler.map((o) => `  • ${cleanHtml(o)}`).join('\n')
          : '';

    const kaynakAdi = formatDailyWordSource(bugunKelimesi.kaynak);
    const metin = [
      'Çerkesçe Sözlük ve Dil Korpusu — Günün Kelimesi',
      '',
      `Kelime: ${cleanHtml(bugunKelimesi.kelime)}${bugunKelimesi.lehce ? ` (${bugunKelimesi.lehce})` : ''}`,
      `Anlam: ${cleanHtml(bugunKelimesi.anlam || '—')}`,
      ornekMetni ? `Örnek:\n${ornekMetni}` : '',
      kaynakAdi ? `Kaynak: ${kaynakAdi}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      if (Capacitor.isNativePlatform()) {
        await Share.share({
          title: 'Çerkesçe Sözlük — Günün Kelimesi',
          text: metin,
          url: 'https://acikmektep.com',
          dialogTitle: 'Metni Paylaş',
        });
        toast.success('Metin paylaşıldı');
      } else if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: 'Çerkesçe Sözlük — Günün Kelimesi',
          text: metin,
          url: 'https://acikmektep.com',
        });
        toast.success('Metin paylaşıldı');
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(metin);
        toast.success('Metin panoya kopyalandı');
      } else {
        toast.error('Paylaşım veya kopyalama desteklenmiyor');
      }
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        try {
          if (typeof navigator !== 'undefined' && navigator.clipboard) {
            await navigator.clipboard.writeText(metin);
            toast.success('Metin panoya kopyalandı');
          } else {
            toast.error('Paylaşım yapılırken bir hata oluştu');
          }
        } catch {
          toast.error('Paylaşım yapılırken bir hata oluştu');
        }
      }
    } finally {
      setShareLoading(false);
    }
  }, [bugunKelimesi]);

  const handleSave = useCallback(() => {
    if (!bugunKelimesi) return;
    const eklendi = kayitToggle({
      id: bugunKelimesi.id,
      kelime: bugunKelimesi.kelime,
      anlam: bugunKelimesi.anlam,
      lehce: bugunKelimesi.lehce,
      ornekler: bugunKelimesi.ornekler || [],
      ornek: bugunKelimesi.meta?.notlar || '',
      tarih: bugunKelimesi.tarih,
    });
    toast.success(eklendi ? 'Kelime kaydedildi' : 'Kayıttan çıkarıldı');
  }, [bugunKelimesi, kayitToggle]);

  if (loading) {
    return (
      <section
        aria-label="Günün kelimesi yükleniyor"
        className={`w-full min-w-0 overflow-hidden rounded-[var(--ds-radius-card)] border border-indigo-200/80 bg-gradient-to-br from-[#F4F2FB] via-[#FAF9FE] to-[var(--ds-surface)] p-4 sm:p-[var(--ds-pad-card)] motion-safe:animate-pulse ${className}`}
      >
        <div className="h-6 w-36 rounded bg-indigo-200/60 mb-4" />
        <div className="h-9 w-48 rounded bg-indigo-200/70 mb-2" />
        <div className="h-5 w-2/3 rounded bg-indigo-100" />
      </section>
    );
  }

  if (loadError) {
    return (
      <section
        role="alert"
        aria-label="Günün kelimesi yükleme hatası"
        className={`w-full min-w-0 overflow-hidden rounded-[var(--ds-radius-card)] border border-rose-200 bg-rose-50/80 p-4 sm:p-[var(--ds-pad-card)] space-y-3 ${className}`}
      >
        <div className="flex items-start gap-2.5 text-rose-900">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0 space-y-1">
            <h2 className="text-sm font-bold">Günün Kelimesi Yüklenemedi</h2>
            <p className="text-xs sm:text-sm text-rose-800">{loadError}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setReloadTick((t) => t + 1)}
          className="inline-flex h-[var(--ds-h-filter)] items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Tekrar Dene</span>
        </button>
      </section>
    );
  }

  if (!bugunKelimesi) {
    return (
      <section
        role="status"
        aria-label="Günün kelimesi bulunamadı"
        className={`w-full min-w-0 overflow-hidden rounded-[var(--ds-radius-card)] border border-[var(--ds-border)] bg-[var(--ds-surface)] p-4 sm:p-[var(--ds-pad-card)] text-sm text-[var(--ds-text-muted)] ${className}`}
      >
        Günün kelimesi verisi şu anda mevcut değil.
      </section>
    );
  }

  const { kelime, anlam, lehce, lehceKodu, kaynak, tarih, meta, ornekler, ornekCiftleri } =
    bugunKelimesi;
  const kaynakEtiketi = formatDailyWordSource(kaynak);
  const gosterimTarihi = formatDisplayDate(tarih || activeDate);
  const badgeCls = lehceKodu ? DIALECT_BADGE_CLS[lehceKodu] : 'border-stone-200 bg-stone-100 text-stone-700';

  return (
    <>
      <section
        aria-label="Günün kelimesi"
        className={`relative w-full min-w-0 overflow-hidden rounded-[var(--ds-radius-card)] border border-indigo-200/80 bg-gradient-to-br from-[#F4F2FB] via-[#FAF9FE] to-[var(--ds-surface)] p-4 sm:p-[var(--ds-pad-card)] shadow-sm space-y-[var(--ds-gap)] ${className}`}
      >
        {/* Soluk Çerkes geometrik motifi (yalnızca görsel arka plan) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none absolute -right-4 -top-4 h-36 w-52 text-indigo-600/[0.07]"
        >
          <path d="M90 8L142 60L90 112L38 60L90 8Z" stroke="currentColor" strokeWidth="2.5" />
          <path d="M90 26L124 60L90 94L56 60L90 26Z" stroke="currentColor" strokeWidth="2" />
          <path d="M90 44L106 60L90 76L74 60L90 44Z" fill="currentColor" fillOpacity="0.35" />
          <path d="M12 60L38 34L64 60L38 86L12 60Z" stroke="currentColor" strokeWidth="1.5" />
          <path d="M116 60L142 34L168 60L142 86L116 60Z" stroke="currentColor" strokeWidth="1.5" />
        </svg>

        {/* Üst satır: etiket + tarih + kanonik lehçe rozeti */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex h-[var(--ds-h-badge)] items-center gap-1 rounded-full border border-indigo-200 bg-indigo-100/80 px-2.5 text-[11px] font-bold text-indigo-900">
              <BookOpen className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Günün Kelimesi</span>
            </span>
            {gosterimTarihi && (
              <span className="text-xs font-medium text-[var(--ds-text-muted)]">
                {gosterimTarihi}
              </span>
            )}
          </div>

          {(lehceKodu || lehce) && (
            <span
              className={`inline-flex h-[var(--ds-h-badge)] items-center rounded-md border px-2 text-[11px] font-semibold shrink-0 ${badgeCls}`}
            >
              {lehce}
            </span>
          )}
        </div>

        {/* Ana Kiril sözcük ve Türkçe anlam */}
        <div className="relative z-10 space-y-1.5 min-w-0">
          <Heading
            as="h2"
            size="8"
            className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#2D2A5E] break-words leading-tight"
          >
            {kelime}
          </Heading>
          <Text
            as="p"
            size="3"
            className="text-sm sm:text-base font-medium text-[var(--ds-text)] leading-relaxed break-words"
          >
            {anlam}
          </Text>
        </div>

        {/* Kaynaklı örnek cümle */}
        {ornekCiftleri && ornekCiftleri.length > 0 ? (
          <div className="relative z-10 rounded-xl border border-indigo-200/70 bg-white/80 p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-900">
                Örnek Kullanım
              </span>
              {kaynakEtiketi && (
                <span className="inline-flex h-[var(--ds-h-badge)] items-center rounded border border-[var(--ds-border)] bg-[var(--ds-bg)] px-2 text-[11px] font-medium text-[var(--ds-text-muted)]">
                  Kaynak: {kaynakEtiketi}
                </span>
              )}
            </div>
            <ul className="space-y-2">
              {ornekCiftleri.slice(0, 3).map((cift, idx) => (
                <li key={idx} className="pl-3 border-l-2 border-indigo-400/70 min-w-0">
                  <p className="text-sm font-medium text-[var(--ds-text)] leading-relaxed break-words">
                    {cift.metin}
                  </p>
                  {cift.ceviri && (
                    <p className="text-xs italic text-[var(--ds-text-muted)] leading-snug mt-0.5 break-words">
                      {cift.ceviri}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ) : ornekler && ornekler.length > 0 ? (
          <div className="relative z-10 rounded-xl border border-indigo-200/70 bg-white/80 p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-900">
                Örnek Kullanım
              </span>
              {kaynakEtiketi && (
                <span className="inline-flex h-[var(--ds-h-badge)] items-center rounded border border-[var(--ds-border)] bg-[var(--ds-bg)] px-2 text-[11px] font-medium text-[var(--ds-text-muted)]">
                  Kaynak: {kaynakEtiketi}
                </span>
              )}
            </div>
            <ul className="space-y-1.5">
              {ornekler.slice(0, 3).map((ornek, idx) => (
                <li
                  key={idx}
                  className="text-sm text-[var(--ds-text)] leading-relaxed pl-3 border-l-2 border-indigo-400/70 break-words"
                >
                  {ornek}
                </li>
              ))}
            </ul>
          </div>
        ) : kaynakEtiketi ? (
          <p className="relative z-10 text-xs text-[var(--ds-text-muted)]">
            Kaynak: <span className="font-medium text-[var(--ds-text)]">{kaynakEtiketi}</span>
          </p>
        ) : null}

        {!ornekCiftleri?.length && !ornekler?.length && meta?.notlar && meta.notlar !== 'Örnek cümle yok' && (
          <figure className="relative z-10 rounded-xl border border-indigo-200/70 bg-white/80 p-3">
            <blockquote className="text-sm font-medium text-[var(--ds-text)] italic break-words">
              &ldquo;{meta.notlar}&rdquo;
            </blockquote>
          </figure>
        )}

        {/* Eylemler: Görsel Paylaş / Metni Paylaş / Kaydet / Kaydedilenler */}
        <Flex
          gap="2"
          wrap="wrap"
          align="center"
          className="relative z-10 pt-3 border-t border-indigo-200/70"
        >
          <RadixTooltip content="Kart görseli oluştur ve indir/paylaş">
            <Button
              type="button"
              variant="soft"
              color="indigo"
              size="2"
              highContrast
              onClick={() => setGorselModalAcik(true)}
              aria-label="Günün kelimesini görsel olarak paylaş"
              style={{ minHeight: 'var(--ds-h-btn)' }}
            >
              <Share2 size={14} aria-hidden="true" />
              Paylaş
            </Button>
          </RadixTooltip>

          <RadixTooltip content="Kelimeyi, anlamını ve kaynağını metin olarak paylaş veya kopyala">
            <Button
              type="button"
              variant="surface"
              color="gray"
              size="2"
              disabled={shareLoading}
              onClick={handleShare}
              aria-label="Günün kelimesini metin olarak paylaş veya kopyala"
              style={{ minHeight: 'var(--ds-h-btn)' }}
            >
              <Copy size={14} aria-hidden="true" />
              {shareLoading ? 'Hazırlanıyor...' : 'Metni Paylaş'}
            </Button>
          </RadixTooltip>

          <Button
            type="button"
            variant={saved ? 'soft' : 'surface'}
            color={saved ? 'grass' : 'gray'}
            size="2"
            onClick={handleSave}
            aria-pressed={saved}
            aria-label={saved ? 'Günün kelimesini kayıttan çıkar' : 'Günün kelimesini kaydet'}
            style={{ minHeight: 'var(--ds-h-btn)' }}
          >
            {saved ? <BookmarkCheck size={14} aria-hidden="true" /> : <BookmarkPlus size={14} aria-hidden="true" />}
            {saved ? 'Kaydedildi' : 'Kaydet'}
          </Button>

          <Button
            asChild
            variant="soft"
            color="indigo"
            size="2"
            className="sm:ml-auto"
            style={{ minHeight: 'var(--ds-h-btn)' }}
          >
            <Link href="/kaydedilenler">
              <Library size={14} aria-hidden="true" />
              Kaydedilenler
            </Link>
          </Button>
        </Flex>

        {/* Diğer Sözcükler (açılır liste) & Bildirim Ayarı */}
        {digerKelimeler.length > 0 && (
          <details className="relative z-10 group/more rounded-xl border border-indigo-200/70 bg-white/75">
            <summary className="list-none cursor-pointer flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-indigo-900 min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-xl">
              <span>Diğer Kelimeler ({digerKelimeler.length})</span>
              <ChevronDown
                className="h-4 w-4 text-indigo-700 transition-transform group-open/more:rotate-180"
                aria-hidden="true"
              />
            </summary>

            <div className="px-3.5 pb-3.5 pt-1 space-y-2 border-t border-indigo-100">
              {digerKelimeler.map((kelimeItem) => {
                const isOpen = acikKelimeId === kelimeItem.id;
                const itemBadgeCls = kelimeItem.lehceKodu
                  ? DIALECT_BADGE_CLS[kelimeItem.lehceKodu]
                  : 'border-stone-200 bg-stone-100 text-stone-700';
                const itemSource = formatDailyWordSource(kelimeItem.kaynak);

                return (
                  <div
                    key={kelimeItem.id}
                    className="rounded-lg border border-indigo-100 bg-[#FAF9FE] overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setAcikKelimeId(isOpen ? null : kelimeItem.id)}
                      className="w-full text-left px-3 py-2 flex items-center justify-between gap-2 hover:bg-indigo-50/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 min-h-[44px]"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-bold text-[#2D2A5E] break-words">
                            {kelimeItem.kelime}
                          </span>
                          {(kelimeItem.lehceKodu || kelimeItem.lehce) && (
                            <span
                              className={`inline-flex h-[var(--ds-h-badge)] items-center rounded border px-1.5 text-[10px] font-semibold shrink-0 ${itemBadgeCls}`}
                            >
                              {kelimeItem.lehce}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--ds-text-muted)] truncate mt-0.5">
                          {kelimeItem.anlam}
                        </p>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-indigo-700 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen && (
                      <div className="px-3 pb-3 pt-2 space-y-2 border-t border-indigo-100 bg-white/80">
                        {itemSource && (
                          <p className="text-[11px] text-[var(--ds-text-muted)]">
                            Kaynak: <span className="font-medium text-[var(--ds-text)]">{itemSource}</span>
                          </p>
                        )}
                        {kelimeItem.ornekCiftleri && kelimeItem.ornekCiftleri.length > 0 ? (
                          <ul className="space-y-1.5">
                            {kelimeItem.ornekCiftleri.slice(0, 3).map((cift, idx) => (
                              <li key={idx} className="pl-2.5 border-l-2 border-indigo-400/70 min-w-0">
                                <p className="text-xs font-medium text-[var(--ds-text)] break-words">
                                  {cift.metin}
                                </p>
                                {cift.ceviri && (
                                  <p className="text-[11px] italic text-[var(--ds-text-muted)] break-words">
                                    {cift.ceviri}
                                  </p>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : kelimeItem.ornekler && kelimeItem.ornekler.length > 0 ? (
                          <ul className="space-y-1">
                            {kelimeItem.ornekler.slice(0, 3).map((ornekItem, idx) => (
                              <li
                                key={idx}
                                className="text-xs text-[var(--ds-text)] pl-2.5 border-l-2 border-indigo-400/70 break-words"
                              >
                                {ornekItem}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-[var(--ds-text-muted)] italic">
                            Kayıtlı örnek cümle yok.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pt-2 border-t border-indigo-100">
                <BildirimAyar
                  gununKelimesi={{
                    kelime: bugunKelimesi.kelime || '',
                    anlam: bugunKelimesi.anlam || '',
                  }}
                />
              </div>
            </div>
          </details>
        )}
      </section>

      <PaylasimGorseliModal
        isOpen={gorselModalAcik}
        onClose={() => setGorselModalAcik(false)}
        kelime={{
          id: bugunKelimesi.id,
          baslik: 'GÜNÜN KELİMESİ',
          kelime: bugunKelimesi.kelime || '',
          anlam: bugunKelimesi.anlam || '',
          ornekler: bugunKelimesi.ornekler,
          ornekCiftleri: bugunKelimesi.ornekCiftleri,
          lehce: bugunKelimesi.lehce,
          kaynak: formatDailyWordSource(bugunKelimesi.kaynak),
          tarih: gosterimTarihi || undefined,
        }}
      />
    </>
  );
}
