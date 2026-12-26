'use client';

import React from 'react';
import { Clock, Trash2, X } from 'lucide-react';

interface AramaGecmisiProps {
  gecmis: string[];
  onSec: (sorgu: string) => void;
  onSil: (sorgu: string) => void;
  onTemizle: () => void;
}

export default function AramaGecmisi({
  gecmis,
  onSec,
  onSil,
  onTemizle,
}: AramaGecmisiProps) {
  if (gecmis.length === 0) return null;

  return (
    <section
      aria-label="Son aramalar"
      className="w-full min-w-0 overflow-hidden rounded-[var(--ds-radius-card)] border border-[var(--ds-border)] bg-[var(--ds-surface)] p-4 sm:p-[var(--ds-pad-card)] shadow-sm space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ds-text-muted)]">
          <Clock size={13} aria-hidden="true" />
          <span>Son Aramalar</span>
        </div>
        <button
          type="button"
          onClick={onTemizle}
          aria-label="Geçmişi temizle"
          className="inline-flex h-[var(--ds-h-badge)] items-center gap-1 rounded-md px-2 text-[11px] font-medium text-[var(--ds-text-muted)] hover:bg-[var(--ds-surface-muted)] hover:text-rose-600 transition-colors"
        >
          <Trash2 size={11} aria-hidden="true" />
          <span>Temizle</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {gecmis.map((sorgu, idx) => (
          <div
            key={`${sorgu}-${idx}`}
            className="group inline-flex h-[var(--ds-h-filter)] max-w-full min-w-0 items-center rounded-lg border border-[var(--ds-border)] bg-[var(--ds-bg)] hover:border-[var(--ds-accent)] transition-colors"
          >
            <button
              type="button"
              onClick={() => onSec(sorgu)}
              className="h-full min-w-0 truncate px-2.5 text-xs font-medium text-[var(--ds-text)] hover:text-[var(--ds-accent)] transition-colors"
            >
              {sorgu}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSil(sorgu);
              }}
              aria-label={`${sorgu} aramasını sil`}
              className="mr-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-[var(--ds-text-muted)] hover:text-rose-600 transition-colors"
            >
              <X size={11} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
