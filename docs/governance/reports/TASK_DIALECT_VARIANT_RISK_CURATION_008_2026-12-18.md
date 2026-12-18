# TASK-DIALECT-VARIANT-RISK-CURATION-008 — 601 Riskli `dialectVariants.adyghe` Adayının Kaynaklı Kürasyonu

- **Tarih:** 2026-12-18
- **Görev ID:** `TASK-DIALECT-VARIANT-RISK-CURATION-008`
- **Başlangıç Referansı:** `470b5459` (`HEAD = origin/main`)
- **Uygulama Betiği ve Yedekler:**
  - `storage/dialect_variant_risk_008/curate_risk_008.py`
  - `storage/dialect_variant_risk_008/risk_curation_008_decisions.csv` (`601` satır)
  - `storage/dialect_variant_risk_008/risk_curation_008_applied.json` (`440` uygulanan güncelleme)
  - `storage/dialect_variant_risk_008/lexemes_pre_risk_008_backup.json` (işlem öncesi tam yedek)

---

## 1. Kapsam ve Korunan Sınırlar

`TASK-DIALECT-VARIANT-UNATTESTED-AUDIT-007` ile ayrıştırılan **601** yüksek riskli/çelişkili aday kayıt bazında değerlendirildi (`0` toplu silme):
- **Korunan Havuzlar:** `T1` (`148`), `T2` (`4`), `T2B` (`8` tekil korpus tanıklığı), `T5` (`4.285`) ve `004` içindeki `237` `REVIEW` kaydına dokunulmadı.
- **Değişmez Alanlar (`440/440` doğrulandı):** `form`, `dialect`, `conceptId`, `rootId`, `wordFamilyId`, `dialectVariants.kabardian` ve `crossDialectEquivalents` (`16 → 16`) birebir korundu.
- **Toplam Kanonik Sayımlar:** **42.157** Lexeme · **4.674** Root · **7.952** Family/WordFamily (`0` kayıp).

---

## 2. Paket ve Karar Dağılımı (`601` Kayıt)

| Paket | Alt Küme | `REMOVE_SYNTHETIC` | `REPLACE_WITH_ATTESTED` | `KEEP_REVIEW` | Toplam |
|---|---|---:|---:|---:|---:|
| **Paket 1** | `T4 / D3B` (geçersiz `ф+ünsüz` kümesi) | 38 | 0 | 0 | **38** |
| **Paket 1** | `T4 / D3A` (`фэ → шъо` hatası) | 4 | 0 | 13 | **17** |
| **Paket 1** | `T4 / D2` (bozuk alıntı mutasyonu) | 12 | 0 | 20 | **32** |
| **Paket 1** | `T4 / D4_ONLY` (çok kısa biçimler) | 0 | 0 | 6 | **6** |
| **Paket 2** | `T3 / M1_ALT_ZHYN_SOFT` (`-чъын → -жьын`) | 0 | 12 | 0 | **12** |
| **Paket 2** | `T3 / M5_ALT_ZH1` (`гъожъыгъэ → гъожьыгъэ`) | 0 | 1 | 0 | **1** |
| **Paket 2** | `T3 / M2_ALT_SH1` (`чӀ → шӀ`) | 2 | 18 | 4 | **24** |
| **Paket 2** | `T3 / M2_ALT_K1` (`чӀ → кӀ`) | 1 | 37 | 10 | **48** |
| **Paket 2** | `T3 / M5_ALT_SHWU` (`ху/ф ↔ шъу`) | 1 | 0 | 6 | **7** |
| **Paket 2** | `T3 / SAME_AS_KBD_FORM` | 2 | 33 | 34 | **69** |
| **Paket 3** | `T4 / D1` (`-джын` `13` · kanıtlı `-ж-` `264` · `фз-`/`хуэ→шъо` `2` · koşma kökü `26` · belirsiz `42`) | 279 | 0 | 68 | **347** |
| **TOPLAM** | **Tüm 601 Aday** | **339** | **101** | **161** | **601** |

### Seçilmiş Somut Örnekler ve Homonim Koruması
- **Kaldırılan (`REMOVE_SYNTHETIC`, `339`):** `L-XUZEBLESHYN` (`фзэблэшын`), `L-XUTEKUETEN` (`фтекъутэн`), `L-FETERYPSHCH-E` (`шъотэрыпчӀэ`), `L-VAGONZEXUE` (`жъуагонзефэ`), `L-ZEGHEZEXUEZHYN` (`зэгъэзэхочъын`, kök fiil `зэгъэзэхуэн`), `L-KBD-00745` (`гъэзджыздчъын`).
- **Kaynaklı Düzeltilen (`REPLACE_WITH_ATTESTED`, `101`):** `L-GURYSHCH-E` (`гурычӀэ → гурышӀэ`), `L-KBD-00818` (`гъэшӀочъын → гъэшӀожьын`), `L-KBD-00780` (`гъэпшылӀын → гъэпщылӀын`), `L-VARETE` (`жъуарьете → варьете`), `L-KBD-00901` (`дчъыназ → джыназ`).
- **Korunan Homonim / Kök / Kaynaklı (`KEEP_REVIEW`, `161`):** `L-KUEXU` (`къуф`, `шъу`-tuzak homonim), `L-MASHCH-U` (`машӀу` homonimi önlendi), `L-HAKUNOV-PLANT-139` (`къэмзакъ`), `L-BRATOV-025` (`кӀупхъ`), `L-KBD-00079` (`Ӏурыжын → Ӏурычъын`, gerçek akma kökü `R-BZE`), `L-KBD-01460` (`зэбгъэдэжын → зэбгъэдэчъын`, gerçek koşma kökü).

---

## 3. Paket Bazlı ve Nihai Doğrulama Kapıları

- **Paket 1 (`54` güncelleme) sonrası `npm run validate:data`:** **49/49 PASS**
- **Paket 2 (`107` güncelleme) sonrası `npm run validate:data`:** **49/49 PASS**
- **Paket 3 (`279` güncelleme, kümülatif `440`) sonrası `npm run validate:data`:** **49/49 PASS** (`TUM KONTROLLER GECTI`, `0` hata)
- **`npx tsc --noEmit`:** **0 hata**
- **Hedefli Vitest (Test #10 dahil, 6 dosya):** **6/6 dosya, 57/57 test PASS** (`src/tests/KavramlarDialectLeak.test.ts` Test #10 eklendi)
- **`npm run test:cert`:** **23/23 dosya, 103/103 PASS**
- **`npm run build`:** **63/63 PASS**
