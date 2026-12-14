# TASK-TAXO-002O — TAKSONOMİ V2 ÜST KAVRAM ETİKET DÜZELTMESİ VE PİLOT HİYERARŞİ ADAY PAKETİ

**Tarih:** 2026-12-14  
**Kapsam:** Yalnızca 6 bozuk üst-kavram etiketinin canlı düzeltmesi + salt-okunur 81 kenarlı Taksonomi V2 pilot aday paketinin üretimi ve V1–V6 doğrulaması (`commit/push` yapılmadı).  
**Kanıt Sözleşmesi:** `docs/governance/reports/TASK_TAXO_002N_HIERARCHY_EVIDENCE_CONTRACT.md` (K8 Kapısı)

---

## 1. Alınan Yedekler

Canlı dosya düzenlemesi öncesinde her iki dosya `storage/` altına yedeklendi:
- `storage/backups_taxo_002o_20261214/concepts.json` (`2.495.430` bayt)
- `storage/backups_taxo_002o_20261214/concept-tr.json` (`689.499` bayt)

---

## 2. Canlı Veride Düzeltilen 6 Üst Kavram Etiketi (`concepts.json` + `concept-tr.json`)

Taksonomi V2 hiyerarşisinde üst-kavram (parent) düğümü olarak kullanılacak 6 kayıttaki bozuk/hatalı Türkçe etiketler ve eksik İngilizce etiketler atomik olarak düzeltildi (`status: "active"` ve diğer tüm kayıtlar korundu):

| Concept ID | Eski `tr` | Yeni `tr` | Yeni `en` | Gerekçe (Canlı Lexeme Kanıtı) |
|---|---|---|---|---|
| **`DAY`** | `bayram` | **`gün, gündüz`** | `day` | `L-MAKHUE` (`махуэ`), `L-MAFE` (`мафэ`) |
| **`FLOWER`** | `mayıs` | **`çiçek`** | `flower` | `L-GHEGHA` (`гъэгъа`), `L-NAKYGHE` (`накъыгъэ`), `L-IRIS` |
| **`FRUIT`** | `meyve"` | **`meyve`** | `fruit` | Sonda kalan bozuk tırnak (`"`) temizlendi (`L-PKHESHCHHEMYSHCHHE`) |
| **`HEALTH`** | `dua` | **`sağlık, esenlik`** | `health` | `L-KHUEKHUEN` (`саулыкъ/esenlik`), `L-SANATORIY` (*sağlık yurdu*) |
| **`KINSHIP`** | `berzah` | **`akrabalık, hısımlık`** | `kinship` | `L-UNEKUESHYGE` (*evlilik yoluyla kurulan dünürlük ve hısımlık*) |
| **`OCCUPATION`** | `zhy tax collector` | **`meslek, uğraşı`** | `occupation` | `L-UZELEZHYR` (*meşguliyet, iş, meslek*), `L-EPESHCHESHCH` (*uğraşı*) |

---

## 3. Pilot Hiyerarşi Aday Paketi (`storage/taxonomy_v2_pilot_candidates.json`)

Öncelik 1 (**MEB 2012**) ve Öncelik 2 (**10 CAT**) havuzlarından homonim tuzakları ayıklanarak **81** yüksek güvenli aday kenar üretildi (canlı `relatedConcepts` veya hiyerarşi dosyalarına henüz yazılmadı):

### 3.1. Dağılım Özeti
- **Toplam Kenar:** **`81`**
- **İlişki Türleri:** `HYPONYM` (`is_a`): **`68`** · `PART_OF` (`part_of`): **`13`**
- **Öncelik / Kaynak Dağılımı:**
  - `Priority1_MEB_2012`: `7` (`CHICKEN → BIRD`, `GRAPE → FRUIT`, `DAY → TIME`, `FIRST/SECOND_ORDINAL/THIRD/FIFTH → NUMBER`)
  - `Priority2_CAT_Flora`: `17` (`TREE/VEGETABLE/FRUIT/FLOWER → PLANT`, 9 ağaç → `TREE`, 3 sebze → `VEGETABLE`, `HAZELNUT → FRUIT`)
  - `Priority2_CAT_Anatomy`: `13` (10 organ → `BODY`, `EYEBROW`/`EYELASH → EYE`, `JAW → FACE`)
  - `Priority2_CAT_Animal`: `12` (`BIRD`/`FISH` + 10 memeli → `ANIMAL`)
  - `Priority2_CAT_Color`: `11` (11 renk → `COLOR`)
  - `Priority2_CAT_Time`: `10` (`MONTH`/`SEASON → TIME`, 8 gün/vakit kavramı → `DAY`)
  - `Priority2_CAT_Number`: `7` (`ONE`/`TWO`/`THREE`/`FIVE`/`SEVEN`/`THOUSAND`/`MILLION → NUMBER`)
  - `Priority2_CAT_Family`: `4` (`SON`/`HUSBAND_BROTHER`/`HUSBAND_SISTER`/`IN_LAWS → FAMILY`)

### 3.2. Dışlanan Homonim Tuzakları (Kör Eşleştirmeden Korundu)
`TASK_TAXO_002_CAT_MATCHES.csv` içinde görünen ancak anlamları farklı olan şu yanlış CAT eşleşmeleri pilota **ALINMADI**:
- `CAT.Anatomy`: `ARMY` (*Ordu*, `tooth` yanlışı), `WING` (*omuz* yerine kanat/omuz karmaşası)
- `CAT.Number`: `SEA` (*deniz*, *6* `хы` homonimi), `SURFACE` (*yüzey*, *9* `бгъу` homonimi), `FAT` (*yağ*, *100* `щэ` homonimi), `SUITOR` (*talip*)
- `CAT.Flora`: `WE` (*biz*, *nut* yanlışı)
- `CAT.Color`: `BURROW` (*oyuk*)
- `CAT.Family`: `DEEP_RAVINE`, `VERBAL_PREFIX`, `LEADER`, `PRINCESS`

### 3.3. `TASK_TAXO_002N` Mekanik Kapı Doğrulaması (V1–V6)
- `V1_invalidTargets`: **`0`** (tüm kaynak ve hedefler `concepts.json` `17.988` registry içinde)
- `V2_selfLinks`: **`0`** · `V2_duplicates`: **`0`**
- `V3_cycles` (DFS DAG kontrolü): **`0`**
- `V4_typeConflicts` (aynı çiftte `is_a` + `part_of`): **`0`**
- `V5_singleDirection`: Tek yönlü kanonik (`HYPONYM` / `PART_OF`)
- `V6_missingEvidence`: **`0`** (tüm kenarlarda `E2`/`E3` kanıt ve gerekçe mevcut)

---

## 4. Canlı Doğrulama Kapıları (Düzenleme Sonrası)

| Kontrol | Sonuç | Durum |
|---|---|---|
| `npm run validate:data` | **34/34 PASS** (`Taksonomi V2` 5 kontrol dahil `0` hata; `11.050` EN dolu) | ✅ PASS |
| `npx vitest run src/tests/conceptRegistryCoverage.test.ts` | **3/3 PASS** (`0` mükerrer, `0` boş TR, `0` yetim) | ✅ PASS |
| Git durumu | Commit / push yapılmadı (`storage/` yedek + aday JSON korundu) | ✅ Temkinli |
