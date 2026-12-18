# TASK-DIALECT-VARIANT-CANONICAL-CLEANUP-002 — Kesin Bozuk Sentetik dialectVariants.adyghe Temizliği

- **Tarih:** 2026-12-18
- **Görev ID:** `TASK-DIALECT-VARIANT-CANONICAL-CLEANUP-002`
- **Başlangıç Referansı:** `82ead645` (`42.157` Lexeme, `4.674` Root)
- **Hedef / Kapsam:** `KBD` kayıtlarındaki (`8.971` `dialectVariants.adyghe != form` kaydı içinden) yalnızca kesin bozuk sentetik dönüşüm kuralı hatalarının temizlenmesi; kaynaklı eşleşmelerin ve dilbilimsel olarak olası biçimlerin korunması.

## 1. Uygulanan Değişiklikler

- **Dry-Run & Uygulama Betiği:** `storage/dialect_variant_cleanup_002/cleanup_broken_adyghe_variants.py` (`--dry-run` -> `--apply`)
- **Dry-Run Çıktısı:** `storage/dialect_variant_cleanup_002/cleanup_002_dryrun.csv`
- **Yedek Dosya:** `storage/dialect_variant_cleanup_002/lexemes_pre_cleanup_002_backup.json`
- **Temizlenen Kayıt Sayısı:** **1.744** `KBD` kaydından yalnızca hatalı `dialectVariants.adyghe` alanı kaldırıldı (`form`, `dialectVariants.kabardian`, `conceptId`, `rootId`, `wordFamilyId`, `crossDialectEquivalents` ve morfolojik önbelleklere dokunulmadı).

### Kesin Bozuk Dönüşüm Grupları

| Grup | Kural Hatası | Kayıt Sayısı |
|---|---|---:|
| `G1_KBD_GRAPHEME_LEAK` | Adıgece karşılıkta Doğu grafem sızıntısı (`кхъ`, `щӀ`, `фӀ`, `уэ`, karma `ху`) | 717 |
| `G2_EU_TO_AO` | KBD `-эу-` dizisinin mekanik `-ао-` biçimine bozulması (`нэхъыбэу -> нэхъыбао`) | 922 |
| `G3_N_TO_M` | Kör `н -> м` dudaksıllaştırma hatası (`индие -> имдие`, `пропагандэ -> пропагамдэ`) | 148 |
| `G4_LOANWORD_RULE_CORRUPTION` | Alıntı (`loanword`) köklerde mekanik ses kayması (`варенэ -> жъуаренэ`, `общественнэ -> обшъественнэ`, `художник -> фдожник`) | 49 |
| **Ayrık Birleşim (Temizlenen)** | Dört kesin bozuk grubun toplam tekil kaydı | **1.744** |

### Korunan Kayıtlar (Toplam 7.227 / 8.971)

- **ADY Sözlük Tanıklıklı (8 ADY sözlük + ADY lexemeler):** `1.786`
- **`crossDialectEquivalents` Korumalı:** `1`
- **`dialectConverter.ts` Referans Korumalı:** `5`
- **Tanıklanmamış Ancak Dilbilimsel Olarak Olası (sonraki kaynaklı denetim için korunan):** `5.435`

## 2. Regresyon ve Doğrulama Sonuçları

- `src/tests/KavramlarDialectLeak.test.ts` içinde 4 grubun temsili örnekleri (`L-NESHCHKHEYAGHUE`, `L-NEKHYBEU`, `L-VERIFIED-01193`, `L-OBSHCHESTVENNE`, `L-VARENE`, `L-XUDOZHNIK`) ve `crossDialectEquivalents` koruması (`L-WIKT-KBD-29303`) için regresyon testi (`#8`) eklendi.
- `npm run validate:data`: **49/49 PASS** (`42157 lexeme, 4674 root`, `0` önbellek sapması, `0` ADR-GOV-018 ihlali)
- `npx tsc --noEmit`: **0 hata**
- Hedefli Vitest (`KavramlarDialectLeak`, `KavramlarExplorer.originFilter`, `MorphCacheIntegrity`, `valueObjects`, `dialectVariantsAndDeclension`): **5/5 dosya, 33/33 PASS**
- `npm run test:cert`: **23/23 dosya, 103/103 PASS**
- `npm run build`: **63/63 PASS**
