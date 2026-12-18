import { describe, it, expect } from "vitest";
import { convertAdyToKbd, convertKbdToAdy } from "@/lib/dialectConverter";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lexemes = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../public/data/linguistic/lexemes.json", import.meta.url)), "utf-8")
);

function normPalochka(s: string): string {
  return s.normalize("NFC").replace(/[\u0406\u04CF]/g, "\u04C0");
}

describe("Toplu Test - Gercek Motor", () => {
  it("lexemes.json cross-dialect ciftlerinde alt esikleri saglar", () => {
    const ciftler = (lexemes as any[]).filter(
      (l) =>
        l.dialectVariants?.adyghe &&
        l.dialectVariants?.kabardian &&
        l.dialectVariants.adyghe !== l.dialectVariants.kabardian
    );
    let dogru1 = 0;
    let dogru2 = 0;
    const yanlis: string[] = [];
    for (const l of ciftler) {
      const ady = l.dialectVariants.adyghe;
      const kbd = l.dialectVariants.kabardian;
      const gotKbd = convertAdyToKbd(ady);
      const gotAdy = convertKbdToAdy(kbd);
      if (normPalochka(gotKbd) === normPalochka(kbd)) dogru1++;
      else if (yanlis.length < 15) yanlis.push(`ADY->KBD: ${ady} -> ${gotKbd} (beklenen ${kbd})`);
      if (normPalochka(gotAdy) === normPalochka(ady)) dogru2++;
      else if (yanlis.length < 15) yanlis.push(`KBD->ADY: ${kbd} -> ${gotAdy} (beklenen ${ady})`);
    }
    if (yanlis.length > 0 && process.env.DEBUG_DIALECT_BULK === "1") {
      console.log(`TOPLAM: ${ciftler.length} | ADY->KBD: ${dogru1} | KBD->ADY: ${dogru2}`);
      console.log("ORNEK FARKLAR (ilk 15):\n" + yanlis.join("\n"));
    }
    // TASK-DIALECT-VARIANT-002/004/008/014 temizlikleri sonrasi 9.265 dogrulanmis cift korunur
    // Sentetik varyantlarin silinmesiyle gercek sozluksel esdegerler (7824/9265=%84.4, 7941/9265=%85.7) esas alinir
    expect(ciftler.length).toBeGreaterThanOrEqual(9000);
    expect(dogru1 / ciftler.length).toBeGreaterThanOrEqual(0.84);
    expect(dogru2 / ciftler.length).toBeGreaterThanOrEqual(0.85);
  });
});
