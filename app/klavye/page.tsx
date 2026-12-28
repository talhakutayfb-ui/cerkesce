'use client';

import { useRef, useState } from 'react';
import { AkilliKlavye } from '@/components/features/AkilliKlavye';

export default function KlavyePage() {
  const metinAlani = useRef<HTMLTextAreaElement>(null);
  const [mesaj, setMesaj] = useState('');

  async function metniKopyala() {
    const alan = metinAlani.current;

    if (!alan || !alan.value.trim()) {
      setMesaj('Önce bir metin yazın.');
      return;
    }

    try {
      await navigator.clipboard.writeText(alan.value);
      setMesaj('Metin kopyalandı.');
    } catch {
      alan.focus();
      alan.select();
      setMesaj('Metin seçildi. Kopyalamak için cihazınızın kopyala komutunu kullanın.');
    }
  }

  return (
    <section
      id="agg-klavye-widget"
      className="mx-auto flex w-full max-w-3xl flex-col gap-3 p-3 sm:p-5"
      aria-label="Çerkesçe klavye"
    >
      <style>{`
        body:has(#agg-klavye-widget) header,
        body:has(#agg-klavye-widget) footer {
          display: none;
        }
      `}</style>

      <label htmlFor="agg-klavye-metin" className="font-semibold">
        Çerkesçe metin
      </label>

      <textarea
        id="agg-klavye-metin"
        ref={metinAlani}
        rows={5}
        spellCheck={false}
        className="w-full rounded-lg border border-slate-400 p-3 text-lg"
        placeholder="Metninizi yazın…"
        onInput={() => setMesaj('')}
      />

      <AkilliKlavye inputRef={metinAlani} showSubmit={false} />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={metniKopyala}
          className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white"
        >
          Metni kopyala
        </button>
        <span role="status">{mesaj}</span>
      </div>
    </section>
  );
}
