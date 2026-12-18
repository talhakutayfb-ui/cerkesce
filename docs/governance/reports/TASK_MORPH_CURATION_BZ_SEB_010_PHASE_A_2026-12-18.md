# TASK-MORPH-CURATION-BZ-SEB-010 (Faz A) Raporu

- **Tarih:** 2026-12-18
- **Görev ID:** `TASK-MORPH-CURATION-BZ-SEB-010` (Faz A ONLY)
- **Başlangıç Referansı:** `f6f0efca` (`HEAD = origin/main`)
- **Uygulama Betiği ve Yedekler:**
  - `storage/morph_curation_bz_seb_010/apply_phase_a.py`
  - `storage/morph_curation_bz_seb_010/phase_a_applied_log.json`
  - `storage/morph_curation_bz_seb_010/backups/` (`lexemes.json`, `roots.json`, `families.json`)

---

## 1. Kapsam ve Korunan Sınırlar

- Yalnızca Baş Mimar onaylı **Faz A (`12` Lexeme)** uygulandı; Faz B (`R-BZ` / `R-BZE` 247 kayıtlık geniş temizlik: `57` sıfır-`бз` kirlilik, `39` homonim) beklemeye bırakıldı.
- **Korunan Alanlar:** `meaning`, `translations`, `explanations`, `senses`, `form`, `dialect`, `pos`, `partOfSpeech`, `L-SHE` karantinası.
- **Sayımlar Korundu:** `42.157` Lexeme · `4.674` Root · `7.952` Family/WordFamily (`0` yeni kök/WF, `0` boş aile).
- **ADR-GOV-018 Uyumu:** `word_families.json` doğrudan düzenlenmedi; yalnızca `npx tsx scripts/sync-morphology-caches.ts --apply --step=all` (`syncWordFamiliesFromLexemes`) ile eşitlendi.

---

## 2. Uygulanan 12 Kayıt (Önce / Sonra)

### A. `R-SEB` / `R-SEB_2` Ayrışması ve `сэбэп` Etimoloji Hizalaması (`9` kayıt)

| ID | Biçim | Önce | Sonra | Gerekçe |
|---|---|---|---|---|
| `L-KBD-04185` | сэбэуэн | `R-SEB` / `WF-SEB` | `R-SEB_2` / `WF-SEB_2`, `rootIds: ["R-SEB_2", "R-U"]` | Yerli `сэб` ("toz") + `уэн` ("vurmak") |
| `L-ZESEBEUEN` | зэсэбэуэн | `R-SEB` / `WF-SEB` | `R-SEB_2` / `WF-SEB_2`, `rootIds: ["R-SEB_2", "R-U"]` | Yerli `сэб` ("toz") + `уэн` |
| `L-ESEBEUEN` | есэбэуэн | `R-SEB` / `WF-SEB` | `R-SEB_2` / `WF-SEB_2`, `rootIds: ["R-SEB_2", "R-U"]` | Yerli `сэб` ("toz") + `уэн` |
| `L-XUEMYSEBEP` | хуэмысэбэп | `R-PE` / `WF-PE` | `R-SEB` / `WF-SEB`, `rootIds: ["R-SEB"]` | Arapça `сэбэп` türevi (`derived`) |
| `L-XUEMYSEBEPYZH` | хуэмысэбэпыж | `R-PE` / `WF-PE` | `R-SEB` / `WF-SEB`, `rootIds: ["R-SEB"]` | Arapça `сэбэп` türevi (`derived`) |
| `L-KEEGHESEBYN` | къэгъэсэбын | `R-SEB_2` / `WF-SEB_2`, `native` | `R-SEB` / `WF-SEB`, `etymologyType: "derived"` | `къэгъэсэбэпын` türevi varyantı |
| `L-KEEGHESEBYNYGHE` | къэгъэсэбыныгъэ | `etymologyType: "native"` | `etymologyType: "derived"` (`R-SEB` / `WF-KEEGHESEBY` korundu) | Ödünç kökten türetilmiş |
| `L-AUTO-01432` | къэгъэцэбэпын | `etymologyType: "native"` | `etymologyType: "derived"` (`R-SEB` / `WF-QEGHETSEBEPYN` korundu) | Ödünç kökten türetilmiş |
| `L-GISHEV-310` | пскӀэ | `R-SEB` / `WF-SEB` | Kök/aile bağı kaldırıldı (`rootId`/`rootIds`/`wordFamilyId` yok) | Yalnızca anlamca ADY eş anlamlısı; morfolojik bağ yok |

### B. `бзитӀ` / `ӀуитӀбзитӀ` Ailesi ve Kavram Onarımı (`3` kayıt)

| ID | Biçim | Önce | Sonra | Gerekçe |
|---|---|---|---|---|
| `L-BZIT-SHCHHIT-YGHE` | бзитӀщхьитӀыгъэ | `R-BZ` / `WF-BZ` | `R-BZE` / `WF-BZE` (`root: "бзэ"`, `rootIds: ["R-BZE", "R-SHCHH", "R-TIY"]`) | `бзэ` ("dil") kökü |
| `L-BZIT-SHCHHIT` | бзитӀщхьитӀ | `R-BZ` / `WF-BZ` | `R-BZE` / `WF-BZE` (`root: "бзэ"`, `rootIds: ["R-BZE", "R-SHCHH", "R-TIY"]`) | `бзэ` ("dil") kökü |
| `L-UIT-BZIT` | ӀуитӀбзитӀ | `R-LHE` / `WF-LHE`, `conceptId: "TWO"` | `R-BZE` / `WF-BZE` (`root: "бзэ"`), `conceptId: "TWO_FACED"` | `ӀуитӀбзитӀыгъэ` / `бзитӀщхьитӀ` ile aynı kök ve kavram ("ikiyüzlü kimse") |

---

## 3. Önbellek Eşitleme ve Doğrulama Kapıları

- **Önbellek Senkronu (`npx tsx scripts/sync-morphology-caches.ts --apply --step=all`):** Tam olarak 6 kök (`R-SEB: 25→24`, `R-SEB_2: 2→4`, `R-PE: 348→346`, `R-BZ: 42→40`, `R-BZE: 204→207`, `R-LHE: 1029→1028`) ve 6 aile (`WF-SEB: 20→19`, `WF-SEB_2: 2→4`, `WF-PE: 600→598`, `WF-BZ: 23→21`, `WF-BZE: 74→77`, `WF-LHE: 968→967`) eşitlendi (`forbiddenFrequencyFieldsRemaining: 0`).
- **`npm run validate:data`:** **49/49 PASS** (`TUM KONTROLLER GECTI`, `0` hata, `0` ADR-GOV-018 ihlali).
- **`npx tsc --noEmit`:** **0 hata**.
- **Hedefli Vitest (6 dosya, yeni Test #6 dahil):** **6/6 dosya, 58/58 test PASS** (`src/tests/MorphCacheIntegrity.test.ts` Test #6 eklendi).
- **`npm run test:cert`:** **23/23 dosya, 103/103 PASS**.
- **`npm run build`:** **63/63 PASS**.
