# TASK-CORPUS-FINAL-CURATION-001 — G13–G17 Sıralı Kürasyon Kapanış Raporu

**Tarih:** 2026-12-18
**Görev ID:** `TASK-CORPUS-FINAL-CURATION-001`
**Sorumlu:** Gravity
**Yetki:** Baş Mimar
**Öncelik:** P1
**Başlangıç Commit'i:** `5ef5ea7818d87dfe8efee6aff5ddd0ae9b03db16`
**Durum:** TAMAMLANDI (`G13 → G14 → G15 → G16 → G17`)

---

## 1. G13–G17 Durumları

| Paket | Konu | Durum | Teslim Commit SHA |
|---|---|---|---|
| **G13** | `P3_AUTO` & `R-TEZ / WF-TEZ` Güvenilirliği | **TAMAMLANDI** | `2dd08715cb58c88699939b6bff1d94c0f6c5a129` |
| **G14** | Türkçe `meaning` Temizliği | **TAMAMLANDI** | `fd2d4b11aa6fd92987a4af9c13dada0848f22638` |
| **G15** | Keşokov Belirsiz Eşleşmeleri (`16 + 778`) | **TAMAMLANDI** | `75bf582dcccead513db4660db448e78dd78bb79c` |
| **G16** | G5–G8 İnceleme Kuyruğu (`3.262` kayıt) | **TAMAMLANDI** | `9900c2b75a91b2ec9681c7194ccf7c722f977d6a` |
| **G17** | Morfolojik Şema İstisnaları | **TAMAMLANDI** | *(bu son commit)* |

---

## 2. İncelenen Kayıt Sayıları

- **G13:** `31` tekil Lexeme (`22` `"P3_AUTO"` eşleşmesi + `10` `R-TEZ / WF-TEZ` üyesi; `L-TEZ` kesişimi tekilleştirildi), ayrıca genel korpustaki `1.221` kaynak/açıklama-dışı `isLemma: true` dağılımı denetlendi (`storage/curation_final_001/g13_p3auto_tez_audit.csv`).
- **G14:** `41.722` Lexeme tarandı; `meaning` alanında Kiril karakteri bulunan **`2.912`** kayıt incelendi.
- **G15:** **`794`** Keşokov inceleme adayı (`Bucket A: 16` `keshokov_homonym_review.csv` + `Bucket B: 778` `bucket_b_review.csv`) `keshokov_catalog.json` HTML ayrıştırıcısı (`parse_entry_html`) ve özel ad / açık POS kurallarıyla yeniden değerlendirildi (`storage/curation_final_001/g15_keshokov_resolution.csv`).
- **G16:** **`3.262`** G5–G8 inceleme kaydı (`g5_verified_resolution.csv`: `2`, `g6_concept_resolution.csv`: `10`, `g7_ru_reference_resolution.csv`: `40`, `g8_literal_meaning_resolution.csv`: `3.210`).
- **G17:** `7.952` `word_families.json` ve `4.674` `roots.json` kaydı incelendi (`10` nesne dışı `productivity`, `48` eski `productivity.lexemeCount`/`conceptCount`, `255` `productivity`-siz aile, `430` `wordFamily`-siz kök, `R-KUE.wordFamily.productivity.lemmaCount`, `WF-BYULLYETYEN`).

---

## 3. Uygulanan Düzeltmeler

