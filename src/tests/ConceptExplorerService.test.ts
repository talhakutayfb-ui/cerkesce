import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  clearConceptExplorerCache,
  getConceptExplorer,
  resolveHierarchy,
  type TaxonomyV2Edge,
} from "../domain/concept/ConceptExplorerService";
import { getConceptDisplayNameTr } from "../domain/concept/ConceptRegistry";

describe("ConceptExplorerService", () => {
  afterEach(() => clearConceptExplorerCache());

  it("kayitli conceptId icin stats ve RelatedRoot/RelatedFamily nesneleri doner", () => {
    const dto = getConceptExplorer("APPLE");
    expect(dto.conceptId).toBe("APPLE");
    expect(dto.title).toBe(getConceptDisplayNameTr("APPLE"));
    expect(dto.status).toBe("active");
    expect(dto.stats.lexemeCount).toBe(dto.lexemes.length);
    expect(dto.stats.rootCount).toBe(dto.roots.length);
    expect(dto.stats.familyCount).toBe(dto.families.length);
    expect(dto.stats.exampleCount).toBe(dto.examples.length);
    expect(dto.stats.synonymCount).toBe(dto.synonyms.length);
    expect(dto.stats.explanationCoverage).toBeGreaterThanOrEqual(0);
    expect(dto.stats.explanationCoverage).toBeLessThanOrEqual(1);
  });

  it("bilinmeyen conceptId icin fallback davranisini korur", () => {
    const unknown = "__NON_EXISTENT_CONCEPT_ID_TEST__";
    const dto = getConceptExplorer(unknown);
    expect(dto.status).toBe("fallback");
    expect(dto.title).toBe(unknown);
    expect(dto.stats.lexemeCount).toBe(0);
    expect(dto.stats.explanationCoverage).toBe(0);
  });

  it("grafik verisi: dugum/kenar butunlugu ve iliski turleri dogrudur", () => {
    const dto = getConceptExplorer("DOOR");
    const graph = dto.graph;
    expect(graph).toBeDefined();

    // Merkez dugum kavram kendisi
    const conceptNode = graph!.nodes.find((n) => n.id === "DOOR");
    expect(conceptNode).toBeDefined();
    expect(conceptNode!.nodeType).toBe("concept");

    // Referans butunlugu: her kenarin uc noktasi dugum setinde olmali
    const nodeIds = new Set(graph!.nodes.map((n) => n.id));
    for (const edge of graph!.edges) {
      expect(nodeIds.has(edge.source)).toBe(true);
      expect(nodeIds.has(edge.target)).toBe(true);
    }

    // Leksem kenarlari kavramdan cikmali ve sayi (limit altinda) tutarli olmali
    const hasLexemeEdges = graph!.edges.filter((e) => e.relation === "HAS_LEXEME");
    expect(hasLexemeEdges.every((e) => e.source === "DOOR")).toBe(true);
    expect(hasLexemeEdges.length).toBe(Math.min(dto.lexemes.length, 100));
    expect(graph!.truncated).toBe(dto.lexemes.length > 100);

    // Iliski turleri sinirli kumede
    const allowed = new Set(["HAS_LEXEME", "HAS_ROOT", "HAS_FAMILY", "FAMILY_HAS_ROOT", "RELATED_CONCEPT"]);
    for (const edge of graph!.edges) {
      expect(allowed.has(edge.relation)).toBe(true);
    }

    // Dugum tipleri sinirli kumede
    const allowedTypes = new Set(["concept", "lexeme", "root", "family"]);
    for (const node of graph!.nodes) {
      expect(allowedTypes.has(node.nodeType)).toBe(true);
    }
  });
});

/**
 * TASK-TAXO-V2-IMPLEMENT — Taksonomi V2 hiyerarşi çözümlemesi.
 * K8 V5: diske yalnız HYPONYM→HYPERNYM yönü yazılır; ters yön runtime'da
 * resolveHierarchy tarafından türetilir.
 */
describe("Taksonomi V2 — resolveHierarchy", () => {
  const STAGING_PATH = path.join(process.cwd(), "storage", "taxonomy_v2_staging.json");
  const LIVE_PATH = path.join(process.cwd(), "public", "data", "linguistic", "taxonomy_v2.json");

  /** Gerçek staging artefaktı üzerinden tüketicinin saf çözümleyicisi. */
  function loadStagingEdges(): TaxonomyV2Edge[] {
    const raw = JSON.parse(fs.readFileSync(STAGING_PATH, "utf-8"));
    return raw.edges as TaxonomyV2Edge[];
  }

  it("staging verisiyle: PINE'in hypernym'i TREE, TREE'in hyponym'leri PINE ve ASH_TREE", () => {
    const edges = loadStagingEdges();
    const pine = resolveHierarchy(edges, "PINE");
    expect(pine.hypernyms.map((h) => h.conceptId)).toEqual(["TREE"]);
    expect(pine.hypernyms[0].source).toBe("КЧЯ s.446");

    const tree = resolveHierarchy(edges, "TREE");
    expect(tree.hypernyms).toEqual([]);
    expect(tree.hyponyms.map((h) => h.conceptId).sort()).toEqual(["ASH_TREE", "PINE"]);
  });

  it("staging verisiyle: CREATURE'in 9 hyponym'i vardır ve hiçbiri kendi kendisi değildir", () => {
    const edges = loadStagingEdges();
    const creature = resolveHierarchy(edges, "CREATURE");
    expect(creature.hyponyms.length).toBe(9);
    expect(creature.hyponyms.every((h) => h.conceptId !== "CREATURE")).toBe(true);
    // Kanıt kaynağı taşınır (K8 — kanıtsız canlı kenar olmaz)
    expect(creature.hyponyms.every((h) => typeof h.source === "string" && h.source.length > 0)).toBe(true);
  });

  it("boş kenar seti ve eşleşmeyen kavram için boş hiyerarşi döner", () => {
    expect(resolveHierarchy([], "TREE")).toEqual({ hypernyms: [], hyponyms: [] });
    expect(resolveHierarchy(loadStagingEdges(), "__YOK__")).toEqual({ hypernyms: [], hyponyms: [] });
  });

  // Canlı dosya (apply onayı sonrası oluşur) varken uç-uca entegrasyon;
  // apply öncesi otomatik atlanır.
  it.skipIf(!fs.existsSync(LIVE_PATH))(
    "canlı taxonomy_v2.json ile: getConceptExplorer('PINE').hierarchy TREE içerir",
    () => {
      clearConceptExplorerCache();
      const dto = getConceptExplorer("PINE");
      expect(dto.hierarchy?.hypernyms.map((h) => h.conceptId)).toEqual(["TREE"]);
      expect(getConceptDisplayNameTr("TREE")).toBeTruthy();
    },
  );
});
