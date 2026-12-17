'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import CurationSidebar from './CurationSidebar';

export default function CurationShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      {/* Slim sticky top bar with Menü trigger only */}
      <div className="sticky top-0 z-30 flex items-center border-b border-slate-200 bg-white/95 backdrop-blur px-3 py-1.5">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Kürasyon menüsünü aç"
          aria-expanded={drawerOpen}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 cursor-pointer"
        >
          ☰ Menü
        </button>
      </div>

      {/* Slide-over navigation drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Kürasyon menüsü">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-64 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Yönetim Menüsü
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Menüyü kapat"
                className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <CurationSidebar />
            </div>
          </div>
        </div>
      )}

      {/* Main content (overflow-x-clip keeps position:sticky working cleanly) */}
      <div className="min-w-0 flex-1 overflow-x-clip flex flex-col">
        {children}
      </div>
    </div>
  );
}
