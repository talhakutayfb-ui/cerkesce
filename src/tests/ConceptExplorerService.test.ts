import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  clearConceptExplorerCache,
  getConceptExplorer,
  resolveAncestorPaths,
  resolveCefrBadges,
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

    // Iliski turleri sinirli kumede (Taksonomi V2 kenarları dahil)
    const allowed = new Set(["HAS_LEXEME", "HAS_ROOT", "HAS_FAMILY", "FAMILY_HAS_ROOT", "RELATED_CONCEPT", "HAS_HYPERNYM", "HAS_HYPONYM"]);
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
  const CEFR_MASTER_PATH = path.join(process.cwd(), "storage", "cefr_a1_c2_master.json");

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
    expect(resolveHierarchy([], "TREE")).toEqual({ hypernyms: [], hyponyms: [], ancestorPaths: [] });
    expect(resolveHierarchy(loadStagingEdges(), "__YOK__")).toEqual({ hypernyms: [], hyponyms: [], ancestorPaths: [] });
  });

  // TASK-CEFR-UI-002 — Ata zincirleri (resolveAncestorPaths, saf fonksiyon)
  it("ata zinciri: çoklu ebeveyn ayrı yollar olarak korunur (tek sahte yol yok)", () => {
    const edges = [
      { hyponymConceptId: "CHILD", hypernymConceptId: "BRANCH_A" },
      { hyponymConceptId: "CHILD", hypernymConceptId: "BRANCH_B" },
      { hyponymConceptId: "BRANCH_A", hypernymConceptId: "ROOT" },
      { hyponymConceptId: "BRANCH_B", hypernymConceptId: "ROOT" },
    ] as unknown as Parameters<typeof resolveAncestorPaths>[0];
    const paths = resolveAncestorPaths(edges, "CHILD");
    expect(paths).toHaveLength(2);
    // Her yol kök → yakın üst sıralı ve kavramın kendisini içermez
    expect(paths.every((p) => p[0].conceptId === "ROOT" && !p.some((x) => x.conceptId === "CHILD"))).toBe(true);
    expect(new Set(paths.map((p) => p.map((x) => x.conceptId).join(">")))).toEqual(
      new Set(["ROOT>BRANCH_A", "ROOT>BRANCH_B"]),
    );
  });

  it("ata zinciri: döngü içeren kenarlar döngüsüz sonlanır (sonsuz döngü yok)", () => {
    const edges = [
      { hyponymConceptId: "A", hypernymConceptId: "B" },
      { hyponymConceptId: "B", hypernymConceptId: "A" },
      { hyponymConceptId: "B", hypernymConceptId: "ROOT" },
    ] as unknown as Parameters<typeof resolveAncestorPaths>[0];
    const paths = resolveAncestorPaths(edges, "A");
    expect(paths).toHaveLength(1);
    expect(paths[0].map((x) => x.conceptId)).toEqual(["ROOT", "B"]);
  });

  it("ata zinciri: üst kavramı olmayan (ilişkisiz) kavram için sahte yol üretilmez", () => {
    expect(resolveAncestorPaths([], "TREE")).toEqual([]);
    expect(
      resolveAncestorPaths(
        [{ hyponymConceptId: "X", hypernymConceptId: "Y" }] as unknown as Parameters<typeof resolveAncestorPaths>[0],
        "__YOK__",
      ),
    ).toEqual([]);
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

  it.skipIf(!fs.existsSync(LIVE_PATH))(
    "canlı taxonomy_v2.json ile: PINE ata zinciri THING köküne döngüsüz ulaşır (TASK-CEFR-UI-002)",
    () => {
      clearConceptExplorerCache();
      const dto = getConceptExplorer("PINE");
      const paths = dto.hierarchy?.ancestorPaths ?? [];
      expect(paths.length).toBeGreaterThan(0);
      for (const path of paths) {
        // Yol kökten (THING) başlar, kavramın kendisini (PINE) içermez,
        // doğrudan atası TREE yolun son halkasıdır.
        expect(path[0].conceptId).toBe("THING");
        expect(path[path.length - 1].conceptId).toBe("TREE");
        expect(path.some((x) => x.conceptId === "PINE")).toBe(false);
        // Döngüsüzlük: yol içinde tekrar eden düğüm yok
        expect(new Set(path.map((x) => x.conceptId)).size).toBe(path.length);
      }
    },
  );

  it.skipIf(!fs.existsSync(LIVE_PATH))(
    "canlı taxonomy_v2.json ile: çoklu ebeveynli kavram (VEGETABLE) yolları ayrı korunur",
    () => {
      clearConceptExplorerCache();
      const dto = getConceptExplorer("VEGETABLE");
      const direct = dto.hierarchy?.hypernyms.map((h) => h.conceptId) ?? [];
      expect(direct).toEqual(expect.arrayContaining(["PLANT", "FOOD"]));
      const paths = dto.hierarchy?.ancestorPaths ?? [];
      expect(paths.length).toBeGreaterThan(1);
      // Her doğrudan üst için en az bir yol o üstle biter
      for (const parent of direct) {
        expect(paths.some((p) => p[p.length - 1].conceptId === parent)).toBe(true);
      }
    },
  );

  // TASK-CEFR-UI-003 — CEFR pedagojik rozetleri (resolveCefrBadges)
  it.skipIf(!fs.existsSync(CEFR_MASTER_PATH))(
    "CEFR: tek düzeyli kavram (NAME → A1) tam kayıt döner",
    () => {
      clearConceptExplorerCache();
      const badges = resolveCefrBadges("NAME");
      expect(badges).toHaveLength(1);
      expect(badges[0].level).toBe("A1");
      expect(badges[0].cefrId).toBe("name");
      expect(badges[0].source).toBe("cefr_a1_c2_master.json");
      // DTO üzerinden de taşınır
      const dto = getConceptExplorer("NAME");
      expect(dto.cefr?.map((b) => b.level)).toEqual(["A1"]);
    },
  );

  it.skipIf(!fs.existsSync(CEFR_MASTER_PATH))(
    "CEFR: çoklu düzeyli kavram (ALONE → A1+A2) tek düzeye indirilmez",
    () => {
      const badges = resolveCefrBadges("ALONE");
      expect(badges.map((b) => b.level).sort()).toEqual(["A1", "A2"]);
      expect(badges.some((b) => b.isCrossLevelRepeat)).toBe(true);
    },
  );

  it.skipIf(!fs.existsSync(CEFR_MASTER_PATH))(
    "CEFR: aynı düzeyde farklı temalar (WOMAN → A1:woman + A1:wife) kaybolmaz",
    () => {
      const badges = resolveCefrBadges("WOMAN");
      expect(badges).toHaveLength(2);
      expect(badges.every((b) => b.level === "A1")).toBe(true);
      expect(new Set(badges.map((b) => b.cefrId))).toEqual(new Set(["woman", "wife"]));
    },
  );

  it.skipIf(!fs.existsSync(CEFR_MASTER_PATH))(
    "CEFR: kaydı olmayan kavramda boş dizi döner (sahte A1 yok)",
    () => {
      const pine = getConceptExplorer("PINE");
      expect(pine.cefr ?? []).toEqual([]);
      expect(resolveCefrBadges("__YOK__")).toEqual([]);
    },
  );

  // TASK-CEFR-UI-004 — taksonomi dışı pedagojik durum
  it.skipIf(!fs.existsSync(CEFR_MASTER_PATH))(
    "CEFR: taksonomi dışı İŞLEVSEL sözcük (YOU → zamir) durum alanlarını taşır",
    () => {
      const badges = resolveCefrBadges("YOU");
      expect(badges.length).toBeGreaterThan(0);
      expect(badges.every((b) => b.taxonomyStatus === "NON_TAXONOMIC_FUNCTION_OR_MODIFIER")).toBe(true);
      expect(badges.every((b) => b.taxonomyExclusionReason === "pronoun_or_interrogative")).toBe(true);
      // Kavram kayıtlıdır — kanonik conceptId bağlantısı kopuk değildir
      const dto = getConceptExplorer("YOU");
      expect(dto.status).not.toBe("fallback");
    },
  );

  it.skipIf(!fs.existsSync(CEFR_MASTER_PATH))(
    "CEFR: taksonomi dışı BAŞKA gerekçeli kayıt (OLD → sıfat/niceleyici) ayrışır",
    () => {
      const badges = resolveCefrBadges("OLD");
      expect(badges.length).toBeGreaterThan(0);
      expect(badges.every((b) => b.taxonomyExclusionReason === "adjective_quantifier_or_phrase_modifier")).toBe(true);
      // İşlevsel sınıf (zamir/bağlaç) DEĞİLDİR — sınıflar karışmaz
      expect(badges.some((b) => b.taxonomyExclusionReason === "pronoun_or_interrogative")).toBe(false);
      expect(badges.some((b) => b.taxonomyExclusionReason === "conjunction_adposition_or_discourse_adverb")).toBe(false);
    },
  );

  it.skipIf(!fs.existsSync(CEFR_MASTER_PATH))(
    "CEFR: taksonomiye BAĞLI kayıtta (NAME) durum LINKED'tir ve dışlama gerekçesi taşınmaz",
    () => {
      const badges = resolveCefrBadges("NAME");
      expect(badges).toHaveLength(1);
      expect(badges[0].taxonomyStatus).toBe("LINKED");
      expect(badges[0].taxonomyExclusionReason).toBeFalsy();
    },
  );

  it.skipIf(!fs.existsSync(CEFR_MASTER_PATH))(
    "CEFR: çoklu düzey + taksonomi dışı birlikte (ALONE → A1+A2, ikisi de dışarıda)",
    () => {
      const badges = resolveCefrBadges("ALONE");
      expect(badges.map((b) => b.level).sort()).toEqual(["A1", "A2"]);
      expect(badges.every((b) => b.taxonomyStatus === "NON_TAXONOMIC_FUNCTION_OR_MODIFIER")).toBe(true);
    },
  );

  it("CEFR: geçersiz/boş conceptId için boş dizi döner", () => {
    expect(resolveCefrBadges("")).toEqual([]);
    expect(resolveCefrBadges("   ")).toEqual([]);
  });

  it.skipIf(!fs.existsSync(LIVE_PATH))(
    "CEFR + ata zinciri birlikte çalışır: CEFR rozeti taxonomy verisini bozmaz",
    () => {
      clearConceptExplorerCache();
      const dto = getConceptExplorer("ALONE");
      // Pedagojik katman CEFR kayıtlarını taşır...
      expect((dto.cefr ?? []).length).toBeGreaterThan(0);
      // ...ve taksonomi katmanı değişmeden kalır: ata zinciri kanonik kenarlardan
      // üretilmeye devam eder (PINE için ayrı testte doğrulanan davranış).
      const pine = getConceptExplorer("PINE");
      expect((pine.cefr ?? [])).toEqual([]);
      expect(pine.hierarchy?.hypernyms.map((h) => h.conceptId)).toEqual(["TREE"]);
      expect(pine.hierarchy?.ancestorPaths?.[0].map((x) => x.conceptId)).toEqual([
        "THING", "ORGANISM", "PLANT", "TREE",
      ]);
    },
  );
});
