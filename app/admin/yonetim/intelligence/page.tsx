'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { ConceptProposal } from '@/domain/collaboration/services/CollaborativeModerationService';
import OneriListesi from './OneriListesi';

export default function OnerilerPage() {
  const [proposals, setProposals] = useState<ConceptProposal[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProposals() {
      try {
        const response = await fetch('/api/moderasyon', {
          cache: 'no-store',
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok || !Array.isArray(data.proposals)) {
          throw new Error(data.error || 'Öneriler yüklenemedi.');
        }

        if (!controller.signal.aborted) {
          setProposals(data.proposals);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error instanceof Error ? error.message : 'Öneriler yüklenemedi.');
        }
      }
    }

    void fetchProposals();
    return () => controller.abort();
  }, []);

  const pending = proposals?.filter((proposal) => proposal.status === 'PENDING').length;

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-100 dark:bg-slate-950 px-4 pt-24 pb-10 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                Öneriler
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Kelime Öner sayfasından gönderilen sözlük önerileri.
                {pending !== undefined && ` ${pending} tanesi onay bekliyor.`}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/admin/yonetim/intelligence/details"
                className="text-sm font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              >
                Detaylı analiz &rarr;
              </Link>
              <Link
                href="/admin/yonetim"
                className="text-sm font-medium text-blue-600 hover:text-blue-800"
              >
                &larr; Yönetim
              </Link>
            </div>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
            {error}
          </p>
        )}

        {!error && proposals === null && (
          <p role="status" className="p-6 text-sm text-slate-600 dark:text-slate-300">
            Öneriler yükleniyor…
          </p>
        )}

        {proposals !== null && <OneriListesi initial={proposals} />}
      </div>
    </div>
  );
}
