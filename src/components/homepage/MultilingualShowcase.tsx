'use client';

import React from 'react';
import { Globe2, Languages, Search } from 'lucide-react';
import type { HomepageCorpusStats } from '@/types/dictionary';

export interface MultilingualShowcaseProps {
  stats?: HomepageCorpusStats | null;
  onSampleSearch: (query: string) => void;
}

const formatCount = (n: number): string => n.toLocaleString('tr-TR');

/**
 * AG-DICT-HOMEPAGE-DESIGN-081 / 081S — Dört dilli karşılık tanıtımı ve ayrı Çerkesçe lehçe kapsamı.
 * Ortak 12px radius, 24px padding, 16px gap, kompakt dikey yerleşim ve taşma koruması.
 */
export function MultilingualShowcase({ stats, onSampleSearch }: MultilingualShowcaseProps) {
  const languages = stats?.languages ?? [];
  const dialects = stats?.dialects ?? [];

  if (languages.length === 0 && dialects.length === 0) return null;

  return (
    <section
      aria-label="Dört dilli sözlük ve Çerkesçe lehçe kapsamı"
      className="grid grid-cols-1 lg:grid-cols-12 gap-[var(--ds-gap)] items-stretch"
    >
      {/* Panel A: Dört Karşılık Dili (TR / EN / RU / AR) */}
      <div className="lg:col-span-7 flex flex-col justify-between gap-3 min-w-0 overflow-hidden rounded-[var(--ds-radius-card)] border border-[var(--ds-border)] bg-[var(--ds-surface)] p-4 sm:p-[var(--ds-pad-card)] shadow-sm">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ds-accent)]">
            <Globe2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Karşılık Dilleri (4 Dil)</span>
          </p>
          <h2 className="text-base sm:text-lg font-bold text-[var(--ds-text)]">
            Dört Dilde Aranabilir Sözlük
          </h2>
          <p className="text-xs sm:text-sm text-[var(--ds-text-muted)] leading-snug">
            Türkçe, İngilizce, Rusça ve Arapça karşılıklarla doğrudan arama yapın.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--ds-gap)]">
          {languages.map((lang) => (
            <div
              key={lang.code}
              className="flex flex-col justify-between gap-2 min-w-0 overflow-hidden rounded-[var(--ds-radius-card)] border border-[var(--ds-border)] bg-[var(--ds-bg)] p-3"
            >
              <div className="flex items-start justify-between gap-2 min-w-0">
                <div className="min-w-0 flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex h-[var(--ds-h-badge)] items-center rounded bg-emerald-700/10 px-1.5 font-mono text-[11px] font-bold text-emerald-800 shrink-0">
                    {lang.code}
                  </span>
                  <span className="text-sm font-bold text-[var(--ds-text)] truncate">
                    {lang.label}
                  </span>
                  <span className="text-[11px] text-[var(--ds-text-muted)] truncate" dir="auto">
                    ({lang.nativeLabel})
                  </span>
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-[var(--ds-text)] shrink-0">
                  %{lang.fillPct.toFixed(1).replace('.', ',')}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--ds-border)]/70">
                <span className="text-[11px] text-[var(--ds-text-muted)] tabular-nums truncate">
                  {formatCount(lang.filled)} kayıt
                </span>
                <button
                  type="button"
                  onClick={() => onSampleSearch(lang.sampleQuery)}
                  className="inline-flex h-[var(--ds-h-filter)] shrink-0 items-center gap-1 rounded-lg border border-[var(--ds-border)] bg-[var(--ds-surface)] px-2.5 text-[11px] font-semibold text-[var(--ds-text)] hover:border-[var(--ds-accent)] hover:text-[var(--ds-accent)] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  aria-label={`${lang.label} örnek arama: ${lang.sampleLabel}`}
                >
                  <Search className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span dir="auto">{lang.sampleLabel}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Panel B: Çerkesçe Lehçe Kapsamı (ADY / KBD / COMMON — Ayrı Sınıflandırma) */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-3 min-w-0 overflow-hidden rounded-[var(--ds-radius-card)] border border-[var(--ds-border)] bg-[var(--ds-surface)] p-4 sm:p-[var(--ds-pad-card)] shadow-sm">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-amber-800">
            <Languages className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Çerkesçe Lehçe Kapsamı</span>
          </p>
          <h2 className="text-base sm:text-lg font-bold text-[var(--ds-text)]">
            ADY, KBD ve Ortak Kayıtlar
          </h2>
          <p className="text-xs sm:text-sm text-[var(--ds-text-muted)] leading-snug">
            Karşılık dillerinden bağımsızdır; her kayıt tek kategori altında sayılır.
          </p>
        </div>

        <ul className="space-y-2.5">
          {dialects.map((dialect) => {
            const badgeCls =
              dialect.code === 'ADY'
                ? 'border-amber-200 bg-amber-50 text-amber-900'
                : dialect.code === 'KBD'
                  ? 'border-sky-200 bg-sky-50 text-sky-900'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-900';
            const note =
              dialect.code === 'ADY'
                ? 'Batı Çerkesçesi (Adıgece)'
                : dialect.code === 'KBD'
                  ? 'Doğu Çerkesçesi (Kabardeyce)'
                  : 'İki lehçede ortak biçimli';

            return (
              <li
                key={dialect.code}
                className="flex items-center justify-between gap-3 min-w-0 overflow-hidden rounded-[var(--ds-radius-card)] border border-[var(--ds-border)] bg-[var(--ds-bg)] px-3 py-2.5"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`inline-flex h-[var(--ds-h-badge)] items-center rounded border px-1.5 font-mono text-[11px] font-bold shrink-0 ${badgeCls}`}>
                      {dialect.shortLabel}
                    </span>
                    <span className="text-sm font-semibold text-[var(--ds-text)] truncate">
                      {dialect.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--ds-text-muted)] truncate">
                    {note}
                  </p>
                </div>
                <span className="text-sm sm:text-base font-extrabold tabular-nums text-[var(--ds-text)] shrink-0">
                  {formatCount(dialect.count)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default MultilingualShowcase;
