# TASK-SOURCE-COVERAGE-PHASE3-001 — Faz 3 Kanonik Madde Ekleme Raporu

- **Tarih:** 2026-12-18
- **Başlangıç Referansı:** `131a35d7`
- **Amaç:** Kaynak kapsama denetimi sonrasında yüksek güvenirlikli, çoklu bağımsız kaynak tanıklı **48 yeni çekirdek maddeyi** kanonik `lexemes.json` dosyasına eklemek ve morfolojik önbellekleri ADR-GOV-018 uyumlu biçimde eşitlemek.

---

## 1. Uygulanan Kapsam (+48 Lexeme: 41.722 → 41.770)

- **Uygulama Betiği:** `storage/source_coverage_curation_001/apply_phase3_additions.py`
- **Güvenlik Yedeği:** `storage/source_coverage_curation_001/lexemes_pre_phase3_backup.json`

| Paket | Lehçe | Eşik | Eklenen | Kimlik Aralığı | Kök / Aile Bağlı | Köksüz (`etymologyType` korundu) |
|---|---|---|---:|---|---:|---:|
| **Paket A** | `ADY` | `8/8` ADY sözlük | 28 | `L-ADY-COV-001` .. `L-ADY-COV-028` | 26 | 2 (`L-ADY-COV-012`, `L-ADY-COV-026`) |
| **Paket B** | `KBD` | `≥ 4` bağımsız aile | 20 | `L-KBD-COV-001` .. `L-KBD-COV-020` | 18 | 2 (`L-KBD-COV-001`, `L-KBD-COV-009`) |
| **Toplam** | | | **48** | | **44** | **4** |

- **Örnek Eklenenler:**
  - **Paket A (`ADY` `8/8`):** `гъощэн` (`GET_LOST`), `жъалым` (`CRUEL`), `жъыу` (`CHORUS`), `игъэхъон` (`POUR`), `кӀон` (`GO`), `лъэмыдж` (`KOPRU`), `лӀыжъы` (`OLD_MAN`), `натрыф` (`CORN`), `нэгъэупӀэпӀэгъу` (`MOMENT`), `пхъэнтӀэкӀу` (`CHAIR`), `пшъэхъу` (`CHAIN`), `тыкъын` (`LARYNX`), `тэтэжъ` (`GRANDFATHER`), `цӀыун` (`SHINE`), `чъэн` (`RUN`), `чӀыпӀэ` (`PLACE`), `шъоущыгъу` (`SUGAR`), `шъхьалы` (`MILL`), `шъхьацы` (`HAIR`), `шӀуанэ` (`CAPA`), `гъэфэбэн` (`WARM`), `къэрэу` (`CRANE`), `кӀэпсэжъый` (`TWINE`), `тхьакӀумкӀыхь` (`RABBIT`), `тхьаумаф` (`WEEK`), `хъот` (`BLIZZARD`), `шъхьагъ` (`SUMMIT_OF_ROCK`), `шэфы` (`BEESWAX`).
  - **Paket B (`KBD` `≥ 4` aile):** `къу` (`HANDLE`), `къыкӀэлъыкӀуэ` (`NEXT`), `кӀэлъыплъыныгъэ` (`SUPERVISION`), `ебгъэрыкӀуэныгъэ` (`ONSLAUGHT`), `гущӀэгъулы` (`COMPASSION`), `жьэнахуагъ` (`FRANK`), `мыкъабзэ` (`DIRTY`), `щӀыщӀагъ` (`CAVE`), `зэӀылъ` (`COMPLEX`), `пихун` (`EXHALE_SMOKE`), `ӀугъущӀыкӀын` (`DRY`), `зыфӀэфӀ` (`DESIRABLE`), `къыпэдзыжын` (`THROW_BACK`), `къэкӀухьыныгъэ` (`STROLL`), `Ӏагъ` (`WELL`), `закъуэрыуэ` (`SINGLE_BARREL_GUN`), `теплъызэн` (`CONTEMPLATION`), `тетӀэщӀэн` (`SWEAR`), `щыджылын` (`DAZZLE`), `щӀэгъун` (`PITY`).

---

## 2. Önbellek Eşitleme ve Değişmezlik Kontrolleri

- **Önbellek Senkronu (`scripts/sync-morphology-caches.ts --apply --step=all` + `lexemeIds` eşitlemesi):**
  - `families.json`: `7.952` kayıt (`39` aile üye/sayaç/kavram alanı güncellendi)
  - `word_families.json`: `7.952` kayıt (`39` aile güncellendi)
  - `roots.json`: `4.674` kayıt (`38` kök üye/kavram/`lemmaCount` alanı güncellendi)
  - Yedek dizini: `storage/morph_cache_002_backups/2026-12-18T10-04-03-178Z`
- **Bütünlük İhlalleri:** `0` kırık `conceptId`/`rootId`/`wordFamilyId`, `0` mükerrer ID, `0` küçük harf palochka (`ӏ`), `0` yasaklı frekans alanı, `0` ADR-GOV-018 ihlali.

---

## 3. Doğrulama Kapıları

| Kontrol | Sonuç |
|---|---|
| `npm run validate:data` (`41.770` lexeme, `4.674` root) | **49/49 PASS** |
| `npx tsc --noEmit` | **0 hata** |
| Hedefli Vitest (`MorphCacheIntegrity`, `valueObjects`, `ConceptExplorerService`, `ConceptLetterGraphIntegrity`, `DictionaryProvider`) | **5/5 dosya, 41/41 test PASS** |
| `npm run test:cert` | **23/23 dosya, 103/103 test PASS** |
| `npm run build` | **63/63 sayfa PASS** |
