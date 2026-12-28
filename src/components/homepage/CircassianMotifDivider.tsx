import React from 'react';

export interface CircassianMotifDividerProps {
  className?: string;
}

/**
 * AG-DICT-HOMEPAGE-DESIGN-081 — Sade, geometrik Çerkes baklava/zikzak motifi ayırıcı.
 * Yalnızca görsel süsleme amaçlıdır (`aria-hidden="true"`).
 */
export function CircassianMotifDivider({ className = '' }: CircassianMotifDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 text-emerald-700/50 dark:text-emerald-400/40 ${className}`}
    >
      <span className="h-px flex-1 max-w-28 bg-gradient-to-r from-transparent to-stone-300 dark:to-slate-700" />
      <svg
        width="56"
        height="14"
        viewBox="0 0 56 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <path
          d="M2 7L10 2L18 7L10 12L2 7Z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M20 7L28 1.5L36 7L28 12.5L20 7Z"
          stroke="currentColor"
          strokeWidth="1.35"
          fill="currentColor"
          fillOpacity="0.12"
        />
        <circle cx="28" cy="7" r="1.6" fill="currentColor" />
        <path
          d="M38 7L46 2L54 7L46 12L38 7Z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
      <span className="h-px flex-1 max-w-28 bg-gradient-to-l from-transparent to-stone-300 dark:to-slate-700" />
    </div>
  );
}

export default CircassianMotifDivider;
