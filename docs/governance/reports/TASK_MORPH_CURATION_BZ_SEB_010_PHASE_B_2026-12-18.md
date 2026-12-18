# TASK-MORPH-CURATION-BZ-SEB-010 — Faz B Raporu (R-BZ / R-BZE)

**Tarih:** 2026-12-18
**Başlangıç Commit'i:** `0069dd9af3b94a13800715f62357a977879159be`
**Kapsam:** `R-BZ` (`40`) + `R-BZE` (`207`) = `247` canlı Lexeme denetimi ve 3 kontrollü pakette `90` kesin morfolojik düzeltme.

---

## 1. Kök Kimliği Değerlendirmesi (`R-BZ` vs `R-BZE`)

`36.Kbd-Rus-Aciklamali-LSD.json` sözlük tanıklığına göre iki kök yüzeyi (`бзэ`) eşsesli olmakla birlikte ayrı anlamsal-morfolojik köklerdir ve **topluca birleştirilmemiştir**:

- **`R-BZ` (`бзын` / kesmek, biçmek, yarmak):** `бзын — резать, кроить что-л.`; `40 → 36` üye (`24` korunmuş kesme/terzilik kaydı + `5` B2 + `1` B3 `зэӀумыбзу` + `6` `KEEP_REVIEW` = `36`).
- **`R-BZE` (`бзэ I` / dil, konuşma):** `бзэ I — язык, речь`; `207 → 138` üye (`108` korunmuş dil/konuşma kaydı + `3` Faz A `бзитӀ` kaydı + `10` B1 + `1` B3 WF onarımı [`L-WIKT-KBD-29081`] + `16` korunmuş `KEEP_REVIEW` = `138`).

Toplam kanonik varlık sayıları sabit korunmuştur: **`42.157` Lexeme · `4.674` Root · `7.952` Family · `7.952` WordFamily**. Hiçbir yeni kök/WF oluşturulmamış ve mevcut allowlist (`WF-BYULLYETYEN`) dışında hiçbir kök veya WF boşaltılmamıştır.

---

## 2. Denetim ve Uygulama Özeti (`247` Canlı Üye)

Tam kayıt bazlı CSV: `storage/morph_curation_bz_seb_010_b/phase_b_audit_247.csv` (`247` satır)

