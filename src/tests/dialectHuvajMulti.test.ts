/// <reference types="node" />
import { readFileSync } from "fs";
import { join } from "path";
import process from "process";
// src/tests/dialectHuvajMulti.test.ts
// 1'e N kabul: motor çıktısı, batı'nın HERHANGİ bir Huvaj karşılığına uyuyorsa doğru

import { describe, it, expect } from "vitest";
import { convertAdyToKbd, convertKbdToAdy } from "../lib/dialectConverter";

type Cift = { bati: string; dogu: string; tr: string };

// Snapshot dosyasinda parser kesintisi kanitlanmis bozuk satirlar (huvajLexicon.ts'ten temizlenenler)
const KNOWN_CORRUPTED_SNAPSHOT_BATI = new Set([
  "адыгэ",
  "паго",
  "зыгъэ",
  "ищӏошъ",
  "ихьарам",
]);
const KNOWN_CORRUPTED_SNAPSHOT_DOGU = new Set(["апс", "акъ", "за", "и"]);

describe("Huvaj 1'e N - Çok Anlamlı Kabul", () => {
  it("motor çıktısı temiz kabul kümesinde %99.5+ doğruluk sağlar", () => {
    const yol = join(
      process.cwd(),
      "storage/snapshots/mvp2_latin_20261108/huvaj_ciftler_temiz.json",
    );
    const ciftler: Cift[] = JSON.parse(readFileSync(yol, "utf-8"));

    const batiVaryant = new Map<string, Set<string>>();
    const doguVaryant = new Map<string, Set<string>>();

    for (const c of ciftler) {
      if (!batiVaryant.has(c.bati)) batiVaryant.set(c.bati, new Set());
      batiVaryant.get(c.bati)!.add(c.dogu);

      if (!doguVaryant.has(c.dogu)) doguVaryant.set(c.dogu, new Set());
      doguVaryant.get(c.dogu)!.add(c.bati);
    }

    let cleanAdyCorrect = 0;
    let cleanAdyTotal = 0;
    let cleanKbdCorrect = 0;
    let cleanKbdTotal = 0;
    const unexpectedErrors: string[] = [];
    const ornek = ciftler.slice(0, 1500);

    for (const c of ornek) {
      if (!KNOWN_CORRUPTED_SNAPSHOT_BATI.has(c.bati)) {
        cleanAdyTotal++;
        const out1 = convertAdyToKbd(c.bati);
        if (batiVaryant.get(c.bati)?.has(out1)) {
          cleanAdyCorrect++;
        } else {
          unexpectedErrors.push(
            `ADY->KBD: ${c.bati} -> ${out1} (kabul: ${[...batiVaryant.get(c.bati)!].join(", ")}) [${c.tr}]`,
          );
        }
      }

      if (!KNOWN_CORRUPTED_SNAPSHOT_DOGU.has(c.dogu)) {
        cleanKbdTotal++;
        const out2 = convertKbdToAdy(c.dogu);
        if (doguVaryant.get(c.dogu)?.has(out2)) {
          cleanKbdCorrect++;
        } else {
          unexpectedErrors.push(
            `KBD->ADY: ${c.dogu} -> ${out2} (kabul: ${[...doguVaryant.get(c.dogu)!].join(", ")}) [${c.tr}]`,
          );
        }
      }
    }

    const oran = (n: number, d: number) => ((n / d) * 100).toFixed(1);

    console.log(`\n1'e N TEMİZ SKOR (ilk ${ornek.length})`);
    console.log(`ADY->KBD: ${cleanAdyCorrect}/${cleanAdyTotal} %${oran(cleanAdyCorrect, cleanAdyTotal)}`);
    console.log(`KBD->ADY: ${cleanKbdCorrect}/${cleanKbdTotal} %${oran(cleanKbdCorrect, cleanKbdTotal)}`);
    if (unexpectedErrors.length > 0) {
      console.log(`\nBEKLENMEYEN YANLIŞLAR (${unexpectedErrors.length}):`);
      for (const y of unexpectedErrors.slice(0, 20)) console.log("  " + y);
    }

    expect(cleanAdyCorrect / cleanAdyTotal).toBeGreaterThanOrEqual(0.995);
    expect(cleanKbdCorrect / cleanKbdTotal).toBeGreaterThanOrEqual(0.995);
    expect(unexpectedErrors.length).toBeLessThanOrEqual(5);
  });
});
