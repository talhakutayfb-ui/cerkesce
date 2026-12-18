# TASK-SOURCE-COVERAGE-PHASE4-001 — Faz 4 (`ADY 7/8`) Kanonik Madde Ekleme Raporu

- **Tarih:** 2026-12-18
- **Başlangıç Referansı:** `908c12d5`
- **Amaç:** `storage/source_coverage_curation_001/ady_missing_ge7_queue.csv` içindeki **99** adet `ADY 7/8` adayından kaynak ve kavram doğrulaması netleşen **86 yeni ADY çekirdek maddeyi** kanonik `lexemes.json` dosyasına eklemek ve morfolojik önbellekleri eşitlemek.

---

## 1. Uygulanan Kapsam (+86 Lexeme: 41.770 → 41.856)

- **Uygulama Betiği:** `storage/source_coverage_curation_001/apply_phase4_ady7_additions.py`
- **Güvenlik Yedeği:** `storage/source_coverage_curation_001/lexemes_pre_phase4_backup.json`

| Sınıf / Grup | Sayı | Kimlik / Ayrıntı |
|---|---:|---|
| **Eklenen doğrulanmış `ADY 7/8` lemmas** | **86** | `L-ADY-COV-029` .. `L-ADY-COV-114` |
| Kök + WordFamily bağlı | 64 | Mevcut `roots.json` + `families.json` kimliklerine bağlandı |
| Köksüz (ailesiz) | 22 | `rootId`/`rootIds`/`wordFamilyId` kasıtlı olarak eklenmedi |
| **Bilinçli ertelenen `ADY 7/8` kayıtları** | **13** | |
| Tek harfli işlevsel sözcük | 1 | `е` |
| Mevcut kanonik lemmaların `-ы`/`-э` ortografik varyantları | 7 | `джэнчы`, `мыӀэрыс`, `мэлы`, `пщыкъу`, `тыгъуас`, `шыбзы`, `щыкӀагъ` |
| Homonim / anlam uyuşmazlığı taşıyan fiiller | 4 | `гъэтхъын`, `шӀоӀун`, `кӀэтхъун`, `фытэн` |
| Tek kelimelik bağımsız kavramı eksik kayıt | 1 | `хьалы` (*kama / wedge*) |

---

## 2. Önbellek Eşitleme ve Bütünlük Sonuçları

- **Önbellek Senkronu (`scripts/sync-morphology-caches.ts --apply --step=all` + `lexemeIds` eşitlemesi):**
  - `families.json`: `7.952` kayıt (`48` aile güncellendi)
  - `word_families.json`: `7.952` kayıt (`48` aile güncellendi)
  - `roots.json`: `4.674` kayıt (`45` kök güncellendi)
  - Yedek dizini: `storage/morph_cache_002_backups/2026-12-18T10-55-34-382Z`
- **Bütünlük İhlalleri:** `0` kırık `conceptId`/`rootId`/`wordFamilyId`, `0` mükerrer ID, `0` küçük harf palochka (`ӏ`), `0` yasaklı frekans alanı, `0` ADR-GOV-018 ihlali.

---

## 3. Doğrulama Kapıları

| Kontrol | Sonuç |
|---|---|
| `npm run validate:data` (`41.856` lexeme, `4.674` root) | **49/49 PASS** |
| `npx tsc --noEmit` | **0 hata** |
| Hedefli Vitest (`MorphCacheIntegrity`, `valueObjects`, `ConceptExplorerService`, `ConceptLetterGraphIntegrity`, `DictionaryProvider`) | **5/5 dosya, 41/41 test PASS** |
| `npm run test:cert` | **23/23 dosya, 103/103 test PASS** |
| `npm run build` | **63/63 sayfa PASS** |
