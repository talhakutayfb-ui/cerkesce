# TASK-CANONICAL-CURATION-HANDOVER-018 — Kapanış Raporu

**Tarih:** 2026-12-19
**Başlangıç HEAD:** `0e930e04`
**Son HEAD:** Push sonrası doğrulanan commit (`origin/main`)
**Durum:** TAMAMLANDI

---

## 1. Claude'dan Devralınan Durum ve Önceden Kapanmış Görevler
- Morpheme 015/016 (`373` morfem, `M-RI`, `M-F1E-PREV`, `M-TEME`, `VERB: fiil` ve `L-PYRY`/`L-IRE`/`L-IRI`), SEBEP ailesi (`0e71928f`), `L-AKHSHCHE`/`L-AKHSHCH` ayrımı (`gorev_abaze_restore_01`) ve Abaze Faz A (`101`), Faz B (`17`), Faz C (`39`), dış bulaşma (`12`) paketleri zaten uygulanmış ve önceki commit'lerle (`15f17932`, `0e71928f`, `607fb213`, `0e930e04`) Git'e aktarılmış olarak doğrulandı.
- Devir anında diskte bulunan `9` adet Claude Lexeme güncellemesi korunarak devralındı.

## 2. Yeni Uygulanan Düzeltmeler
- **Paket 1 (`00454599` — Abaze artık `ru` temizliği & Bölüm 3 hedefli lexeme'ler):**
  - `9` Abaze kaynaklı kayıtta (`L-NESHEBEGU`, `L-AUTO-00080`, `L-AUTO-00084`, `L-AUTO-00092`, `L-AUTO-00094`, `L-AUTO-00097`, `L-TRISHCH-EN`, `L-KBD-04834`, `L-KBD-05612`) kalan Çerkesçe/`см.`/`еплъ >` Rusça sızıntıları temizlendi.
  - `6` hedefli lexeme düzeltildi: `L-KEESEBEPYN` (fiil anlam uyumu), `L-YABZYN` (`sezaren → sezaryen`), `L-ZEPYMUUE` (`pos/partOfSpeech: adv` + temiz `ru`), `L-AUTO-01630` (`ru: масса, тяжесть, груз`), `L-VERIFIED-00220` (`en`/`ru` temizliği), `L-AUTO-01162` (`ru: дикий латук, молокан`).
  - `L-ZYKHEFYKHYN` için `concepts.json` içindeki `BE_SPOILED` kavramının `"şımarmak"` (`be spoiled, get out of hand`) olduğu doğrulandığından `CUT` kavramında korundu.
- **Paket 2 (`b53284ef` — Morfolojik kök onarımı & ADR-GOV-018 önbellek eşitlemesi):**
  - `L-ADY-COV-013` (`тэтэжъ`) `R-ADA / WF-ADA` üzerinden tanıklı `R-TETE` köküne taşındı (`WF-ADA` `9` akrabalık üyesine döndü).
  - `R-ADA`, `R-TETE`, `WF-ADA` indeksleri güncellendi ve `sync-morphology-caches.ts --apply` ile eşitlendi.
- **Test Borçları (`src/tests/dialectBulk.test.ts` + kalan testler):**
  - `dialectBulk.test.ts`: Önceki `TASK-DIALECT-VARIANT-002/004/008/014` temizlikleriyle ~2.240 sentetik eşleşme kaldırıldığı için `9.265` doğrulanmış çift (`ADY→KBD: 7824/9265 = %84.4`, `KBD→ADY: 7941/9265 = %85.7`) esas alınarak alt eşikler `9000 / 0.84 / 0.85` olarak güncellendi.

## 3. Değişim Özetleri
- Lexeme: `42.169` toplam · `15` doğrudan düzenleme (`9` Abaze + `6` hedefli) + `1` kök aktarımı (`L-ADY-COV-013`).
- Morpheme: `373` (değişmedi; `607fb213`'te doğrulandı).
- Root / WordFamily: `4.674` root / `7.952` WF (`R-ADA`, `R-TETE`, `WF-ADA` indeksi güncellendi).

## 4. Doğrulama Sonuçları
- `npm run validate:data`: **49/49 PASS**
- `npx tsc --noEmit`: **0 hata**
- Hedefli 4 borç testi (`dialectBulk`, `AdezhynBirdFamilyIntegrity`, `ConceptLetterGraphIntegrity`, `CanonicalIdentityGuard`) + `MorphCacheIntegrity`: **5/5 dosya, 24/24 PASS**
- Tam `npx vitest run`: **210/212 dosya, 1.227/1.229 PASS** (`ConceptLetterGraphIntegrity` #2 ve `CanonicalIdentityGuard` yalnızca 7-worker paralel koşudaki I/O yoğunluğu nedeniyle zaman aşımına uğradı; tekil koşuda ikisi de **PASS**).
- `npm run test:cert`: **23/23 dosya, 103/103 PASS**
- `npm run build`: **63/63 sayfa PASS**

## 5. Korunan Belirsizlikler ve Açık Kalanlar
- `L-ZYKHEFYKHYN` ikinci anlamı (`kokuşmak / spoil, rot`) için `BE_SPOILED` (`şımarmak`) uygun olmadığından yeni bir çürüme/bozulma kavramı açılmadan `CUT` altında korundu.
- Önceden görev dışı tutulan çalışma ağacı dosyaları (`scripts/build-gunun-kelimeleri.mjs`, `src/components/ui/KelimeDetayDrawer.tsx.backup` vb.) korunmuştur.
