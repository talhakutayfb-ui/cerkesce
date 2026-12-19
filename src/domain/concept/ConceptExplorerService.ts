/**
 * File: src/domain/concept/ConceptExplorerService.ts
 * Layer: Domain (Service)
 *
 * ConceptExplorerService — CONCEPT_EXPLORER_ARCHITECTURE.md (TASK-003).
 * concepts.json (SSOT) + lexemes.json üzerinden ConceptExplorerDTO üretir.
 *
 * Performans notu: lexemes.json (~64 MB) STATİK import edilmez; ilk sorguda
 * fs üzerinden okunup Map<conceptId, Lexeme[]> indeksine alınır (tek geçiş).
 * DTO'lar conceptId anahtarıyla önbelleklenir; clearConceptExplorerCache()
 * indeks + önbelleği sıfırlar.
 */
import fs from 'node:fs';
import path from 'node:path';
import { getConceptCatalogEntry, getConceptDisplayNameTr } from './ConceptRegistry';
import { getCanonicalCacheVersion, getCanonicalLexemes } from '@/lib/linguistic/canonicalLexemesCache';
import type {
  ConceptCefrBadge,
  ConceptEtymologySummary,
  ConceptExplorerDTO,
  ConceptGraphData,
  ConceptGraphEdge,
  ConceptGraphNode,
  ConceptHierarchy,
  ConceptHierarchyItem,
  ConceptLexemeSummary,
  ConceptStats,
  DialectDistributionItem,
  RelatedFamily,
  RelatedConceptItem,
  RelatedRoot,
} from './ConceptExplorerDTO';

interface RawLexeme {
  id?: unknown;
  form?: unknown;
  pos?: unknown;
  partOfSpeech?: unknown;
  conceptId?: unknown;
  rootId?: unknown;
  rootIds?: unknown;
  wordFamilyId?: unknown;
  dialect?: unknown;
  synonyms?: unknown;
  examples?: unknown;
  explanations?: unknown;
  relatedConcepts?: unknown;
  dialectVariants?: unknown;
}

interface RawRoot {
  id?: unknown;
  form?: unknown;
}

interface RawFamily {
  id?: unknown;
  headword?: unknown;
  primaryMeaning?: unknown;
}

const LINGUISTIC_DIR = path.join(process.cwd(), 'public', 'data', 'linguistic');
const TAXONOMY_V2_PATH = path.join(LINGUISTIC_DIR, 'taxonomy_v2.json');
/** TASK-CEFR-UI-003: pedagojik CEFR kaynağı (SSOT değil; opsiyonel katman). */
const CEFR_MASTER_PATH = path.join(process.cwd(), 'storage', 'cefr_a1_c2_master.json');

/** Grafikte gösterilecek maksimum leksem düğümü (aşılırsa truncated=true). */
const MAX_GRAPH_LEXEMES = 100;

let lexemeIndex: Map<string, RawLexeme[]> | null = null;
let lexemeIndexVersion: string | null = null;
let rootLabels: Map<string, string> | null = null;
let familyLabels: Map<string, string> | null = null;
let familyRootIds: Map<string, string[]> | null = null;
let hierarchyEdges: TaxonomyV2Edge[] | null = null;
let cefrIndex: Map<string, ConceptCefrBadge[]> | null = null;
const dtoCache = new Map<string, ConceptExplorerDTO>();

/**
 * Taksonomi V2 kenarı — taxonomy_v2.json (TASK-TAXO-V2-IMPLEMENT).
 * K8 V5: kanonik depolama yönü HYPONYM→HYPERNYM (alt→üst); ters yön
 * (hypernym→hyponym listesi) runtime'da bu kenarlardan türetilir.
 */
export interface TaxonomyV2Edge {
  hyponymConceptId: string;
  hypernymConceptId: string;
  evidence?: { class?: unknown; source?: unknown; status?: unknown };
}

