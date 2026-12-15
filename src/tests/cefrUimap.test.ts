import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

/**
 * TASK-CEFR-UI-005 — cefr_uimap.json görünüm modeli sözleşmesi.
 * Kaynak: storage/cefr_a1_c2_master.json → scripts/build_cefr_uimap.mjs.
 * Drawer ve /explorer bu türevi tüketir; kabul kayıtları gerçek master
 * verisinden seçilir (uydurma yok). Dosya yoksa test otomatik atlanır
 * (deploy ortamlarında storage üretimi opsiyoneldir).
 */
const CEFR_UIMAP_PATH = path.join(process.cwd(), "public", "data", "linguistic", "cefr_uimap.json");

describe.skipIf(!fs.existsSync(CEFR_UIMAP_PATH))("CEFR UI-map (TASK-CEFR-UI-005)", () => {
  const uimap = JSON.parse(fs.readFileSync(CEFR_UIMAP_PATH, "utf8"));
  const concepts: Record<string, Array<{
    level: string; cefrId?: string; section?: string; isCrossLevelRepeat?: boolean;
    taxonomyStatus?: string; taxonomyExclusionReason?: string;
  }>> = uimap.concepts ?? {};

  it("NAME → tek A1 kaydı (LINKED)", () => {
    expect(concepts.NAME).toHaveLength(1);
    expect(concepts.NAME[0].level).toBe("A1");
    expect(concepts.NAME[0].taxonomyStatus).toBe("LINKED");
  });

  it("ALONE → çoklu düzey korunur (A1 + A2, ikisi de taksonomi dışı)", () => {
    expect(concepts.ALONE.map((b) => b.level).sort()).toEqual(["A1", "A2"]);
    expect(concepts.ALONE.every((b) => b.taxonomyStatus === "NON_TAXONOMIC_FUNCTION_OR_MODIFIER")).toBe(true);
  });

  it("WOMAN → aynı düzeyde iki tema kaybolmaz (woman + wife)", () => {
    expect(concepts.WOMAN).toHaveLength(2);
    expect(new Set(concepts.WOMAN.map((b) => b.cefrId))).toEqual(new Set(["woman", "wife"]));
  });

  it("YOU → işlevsel sözcük (zamir) gerekçesi taşınır", () => {
    expect(concepts.YOU.length).toBeGreaterThan(0);
    expect(concepts.YOU.every((b) => b.taxonomyExclusionReason === "pronoun_or_interrogative")).toBe(true);
  });

  it("OLD → taksonomi dışı başka gerekçe (sıfat/niceleyici) taşınır", () => {
    expect(concepts.OLD.every((b) => b.taxonomyExclusionReason === "adjective_quantifier_or_phrase_modifier")).toBe(true);
  });

  it("PINE → kayıt yoktur (sahte rozet üretilemez)", () => {
    expect(concepts.PINE).toBeUndefined();
  });

  it("kayıt sayıları master envanteriyle tutarlıdır (849 kayıt / 803 kavram)", () => {
    const recordCount = Object.values(concepts).reduce((sum, arr) => sum + arr.length, 0);
    expect(uimap.recordCount).toBe(849);
    expect(recordCount).toBe(849);
    expect(Object.keys(concepts)).toHaveLength(803);
  });
});
