'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, HelpCircle, Languages, Layers } from 'lucide-react';
import { RadixDropdownNav, RadixHelpDialog } from '@/components/ui/radix';

export type SozlukTabKey = 'sozluk' | 'morphology' | 'converter';

export interface SozlukWorkspaceShellProps {
  activeTab: SozlukTabKey;
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
  helpTitle?: string;
  helpDescription?: string;
  helpContent?: React.ReactNode;
  children: React.ReactNode;
  maxWidthClass?: string;
}

const MOBILE_MORE_NAV: ReadonlyArray<{ href: string; label: string }> = [
  { href: '/sozluk', label: 'Sözlük Arama' },
  { href: '/sozluk/morphology', label: 'Morfoloji & Sentaks' },
  { href: '/sozluk/converter', label: 'Lehçe Dönüştürücü' },
  { href: '/sozluk/alfabe', label: 'Alfabe & Sesletim' },
  { href: '/sozluk/family', label: 'Kelime Aileleri' },
  { href: '/sozluk/favoriler', label: 'Favoriler' },
];

const NAV_ITEMS: ReadonlyArray<{
  key: SozlukTabKey;
  href: string;
  label: string;
  shortLabel: string;
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}> = [
  { key: 'sozluk', href: '/sozluk', label: 'Sözlük', shortLabel: 'Sözlük', Icon: BookOpen },
  { key: 'morphology', href: '/sozluk/morphology', label: 'Morfoloji & Sentaks', shortLabel: 'Morfoloji', Icon: Layers },
  { key: 'converter', href: '/sozluk/converter', label: 'Lehçe Dönüştürücü', shortLabel: 'Dönüştürücü', Icon: Languages },
];

/**
 * AG-DICT-UI-UNIFICATION-073 — `/sozluk`, `/sozluk/morphology` ve `/sozluk/converter`
 * sayfaları için ortak tema, başlık ve ekosistem navigasyon kabuğu.
 */
export function SozlukWorkspaceShell({
  activeTab,
  eyebrow,
  title,
  description,
  actions,
  helpTitle,
  helpDescription,
  helpContent,
  children,
  maxWidthClass = 'max-w-[var(--ds-max-w)]',
}: SozlukWorkspaceShellProps) {
  const mobileItems = MOBILE_MORE_NAV.map((item) => ({
    ...item,
    active:
      (activeTab === 'sozluk' && item.href === '/sozluk') ||
      (activeTab === 'morphology' && item.href === '/sozluk/morphology') ||
      (activeTab === 'converter' && item.href === '/sozluk/converter'),
  }));

  return (
    <div className="min-h-[calc(100vh-64px)] w-full overflow-x-hidden bg-[var(--ds-bg)] text-[var(--ds-text)]">
      <div className={`mx-auto w-full ${maxWidthClass} px-4 sm:px-6 pt-5 pb-12 space-y-[var(--ds-gap)]`}>
        {/* Ortak Ekosistem Navigasyonu & Başlık */}
        <header className="w-full min-w-0 overflow-hidden rounded-[var(--ds-radius-card)] border border-[var(--ds-border)] bg-[var(--ds-surface)] p-4 sm:p-[var(--ds-pad-card)] shadow-sm space-y-[var(--ds-gap)]">
          <nav
            aria-label="Sözlük araçları"
            className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ds-border)]/70 pb-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              {NAV_ITEMS.map(({ key, href, label, shortLabel, Icon }) => {
                const active = key === activeTab;
                return (
                  <Link
                    key={key}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex h-[var(--ds-h-filter)] items-center gap-1.5 rounded-lg px-3 text-xs sm:text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                      active
                        ? 'bg-[var(--ds-accent)] text-white shadow-sm hover:bg-[var(--ds-accent-hover)]'
                        : 'border border-[var(--ds-border)] bg-[var(--ds-bg)] text-[var(--ds-text)] hover:border-[var(--ds-accent)] hover:text-[var(--ds-accent)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    <span className="hidden sm:inline">{label}</span>
                    <span className="sm:hidden">{shortLabel}</span>
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="sm:hidden">
                <RadixDropdownNav label="Araçlar" items={mobileItems} />
              </div>
              {helpTitle && helpContent && (
                <RadixHelpDialog
                  title={helpTitle}
                  description={helpDescription}
                  trigger={
                    <button
                      type="button"
                      aria-label={`${helpTitle} yardım penceresini aç`}
                      className="inline-flex h-[var(--ds-h-filter)] items-center gap-1.5 rounded-lg border border-[var(--ds-border)] bg-[var(--ds-bg)] px-2.5 text-xs font-semibold text-[var(--ds-text)] transition hover:border-[var(--ds-accent)] hover:text-[var(--ds-accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                    >
                      <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="hidden sm:inline">Yardım</span>
                    </button>
                  }
                >
                  {helpContent}
                </RadixHelpDialog>
              )}
            </div>
          </nav>

          <div className="flex flex-wrap items-start justify-between gap-[var(--ds-gap)]">
            <div className="min-w-0 flex-1 space-y-1">
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ds-accent)]">
                {eyebrow}
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ds-text)]">
                {title}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--ds-text-muted)] max-w-3xl leading-relaxed">
                {description}
              </p>
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        </header>

        <div className="w-full min-w-0 space-y-[var(--ds-gap)]">{children}</div>
      </div>
    </div>
  );
}

export default SozlukWorkspaceShell;
