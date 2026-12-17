import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  convertAdyToKbd,
  convertAdyToKbdDetailed,
  convertDialectTextDetailed,
  convertKbdToAdy,
  convertKbdToAdyDetailed,
  getDialectConverterStats,
  VERIFIED_PAIRS,
  VERIFIED_PAIR_EVIDENCE,
} from "@/lib/dialectConverter";
import { VERIFIED_PAIRS as DOMAIN_VERIFIED_PAIRS } from "@/domain/linguistic/DialectConverter";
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

  it("7) resolveDialectVariantDisplay crossDialectEquivalents verisini fonetik dönüştürücü tahmininin önünde korur", () => {
    const res = resolveDialectVariantDisplay({
      form: "уэсчэсей",
      dialect: "KBD",
      crossDialectEquivalents: { adyghe: ["фыжьыбз"] },
    });

    expect(res).not.toBeNull();
    expect(res?.adyghePrimary).toBe("фыжьыбз");
    expect(res?.kabardianPrimary).toBe("уэсчэсей");
    expect(res?.adygheAlternatives.some((a) => a.sourceLabel === "Dönüştürücü Karşılığı")).toBe(true);

    const oar = resolveDialectVariantDisplay({
      form: "кхъухьбэлагъ",
      dialect: "KBD",
      crossDialectEquivalents: { adyghe: ["къошъобэщ"] },
    });
    expect(oar?.adyghePrimary).toBe("къошъобэщ");
    expect(oar?.kabardianPrimary).toBe("кхъухьбэлагъ");

    const glazierSymmetric = resolveDialectVariantDisplay({
      form: "пынджырхалъхь",
      dialect: "ADY",
      dialectVariants: { adyghe: "пынджырхалъхь", kabardian: "абджхэлъхьэ" },
      crossDialectEquivalents: { kabardian: ["абджхэлъхьэ"] },
    });
    expect(glazierSymmetric?.adyghePrimary).toBe("пынджырхалъхь");
    expect(glazierSymmetric?.kabardianPrimary).toBe("абджхэлъхьэ");
    expect(glazierSymmetric?.kabardianAlternatives).toEqual([]);
  });

  it("8) Kanonik lexemes.json içindeki 16 crossDialectEquivalents kaydı eksiksiz korunur", () => {
    const raw = fs.readFileSync(
      path.join(process.cwd(), "public/data/linguistic/lexemes.json"),
      "utf-8",
    );
    const lexemes = JSON.parse(raw) as Array<{
      id: string;
      crossDialectEquivalents?: { adyghe?: string[]; kabardian?: string[] };
    }>;
    const withEquiv = lexemes.filter((l) => Boolean(l.crossDialectEquivalents));
    expect(withEquiv).toHaveLength(16);
    for (const item of withEquiv) {
      const hasAdy = Array.isArray(item.crossDialectEquivalents?.adyghe) && item.crossDialectEquivalents!.adyghe!.length > 0;
      const hasKbd = Array.isArray(item.crossDialectEquivalents?.kabardian) && item.crossDialectEquivalents!.kabardian!.length > 0;
      expect(hasAdy || hasKbd).toBe(true);
    }
  });

  it("9) Domain VERIFIED_PAIRS tek kaynaktan re-export edilir ve VERIFIED_PAIR_EVIDENCE tüm çiftleri kapsar", () => {
    expect(DOMAIN_VERIFIED_PAIRS).toBe(VERIFIED_PAIRS);
    expect(VERIFIED_PAIR_EVIDENCE).toHaveLength(VERIFIED_PAIRS.length);
    for (let i = 0; i < VERIFIED_PAIRS.length; i++) {
      expect(VERIFIED_PAIR_EVIDENCE[i].adyghe).toBe(VERIFIED_PAIRS[i][0]);
      expect(VERIFIED_PAIR_EVIDENCE[i].kabardian).toBe(VERIFIED_PAIRS[i][1]);
      expect(VERIFIED_PAIR_EVIDENCE[i].source.trim().length).toBeGreaterThan(0);
    }
  });

  it("10) convertDialectTextDetailed noktalama, büyük harf, çok kelimeli REV öbeği ve reliabilityCounts tutarlılığını korur", () => {
    const sentence = convertDialectTextDetailed("Тэ тыкӏуэщт мафэм.", "W2E");
    expect(sentence.output).toBe("Дэ дыкӀуэнщ махуэм.");
    expect(sentence.isSentence).toBe(true);
    expect(sentence.hasRuleFallback).toBe(true);
    expect(sentence.usedPhraseMatch).toBe(false);
    expect(sentence.tokens).toHaveLength(3);
    expect(sentence.tokens[0]).toMatchObject({ token: "Тэ", output: "Дэ", layer: "EXACT", reliability: "verified" });
    expect(sentence.reliabilityCounts).toEqual({
      verified: 1,
      lexicon: 0,
      rule: 2,
      passthrough: 0,
    });

    const phrase = convertDialectTextDetailed("адэ къуэш", "E2W");
    expect(phrase.output).toBe("ятэш");
    expect(phrase.usedPhraseMatch).toBe(true);
    expect(phrase.isSentence).toBe(false);
    expect(phrase.tokens).toHaveLength(1);
    expect(phrase.tokens[0]).toMatchObject({ layer: "REV", reliability: "verified" });
    expect(phrase.reliabilityCounts).toEqual({
      verified: 1,
      lexicon: 0,
      rule: 0,
      passthrough: 0,
    });
  });

  it("11) convertDialectTextDetailed cümle içi eşsesli birimleri algılar; tek kelimede cümle uyarısı vermez", () => {
    const single = convertDialectTextDetailed("къо", "W2E");
    expect(single.isSentence).toBe(false);
    expect(single.detectedHomonyms).toEqual([]);

    const multi = convertDialectTextDetailed("упщӀэ шэ къо", "E2W");
    expect(multi.isSentence).toBe(true);
    expect(multi.detectedHomonyms.map((h) => h.form)).toEqual(["упщӀэ", "шэ", "къо"]);
  });
});
