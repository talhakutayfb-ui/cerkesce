# TASK-CONCEPT-POLLUTION-AND-DERIVED-CURATION-001 — Rapor

**Tarih:** 2026-12-18

**Görev ID:** `TASK-CONCEPT-POLLUTION-AND-DERIVED-CURATION-001`

**Sorumlu:** Gravity

**Başlangıç Referansı:** `f52bb494e4fda7c75e35dbcf0ad6b64193b81259` (`/kavramlar` benzersiz `Lexeme ID` sayımı ayrımı)

**Durum:** TAMAMLANDI

---

## 1. İncelenen Kapsam

1. **6 Hedef Kavram (`GAS`, `POWER`, `NAME`, `GLASS`, `WORKER`, `CHARACTER`):** `102` benzersiz `Lexeme` ([six_concepts_102_audit.csv](file:///d:/projeler/Cerkesce/storage/curation_concept_001/six_concepts_102_audit.csv)).
2. **`'Türetilmiş'` (`etymologyType === 'derived'`) Kuyruğu:** `78` benzersiz `Lexeme` (`73 KBD`, `5 COMMON`; `70` farklı kavram) ([derived_78_audit.csv](file:///d:/projeler/Cerkesce/storage/curation_concept_001/derived_78_audit.csv)).
3. **Betik:** [curate-concept-pollution-001.ts](file:///d:/projeler/Cerkesce/scripts/curate-concept-pollution-001.ts).

---

## 2. 6 Hedef Kavramda Ayrıştırma (`102` İncelenen → `76` Yeniden Bağlama)

| Concept | Önceki Benzersiz ID | Uygulanan Ayrıştırma | Sonraki Çekirdek ID | Ayrıştırılan Başlıca Alt Anlamlar |
|---|---:|---:|---:|---|
| **`GAS`** | 9 | 8 | **1** (`L-GAZ`) | `KEROSENE` (2), `MASK` (2), `PIPELINE` (1), `STATION` (1), `SHELTER` (1), `CHEM_CARBON` (1) |
| **`POWER`** | 23 | 12 | **11** | `ELECTRICITY` (2), `POWERPLANT` (2), `ENERGY` (1), `ENGINEER` (1), `SAW` (1), `SOVEREIGNTY` (1), `REIGN_PERIOD` (1), `SHOW_OFF` (3) |
| **`NAME`** | 37 | 35 | **2** (`L-C1E`, `L-KBD-04594`) | `PERSONAL_NAME` (5), `TOPONYM` (7), `ETHNONYM` (1), `MONTH` (1), `GAME` (6), `HOLIDAY` (2), `COUNCIL_OF_ELDERS`, `SWORD`, `DISEASE`, `DISH`, `RELIGION`, `TORAH`, `SNAKE`, `CALENDAR`, `DRESS`, `MEDICINE`, `TACTICS`, `PARTY`, `CALL_OR_NAME` |
| **`GLASS`** | 8 | 6 | **2** (`L-ABDZH`, `L-APCH`) | `CUP` (2), `CONTAINER` (2), `GLASSCUTTER` (1), `GLASSY` (1) |
| **`WORKER`** | 18 | 10 | **8** | `FARMHAND` (2), `COLLEAGUE`, `PRINTER`, `OPERATOR`, `ASSISTANT`, `CLERK`, `CHEMIST`, `FOUNDRY`, `CORRESPONDENT` |
| **`CHARACTER`** | 7 | 5 | **2** (`L-HEL-SHCHEN`, `L-SHENY`) | `BRAKE` (`L-GULHEF`), `RECOMMENDATION`, `CONDITIONALLY`, `HERO`, `BEHAVIOR` |
| **TOPLAM** | **102** | **76** | **26** | **%74,5 yanlış/geniş üyelik ayrıldı** |

---

## 3. `'Türetilmiş'` (`derived`, `78` Kayıt) Denetimi ve `4` Düzeltme

`78` kaydın `74` tanesi anlam/kavram/POS yönünden uyumlu bulundu ve korundu (`KEEP`). Kanıtlı `4` hata düzeltildi (`etymologyType: "derived"` ve köken bilgileri korunarak):

1. **`L-P-UNYGHE` (`ПӀуныгъэ`):** `YEAR` / `propn` / `en:"year"` / `ru:"год"` → **`EDUCATION`** / **`noun`** / `en:"upbringing, education"` / `ru:"воспитание"`.
2. **`L-GHEHEZYRYN` (`гъэхьэзырын`, `verb`, `"Hazırlamak"`):** `READY` → **`PREPARE`**.
3. **`L-YAKHUEUGUESHYN` (`яхуэугуэшын`, `verb`, `"üleştirmek"`):** `DELIVER` → **`DISTRIBUTE`** (`en: "distribute, share among"`).
4. **`L-F1YGENSHE` (`фӀыгъэншэ`, `adj`, `"yararsız"`):** `IN_VAIN` → **`USELESS`**.

---

## 4. Eklenen Yeni Tek Sözcüklü İngilizce Aktif Kavramlar (`10`)

`concepts.json`: `17.986 → 17.996` (`KEROSENE`, `MASK`, `PIPELINE`, `POWERPLANT`, `TORAH`, `GLASSY`, `GLASSCUTTER`, `FARMHAND`, `CHEMIST`, `BRAKE`). Her birinin `>= 1` aktif `Lexeme` bağlantısı doğrulanmıştır (`0` yetim kavram).

---

## 5. Mimari Koruma ve Önbellek Eşitlemesi

- `etymologyType`, `donorLanguage`, `dialect` ve `crossDialectEquivalents` alanlarına dokunulmadı.
- `sync-morphology-caches.ts --apply --step=all`: `families.json` (`70`), `word_families.json` (`70` — ADR-GOV-018 yetkili yol) ve `roots.json` (`52`) kavram dizinleri sıfır sapmayla eşitlendi.
- UI sayımı (`/kavramlar`, commit `f52bb494`): `uniqueLexemeCount` ile lehçe üyelik toplamları (`ADY` / `KBD` + `Ortak`) birbirinden ayrıldı.

---

## 6. Doğrulamalar ve Değişmezler

- **`npm run validate:data`:** **49/49 PASS** (`Yetim concept: 0`, `Kirik conceptId: 0`, `ADR-GOV-018: 0`, `Kanonik JSON yasakli frekans alani: 0`)
- **`npx tsc --noEmit`:** **0 hata**
- **Hedefli Vitest (`11` dosya):** `10/11` tek koşuda + zaman aşımı alan `ConceptLetterGraphIntegrity.test.ts` izole koşuda **3/3 PASS** (`11/11`, **83/83 PASS**)
- **`npm run test:cert`:** **23/23 dosya, 103/103 PASS**
- **`npm run build`:** **63/63 PASS**
- **Değişmezler:** `41.722` Lexeme, `4.674` Root, `7.952` WordFamily, `6.535` Keşokov tanımı, `17.996` aktif kavram, `L-SHE` korundu, `65` görev-dışı çalışma ağacı öğesi korundu.
- **Yedekler:** `storage/curation_concept_001/backups/` (gitignored).
- **Bellek:** Sistem `%46.7`, Antigravity `1.08 GB` (`0` uyarı/durdurma).
- **RECAP & KARAR:** `102` (6 kavram) + `78` (`derived`) kaydın tamamı denetlendi; `80` doğrulanmış kavram/POS/çeviri düzeltmesi ve UI tekil sayım ayrımı sıfır yetim/kırık referansla teslim edildi. **TAMAMLANDI / KAPATILDI.**
