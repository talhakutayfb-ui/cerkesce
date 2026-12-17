'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { DiscoveryRelationType } from '@/domain/discovery/types/DiscoveryRelationType';
import { RelationFilterBar } from '@/ui/components/discovery/RelationFilterBar';
import { loadTaxoV2Uimap } from '@/lib/linguistic/taxonomyV2Uimap';
import { loadCefrUimap, type CefrUimap } from '@/lib/linguistic/cefrUimap';

const RELATION_BADGE_TR: Record<string, string> = {
  ROOT: 'KÖK',
  CHILD: 'KELİME AİLESİ',
  DIALECT_VARIANT: 'LEHÇE VARYANTI',
  SYNONYM: 'EŞ ANLAM',
  RELATED: 'KAVRAM',
};

/**
 * Biçim (form) ilişkileri: sözcük biçimi tabanlı — kök, aile, lehçe varyantı,
 * türetme, bileşik, eş sesli. Anlamsal yakınlık kanıtı DEĞİLDİR.
 */
const FORM_TYPES = new Set([
  DiscoveryRelationType.ROOT,
  DiscoveryRelationType.CHILD,
  DiscoveryRelationType.DIALECT_VARIANT,
  DiscoveryRelationType.DERIVED,
  DiscoveryRelationType.COMPOUND,
  DiscoveryRelationType.HOMONYM,
]);

function circassianOf(item: any): string {
  if (item?.circassian) return String(item.circassian);
  if (typeof item?.subtitle === 'string' && item.subtitle.includes('·')) {
    return item.subtitle.split('·').slice(1).join('·').trim();
  }
  return String(item?.targetConcept || '');
}
function turkishOf(item: any): string {
  if (item?.turkishLabel) return String(item.turkishLabel);
  if (typeof item?.subtitle === 'string' && item.subtitle.includes('·')) {
    return item.subtitle.split('·')[0].trim();
  }
  return String(item?.relationType || '');
}
function codeOf(item: any): string {
  return String(item?.code || item?.targetConcept || '');
}
function latinOf(item: any): string {
  return String(item?.ipa || item?.latin || '').trim();
}

