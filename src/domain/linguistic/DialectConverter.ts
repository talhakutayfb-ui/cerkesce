import {
  convertAdyToKbd,
  convertKbdToAdy,
  PAIR_SOURCES,
  VERIFIED_PAIRS,
  VERIFIED_PAIR_EVIDENCE,
  type VerifiedPairEvidence,
} from "@/lib/dialectConverter";

export { PAIR_SOURCES, VERIFIED_PAIRS, VERIFIED_PAIR_EVIDENCE, type VerifiedPairEvidence };

export type DialectPair = readonly [adyghe: string, kabardian: string];

const PALOCHKA = "\u04C0"; // Ӏ

/**
 * Doğrulanmış Adıgece–Kabardeyce çekirdek çiftleri tek kanonik kaynaktan
 * (`@/lib/dialectConverter`) yeniden dışa aktarılır.
 */

/**
 * Palochka varyantlarını tek biçime getirir:
 * Latin i/I, Ukraynaca І (U+0406), ӏ (U+04CF) -> Ӏ (U+04C0)
 */
function normalizeKey(input: string): string {
  return input
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/[iI\u0406\u04CF]/g, PALOCHKA);
}

export class DialectConverter {
  private readonly adyToKbd = new Map<string, string>();
  private readonly kbdToAdy = new Map<string, string>();

  constructor(pairs: readonly DialectPair[] = VERIFIED_PAIRS) {
    for (const [ady, kbd] of pairs) {
      this.adyToKbd.set(normalizeKey(ady), kbd);
      const kbdKey = normalizeKey(kbd);
      if (!this.kbdToAdy.has(kbdKey)) {
        this.kbdToAdy.set(kbdKey, ady);
      }
    }
  }

  /**
   * Adıgece -> Kabardeyce dönüşümü
   * 1. Önce VERIFIED_PAIRS listesine bakar (tam eşleşme).
   * 2. Eşleşme yoksa, "o" harfini "уэ" ile değiştirir (Adıgece'de "o", Kabardeyce'de "уэ" olur).
   */
  convertWord(word: string): string {
    const key = normalizeKey(word);
    const exactMatch = this.adyToKbd.get(key);
    if (exactMatch) return exactMatch;

    // Tam eslesme yoksa saf kural motorunu kullan (JSON'suz, kod ici kurallar)
    // Ornek: "фабэ" -> "хуабэ", "шъхьэ" -> "щхьэ", "Ӏуфын" -> "Ӏухун"
    return convertAdyToKbd(word);
  }

  /**
   * Kabardeyce -> Adıgece dönüşümü
   */
  convertWordReverse(word: string): string {
    
    
    const key = normalizeKey(word);
    const exactMatch = this.kbdToAdy.get(key);
    if (exactMatch) return exactMatch;

    // Tam eslesme yoksa saf kural motoru (ters yon)
    return convertKbdToAdy(word);
  }
}
