import { describe, expect, it } from "vitest";
import {
  convertAdyToKbd,
  convertAdyToKbdDetailed,
  convertKbdToAdy,
  convertKbdToAdyDetailed,
  getDialectConverterStats,
  VERIFIED_PAIRS,
} from "@/lib/dialectConverter";
import { resolveDialectVariantDisplay } from "@/lib/linguistic/dialectVariantsHelper";

describe("TASK-DIALECT-CONVERTER-FIX-001 — ADR-GOV-014 Yetki Sırası ve Kayıtlı Varyant Önceliği", () => {
  it("1) EXACT ve REV eşleşmeleri HUVAJ/kural motoru öncesinde ve Palochka varyantlarıyla tutarlı çözülür", () => {
    expect(convertAdyToKbd("мэшӀоку")).toBe("мафӀэгу");
    expect(convertAdyToKbd("пкӀэ")).toBe("пщӀэ");
    expect(convertAdyToKbd("пк\u04CFэ")).toBe("пщ\u04CFэ");

    expect(convertKbdToAdy("гупсысэ")).toBe("гупшысэ");
    expect(convertKbdToAdy("кхъухьлъатэ")).toBe("къухьэлъатэ");
  });

  it("2) resolveDialectVariantDisplay kayıtlı dialectVariants.adyghe verisini dönüştürücü çıktısından önce korur (Topçu: упчӀэ vs упкӀэ)", () => {
    const res = resolveDialectVariantDisplay({
      form: "упщӀэ",
      dialect: "KBD",
      dialectVariants: { adyghe: "упчӀэ", kabardian: "упщӀэ" },
    });

    expect(res).not.toBeNull();
    expect(res?.adyghePrimary).toBe("упчӀэ");
    expect(res?.kabardianPrimary).toBe("упщӀэ");
    expect(res?.adygheAlternatives).toEqual([
      {
        form: "упкӀэ",
        sourceLabel: "Dönüştürücü Karşılığı",
        layer: "LEXICON",
        reliability: "lexicon",
      },
    ]);
    expect(res?.hasDifference).toBe(true);
  });

  it("3) Kayıtlı ADY (L-QUE: къо) dönüştürücü tahmini tarafından ezilmez; eksik lehçe motordan tamamlanır", () => {
    const lQue = resolveDialectVariantDisplay({
      form: "къуэ",
      dialect: "KBD",
      dialectVariants: { adyghe: "къо", kabardian: "къуэ" },
    });
    expect(lQue?.adyghePrimary).toBe("къо");
    expect(lQue?.kabardianPrimary).toBe("къуэ");

    const fallbackOnly = resolveDialectVariantDisplay({
      form: "джэду",
      dialect: "dogu",
    });
    expect(fallbackOnly?.adyghePrimary).toBe("чэтыу");
    expect(fallbackOnly?.kabardianPrimary).toBe("джэду");
    expect(fallbackOnly?.adygheSourceLayer).toBe("LEXICON");
  });

  it("4) convertAdyToKbdDetailed ve convertKbdToAdyDetailed katman ve güvenilirlik metadata'sını doğru döndürür", () => {
    expect(convertAdyToKbdDetailed("мэшӀоку")).toMatchObject({
      output: "мафӀэгу",
      layer: "EXACT",
      reliability: "verified",
    });
    expect(convertKbdToAdyDetailed("мафӀэгу")).toMatchObject({
      output: "мэшӀоку",
      layer: "REV",
      reliability: "verified",
    });
    expect(convertAdyToKbdDetailed("мафэ")).toMatchObject({
      output: "махуэ",
      layer: "LEXICON",
      reliability: "lexicon",
    });
    expect(convertKbdToAdyDetailed("упщӀэ")).toMatchObject({
      output: "упкӀэ",
      layer: "LEXICON",
      reliability: "lexicon",
    });
    expect(convertAdyToKbdDetailed("шъхьэхуитыныгъэ")).toMatchObject({
      output: "щхьэхуитыныгъэ",
      layer: "RULE",
      reliability: "rule",
    });
    expect(convertAdyToKbdDetailed("адыгэ")).toMatchObject({
      output: "адыгэ",
      layer: "PASSTHROUGH",
      reliability: "passthrough",
    });
    expect(convertAdyToKbdDetailed("shhe")).toMatchObject({
      output: "shhe",
      layer: "PASSTHROUGH",
      reliability: "passthrough",
    });
  });

  it("5) Temizlenen bozuk Huvaj eşleşmeleri geri dönmez (regresyon koruması)", () => {
    expect(convertAdyToKbd("адыгэ")).toBe("адыгэ");
    const sentence = "Адыгэ бзэр дахэ".split(" ").map(convertAdyToKbd).join(" ");
    expect(sentence).not.toContain("Апс");
    expect(sentence).toBe("Адыгэ бзэр дахэ");

    expect(convertKbdToAdy("и")).not.toBe("ищӏошъ");
    expect(convertKbdToAdy("ди")).not.toBe("тятэпӏашъэхэр");
    expect(convertKbdToAdy("зэпу")).toBe("зэпыу");
    expect(convertAdyToKbd("хэцохъон")).toBe("хэпщхьэн");
    expect(convertKbdToAdy("хэпщхьэн")).toBe("хэцохъон");
  });

  it("6) getDialectConverterStats canlı ve pozitif sözlük sayıları döndürür", () => {
    const stats = getDialectConverterStats();
    expect(stats.verifiedPairsCount).toBe(VERIFIED_PAIRS.length);
    expect(stats.verifiedPairsCount).toBe(9);
    expect(stats.exactCount).toBeGreaterThan(100);
    expect(stats.revCount).toBeGreaterThan(80);
    expect(stats.huvajAdyToKbdCount).toBeGreaterThan(4500);
    expect(stats.huvajKbdToAdyCount).toBeGreaterThan(4500);
  });
});