| Paket / Sınıf | Kayıt | Uygulanan İşlem |
|---|---:|---|
| **Paket B1** | **10** | Doğrulanmış `R-BZ` dil/konuşma kayıtları → `R-BZE` (`5` WF korundu: `WF-BZAGUE`, `WF-BZA` x2, `WF-BZE-TONGUE` x2; `5` `WF-BZE`'ye alındı) |
| **Paket B2** | **26** | `R-BZE` homonimleri → mevcut kanonik köklere taşındı: `R-BZEX` (`9`, `L-BZEXYN` üzerinde `WF-BZE-VANISH` korundu), `R-BZAJ` (`7`, `L-KBD-00407` üzerinde `WF-BZE-MISCHIEF` korundu), `R-QHEBZ` (`4`), `R-BZ` (`5`, `L-YABZYN` üzerinde `WF-BZE-BLADE` korundu), `R-KHABZA` (`1`, `L-XEBZENCHE`) |
| **Paket B3** | **54** | Sıfır-`бз` kirliliği temizliği: `21` mevcut köke atama (`R-ADYG` 3, `R-FOCH` 3, `R-AFE` 1, `R-PSHYN` 1, `R-DZHURT` 1, `R-IK` 1, `R-URYSHCH` 2, `R-IWO` 6, `R-USH` 1, `R-LOAN-RUS` 1, `R-BZ` 1) + `1` WF düzeltmesi (`L-WIKT-KBD-29081` → `R-BZE / WF-BZE`) + `32` köksüz ayırma (`rootId`, `rootIds`, `wordFamilyId` silindi) |
| **PRESERVE** | **135** | `108` geçerli `R-BZE` + `3` Faz A `бзитӀ` + `24` geçerli `R-BZ` kesme/biçme |
| **KEEP_REVIEW** | **22** | Belirsiz homonim veya çoklu adaylı kayıtlar dokunulmadan korundu |
| **Toplam** | **247** | **90** kontrollü düzeltme + **157** korunan kayıt |

### Öncesi / Sonrası Hedef Kök Sayıları

| Kök | Öncesi | Sonrası | Delta |
|---|---:|---:|---:|
| `R-BZ` | 40 | 36 | -4 (`-10` B1, `+5` B2, `+1` B3) |
| `R-BZE` | 207 | 138 | -69 (`+10` B1, `-26` B2, `-53` B3 ayrılma/yeniden atama) |
| `R-BZEX` | 28 | 37 | +9 (B2) |
| `R-BZAJ` | 10 | 17 | +7 (B2) |
| `R-QHEBZ` | 16 | 20 | +4 (B2) |
| `R-KHABZA` | 35 | 36 | +1 (B2) |
| `R-ADYG` | 18 | 21 | +3 (B3) |
| `R-FOCH` | 10 | 13 | +3 (B3) |
| `R-IWO` | 145 | 151 | +6 (B3) |
| `R-URYSHCH` | 8 | 10 | +2 (B3) |
| `R-AFE`, `R-PSHYN`, `R-IK`, `R-USH`, `R-DZHURT`, `R-LOAN-RUS` | +1'er | +1'er | +6 (B3) |
| Köksüz (`rootId` yok) | 246 | 278 | +32 (B3 Detach; `baseline <= 7070`) |

---

## 3. `KEEP_REVIEW` Olarak Korunan `22` Kayıt

1. **R-BZE `бзэрэбзэн` grubu (9):** `L-VERIFIED-02118` (`бзэрэбзэн`), `L-KBD-00722` (`гъэбзэрэбзэн`), `L-KBD-01268` (`еубзэрэбзэн`), `L-BZERABZE` (`бзэрабзэ`, `WF-BZE-CHIRP`), `L-WIKT-KBD-31478` (`ебзэрэбзэн`), `L-WIKT-KBD-32414` (`убзэрэбзэн`), `L-WIKT-KBD-34688` (`зэубзэрэбзэн`), `L-WIKT-KBD-35920` (`къебзэрэбзэн`), `L-WIKT-KBD-36132` (`къеубзэрэбзэн`)
2. **R-BZE `-бзэ` pekiştirme soneki (2):** `L-XUEDABZEU` (`хуэдабзэу`), `L-IZYBZE` (`изыбзэ`)
3. **R-BZE ek belirsizlikler (5):** `L-KBD-00075` (`Ӏурыбзеен`), `L-BDZEXU` (`бдзэху`), `L-BZEXU` (`бзэху`), `L-WIKT-KBD-32649` (`хэбзэуэжын`), `L-WIKT-KBD-36459` (`къыдэмыбзыжын`)
4. **R-BZ eşsesli/yay/ok/belirsiz adaylar (6):** `L-BZEPSE` (`бзэпс`), `L-VERIFIED-02004` (`шабзауэ`), `L-MYKHUMYBZ` (`мыхъумыбз`), `L-NYBZ` (`ныбз`), `L-NESHCH-YBZE` (`нэщӀыбзэ`), `L-BZAGUALHE` (`бзагуалъэ`)

---

## 4. Doğrulama Kapıları (Tümü PASS)

Her paket (`B1`, `B2`, `B3`) sonrasında ADR-GOV-018 yetkili hattıyla `npx tsx scripts/sync-morphology-caches.ts --apply --step=all` ve `npm run validate:data` (`49/49 PASS`) çalıştırılmıştır. `src/tests/MorphCacheIntegrity.test.ts` dosyasına 7. regresyon testi eklenmiş ve son değişiklikler üzerinde 5 kapı sırayla doğrulanmıştır:

| Kapı | Sonuç |
|---|---|
| `npm run validate:data` | **49/49 PASS** (0 önbellek sapması, 0 şema/frekans ihlali; `Bos wordFamilyId: 278 <= 3246`, `Bos rootId ham: 278 <= 7070`, `Bos rootId native: 249 <= 5061`) |
| `npx tsc --noEmit` | **0 hata** |
| Hedefli Vitest (`6` dosya) | **6/6 dosya · 59/59 PASS** (`MorphCacheIntegrity` 7/7 dahil) |
| `npm run test:cert` | **23/23 dosya · 103/103 PASS** |
| `npm run build` | **63/63 PASS** |
