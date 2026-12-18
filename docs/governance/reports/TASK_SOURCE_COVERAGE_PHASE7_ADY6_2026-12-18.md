# TASK-SOURCE-COVERAGE-PHASE7-ADY6-001 — Faz 7 (`ADY 6/8` Çekirdek ve Varyantlar) Raporu

- **Tarih:** 2026-12-18
- **Başlangıç Referansı:** `2e1cc573`
- **Amaç:** Kanonik `41.919` Lexeme üzerine `ADY 6/8` bağımsız sözlük taramasından çıkan `294` aday içindeki doğrulanmış ortografik varyantları, fonolojik eşkökenlileri ve elle doğrulanmış çekirdek ADY lemmalarını kontrollü biçimde kanonik `lexemes.json` dosyasına işlemek.

---

## 1. Uygulanan Kapsam (`+80` Lexeme: `41.919 → 41.999` + `13` Ortografik Varyant)

- **Uygulama Betiği:** `storage/source_coverage_curation_001/apply_phase7_ady6_additions.py`
- **Güvenlik Yedeği:** `storage/source_coverage_curation_001/lexemes_pre_phase7_backup.json`

| Bölüm | Sayı | Kimlik / Kapsam | Not |
|---|---:|---|---|
| **Bölüm A — Ortografik `-ы/-э` varyantı** | **13** | `L-ADYGAGHE` (`адыгагъ`), `L-BZEGUPE` (`бзэгуп`), `L-BLYN` (`блыны`), `L-GYN-2` (`гыны`), `L-DELAGHE` (`делагъ`), `L-KUTS` (`куцӀы`), `L-LAGHYM` (`лагъымэ`), `L-LHES` (`лъэсы`), `L-LENYSTE` (`лэныст`), `L-PSYUNE` (`псыун`), `L-PEBLAGHE` (`пэблагъ`), `L-UK1YTE` (`укӀыт`), `L-UPS` (`Ӏупсы`) | Mevcut kayıtların `dialectVariants.adygheAlt` alanına işlendi |
| **Bölüm B — Fonolojik eşkökenli (`ADY ↔ KBD`)** | **33** | `L-ADY-COV-115` .. `L-ADY-COV-147` | Kök + `WordFamily` + aktif `conceptId` eşleştirildi (`къосын`, `шхакӀо` hariç tutuldu) |
| **Bölüm C — Doğrulanmış `ADY 6/8` lemmaları** | **47** | `L-ADY-COV-148` .. `L-ADY-COV-194` | `10` doğrulanmış eşkökenli kök + `WordFamily` aldı, `37` kayıt köksüz korundu (`R-SHE`/`WF-SHE` dokunulmadı) |
| **Toplam Net Yeni Lexeme** | **+80** | `41.919 → 41.999` | Kalan `201` `ADY 6/8` adayı bir sonraki seçkiye ertelendi |

---

## 2. Önbellek Eşitleme ve Bütünlük Sonuçları

- **Önbellek Senkronu (`scripts/sync-morphology-caches.ts --apply --step=all` + `lexemeIds` eşitlemesi):**
  - `families.json`: `7.952` kayıt (`31` aile güncellendi)
  - `word_families.json`: `7.952` kayıt (`31` aile güncellendi)
  - `roots.json`: `4.674` kayıt (`35` kök güncellendi)
  - Yedek dizini: `storage/morph_cache_002_backups/2026-12-18T12-36-33-371Z`
- **Bütünlük İhlalleri:** `0` kırık `conceptId`/`rootId`/`wordFamilyId`, `0` mükerrer ID, `0` küçük harf palochka (`ӏ`), `0` yasaklı frekans alanı, `0` ADR-GOV-018 ihlali.

---

## 3. Doğrulama Kapıları

| Kontrol | Sonuç |
|---|---|
| `npm run validate:data` (`41.999` lexeme, `4.674` root) | **49/49 PASS** |
| `npx tsc --noEmit` | **0 hata** |
| Hedefli Vitest (`MorphCacheIntegrity`, `valueObjects`, `ConceptExplorerService`, `ConceptLetterGraphIntegrity`, `DictionaryProvider`) | **5/5 dosya, 41/41 test PASS** |
| `npm run test:cert` | **23/23 dosya, 103/103 test PASS** |
| `npm run build` | **63/63 sayfa PASS** |
