/**
 * CEFR UI-map yükleyici (istemci tarafı, ortak — TASK-CEFR-UI-005).
 *
 * Kaynak: /data/linguistic/cefr_uimap.json — storage/cefr_a1_c2_master.json
 * envanterinden üretilen statik görünüm modeli (scripts/build_cefr_uimap.mjs).
 * KelimeDetayDrawer ve /explorer bu yükleyiciyi paylaşır: modül düzeyi TEK
 * indirme ile önbelleklenir (kart başına dosya okuma / servis çağrısı yok).
 * CEFR pedagojik katmandır; Taksonomi V2 anlamsal hiyerarşisinden ayrıdır.
 */
export interface CefrUimapBadge {
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  cefrId?: string;
  section?: string;
  firstAppearedLevel?: string;
  isCrossLevelRepeat?: boolean;
  taxonomyStatus?: string;
  taxonomyExclusionReason?: string;
}

export type CefrUimap = Record<string, CefrUimapBadge[]>;

let cefrPromise: Promise<CefrUimap | null> | null = null;

export function loadCefrUimap(): Promise<CefrUimap | null> {
  cefrPromise ??= fetch('/data/linguistic/cefr_uimap.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => (d && typeof d === 'object' && d.concepts ? (d.concepts as CefrUimap) : null))
    .catch(() => null);
  return cefrPromise;
}
