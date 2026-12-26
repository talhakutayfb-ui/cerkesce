'use client';

import React from 'react';
import { ArrowRightLeft, Sparkles } from 'lucide-react';
import { RadixTooltip } from '@/components/ui/radix';
import {
  autoConvertScript,
  cyrillicToLatin,
  detectScript,
  latinToCyrillic,
  type OrthographyDialect,
  type ScriptKind,
} from '@/lib/scriptConverter';

export interface ScriptConverterBarProps {
  value: string;
  onConvert: (nextValue: string) => void;
  dialect: OrthographyDialect;
  onDialectChange: (dialect: OrthographyDialect) => void;
  compact?: boolean;
}

const SCRIPT_LABELS: Record<ScriptKind, { label: string; cls: string }> = {
  cyrillic: {
    label: 'Kiril',
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
  },
  latin: {
    label: 'Latin',
    cls: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800',
  },
  mixed: {
    label: 'Karma',
    cls: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
  },
  empty: {
    label: 'Hazır',
    cls: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  },
};

/**
 * AG-DICT-UI-UNIFICATION-073 — Ortak Latin ↔ Kiril dönüştürme çubuğu.
 * ADY (Batı) ve KBD (Doğu) yazım sistemlerini açıkça ayırır; mevcut `latinNormalize` kurallarını korur.
 */
export function ScriptConverterBar({
  value,
  onConvert,
  dialect,
  onDialectChange,
  compact = false,
}: ScriptConverterBarProps) {
  const detected = detectScript(value);
  const badge = SCRIPT_LABELS[detected];
  const disabled = !value.trim();

  const btnBase =
    'inline-flex h-[var(--ds-h-filter)] items-center gap-1 rounded-lg border border-[var(--ds-border)] bg-[var(--ds-surface)] px-2.5 text-xs font-medium text-[var(--ds-text)] transition hover:border-[var(--ds-accent)] hover:bg-[var(--ds-surface-muted)] focus:outline-none focus:ring-2 focus:ring-emerald-600 aria-disabled:opacity-45 aria-disabled:cursor-not-allowed';

  return (
    <div
      role="toolbar"
      aria-label="Latin–Kiril dönüştürme kontrolleri"
      className={`flex flex-wrap items-center gap-2 ${compact ? 'text-[11px]' : 'text-xs'}`}
    >
      <span
        className={`inline-flex h-[var(--ds-h-badge)] items-center rounded-full border px-2 text-[11px] font-semibold ${badge.cls}`}
        title="Algılanan alfabe"
      >
        Alfabe: {badge.label}
      </span>

      <div
        role="radiogroup"
        aria-label="Yazım sistemi (ortografi)"
        className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-0.5"
      >
        {(['ADY', 'KBD'] as const).map((d) => {
          const active = dialect === d;
          const tip =
            d === 'ADY'
              ? 'Batı Adığece yazım kuralları (örn. шъ / жъ / чъ)'
              : 'Doğu Çerkesçesi / Kabardeyce yazım kuralları (örn. щ / ж / ч)';
          return (
            <RadixTooltip key={d} content={tip}>
              <button
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onDialectChange(d)}
                className={`inline-flex h-[var(--ds-h-badge)] items-center rounded-md px-2 text-[11px] font-semibold transition focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {d}
              </button>
            </RadixTooltip>
          );
        })}
      </div>

      <RadixTooltip content={`Latin girişi ${dialect} Kiril yazımına dönüştürür`}>
        <button
          type="button"
          aria-disabled={disabled}
          onClick={() => {
            if (disabled) return;
            onConvert(latinToCyrillic(value, dialect));
          }}
          aria-label={`Latin metni ${dialect} Kiril yazımına dönüştür`}
          className={btnBase}
        >
          <ArrowRightLeft className="h-3 w-3" aria-hidden="true" />
          Latin → Kiril
        </button>
      </RadixTooltip>

      <RadixTooltip content={`${dialect} Kiril girişi Latin yazımına dönüştürür`}>
        <button
          type="button"
          aria-disabled={disabled}
          onClick={() => {
            if (disabled) return;
            onConvert(cyrillicToLatin(value, dialect));
          }}
          aria-label={`${dialect} Kiril metni Latin yazımına dönüştür`}
          className={btnBase}
        >
          <ArrowRightLeft className="h-3 w-3" aria-hidden="true" />
          Kiril → Latin
        </button>
      </RadixTooltip>

      <RadixTooltip content="Metindeki alfabeyi algılayıp ters yöne dönüştürür">
        <button
          type="button"
          aria-disabled={disabled}
          onClick={() => {
            if (disabled) return;
            const res = autoConvertScript(value, dialect);
            if (res.direction !== 'NONE') onConvert(res.output);
          }}
          aria-label="Alfabeyi otomatik algıla ve dönüştür"
          className={btnBase}
        >
          <Sparkles className="h-3 w-3 text-amber-500" aria-hidden="true" />
          Otomatik
        </button>
      </RadixTooltip>
    </div>
  );
}

export default ScriptConverterBar;
