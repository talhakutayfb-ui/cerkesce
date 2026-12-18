# TASK-SOURCE-COVERAGE-PHASE5-001 — Faz 5 (`KBD 3 Aile`) Kanonik Madde Ekleme Raporu

- **Tarih:** 2026-12-18
- **Başlangıç Referansı:** `d1d4aee4`
- **Amaç:** `storage/source_coverage_curation_001/kbd_missing_ge3_queue.csv` içindeki **80** adet `KBD` (`indep_family_count == 3`, `NEW_LEMMA_CANDIDATE` + `COGNATE_EXISTS_CANDIDATE`) adayından bağımsız sözlük tanığı ve kavram eşleşmesi netleşen **48 yeni KBD çekirdek maddeyi** kanonik `lexemes.json` dosyasına eklemek ve morfolojik önbellekleri eşitlemek.

---

## 1. Uygulanan Kapsam (+48 Lexeme: 41.856 → 41.904)

- **Uygulama Betiği:** `storage/source_coverage_curation_001/apply_phase5_kbd3_additions.py`
- **Güvenlik Yedeği:** `storage/source_coverage_curation_001/lexemes_pre_phase5_backup.json`

| Sınıf / Grup | Sayı | Kimlik / Ayrıntı |
|---|---:|---|
| **Eklenen doğrulanmış `KBD` (`3` aile) lemması** | **48** | `L-KBD-COV-021` .. `L-KBD-COV-068` |
| Kök + WordFamily bağlı | 38 | Mevcut `roots.json` + `families.json` kimliklerine bağlandı |
| Köksüz (ailesiz; `L-SHE` karantinası korundu) | 10 | `rootId`/`rootIds`/`wordFamilyId` kasıtlı olarak eklenmedi (`шэмэжаджэ` dâhil) |
| **Bilinçli ertelenen `KBD` (`3` aile) kayıtları** | **32** | |
| Çapraz referans (`см.`/`see`) artıkları | 12 | Bağımsız anlam içermeyen yönlendirme maddeleri |
| Fiil ön ekleri | 4 | `бгъуры`, `бгъэды`, `кӀэры`, `фӀэ` (bağımsız lemma değil) |
| Rusça / yabancı sıfat ve idari adlar | 5 | `африкан`, `философскэ`, `губернэ`, `партийнэ`, `польскэ` |
| Arkaik / deyimsel / eksik kavramlı kayıtlar | 11 | `домбаз`, `шэрхъ-упӀапӀэ`, `чэлэп`, `жыпӀэнурамэ`, `баргъ-сыргъ`, `кӀэрыщӀэ`, `лыуб`, `мэшалыхь`, `сакъау`, `щэбэкӀэ`, `щӀэуфа` |

---

## 2. Önbellek Eşitleme ve Bütünlük Sonuçları

- **Önbellek Senkronu (`scripts/sync-morphology-caches.ts --apply --step=all` + `lexemeIds` eşitlemesi):**
  - `families.json`: `7.952` kayıt (`30` aile güncellendi)
  - `word_families.json`: `7.952` kayıt (`30` aile güncellendi)
  - `roots.json`: `4.674` kayıt (`31` kök güncellendi)
  - Yedek dizini: `storage/morph_cache_002_backups/2026-12-18T12-21-48-930Z`
- **Bütünlük İhlalleri:** `0` kırık `conceptId`/`rootId`/`wordFamilyId`, `0` mükerrer ID, `0` küçük harf palochka (`ӏ`), `0` yasaklı frekans alanı, `0` ADR-GOV-018 ihlali.

---

## 3. Doğrulama Kapıları

| Kontrol | Sonuç |
|---|---|
| `npm run validate:data` (`41.904` lexeme, `4.674` root) | **49/49 PASS** |
| `npx tsc --noEmit` | **0 hata** |
| Hedefli Vitest (`MorphCacheIntegrity`, `valueObjects`, `ConceptExplorerService`, `ConceptLetterGraphIntegrity`, `DictionaryProvider`) | **5/5 dosya, 41/41 test PASS** |
| `npm run test:cert` | **23/23 dosya, 103/103 test PASS** |
| `npm run build` | **63/63 sayfa PASS** |
