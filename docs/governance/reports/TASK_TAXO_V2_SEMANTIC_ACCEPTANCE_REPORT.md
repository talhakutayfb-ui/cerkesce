# TASK_TAXO_V2_SEMANTIC_ACCEPTANCE_REPORT

- **Tarih (UTC):** `2026-12-14T10:58:19Z`
- **Durum:** `ACCEPTED` (Anlamsal Kalite Kabulü Tamamlandı)
- **Canlı Kenar Sayısı:** `415 / 500` (Başlangıç: `468`, Ayıklanan: `53`, Boş kapasite: `85`)
- **Farklı Üst Kavram:** `38`
- **Kanıt Sınıfı Dağılımı:** `E1-claim: 12`, `E1: 118`, `E2: 264`, `E3: 21`

## 1. Uygulanan Anlamsal Kararlar
- **Yeni kenar ekleme donduruldu:** `468 -> 415` netleştirmesi yalnızca mevcut kenarların sıkı `HYPONYM_TO_HYPERNYM` (`is_a`) denetimiyle yapıldı.
- **Ayıklanan 53 Kenar:**
  - `CAT9 & Dalga 3 (12)`: `DRAGON->ANIMAL`, `WORM->INSECT`, `LARVA->INSECT`, `IVORY->MATERIAL`, `BONE->MATERIAL`, `REGRET->EMOTION`, `DISAPPOINTMENT->EMOTION`, `SQUEAMISHNESS->EMOTION`, `WHISTLE->MUSIC`, `COMPETITION->SPORT`, `CONTEST->SPORT`, `HUNTING->SPORT`.
  - `WAVE1 Somut Katman (8)`: `STUDENT->PROFESSION`, `BRIDGE->BUILDING`, `NAIL->TOOL` ve `DAY` altındaki 5 gün-vakti/zaman zarfı (`MORNING`, `EVENING`, `TONIGHT`, `THIS_MORNING`, `YESTERDAY_EVENING`).
  - `WAVE1 Tematik Çağrışım & Çift-Dal Tekrarları (33)`: `COMMERCE` (9), `TRAVEL` (8), `EDUCATION` (5), `NATURE` çift-dal tekrarları (`RAIN`, `SNOW`, `STONE`), `LAW` (2), `MEDIA` (2), `HEALTH` (2), `DISEASE` (`WOUND`), `CULTURE` (`HISTORY`).
- **Mevcut Kavram TR Etiket Düzeltmeleri (4):** `WEATHER` (`hava durumu`), `INSECT` (`böcek`), `NUMBER` (`sayı, numara`), `PURPLE` (`mor`).

## 2. Üst Kavram (Hypernym) Dağılımı (415 Kenar)
| Üst Kavram | Kenar | Üst Kavram | Kenar |
| :--- | :---: | :--- | :---: |
| `ANIMAL` | 38 | `FOOD` | 33 |
| `NUMBER` | 27 | `BIRD` | 21 |
| `FRUIT` | 20 | `EMOTION` | 18 |
| `MATERIAL` | 17 | `CLOTHING` | 16 |
| `PROFESSION` | 16 | `NATURE` | 16 |
| `COLOR` | 15 | `TOOL` | 14 |
| `VEGETABLE` | 13 | `WEATHER` | 13 |
| `BUILDING` | 11 | `INSECT` | 11 |
| `KINSHIP` | 11 | `TREE` | 10 |
| `CREATURE` | 10 | `CULTURE` | 10 |
| `MUSIC` | 10 | `PLANT` | 9 |
| `LITERATURE` | 9 | `DAY` | 8 |
| `MEDIA` | 6 | `WEAPON` | 6 |
| `FAMILY` | 4 | `TIME` | 3 |
| `DISEASE` | 3 | `FLOWER` | 3 |
| `SPORT` | 3 | `TRAVEL` | 2 |
| `EDUCATION` | 2 | `LAW` | 2 |
| `FISH` | 2 | `HEALTH` | 1 |
| `COMMERCE` | 1 | `OCCUPATION` | 1 |

## 3. Doğrulama Kapıları
- `npm run validate:data`: **34/34 PASS**
- `Vitest` (`conceptRegistryCoverage` + `ConceptExplorerService`): **10/10 PASS**
- Yedek dizini: `storage/backups_taxo_semantic_clean_20261214T085040Z`
