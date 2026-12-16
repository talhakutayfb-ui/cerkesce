/**
 * Taksonomi V2 UI-map yükleyici (istemci tarafı, ortak).
 *
 * Kaynak: /data/linguistic/taxonomy_v2_uimap.json — SSOT olan
 * taxonomy_v2.json + concept-tr.json'dan üretilen statik görünüm modeli
 * (scripts/build_taxonomy_v2_uimap.mjs). Production'da /api/* express-api'ye
 * rewrite edildiği için istemci bileşenleri statik /data dosyalarını kullanır.
 * Modül düzeyi tek indirme ile önbelleklenir.
 */
export interface TaxoV2HierarchyEntry {
  hypernyms: { id: string; tr: string }[];
  hyponyms: { id: string; tr: string }[];
}
export type TaxoV2Uimap = Record<string, TaxoV2HierarchyEntry>;

let uimapPromise: Promise<TaxoV2Uimap | null> | null = null;

export function loadTaxoV2Uimap(): Promise<TaxoV2Uimap | null> {
  uimapPromise ??= fetch('/data/linguistic/taxonomy_v2_uimap.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => (d && typeof d === 'object' && d.concepts ? (d.concepts as TaxoV2Uimap) : null))
    .catch(() => null);
  return uimapPromise;
}
