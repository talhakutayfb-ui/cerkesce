# TASK-GRAPH-001F Faz 3A - 1.535 Tematik Iliskinin Siniflandirma Sozlesmesi

- **Gorev Kodu:** `TASK-GRAPH-001F-FAZ3A-CONTRACT`
- **Tarih:** 2026-12-13
- **Hazirlayan:** Gemini (Salt-Okunur Mimari Analiz)
- **Onay Makami:** Bas Mimar (Copilot)
- **Canli Veri Kilidi (`public/data/linguistic/lexemes.json`):** `dfd9d2366ca608266df879e6db7cbd4752b801e13b9dd09aef4dd1dcfb822507`
- **Durum:** `CONTRACT DRAFT / DATA WRITE LOCKED`

## 1. Kapsam ve Matematiksel Boluntuleme (1.535 Kenar)

Canli `lexemes.json` uzerindeki **2.186** `relatedConcepts` kenarinin tamami su an `"type": "same_concept_group"` tasimaktadir (`272 SEMANTIC_CONFIRMED` + `379 REVIEW_REQUIRED` + `1.535 THEMATIC_ONLY`). Faz 3A yalnizca **1.535** `THEMATIC_ONLY` kenarini dort ayrik alt-katmana ayirir:

| Alt-Katman | Sayi | Secim Kurali | Sorumlu Faz |
| :--- | :---: | :--- | :--- |
| `FAZ2C2_171_HAVUZU` | **171** | `808` Faz 2B havuzunda olup `637` Faz 2C-1 disinda kalanlar | **Faz 2C-2** (Ertelenir) |
| `ANATOMIK_56` | **56** | `808` disinda ve `kanit.anatomik` dolu olanlar | **Faz 3A-Anatomik** |
| `MORFOLOJIK_KALAN_438` | **438** | `808` disinda ve `kanit.morfolojik` dolu olanlar | **Faz 3A-Morfolojik** |
| `SAF_TEMATIK_870` | **870** | `808` disinda, yalniz tematik alan ortakligi (`846` duz + `24` `antonim=true`) | **Faz 3A-Tematik** |
| **TOPLAM** | **1.535** | Ikişerli ayrik (`pairwise disjoint`) ve tam kapsayici | `171 + 56 + 438 + 870 = 1.535` |

### Dislama Garantileri
- **Faz 1 (`805` `INVALID_SEMANTIC`):** Canli veride 0 kayit; yeniden eklenemez.
- **Faz 2C-1 (`637` `SAFE_EXTRACT`):** Canli veride 0 kayit; Faz 3A listesine giremez.
- **Korunan Kume (`272` `SEMANTIC_CONFIRMED` + `379` `REVIEW_REQUIRED` = `651`):** Dokunulmazdir.

## 2. Karar Kodlari ve Hedef Graf Taksonomisi

| Karar Kodu | Kapsam | Hedef `type` | Eylem |
| :--- | :--- | :--- | :--- |
| `DEFER_FAZ2C2` | `FAZ2C2_171_HAVUZU` (171) | `same_concept_group` (degismez) | Faz 3A disinda birakilir |
| `RETYPE_THEMATIC` | `SAF_TEMATIK_870` (`antonim=false`, 846) | `thematic_group` | Tematik alan ortakligi olarak yeniden tiplenir |
| `RETYPE_ANTONYM` | `SAF_TEMATIK_870` (`antonim=true`, 24) | `antonym` | Karsit anlamli iliski olarak ayrilir |
| `RETYPE_ANATOMICAL` | `ANATOMIK_56` (56) | `anatomical_domain` | Organ/beden alani (`R-NE` vb.) olarak isaretlenir |
| `AUDIT_MORPH_438` | `MORFOLOJIK_KALAN_438` (438) | `morphological_family` veya `EXTRACT` | Kok tutarliligi varsa morfolojiye cikarilir, yoksa `morphological_family` tiplenir |

> **Sema On-Kosulu:** Yeni `type` degerleri canli veriye yazilmadan once `src/types/` ve `scripts/validate-linguistic.mjs` icine Bas Mimar onayiyla eklenmelidir.

## 3. Fail-Closed Kabul Kapilari

1. **Tam Sayim:** `DEFER_FAZ2C2 (171) + RETYPE_THEMATIC (846) + RETYPE_ANTONYM (24) + RETYPE_ANATOMICAL (56) + AUDIT_MORPH_438 (438) == 1.535`.
2. **Belirsiz Kayit Yasagi:** `UNKNOWN` veya bos karar sayisi `== 0`.
3. **Kesisim Yasagi:** Faz 1 (`805`), Faz 2C-1 (`637`), `SEMANTIC_CONFIRMED` (`272`) ve `REVIEW_REQUIRED` (`379`) ile kesisim `== 0`.
4. **SHA-256 Kilidi:** Cikti artefakti `storage/graph_001f_faz0_manifest.json` icindeki `onayliArtefaktlar["3a"]` kaydina kilitlenmeden uygulanamaz.
