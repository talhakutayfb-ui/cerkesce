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
  /** K8 kanıt sınıfı (E1 / E1-claim / E2 / E3) — kürasyon kartı gösterimi. */
  evidenceClass?: string;
  /** Türkçe görünen ad (ConceptRegistry çözümlemesi; yoksa conceptId kullanılır). */
  label?: string;
}

export interface ConceptHierarchy {
  hypernyms: ConceptHierarchyItem[];
  hyponyms: ConceptHierarchyItem[];
  /**
   * TASK-CEFR-UI-002: taxonomy_v2 kenarlarından hesaplanan yukarı yönlü ata
   * zincirleri. Her yol ATALAR dizisidir (kök → ... → en yakın üst; kavramın
   * kendisi hariç). Çoklu ebeveyn ayrı yollar olarak korunur; ilişkisi
   * olmayan kavramda boş dizidir (sahte yol üretilmez). Geriye uyumlu,
   * opsiyonel alan — CEFR kaynak metinleri (hypernymsV2/ancestorsV2) değil,
   * yalnızca kanonik kenarlar esas alınır.
   */
  ancestorPaths?: ConceptHierarchyItem[][];
}

/**
 * TASK-CEFR-UI-003 — CEFR pedagojik rozeti (salt-okunur türetim).
 * CEFR, kavramın pedagojik niteliğidir; taksonomik üst kavramı değildir.
 * Kayıt başına taşınır: aynı kavramın farklı düzeyleri VE aynı düzeydeki
 * farklı temaları (ör. WOMAN: A1-name + A1-wife) ayrı kayıtlar olarak korunur.
 */
export interface ConceptCefrBadge {
  level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  /** CEFR teması kimliği (ör. "name", "wife") — pedagojik kaynak bağlamı. */
  cefrId?: string;
  /** CEFR bölümü (ör. "1_Personal_Identification"). */
  section?: string;
  /** Kavramın ilk göründüğü düzey (cross-level tekrarlarda bağlam). */
  firstAppearedLevel?: string;
  /** Aynı kavramın başka düzeyde de geçmesi (tekrar kaydı). */
  isCrossLevelRepeat?: boolean;
  /**
   * TASK-CEFR-UI-004 — pedagojik taksonomi durumu ("LINKED" |
   * "NON_TAXONOMIC_FUNCTION_OR_MODIFIER"). Taksonomi dışı olmak, kavramın
   * kayıtlı olmadığı veya eksik olduğu ANLAMINA GELMEZ: kavram concepts.json
   * kayıtlıdır; yalnızca IS-A hiyerarşisine dahil edilmez.
   */
  taxonomyStatus?: string;
  /** Dışlama gerekçesi (ör. "pronoun_or_interrogative") — yalnızca gerçek veriyle. */
  taxonomyExclusionReason?: string;
  /** Kaynak dosya adı (denetim amaçlı). */
  source: string;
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
  /**
   * TASK-CEFR-UI-003 — CEFR pedagojik rozetleri (storage/cefr_a1_c2_master.json
   * türevi; opsiyonel katman). Kayıt yoksa boş dizidir — sahte düzey üretilmez.
   */
  cefr?: ConceptCefrBadge[];
  /** Grafik görünümü için hazır düğüm/kenar verisi (ConceptGraphCanvas uyumlu) */
  graph?: ConceptGraphData;
}

/** Grafik düğümü — ConceptGraphCanvas (id/label/nodeType/dialect) ile uyumlu. */
export interface ConceptGraphNode {
  id: string;
  label: string;
  nodeType: "concept" | "lexeme" | "root" | "family";
  dialect?: string;
  /** Taksonomi V2 düğümleri için K8 kanıt kaynağı (ör. "КЧЯ s.446"). */
  evidence?: string;
}

export interface ConceptGraphEdge {
  source: string;
  target: string;
  relation: "HAS_LEXEME" | "HAS_ROOT" | "HAS_FAMILY" | "FAMILY_HAS_ROOT" | "HAS_HYPERNYM" | "HAS_HYPONYM";
}

export interface ConceptGraphData {
  nodes: ConceptGraphNode[];
  edges: ConceptGraphEdge[];
  /** Leksem sınırı aşıldıysa grafik kısaltılmıştır (limit: MAX_GRAPH_LEXEMES). */
  truncated: boolean;
}