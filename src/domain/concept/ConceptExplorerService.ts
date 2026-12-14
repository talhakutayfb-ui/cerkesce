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
import type {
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

/** Grafikte gösterilecek maksimum leksem düğümü (aşılırsa truncated=true). */
const MAX_GRAPH_LEXEMES = 100;

let lexemeIndex: Map<string, RawLexeme[]> | null = null;
let rootLabels: Map<string, string> | null = null;
let familyLabels: Map<string, string> | null = null;
let familyRootIds: Map<string, string[]> | null = null;
let hierarchyEdges: TaxonomyV2Edge[] | null = null;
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
  if (lexemeIndex) return lexemeIndex;
  const index = new Map<string, RawLexeme[]>();
  for (const raw of readJsonArray('lexemes.json')) {
    const lx = raw as RawLexeme;
    const conceptId = asString(lx.conceptId);
    if (!conceptId) continue;
    const bucket = index.get(conceptId);
    if (bucket) bucket.push(lx);
    else index.set(conceptId, [lx]);
  }
  lexemeIndex = index;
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

/** families.json üzerinden aile → kök ID'leri (FAMILY_HAS_ROOT kenarları için). */
function ensureFamilyRootIds(): Map<string, string[]> {
  if (familyRootIds) return familyRootIds;
  const map = new Map<string, string[]>();
  for (const raw of readJsonArray('families.json')) {
    const f = raw as RawFamily & { rootIds?: unknown };
    const id = asString(f.id);
    if (!id) continue;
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
 */
export function resolveHierarchy(edges: readonly TaxonomyV2Edge[], conceptId: string): ConceptHierarchy {
  const hypernyms: ConceptHierarchyItem[] = [];
  const hyponyms: ConceptHierarchyItem[] = [];
  for (const e of edges) {
    if (e.hyponymConceptId === conceptId) {
      hypernyms.push({ conceptId: e.hypernymConceptId, source: asString(e.evidence?.source) });
    }
    if (e.hypernymConceptId === conceptId) {
      hyponyms.push({ conceptId: e.hyponymConceptId, source: asString(e.evidence?.source) });
    }
  }
  return { hypernyms, hyponyms };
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

/** Grafik verisi: kavram → leksemler → kökler/aileler; aile → kök. */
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

/** Önbellekteki DTO sayısı (test/gözlem amaçlı). */
export function getConceptExplorerCacheSize(): number {
  return dtoCache.size;
}

/** İndeks ve DTO önbelleğini sıfırlar (test hook'u / veri güncellemesi). */
export function clearConceptExplorerCache(): void {
  lexemeIndex = null;
  rootLabels = null;
  familyLabels = null;
  familyRootIds = null;
  hierarchyEdges = null;
  dtoCache.clear();
}