function readJsonArray(fileName: string): unknown[] {
  const raw = fs.readFileSync(path.join(LINGUISTIC_DIR, fileName), 'utf8').replace(/^\uFEFF/, '');
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function ensureLexemeIndex(): Map<string, RawLexeme[]> {
  const version = getCanonicalCacheVersion();
  if (lexemeIndex && lexemeIndexVersion === version) return lexemeIndex;
  dtoCache.clear();
  const index = new Map<string, RawLexeme[]>();
  for (const raw of getCanonicalLexemes()) {
    const lx = raw as RawLexeme;
    const conceptId = asString(lx.conceptId);
    if (!conceptId) continue;
    const bucket = index.get(conceptId);
    if (bucket) bucket.push(lx);
    else index.set(conceptId, [lx]);
  }
  lexemeIndex = index;
  lexemeIndexVersion = version;
  return index;
}

function ensureRootLabels(): Map<string, string> {
  if (rootLabels) return rootLabels;
  const map = new Map<string, string>();
  for (const raw of readJsonArray('roots.json')) {
    const r = raw as RawRoot;
    const id = asString(r.id);
    if (id) map.set(id, asString(r.form) ?? id);
  }
  rootLabels = map;
  return map;
}

function ensureFamilyLabels(): Map<string, string> {
  if (familyLabels) return familyLabels;
  const map = new Map<string, string>();
  for (const raw of readJsonArray('word_families.json')) {
    const f = raw as RawFamily;
    const id = asString(f.id);
    if (id) map.set(id, asString(f.headword) ?? asString(f.primaryMeaning) ?? id);
  }
  familyLabels = map;
  return map;
}

/**
 * Aile → kök ID'leri (FAMILY_HAS_ROOT kenarları için).
 * Önce word_families.json içindeki kanonik birincil rootId okunur (bileşiklerin sahte ikincil kök
 * düğümlerinin Concept Explorer grafını kirletmesini önler; örn. WF-HHERF → yalnızca R-HHERF);
 * birincil rootId yoksa families.json rootIds kümesine düşülür.
 */
function ensureFamilyRootIds(): Map<string, string[]> {
  if (familyRootIds) return familyRootIds;
  const map = new Map<string, string[]>();
  for (const raw of readJsonArray('word_families.json')) {
    const wf = raw as RawFamily & { rootId?: unknown };
    const id = asString(wf.id);
    const rootId = asString(wf.rootId);
    if (id && rootId) map.set(id, [rootId]);
  }
  for (const raw of readJsonArray('families.json')) {
    const f = raw as RawFamily & { rootIds?: unknown };
    const id = asString(f.id);
    if (!id || map.has(id)) continue;
    const rootIds = Array.isArray(f.rootIds)
      ? f.rootIds.filter((r): r is string => typeof r === 'string' && r.trim().length > 0)
      : [];
    if (rootIds.length > 0) map.set(id, rootIds);
  }
  familyRootIds = map;
  return map;
}

/**
 * taxonomy_v2.json dosyasını yükler (dosya yoksa boş dizi — V2 opsiyonel katman).
 * Geçersiz biçimli kenarlar sessizce atlanmaz: yalnızca iki ucunda da geçerli
 * string conceptId olan kenarlar indekse girer; yapısal denetim validate:data'ya aittir.
 */
function ensureHierarchyEdges(): TaxonomyV2Edge[] {
  if (hierarchyEdges) return hierarchyEdges;
  let edges: TaxonomyV2Edge[] = [];
  if (fs.existsSync(TAXONOMY_V2_PATH)) {
    try {
      const raw = JSON.parse(fs.readFileSync(TAXONOMY_V2_PATH, 'utf8').replace(/^﻿/, ''));
      const list = Array.isArray(raw?.edges) ? raw.edges : [];
      edges = list.filter(
        (e: unknown): e is TaxonomyV2Edge =>
          !!e &&
          typeof e === 'object' &&
          typeof (e as TaxonomyV2Edge).hyponymConceptId === 'string' &&
          (e as TaxonomyV2Edge).hyponymConceptId.trim().length > 0 &&
          typeof (e as TaxonomyV2Edge).hypernymConceptId === 'string' &&
          (e as TaxonomyV2Edge).hypernymConceptId.trim().length > 0,
      );
    } catch {
      edges = [];
    }
  }
  hierarchyEdges = edges;
  return edges;
}

/**
 * Kavramın hiyerarşi görünümünü üretir (saf fonksiyon — test edilebilirlik için ayrı).
 * hypernyms: kenardan doğrudan (X alt → üst); hyponyms: runtime türetmesi (V5).
 * ancestorPaths (TASK-CEFR-UI-002): taxonomy_v2 kenarlarından hesaplanan yukarı
 * yönlü ata zincirleri — kök → ... → en yakın üst sıralı; kavramın kendisi hariç.
 * Çoklu ebeveyn ayrı yollar olarak korunur (tek sahte yol üretilmez); ilişkisi
 * olmayan kavramda boş dizi döner. CEFR kaynakları (hypernymsV2/ancestorsV2
 * metinleri) UI kaynağı DEĞİLDİR — yalnızca kanonik kenarlar esas alınır.
 */
export function resolveHierarchy(edges: readonly TaxonomyV2Edge[], conceptId: string): ConceptHierarchy {
  const hypernyms: ConceptHierarchyItem[] = [];
  const hyponyms: ConceptHierarchyItem[] = [];
  for (const e of edges) {
    if (e.hyponymConceptId === conceptId) {
      hypernyms.push({
        conceptId: e.hypernymConceptId,
        source: asString(e.evidence?.source),
        evidenceClass: asString((e.evidence as { class?: unknown } | undefined)?.class),
        label: getConceptDisplayNameTr(e.hypernymConceptId) || undefined,
      });
    }
    if (e.hypernymConceptId === conceptId) {
      hyponyms.push({
        conceptId: e.hyponymConceptId,
        source: asString(e.evidence?.source),
        evidenceClass: asString((e.evidence as { class?: unknown } | undefined)?.class),
        label: getConceptDisplayNameTr(e.hyponymConceptId) || undefined,
      });
    }
  }
  return { hypernyms, hyponyms, ancestorPaths: resolveAncestorPaths(edges, conceptId) };
}

/** Ata zinciri güvenlik sınırları: derinlik (döngü koruması) ve yol sayısı. */
const MAX_ANCESTOR_DEPTH = 32;
const MAX_ANCESTOR_PATHS = 24;

/**
 * Yukarı yönlü tüm basit ata yollarını hesaplar (TASK-CEFR-UI-002).
 * Her yol ATALAR dizisidir: [kök, ..., en yakın üst] — kavramın kendisi hariç.
 * Çoklu ebeveyn → ayrı yollar; döngü → yolda görülen düğüm tekrar girmez;
 * üst kavramı olmayan (ilişkisiz) kavram → boş dizi (sahte yol yok).
 * Saf fonksiyon: yalnızca taxonomy_v2 kenarlarından türetir.
 */
export function resolveAncestorPaths(edges: readonly TaxonomyV2Edge[], conceptId: string): ConceptHierarchyItem[][] {
  const key = (conceptId ?? '').trim().toUpperCase();
  if (!key) return [];
  const parentMap = new Map<string, TaxonomyV2Edge[]>();
  for (const e of edges) {
    const hy = String(e?.hyponymConceptId ?? '').trim().toUpperCase();
    const pe = String(e?.hypernymConceptId ?? '').trim().toUpperCase();
    if (!hy || !pe || hy === pe) continue;
    const arr = parentMap.get(hy) ?? [];
    arr.push(e);
    parentMap.set(hy, arr);
  }
  const itemOf = (cid: string, e: TaxonomyV2Edge): ConceptHierarchyItem => ({
    conceptId: cid,
    source: asString(e.evidence?.source),
    evidenceClass: asString((e.evidence as { class?: unknown } | undefined)?.class),
    label: getConceptDisplayNameTr(cid) || undefined,
  });
  const paths: ConceptHierarchyItem[][] = [];
  // Derinlik öncelikli yürüyüş: acc başa eklemeli (unshift) birikir; kavramdan
  // yukarı çıkıldıkça yeni ata öne geçer — tamamlandığında dizi doğal olarak
  // kök → en yakın üst sıralıdır (ek reverse gerekmez).
  const walk = (id: string, acc: ConceptHierarchyItem[], seen: Set<string>) => {
    if (paths.length >= MAX_ANCESTOR_PATHS || acc.length > MAX_ANCESTOR_DEPTH) return;
    const parents = parentMap.get(id);
    if (!parents || parents.length === 0) {
      if (acc.length > 0) paths.push([...acc]);
      return;
    }
    for (const e of parents) {
      const pid = String(e.hypernymConceptId ?? '').trim().toUpperCase();
      if (!pid || seen.has(pid)) continue; // döngü koruması
      acc.unshift(itemOf(pid, e));
      seen.add(pid);
      walk(pid, acc, seen);
      seen.delete(pid);
      acc.shift();
    }
  };
  walk(key, [], new Set([key]));
  return paths;
}

/**
 * TASK-CEFR-UI-003 — CEFR pedagojik rozetleri (salt-okunur türetim).
 * =================================================================================
 * Kaynak: storage/cefr_a1_c2_master.json (cefr_b2_combined.json master'ın tam
 * alt kümesidir — 120/120 doğrulandı; ayrıca okunmaz, çift kayıt üretilmez).
 * CEFR, kavramın PEDAGOJİK niteliğidir; taksonomik üst kavramı değildir:
 *   - Taksonomi V2 tek kanonik IS-A kaynağı olarak kalır.
 *   - Düzeyler Lexeme içine YAZILMAZ, temalar taksonomi kenarına DÖNÜŞTÜRÜLMEZ.
 *   - Dosya yoksa/geçersizse boş döner (opsiyonel katman; sahte A1 üretilmez).
 * Aynı kavramın tüm kayıtları korunur: farklı düzeyler (ör. ALONE: A1+A2) VE
 * aynı düzeydeki farklı temalar (ör. WOMAN: A1-name + A1-wife) ayırt edilir.
 */
const CEFR_LEVEL_RE = /^[A-C][12]$/;
const CEFR_SOURCE = 'cefr_a1_c2_master.json';

function ensureCefrIndex(): Map<string, ConceptCefrBadge[]> {
  if (cefrIndex) return cefrIndex;
  const map = new Map<string, ConceptCefrBadge[]>();
  try {
    if (fs.existsSync(CEFR_MASTER_PATH)) {
      const raw = JSON.parse(fs.readFileSync(CEFR_MASTER_PATH, 'utf8').replace(/^﻿/, ''));
      const items = Array.isArray(raw?.items) ? raw.items : [];
      for (const item of items) {
        if (item === null || typeof item !== 'object') continue;
        const cid = String((item as Record<string, unknown>).canonicalConceptId ?? '').trim().toUpperCase();
        const level = String((item as Record<string, unknown>).cefrLevel ?? '').trim().toUpperCase();
        if (!cid || !CEFR_LEVEL_RE.test(level)) continue;
        const badge: ConceptCefrBadge = {
          level: level as ConceptCefrBadge['level'],
          cefrId: asString((item as Record<string, unknown>).cefrId) || undefined,
          section: asString((item as Record<string, unknown>).section) || undefined,
          firstAppearedLevel: asString((item as Record<string, unknown>).firstAppearedLevel) || undefined,
          isCrossLevelRepeat: (item as Record<string, unknown>).isCrossLevelRepeat === true,
          // TASK-CEFR-UI-004: pedagojik taksonomi durumu — yalnızca gerçek alanla.
          taxonomyStatus: asString((item as Record<string, unknown>).taxonomyStatus) || undefined,
          taxonomyExclusionReason: asString((item as Record<string, unknown>).taxonomyExclusionReason) || undefined,
          source: CEFR_SOURCE,
        };
        const arr = map.get(cid) ?? [];
        arr.push(badge);
        map.set(cid, arr);
      }
    }
  } catch {
    // CEFR pedagojik katmanı opsiyoneldir — hata durumunda boş indeks.
  }
  cefrIndex = map;
  return map;
}

/**
 * Kavrama bağlı tüm CEFR pedagojik kayıtlarını döndürür (saf görünümlü okuma;
 * kayıt yoksa boş dizi — tek düzeye zorlanmaz, hiçbir kayıt atlanmaz).
 */
export function resolveCefrBadges(conceptId: string): ConceptCefrBadge[] {
  const key = (conceptId ?? '').trim().toUpperCase();
  if (!key) return [];
  return ensureCefrIndex().get(key) ?? [];
}

function toLexemeSummary(lx: RawLexeme): ConceptLexemeSummary {  const explanations = Array.isArray(lx.explanations) ? lx.explanations : [];
  const firstExplanation = explanations[0] as { kbd?: unknown } | undefined;
  const examples = Array.isArray(lx.examples) ? lx.examples : [];
  const dialects: string[] = [];
  const dialect = asString(lx.dialect);
  if (dialect) dialects.push(dialect);
  return {
    id: asString(lx.id) ?? '',
    lemma: asString(lx.form) ?? '',
    pos: asString(lx.pos) ?? asString(lx.partOfSpeech),
    rootId: asString(lx.rootId),
    rootIds: Array.isArray(lx.rootIds) && lx.rootIds.some((r) => typeof r === 'string' && r.trim())
      ? lx.rootIds.filter((r): r is string => typeof r === 'string' && r.trim().length > 0)
      : undefined,
    familyId: asString(lx.wordFamilyId),
    dialects,
    hasExplanation: explanations.length > 0,
    explanation: firstExplanation ? asString(firstExplanation.kbd) : undefined,
    example: examples.length > 0 && typeof examples[0] === 'string' ? examples[0] : undefined,
  };
}

/**
 * Level 1C — anlamsal ilişkiler: yalnızca same_concept_group + dialect_variant.
 * lexemes[].relatedConcepts alanından türetilir; (type, conceptId) ile tekilleştirilir.
 */
function collectSemanticRelated(lexemes: RawLexeme[]): RelatedConceptItem[] {
  const semanticRelated: RelatedConceptItem[] = [];
  const seenRelated = new Set<string>();

  for (const lx of lexemes) {
    const rawRelated = lx.relatedConcepts;
    if (!Array.isArray(rawRelated)) continue;

    for (const r of rawRelated) {
      if (!r || typeof r !== 'object') continue;
      const cid = (r as { conceptId?: unknown }).conceptId;
      const typ = (r as { type?: unknown }).type;
      const via = (r as { via?: unknown }).via;

      if (typeof cid !== 'string' || !cid) continue;
      if (typeof typ !== 'string' || !typ) continue;

      const key = `${typ}::${cid}`;
      if (seenRelated.has(key)) continue;
      seenRelated.add(key);

      const item: RelatedConceptItem = {
        conceptId: cid,
        // ConceptExplorerDTO'daki type birleşimi (same_concept_group | dialect_variant).
        type: typ as RelatedConceptItem['type'],
      };
      if (typeof via === 'string' && via) item.via = via;

      semanticRelated.push(item);
    }
  }

  return semanticRelated;
}

/** Grafik verisi: kavram → leksemler → kökler/aileler; aile → kök; + Taksonomi V2 üst/alt kavramlar. */
function buildGraph(
  conceptId: string,
  title: string,
  lexemeSummaries: ConceptLexemeSummary[],
): ConceptGraphData {
  const rootLabelMap = ensureRootLabels();
  const familyLabelMap = ensureFamilyLabels();
  const familyRootIdMap = ensureFamilyRootIds();

  const nodes = new Map<string, ConceptGraphNode>();
  const edges = new Map<string, ConceptGraphEdge>();
  const addNode = (node: ConceptGraphNode) => {
    if (!nodes.has(node.id)) nodes.set(node.id, node);
  };
  const addEdge = (source: string, target: string, relation: ConceptGraphEdge['relation']) => {
    const key = `${source}\u0000${target}\u0000${relation}`;
    if (!edges.has(key)) edges.set(key, { source, target, relation });
  };

  addNode({ id: conceptId, label: title || conceptId, nodeType: 'concept' });

  // Taksonomi V2 (TASK-TAXO-V2): üst kavram düğümleri (kavram→üst) ve alt
  // kavram düğümleri (kavram→alt). K8 V5 yönü korunur: kenarın adı
  // HAS_HYPERNYM/HAS_HYPONYM kavramın kendi perspektifinden yazılır.
  const hierarchy = resolveHierarchy(ensureHierarchyEdges(), conceptId);
  for (const h of hierarchy.hypernyms) {
    addNode({
      id: h.conceptId,
      label: getConceptDisplayNameTr(h.conceptId) || h.conceptId,
      nodeType: 'concept',
      evidence: h.source,
    });
    addEdge(conceptId, h.conceptId, 'HAS_HYPERNYM');
  }
  for (const h of hierarchy.hyponyms) {
    addNode({
      id: h.conceptId,
      label: getConceptDisplayNameTr(h.conceptId) || h.conceptId,
      nodeType: 'concept',
      evidence: h.source,
    });
    addEdge(conceptId, h.conceptId, 'HAS_HYPONYM');
  }

  const truncated = lexemeSummaries.length > MAX_GRAPH_LEXEMES;
  for (const lx of lexemeSummaries.slice(0, MAX_GRAPH_LEXEMES)) {
    addNode({
      id: lx.id,
      label: lx.lemma || lx.id,
      nodeType: 'lexeme',
      dialect: lx.dialects[0],
    });
    addEdge(conceptId, lx.id, 'HAS_LEXEME');

    if (lx.rootId) {
      addNode({ id: lx.rootId, label: rootLabelMap.get(lx.rootId) ?? lx.rootId, nodeType: 'root' });
      addEdge(lx.id, lx.rootId, 'HAS_ROOT');
    }
    if (lx.familyId) {
      addNode({
        id: lx.familyId,
        label: familyLabelMap.get(lx.familyId) ?? lx.familyId,
        nodeType: 'family',
      });
      addEdge(lx.id, lx.familyId, 'HAS_FAMILY');
      for (const rid of familyRootIdMap.get(lx.familyId) ?? []) {
        addNode({ id: rid, label: rootLabelMap.get(rid) ?? rid, nodeType: 'root' });
        addEdge(lx.familyId, rid, 'FAMILY_HAS_ROOT');
      }
    }
  }

  return { nodes: [...nodes.values()], edges: [...edges.values()], truncated };
}

function buildDto(conceptId: string): ConceptExplorerDTO {
  const index = ensureLexemeIndex();
  const catalogEntry = getConceptCatalogEntry(conceptId);
  const lexemes = index.get(conceptId) ?? [];

  const lexemeSummaries = lexemes.map(toLexemeSummary);

  const rootIds = new Set<string>();
  const familyIds = new Set<string>();
  const dialectCounts = new Map<string, { lexemeCount: number; variantCount: number }>();
  const synonyms = new Set<string>();
  const examples: string[] = [];

  lexemes.forEach((lx, i) => {
    const summary = lexemeSummaries[i];
    if (summary.rootId) rootIds.add(summary.rootId);
    if (summary.familyId) familyIds.add(summary.familyId);
    if (summary.dialects.length > 0) {
      const dialect = summary.dialects[0];
      const entry = dialectCounts.get(dialect) ?? { lexemeCount: 0, variantCount: 0 };
      entry.lexemeCount += 1;
      if (lx.dialectVariants && typeof lx.dialectVariants === 'object') entry.variantCount += 1;
      dialectCounts.set(dialect, entry);
    }
    if (Array.isArray(lx.synonyms)) {
      for (const s of lx.synonyms) {
        const v = asString(s);
        if (v) synonyms.add(v);
      }
    }
    if (Array.isArray(lx.examples)) {
      for (const e of lx.examples) {
        if (typeof e === 'string' && e.trim()) examples.push(e.trim());
      }
    }
  });

  const roots: RelatedRoot[] = [...rootIds].map((id) => ({ id, label: ensureRootLabels().get(id) ?? id }));
  const families: RelatedFamily[] = [...familyIds].map((id) => ({
    id,
    label: ensureFamilyLabels().get(id) ?? id,
  }));

  const total = lexemes.length;
  const withExplanation = lexemeSummaries.filter((s) => s.hasExplanation).length;
  const stats: ConceptStats = {
    lexemeCount: total,
    rootCount: roots.length,
    familyCount: families.length,
    exampleCount: examples.length,
    synonymCount: synonyms.size,
    explanationCoverage: total > 0 ? withExplanation / total : 0,
  };

  const dialectDistribution: DialectDistributionItem[] = [...dialectCounts.entries()].map(([dialect, c]) => ({
    dialect,
    lexemeCount: c.lexemeCount,
    variantCount: c.variantCount,
    ratio: total > 0 ? c.lexemeCount / total : 0,
  }));

  const etymology: ConceptEtymologySummary = { roots, families };

  // Hesaplamalar return nesnesinden ÖNCE yapılır; nesne içinde yalnızca atama yer alır.
  const relatedConcepts = collectSemanticRelated(lexemes);
  const hierarchy = resolveHierarchy(ensureHierarchyEdges(), conceptId);
  const title = catalogEntry?.tr?.trim() || getConceptDisplayNameTr(conceptId) || conceptId;

  return {
    conceptId,
    title,
    status: catalogEntry ? 'active' : 'fallback',
    stats,
    roots,
    families,
    lexemes: lexemeSummaries,
    relatedConcepts,
    hierarchy,
    cefr: resolveCefrBadges(conceptId),
    dialectDistribution,
    synonyms: [...synonyms],
    examples,
    etymology,
    graph: buildGraph(conceptId, title, lexemeSummaries),
  };
}

/** Bir kavramın ConceptExplorerDTO'sini üretir/önbellekten döner. */
export function getConceptExplorer(rawConceptId: string): ConceptExplorerDTO {
  const key = (rawConceptId ?? '').trim();
  const cached = dtoCache.get(key);
  if (cached) return cached;
  const dto = buildDto(key);
  dtoCache.set(key, dto);
  return dto;
}

/**
 * Taksonomi V2 — tek kavramın hiyerarşisi (harici tüketiciler için).
 * Kavram Ağı (/kavram-agi) ve benzeri yüzeyler doğrudan kullanabilir.
 */
export function getHierarchyForConcept(conceptId: string): ConceptHierarchy {
  const key = (conceptId ?? '').trim().toUpperCase();
  return resolveHierarchy(ensureHierarchyEdges(), key);
}

/**
 * Taksonomi V2 — tüm üst kavram indeksi (conceptId → üst kavram kayıtları).
 * Toplu listeler (/kavramlar) için tek geçişte üretilir.
 */
export function getHypernymIndex(): Map<string, ConceptHierarchyItem[]> {
  const edges = ensureHierarchyEdges();
  const index = new Map<string, ConceptHierarchyItem[]>();
  for (const e of edges) {
    const arr = index.get(e.hyponymConceptId) ?? [];
    arr.push({ conceptId: e.hypernymConceptId, source: asString(e.evidence?.source) });
    index.set(e.hyponymConceptId, arr);
  }
  return index;
}

/** Önbellekteki DTO sayısı (test/gözlem amaçlı). */
export function getConceptExplorerCacheSize(): number {
  return dtoCache.size;
}

/** İndeks ve DTO önbelleğini sıfırlar (test hook'u / veri güncellemesi). */
export function clearConceptExplorerCache(): void {
  lexemeIndex = null;
  lexemeIndexVersion = null;
  rootLabels = null;
  familyLabels = null;
  familyRootIds = null;
  hierarchyEdges = null;
  cefrIndex = null;
  dtoCache.clear();
}
