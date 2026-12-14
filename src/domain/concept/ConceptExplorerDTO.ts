// Semantic Graph - relatedConcepts ogesi (domain DTO)
export interface RelatedConceptItem {
  conceptId: string;
  type: "same_concept_group" | "dialect_variant" | string;
  via?: string;
}
export interface ConceptStats {
  lexemeCount: number;
  rootCount: number;
  familyCount: number;
  exampleCount: number;
  synonymCount: number;
  explanationCoverage: number;
}

export interface RelatedRoot { id: string; label: string; }
export interface RelatedFamily { id: string; label: string; }

export interface ConceptLexemeSummary {
  id: string;
  lemma: string;
  pos?: string;
  rootId?: string;
  /** Tüm kök ID'leri (skalar rootId korunur; P0 — TASK-GOV-GRAPH-001). */
  rootIds?: string[];
  familyId?: string;
  dialects: string[];
  hasExplanation: boolean;
  explanation?: string;
  example?: string;
}

export interface DialectDistributionItem {
  dialect: string;
  lexemeCount: number;
  variantCount: number;
  ratio: number;
}

export interface ConceptEtymologySummary {
  roots: RelatedRoot[];
  families: RelatedFamily[];
  notes?: string;
}

/**
 * Taksonomi V2 — kavram hiyerarşisi ögesi (TASK-TAXO-V2-IMPLEMENT).
 * Kenarlar kavram düzeyindedir; kanonik depolama yönü HYPONYM→HYPERNYM'dir
 * (K8 V5). `hypernyms` doğrudan kenardan, `hyponyms` runtime türetmesinden gelir.
 */
export interface ConceptHierarchyItem {
  conceptId: string;
  /** K8 kanıt kaynağı (ör. "КЧЯ s.446") — gösterim/denetim amaçlı. */
  source?: string;
}

export interface ConceptHierarchy {
  hypernyms: ConceptHierarchyItem[];
  hyponyms: ConceptHierarchyItem[];
}

export interface ConceptExplorerDTO {
  conceptId: string;
  title: string;
  status: "active" | "fallback";
  stats: ConceptStats;
  roots: RelatedRoot[];
  families: RelatedFamily[];
  lexemes: ConceptLexemeSummary[];
  dialectDistribution: DialectDistributionItem[];
  synonyms: string[];
  examples: string[];
  etymology: ConceptEtymologySummary;
  relatedConcepts?: RelatedConceptItem[];
  /** Taksonomi V2 — üst/alt kavramlar (taxonomy_v2.json; dosya yoksa boş). */
  hierarchy?: ConceptHierarchy;
  /** Grafik görünümü için hazır düğüm/kenar verisi (ConceptGraphCanvas uyumlu) */
  graph?: ConceptGraphData;
}

/** Grafik düğümü — ConceptGraphCanvas (id/label/nodeType/dialect) ile uyumlu. */
export interface ConceptGraphNode {
  id: string;
  label: string;
  nodeType: "concept" | "lexeme" | "root" | "family";
  dialect?: string;
}

export interface ConceptGraphEdge {
  source: string;
  target: string;
  relation: "HAS_LEXEME" | "HAS_ROOT" | "HAS_FAMILY" | "FAMILY_HAS_ROOT";
}

export interface ConceptGraphData {
  nodes: ConceptGraphNode[];
  edges: ConceptGraphEdge[];
  /** Leksem sınırı aşıldıysa grafik kısaltılmıştır (limit: MAX_GRAPH_LEXEMES). */
  truncated: boolean;
}