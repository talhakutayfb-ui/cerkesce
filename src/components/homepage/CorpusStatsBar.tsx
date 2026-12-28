import React from 'react';
import { BookOpen, GitBranch, Layers, Network } from 'lucide-react';
import type { HomepageCorpusStats } from '@/types/dictionary';

export interface CorpusStatsBarProps {
  stats?: HomepageCorpusStats | null;
}

const formatMetric = (value: number | null | undefined): string =>
  typeof value === 'number' && Number.isFinite(value)
    ? value.toLocaleString('tr-TR')
    : '—';

const formatReportDate = (iso: string | null | undefined): string | null => {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

/**
 * AG-DICT-HOMEPAGE-DESIGN-081 — Doğrulanmış veri kapsamı göstergeleri.
 * Hiçbir sayı sabit kodlanmaz; tüm değerler `data-health.json` raporundan okunur.
 */
export function CorpusStatsBar({ stats }: CorpusStatsBarProps) {
  const items = [
    {
      key: 'lexemes',
      label: 'Sözcük Kaydı (Lexeme)',
      value: formatMetric(stats?.lexemes),
      Icon: BookOpen,
    },
    {
      key: 'roots',
      label: 'Doğrulanmış Kök (Root)',
      value: formatMetric(stats?.roots),
      Icon: GitBranch,
    },
    {
      key: 'wordFamilies',
      label: 'Kelime Ailesi (WordFamily)',
      value: formatMetric(stats?.wordFamilies),
      Icon: Layers,
    },
    {
      key: 'activeConcepts',
      label: 'Aktif Kavram',
      value: formatMetric(stats?.activeConcepts),
      Icon: Network,
    },
  ];

  const reportDate = formatReportDate(stats?.generatedAt);

  return (
    <section
      aria-label="Doğrulanmış veri kapsamı"
      className="w-full min-w-0 overflow-hidden rounded-[var(--ds-radius-card)] border border-[var(--ds-border)] bg-[var(--ds-surface)] p-4 sm:p-[var(--ds-pad-card)] shadow-sm space-y-[var(--ds-gap)]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ds-accent)]">
            Doğrulanmış Korpus Özeti
          </p>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--ds-text)]">
            Güncel Sözlük ve Veri Kapsamı
          </h2>
        </div>
        {reportDate && (
          <p className="text-xs text-[var(--ds-text-muted)]">
            Son doğrulama raporu: {reportDate}
          </p>
        )}
      </div>

      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-[var(--ds-gap)]">
        {items.map(({ key, label, value, Icon }) => (
          <div
            key={key}
            className="min-w-0 overflow-hidden rounded-[var(--ds-radius-card)] border border-[var(--ds-border)] bg-[var(--ds-bg)] p-4 space-y-1.5"
          >
            <dt className="flex items-center gap-1.5 text-xs font-medium text-[var(--ds-text-muted)] truncate">
              <Icon className="h-3.5 w-3.5 text-[var(--ds-accent)] shrink-0" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </dt>
            <dd className="text-xl sm:text-2xl font-extrabold tracking-tight tabular-nums text-[var(--ds-text)]">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default CorpusStatsBar;