1. **G13 ([curate-g13-p3auto-tez.ts](file:///d:/projeler/Cerkesce/scripts/curate-g13-p3auto-tez.ts)):**
   - `4` `R-TEZ / WF-TEZ` üyesi sözlük ve morfolojik kanıtla gerçek kanonik kök ve ailelerine aktarıldı:
     - `L-TEZIS` (`тезис`, `loanword`) → `R-LOAN-RUS` / `WF-LOAN-RUS`
     - `L-VERIFIED-00166` (`тезэгъэн`) → `R-ZEGH` / `WF-ZEGH`
     - `L-KBD-04292` (`тезэкӀухьын`) → `R-KWA` / `WF-KWA`
     - `L-TEZYGHEGUSHXUE` (`тезыгъэгушхуэ`) → `R-GU` / `WF-GU`
   - `1` doğrulanmış POS düzeltmesi: `L-ZETEZ` (`зэтез`, `5.Ady-Rus_Qarden`: `прил. сложенный, сваленный в кучу`) `pos`/`partOfSpeech`: `noun → adj`.
   - `roots.json`, `families.json` ve `word_families.json` (ADR-GOV-018 yetkili `syncWordFamiliesFromLexemes` + `sync-morphology-caches.ts`) sıfır sapmayla eşitlendi.
2. **G14 ([curate-g14-turkish-meaning.ts](file:///d:/projeler/Cerkesce/scripts/curate-g14-turkish-meaning.ts)):**
   - **`2.912 / 2.912`** Kiril kalıntılı Türkçe `meaning` alanı düzeltildi (`2.911` temiz `translations.tr` + `1` `L-POEZD` `senses[0].tr`: `"tren (Rusça alıntı)"`).
   - `literalMeaning`, `explanations`, `translations`, `conceptId`, `rootId`, `wordFamilyId`, `isLemma` alanlarına dokunulmadı; kalan Kiril kalıntılı `meaning` = **`0`**.
3. **G15 ([curate-g15-keshokov-review.py](file:///d:/projeler/Cerkesce/scripts/curate-g15-keshokov-review.py)):**
   - Büyük/küçük harf farkı taşıyan, özel ad belirteci barındırmayan ve Keşokov tanımındaki açık gramer POS etiketi (`лъэӀ.`, `лъэмыӀ.`, `нареч.`, `плъыф.`/`прил.` vb.) `lexeme.pos` ile birebir örtüşen **`187`** isim-dışı kayda **`235`** `ALMATUS_KESHOKOV` tanımı eklendi (`6.050 → 6.285`).
   - Tüm eklemeler büyük harf `Ӏ` (`U+04C0`) Palochka uyumludur (`U+04CF = 0`, Latin `I = 0`, mükerrer = `0`, `L-SHE` korundu).
4. **G16 ([curate-g16-review-queue.ts](file:///d:/projeler/Cerkesce/scripts/curate-g16-review-queue.ts)):**
   - **`10`** `G6` `SEMANTIC_REVIEW` kaydındaki bozuk miras `concept` (`"ONE"`/`"WOMAN"`) alanı doğrulanmış aktif kanonik `conceptId` (`LAW`, `EDUCATION`, `ORE`, `JEALOUSY`, `NATION`, `BOOK`) ile eşitlendi.
   - **`4`** `G8` kaydı temizlendi: `2` `REVIEW_HEADWORD_PLUS_TR` (`L-YUSYF`: `'Yusuf'`, `L-YUNYS`: `'Yunus'`) + `2` İngilizce Wiktionary sızıntı kuyruğu (`L-KEEGHEGUBZHYN`: `'c.f. къэгубжьын'`, `L-XEGHETYN`: `'c.f. хэтын'`).
5. **G17 ([curate-g17-schema-exceptions.ts](file:///d:/projeler/Cerkesce/scripts/curate-g17-schema-exceptions.ts), [syncWordFamilies.ts](file:///d:/projeler/Cerkesce/src/lib/curation/syncWordFamilies.ts), [validate-linguistic.mjs](file:///d:/projeler/Cerkesce/scripts/validate-linguistic.mjs), [MorphCacheIntegrity.test.ts](file:///d:/projeler/Cerkesce/src/tests/MorphCacheIntegrity.test.ts)):**
   - `word_families.json` içindeki **`10`** nesne dışı `productivity` (`WF-PL1: null`, `9` adet `0`: `WF-NUM-9`, `WF-BLE-*`, `WF-KHY-VERB`, `WF-SHKH-LAUGH`, `WF-LOAN-KAT`, `WF-LOAN-IRN`) ADR-GOV-018 yetkili `syncWordFamiliesFromLexemes(..., { fixProductivityExceptions: true })` üzerinden `{ totalLexemes }` şemasına çevrildi.
   - **`48`** kayıttaki çelişkili eski `productivity.lexemeCount` / `productivity.conceptCount` alt alanları temizlendi (toplam `58` aile güncellendi, `106` alt alan düzeltmesi).
   - `roots.json` içinde `R-KUE.wordFamily.productivity.lemmaCount` `1 → 43` olarak güncellendi.
   - `validate-linguistic.mjs` içindeki `word_families sema butunlugu ihlali` ve `MorphCacheIntegrity.test.ts` bu istisnaları kalıcı olarak yasaklayacak şekilde sıkılaştırıldı (`49/49 PASS`).

---

## 4. Korunan Belirsiz Kayıtlar

- **G13:** `5` kaynaksız P3 otomatik lemma (`L-FOSH`, `L-DEL`, `L-KHUERE`, `L-IUZH`, `L-NOS`) silinmeden incelemede korundu; `L-TEZYR` ve `5` belirsiz/homonim riskli `R-TEZ` üyesi korundu (`storage/curation_final_001/g13_p3auto_tez_audit.csv`).
- **G14:** `0` belirsiz kaldı (`storage/curation_final_001/g14_meaning_review.csv` boş başlıkla oluşturuldu).
- **G15:** **`607`** aday otomatik eklenmeden `storage/curation_final_001/g15_keshokov_resolution.csv` içinde korundu (`333` homonim I/II, `66` Rusça gloss homonimi, `64` POS belirteçsiz case-diff, `63` isim case-diff, `42` özel ad belirteci, `32` aynı biçimli çoklu lexeme, `5` POS çatışması, `2` ortak sözcük için özel ad tanımı).
- **G16:** **`3.248`** belirsiz kayıt dokunulmadan `storage/curation_final_001/g16_review_remaining.csv` içinde korundu (`2` `G5` kanıtsız, `40` `G7` Rusça çapraz referans/anımsatıcı, `15` `G8` `of <lemma>` morfolojik bağ, `1.683` kısa ASCII, `195` ALLCAPS, `1.313` karma).
- **G17:** `255` `productivity`-siz aileye ve `430` `wordFamily`-siz köke yapay blok eklenmedi; `WF-BYULLYETYEN` (`0` üye, `productivity: { totalLexemes: 0 }`) korundu.

---

## 5. Test Sonuçları

Tüm görevlerin (`G13`, `G14`, `G15`, `G16`, `G17`) kapanışında her adım sonrası sıralı doğrulamalar geçti:

- **`npm run validate:data`:** **49/49 PASS** (tüm morfolojik önbellek, şema hijyeni, yasaklı frekans alanı = `0`, ADR-GOV-018 = `0` kapıları dâhil)
- **`npx tsc --noEmit`:** **0 hata**
- **Hedefli Vitest (`7` dosya — `MorphCacheIntegrity`, `ConceptLetterGraphIntegrity`, `AdezhynBirdFamilyIntegrity`, `ConceptExplorerService`, `bulk-route`, `lexemeIndex`, `lexemesFileFormat`):** **7/7 dosya, 59/59 PASS**
- **`npm run test:cert` (G17 sonrası):** **23/23 dosya, 103/103 PASS**
- **`npm run build`:** **63/63 PASS** (G13, G14, G15, G16, G17 hepsinde)
- **Kanonik Sayılar & Değişmezler:** `41.722` Lexeme, `4.674` Root, `7.952` `families.json` / `word_families.json`, `6.285` `ALMATUS_KESHOKOV` tanımı (`6.050` başlangıç + `235` G15), `L-SHE` korundu, `0` yasaklı frekans alanı, `65` görev-dışı çalışma ağacı öğesi korundu.

---

## 6. Commit SHA'ları

- **G13:** `2dd08715cb58c88699939b6bff1d94c0f6c5a129` (`fix(linguistic): curate G13 P3_AUTO and R-TEZ/WF-TEZ root reliability`)
- **G14:** `fd2d4b11aa6fd92987a4af9c13dada0848f22638` (`fix(linguistic): clean G14 Cyrillic residues in Turkish meaning field`)
- **G15:** `75bf582dcccead513db4660db448e78dd78bb79c` (`feat(linguistic): resolve G15 verified Keshokov ambiguous matches`)
- **G16:** `9900c2b75a91b2ec9681c7194ccf7c722f977d6a` (`fix(linguistic): resolve G16 verified G5-G8 review queue items`)
- **G17:** *(son teslimat commit'i — final yanıtta raporlanır)*

---

## 7. Bellek Kullanımı ve Durdurma Olayları

- **Sistem:** `47,96 GB` toplam RAM.
- **Ölçülen Çalışma Değerleri:**
  - Başlangıç (`5ef5ea78`): Sistem `%48,6`, Antigravity `1,56 GB`
  - G13 sonrası: Sistem `%47,1`, Antigravity `1,63 GB`
  - G14 sonrası: Sistem `%47,9`, Antigravity `1,62 GB`
  - G15 sonrası: Sistem `%45,6`, Antigravity `1,62 GB`
  - G16 sonrası: Sistem `%45,4`, Antigravity `1,64 GB`
  - G17 sonrası: Sistem `%46,0`, Antigravity `1,62 GB`
- **Durdurma Olayı:** **`0`** (hiçbir uyarı veya durdurma eşiğine yaklaşılmadı; tüm ağır işlemler tek süreçte sıralı yürütüldü).

---

## 8. Kalan Gerçek Engeller

1. Manuel/dış kaynak doğrulaması gerektiren korunmuş inceleme kuyrukları: G13'te `5` kaynaksız P3 otomatik lemma ve `5` belirsiz `R-TEZ` üyesi; G15'te `607` Keşokov homonim/özel ad/Rusça gloss adayı; G16'da `3.248` kaynak kanıtı yetersiz veya bağlam gerektiren `G5/G7/G8` kaydı.
2. `255` `productivity`-siz `word_families` ve `430` `wordFamily`-siz `roots` ile `WF-BYULLYETYEN` kaydı: kanıtsız yeni alan/silme yasağı gereği korundu.

---

## 9. RECAP

- G13 (`2dd08715`), G14 (`fd2d4b11`), G15 (`75bf582d`), G16 (`9900c2b7`) ve G17 tek çalışma zinciri içinde yedekli, kanıtlı ve tam doğrulamalı olarak sıralı tamamlandı; tüm belirsiz veya özel ad riskli kayıtlar silinmeden korundu, `validate:data` (`49/49 PASS`), `tsc` (`0` hata), Vitest, `test:cert` (`103/103 PASS`) ve `npm run build` (`63/63 PASS`) kapılarının tamamı geçti.

---

## 10. KARAR: TAMAMLANDI
