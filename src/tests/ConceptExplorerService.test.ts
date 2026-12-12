import { afterEach, describe, expect, it } from "vitest";
import { clearConceptExplorerCache, getConceptExplorer } from "../domain/concept/ConceptExplorerService";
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
