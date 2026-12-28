'use client';

import React from 'react';
import { ArrowUpRight, BookMarked } from 'lucide-react';
import type { HomepageFeaturedLexeme } from '@/types/dictionary';

export interface FeaturedLexemeGridProps {
  items: HomepageFeaturedLexeme[];
  onSelect: (item: HomepageFeaturedLexeme) => void;
  onSearchWord?: (word: string) => void;
  activePosLabel?: string | null;
}

const DIALECT_LABEL: Record<HomepageFeaturedLexeme['dialect'], string> = {
  ADY: 'Batı (ADY)',
  KBD: 'Doğu (KBD)',
  COMMON: 'Ortak',
};

const POS_LABEL_TR: Record<string, string> = {
  noun: 'isim',
  verb: 'fiil',
  'transitive verb': 'geçişli fiil',
  'intransitive verb': 'geçişsiz fiil',
  adjective: 'sıfat',
  adj: 'sıfat',
  'adj.': 'sıfat',
  attr: 'niteleyici',
  'attr.': 'niteleyici',
  adverb: 'zarf',
  adv: 'zarf',
  'adv.': 'zarf',
  pronoun: 'zamir',
  numeral: 'sayı',
  conjunction: 'bağlaç',
  interjection: 'ünlem',
  particle: 'ilgeç',
};

const formatPosLabel = (pos?: string | null): string | null => {
  if (!pos) return null;
  const key = pos.trim().toLowerCase();
  return POS_LABEL_TR[key] ?? pos;
};

/**
 * AG-DICT-HOMEPAGE-DESIGN-081 — Öne çıkan gerçek sözcük kartları.
 * Yalnızca kanonik veride bulunan alanları gösterir; sahte seslendirme veya sayaç içermez.
 */
export function FeaturedLexemeGrid({
  items,
  onSelect,
  onSearchWord,
  activePosLabel,
}: FeaturedLexemeGridProps) {
  return (
    <section
      aria-label="Öne çıkan sözcükler"
      className="space-y-3"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
        <div className="space-y-0.5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            Örnek Maddeler
          </p>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
            Öne Çıkan Sözcükler
            {activePosLabel ? (
              <span className="ml-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                · {activePosLabel}
              </span>
            ) : null}
          </h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Kanonik sözlükten seçilmiş doğrulanmış kayıtlar
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-[var(--ds-radius-card)] border border-[var(--ds-border)] bg-[var(--ds-surface)] p-4 sm:p-[var(--ds-pad-card)] text-center text-sm text-[var(--ds-text-muted)]">
          Bu sözcük türünde öne çıkan örnek bulunamadı. Diğer türleri seçebilir veya yukarıdan doğrudan arama yapabilirsiniz.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[var(--ds-gap)]">
          {items.map((item) => {
            const posLabel = formatPosLabel(item.partOfSpeech);
            const dialectCls =
              item.dialect === 'ADY'
                ? 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-200'
                : item.dialect === 'KBD'
                  ? 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-800/60 dark:bg-sky-950/50 dark:text-sky-200'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-200';

            return (
              <article
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelect(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(item);
                  }
                }}
                aria-label={`${item.form} — ${item.tr} detaylarını aç`}
                className="group flex flex-col justify-between gap-3 min-w-0 overflow-hidden rounded-[var(--ds-radius-card)] border border-[var(--ds-border)] bg-[var(--ds-surface)] p-4 sm:p-[var(--ds-pad-card)] text-left shadow-sm transition hover:border-[var(--ds-accent)] hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 truncate">
                        {item.form}
                      </h3>
                      {(item.latin || item.ipa) && (
                        <p className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                          {item.latin && <span className="italic">{item.latin}</span>}
                          {item.ipa && (
                            <span className="font-mono">
                              /{item.ipa.replace(/^\/+|\/+$/g, '')}/
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                    <BookMarked
                      className="h-4 w-4 shrink-0 text-stone-400 group-hover:text-emerald-600 dark:text-slate-600 dark:group-hover:text-emerald-400 transition"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex h-[var(--ds-h-badge)] items-center rounded-md border px-2 text-[11px] font-semibold shrink-0 ${dialectCls}`}
                    >
                      {DIALECT_LABEL[item.dialect]}
                    </span>
                    {posLabel && (
                      <span className="inline-flex h-[var(--ds-h-badge)] items-center rounded-md border border-[var(--ds-border)] bg-[var(--ds-bg)] px-2 text-[11px] font-medium text-[var(--ds-text)] shrink-0">
                        {posLabel}
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-medium leading-relaxed text-[var(--ds-text)] line-clamp-2 break-words">
                    {item.tr}
                  </p>

                  {(item.en || item.ru || item.ar) && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px] text-[var(--ds-text-muted)] min-w-0">
                      {item.en && (
                        <span className="inline-flex h-[var(--ds-h-badge)] items-center rounded bg-[var(--ds-surface-muted)] px-1.5 max-w-full min-w-0 truncate">
                          <strong className="text-[var(--ds-text)] mr-1">EN:</strong>
                          <span className="truncate">{item.en}</span>
                        </span>
                      )}
                      {item.ru && (
                        <span className="inline-flex h-[var(--ds-h-badge)] items-center rounded bg-[var(--ds-surface-muted)] px-1.5 max-w-full min-w-0 truncate">
                          <strong className="text-[var(--ds-text)] mr-1">RU:</strong>
                          <span className="truncate">{item.ru}</span>
                        </span>
                      )}
                      {item.ar && (
                        <span
                          dir="auto"
                          className="inline-flex h-[var(--ds-h-badge)] items-center rounded bg-[var(--ds-surface-muted)] px-1.5 max-w-full min-w-0 truncate"
                        >
                          <strong className="text-[var(--ds-text)] mr-1">AR:</strong>
                          <span className="truncate">{item.ar}</span>
                        </span>
                      )}
                    </div>
                  )}

                  {item.example?.text && (
                    <blockquote className="rounded-lg border-l-2 border-[var(--ds-accent)]/45 bg-[var(--ds-bg)] px-2.5 py-1.5 text-xs text-[var(--ds-text-muted)] space-y-0.5">
                      <p className="line-clamp-2 text-[var(--ds-text)]">
                        “{item.example.text}”
                      </p>
                      {item.example.translation && (
                        <p className="line-clamp-1 text-[11px] italic">
                          {item.example.translation}
                        </p>
                      )}
                    </blockquote>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[var(--ds-border)]/70 pt-2.5 text-xs">
                  <span className="font-medium text-[var(--ds-accent)] group-hover:underline">
                    Detayı incele
                  </span>
                  {onSearchWord && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSearchWord(item.form);
                      }}
                      className="inline-flex h-[var(--ds-h-filter)] items-center gap-0.5 rounded-lg px-2 font-medium text-[var(--ds-text-muted)] hover:bg-[var(--ds-surface-muted)] hover:text-[var(--ds-accent)] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                    >
                      <span>Sözlükte ara</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default FeaturedLexemeGrid;