export default function ExplorerPage() {
  const [query, setQuery] = useState<string>('псы');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedTypes, setSelectedTypes] = useState<DiscoveryRelationType[]>([
    DiscoveryRelationType.ROOT,
    DiscoveryRelationType.SYNONYM,
    DiscoveryRelationType.DIALECT_VARIANT,
    DiscoveryRelationType.CHILD,
    DiscoveryRelationType.RELATED,
  ]);

  const fetchDiscovery = (q: string) => {
    setLoading(true);
    fetch(`/api/discovery/search?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((res) => setItems(res.items || []))
      .catch((err) => console.error('Discovery API hatası:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchDiscovery('псы'); }, []);

  // Taksonomi V2 UI-map: kanıtlı is_a hattı (SSOT türevi, statik dosya).
  // Not: Discovery PARENT/CHILD ilişkileri OTOMATİK V2 is_a SAYILMAZ —
  // yalnız taxonomy_v2_uimap'te kaydı olan kavramlar gösterilir.
  const [v2Map, setV2Map] = useState<Record<string, { hypernyms: { id: string; tr: string }[]; hyponyms: { id: string; tr: string }[] }> | null>(null);
  useEffect(() => {
    let iptal = false;
    loadTaxoV2Uimap().then((m) => { if (!iptal) setV2Map(m); });
    return () => { iptal = true; };
  }, []);

  // TASK-CEFR-UI-005: CEFR pedagojik rozetleri — statik UI-map'ten tek indirme
  // (kart başına istek yok). Kaydı olmayan kavram için rozet üretilmez.
  const [cefrMap, setCefrMap] = useState<CefrUimap | null>(null);
  useEffect(() => {
    let iptal = false;
    loadCefrUimap().then((m) => { if (!iptal) setCefrMap(m); });
    return () => { iptal = true; };
  }, []);

  const filteredItems = items.filter((item) => selectedTypes.includes(item.relationType));
  const formItems = filteredItems.filter((item) => FORM_TYPES.has(item.relationType));
  const meaningItems = filteredItems.filter((item) => !FORM_TYPES.has(item.relationType));

  // Sonuçlardaki kavramlar (RELATED kayıtlarının conceptId'leri) için V2 hiyerarşisi.
  const v2Sections = useMemo(() => {
    if (!v2Map) return [];
    const conceptIds = new Set<string>();
    for (const item of items) {
      if (item?.relationType !== 'RELATED') continue;
      const cid = String(item?.code || '').trim().toUpperCase();
      if (cid && v2Map[cid]) conceptIds.add(cid);
    }
    return [...conceptIds].slice(0, 8).map((cid) => ({ conceptId: cid, ...v2Map[cid] }));
  }, [items, v2Map]);

  const renderItemCard = (item: any, idx: number) => {
    const circassian = circassianOf(item);
    const turkish = turkishOf(item);
    const code = codeOf(item);
    const latin = latinOf(item);
    const badgeLabel = RELATION_BADGE_TR[item.relationType] || item.relationType;
    return (
      <Link
        key={`${item.targetId}-${idx}`}
        href={item.href || '#'}
        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-500 hover:shadow-lg hover:shadow-emerald-500/10 transition flex flex-col gap-1.5 min-h-[104px]"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            {badgeLabel} {code ? `· ${code}` : ''}
          </span>
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 shrink-0">
            %{Math.round((item.score || 0.85) * 100)}
          </span>
        </div>
        <div className="text-xl leading-tight font-bold text-slate-900 dark:text-white break-words">
          {circassian}
        </div>
        {latin && (
          <div className="text-sm text-slate-500 dark:text-slate-400 italic break-words">{latin}</div>
        )}
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-auto pt-1 border-t border-slate-100 dark:border-slate-700/60 flex flex-wrap items-center gap-1.5">
          <span className="min-w-0 break-words">
            {turkish}{code ? ` · ${code}` : ''}
          </span>
          {/* TASK-CEFR-UI-005 — CEFR pedagojik rozetleri (kaydı olan kavramlarda,
              kompakt; ayrıntı tooltip'te — kart büyümez). */}
          {code && cefrMap?.[code]?.length ? (
            <span className="ml-auto flex shrink-0 items-center gap-1">
              {[...new Set(cefrMap[code].map((b) => b.level))].map((level) => {
                const themes = cefrMap[code].filter((b) => b.level === level).map((b) => b.cefrId).filter(Boolean);
                const nonTax = cefrMap[code].some((b) => b.taxonomyStatus && b.taxonomyStatus !== 'LINKED');
                return (
                  <span
                    key={level}
                    title={`CEFR ${level}${themes.length ? ` · Tema: ${themes.join(', ')}` : ''}${nonTax ? ' · Taksonomi dışı (pedagojik sınıflandırma)' : ''}`}
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      level.startsWith('A')
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                        : level.startsWith('B')
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                          : 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
                    }`}
                  >
                    {level}
                  </span>
                );
              })}
            </span>
          ) : null}
        </div>
      </Link>
    );
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Kavram ve Anlamsal Ağ Kaşifi</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Kök (Root), Kelime Ailesi (Family), Lehçe Varyantı ve Kavram (Concept) ağını canlı veriden keşfedin.
        </p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); fetchDiscovery(query); }} className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Çerkesce kelime, Latin yazım veya Türkçe anlam girin (örn. псы, su, нэ)..."
          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
        />
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition"
        >
          Ağı Keşfet
        </button>
      </form>

      <RelationFilterBar selectedTypes={selectedTypes} onChange={setSelectedTypes} />

      {/* Taksonomi V2 — kanıtlı is_a hiyerarşisi (anlamsal; biçim ilişkilerinden ayrı) */}
      {v2Sections.length > 0 && (
        <section className="rounded-2xl border border-violet-200 dark:border-violet-900 bg-violet-50/50 dark:bg-violet-950/20 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
              Taksonomi V2 · Üst / Alt Kavramlar (kanıtlı is_a)
            </span>
          </div>
          {v2Sections.map((sec) => (
            <div key={sec.conceptId} className="flex flex-wrap items-center gap-2 text-sm">
              <Link
                href={`/kavram/${encodeURIComponent(sec.conceptId)}`}
                className="font-semibold text-violet-900 dark:text-violet-100 hover:underline"
              >
                {sec.conceptId}
              </Link>
              {sec.hypernyms.map((h) => (
                <Link
                  key={`ust-${h.id}`}
                  href={`/kavram/${encodeURIComponent(h.id)}`}
                  className="rounded-md border border-violet-300 bg-white px-2 py-0.5 text-xs font-medium text-violet-700 hover:bg-violet-100 dark:border-violet-800 dark:bg-slate-900 dark:text-violet-300"
                >
                  ↑ {h.tr}
                </Link>
              ))}
              {sec.hyponyms.slice(0, 8).map((h) => (
                <Link
                  key={`alt-${h.id}`}
                  href={`/kavram/${encodeURIComponent(h.id)}`}
                  className="rounded-md border border-cyan-300 bg-white px-2 py-0.5 text-xs font-medium text-cyan-700 hover:bg-cyan-50 dark:border-cyan-800 dark:bg-slate-900 dark:text-cyan-300"
                >
                  ↓ {h.tr}
                </Link>
              ))}
              {sec.hyponyms.length > 8 && (
                <Link
                  href={`/kavram/${encodeURIComponent(sec.conceptId)}`}
                  className="text-xs text-slate-500 hover:underline"
                >
                  +{sec.hyponyms.length - 8} alt kavram
                </Link>
              )}
            </div>
          ))}
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Bu bölüm yalnızca taxonomy_v2.json'daki kanıtlı is_a kenarlarından gelir; keşif (discovery) PARENT/CHILD ilişkileri otomatik olarak V2 kabul edilmez.
          </p>
        </section>
      )}

      {loading ? (
        <div className="py-10 text-center text-sm text-slate-500">Anlamsal ilişkiler taranıyor...</div>
      ) : filteredItems.length === 0 && v2Sections.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-500">Bu sorgu ve filtreler için ilişki bulunamadı.</div>
      ) : (
        <div className="space-y-6">
          {meaningItems.length > 0 && (
            <section className="space-y-3 rounded-xl border-t-4 border-emerald-400 pt-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Anlam İlişkileri (Kavram)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {meaningItems.map(renderItemCard)}
              </div>
            </section>
          )}
          {formItems.length > 0 && (
            <section className="space-y-3 rounded-xl border-t-4 border-sky-400 pt-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                Biçim İlişkileri (Kök · Aile · Lehçe)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formItems.map(renderItemCard)}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
