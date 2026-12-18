# TASK-MORPH-AUDIT-BZ-SEB-009 — `R-BZ / R-BZE` ve `R-SEB / R-SEB_2` Morfolojik İlişki Denetimi

- **Tarih:** 2026-12-18
- **Görev ID:** `TASK-MORPH-AUDIT-BZ-SEB-009`
- **Mod:** `STRICT READ-ONLY / SOURCE-BACKED MORPHOLOGICAL AUDIT` (kanonik JSON değiştirilmedi, önbellek eşitlemesi yeniden açılmadı)
- **Git Referansı:** `HEAD = origin/main = 9438385b` (`42.157` Lexeme · `4.674` Root · `7.952` Family/WF)
- **Çıktılar:**
  - `storage/morph_audit_bz_seb_009/audit_bz_seb.py`
  - `storage/morph_audit_bz_seb_009/seb_audit_29.csv` (`29` kayıt)
  - `storage/morph_audit_bz_seb_009/bz_bze_audit_247.csv` (`247` kayıt)
  - `storage/morph_audit_bz_seb_009/morph_audit_bz_seb_009_summary.json`

---

## 1. Kök Üstveri Çakışmaları (`roots.json`)

| Kök ID | `form` | `meaning` | Lexeme | Varsayılan WF | Gerçek Durum |
|---|---|---|---:|---|---|
| `R-BZ` | `бзэ` | `null` | **42** | `WF-BZ` | `R-BZE` ile birebir aynı `form: "бзэ"` çarpışması taşıyor; ağırlıkla `бз(ы)-` ("kesmek/biçmek/terzilik") + karışmış `бзэ` ("dil") kayıtları |
| `R-BZE` | `бзэ` | `null` | **204** | `WF-BZE` | Çekirdek `бзэ` ("dil/konuşma") kökü; ancak içinde 56+ sıfır-`бз` kirlilik (`WF-BZA`, `WF-BZE-BLADE`, `WF-IKI`) ve 5 ayrı homonim kök birikmiş |
| `R-BZY` | `бзы` | `null` | **41** | `WF-BZY` | Ayrı `бзы` ("kesmek/biçmek") kökü; `R-BZ` içindeki 24 kesme/terzilik kaydıyla aynı morfem |
| `R-SEB` | `сэбэп` | `fayda, yarar` | **25** | `WF-SEB` | Arapça *sabab* ödünç kökü ve türevleri + 3 yabancı yerli `сэб+уэн` ("toz silkelemek") + 1 ADY eş anlamlısı (`пскӀэ`) |
| `R-SEB_2` | `сэб` | `null` | **2** | `WF-SEB_2` | Yerli `сэб` ("toz") kökü (`L-WIKT-KBD-28832` `къесэбэуэн`) + yanlış bağlanmış `L-KEEGHESEBYN` (`къэгъэсэбын`) |

---

## 2. `R-SEB` + `R-SEB_2` + Dış `сэбэп` Kayıtları (`29` Kayıt)

| Sınıf | Kayıt | Kimlikler / Özet | Önerilen Morfolojik Karar |
|---|---:|---|---|
| `SEB_CORE_VALID` | **16** | `L-SEBEP` (`borrowed/ar`) + 15 düzenli `derived` üye (`WF-SEB`) | Korunur |
| `SEB_FRAGMENTED_WF` | **5** | `L-SEBEPYNAGHE` (`WF-SEBEP`), `L-KEAGHESEBEPA` (`WF-KEAGHESEBEP`), `L-KEEGHESEBEPK-ERE` (`WF-KEEGHESEBEPK_ER`), `L-KEEGHESEBYNYGHE` (`WF-KEEGHESEBY`, `native`), `L-AUTO-01432` (`къэгъэцэбэпын`, `WF-QEGHETSEBEPYN`, `native`) | `WF-SEB`'de birleştir; `native → derived` düzelt (`2` kayıt) |
| `SEB_STRAY_EXTERNAL` | **3** | `L-XUEMYSEBEP`, `L-XUEMYSEBEPYZH` (`R-PE / WF-PE` altında); `L-KEEGHESEBYN` (`R-SEB_2 / WF-SEB_2`, `native` altında) | Üçünü de `R-SEB / WF-SEB`'e al (`L-KEEGHESEBYN`: `native → derived`) |
| `SEB_INTRUDER_DUST_SEBEUEN` | **3** | `L-KBD-04185` (`сэбэуэн`), `L-ZESEBEUEN` (`зэсэбэуэн`), `L-ESEBEUEN` (`есэбэуэн`) | Yerli `сэб` ("toz") köküne (`R-SEB_2 / WF-SEB_2`) taşı (`L-WIKT-KBD-28832` yanına) |
| `SEB_INTRUDER_SYNONYM_NO_MORPH` | **1** | `L-GISHEV-310` (`пскӀэ`, ADY) | Morfolojik bağ yok; `R-SEB`'den ayır |
| `SEB2_CORE_VALID` | **1** | `L-WIKT-KBD-28832` (`къесэбэуэн`) | `R-SEB_2`'de korunur |

---

## 3. `R-BZ` (`42`) + `R-BZE` (`204`) + `L-UIT-BZIT` (`1`) = `247` Kayıt

### A. `бзитӀ` / `ӀуитӀбзитӀ` 5 Üyeli Aile Durumu
- `L-WIKT-KBD-28226` (`ӀуитӀбзитӀыгъэ`, `DUPLICITY`) → `R-BZE / WF-BZE` (doğru)
- `L-WIKT-KBD-30921` (`бзитӀщхьитӀын`, `BE_TWO_FACED`) → `R-BZE / WF-BZE` (doğru)
- `L-BZIT-SHCHHIT-YGHE` (`бзитӀщхьитӀыгъэ`, `DUPLICITY`) → **`R-BZ / WF-BZ` içinde kalmış**
- `L-BZIT-SHCHHIT` (`бзитӀщхьитӀ`, `TWO_FACED`) → **`R-BZ / WF-BZ` içinde kalmış**
- `L-UIT-BZIT` (`ӀуитӀбзитӀ`, "ikiyüzlü kimse") → **`R-LHE / WF-LHE` ve `conceptId: "TWO"` içinde kalmış** (`TWO_FACED` olmalı)

### B. Tam Sınıflandırma (`247` Kayıt)

| Kök | Sınıf | Kayıt | Açıklama / Örnekler |
|---|---|---:|---|
| `R-BZ` | `BZ_CUT_CARVE_TAILOR` | **24** | Gerçek kesme/oyma/terzilik kökü (`марыбз`, `фӀэбз`, `хуэбзын`, `бзакӀуэ`, `дэрбзэрын`, `фабзэн`, `дэбзыкӀ`) |
| `R-BZ` | `BZ_TONGUE_LANGUAGE` | **12** | Dil/konuşma (`бзитӀщхьитӀ`, `бзитӀщхьитӀыгъэ`, `бзагуэ`, `бзагуэбзэ`, `французыбзэ`, `нэмыцэбзэ`, `бзэгуцэ`, `зэбзэгъу`) → `R-BZE` adayı |
| `R-BZ` | `BZ_OTHER_HOMONYM_OR_INTRUDER` | **6** | Farklı homonimler (`бзэпс` yay kirişi, `шабзауэ` okçu, `мыхъумыбз` dişi `-бзы`, `ныбз`, `нэщӀыбзэ`, `бзагуалъэ`) |
| `R-BZE` | `BZE_TRUE_TONGUE_LANGUAGE` | **108** | Çekirdek `бзэ` ("dil/konuşma/ağıt/yaltaklanma") üyeleri (`бзэ`, `бзэгу`, `убзэн`, `гъыбзэ`, `бгыбзэ`, `*-бзэ` diller) |
| `R-BZE` | `BZE_NON_BZ_POLLUTION` | **57** | Biçiminde hiç `бз` morfemi olmayan kayıtlar (`урыс`, `адыгэ`, `сыбыр`, `дэращ`, `тебэ`, `Ӏурыжын`, `сагъындакъ`, `Ӏащэ`, `фочзэгуэт`, `алюмин`, `бдзэху`) |
| `R-BZE` | `BZE_HOMONYM_VANISH_BZEX` | **9** | "Kaybolmak/gizlemek" (`бзэхын`, `гъэбзэхын`) → mevcut `R-BZEX` kökü |
| `R-BZE` | `BZE_CHIRP_SWEET_SPEECH` | **9** | "Cıvıldamak/tatlı konuşmak" (`бзэрабзэ`, `къебзэрэбзэн`) |
| `R-BZE` | `BZE_HOMONYM_MISCHIEF_BZAJ` | **7** | "Yaramaz/kötü" (`бзэджагъэ`, `бзэджэн`) → mevcut `R-BZAJ` kökü |
| `R-BZE` | `BZE_HOMONYM_CUT_BLADE` | **6** | Kesme/bıçak (`ябзын`, `тебзэ`, `къебзэкӀын`, `зэӀубзэн`) → `R-BZ / R-BZY` adayı |
| `R-BZE` | `BZE_HOMONYM_CLEAN_KEEBZE` | **4** | "Temiz/arı" (`къэбзэ`, `гъэкъэбзэн`) — ayrı kök |
| `R-BZE` | `BZE_HOMONYM_LAW_XEBZE` | **2** | "Görenek/yasa" (`хэбзэнчъэ`) — ayrı kök |
| `R-BZE` | `BZE_INTENSIFIER_SUFFIX` | **2** | Pekiştirme `-бзэ` (`хуэдабзэу`, `изыбзэ`) |
| `R-LHE` | `EXTERNAL_BZIT_STRAY` | **1** | `L-UIT-BZIT` (`ӀуитӀбзитӀ`, `TWO → TWO_FACED`, `R-LHE → R-BZE`) |

---

## 4. Doğrulama ve Baş Mimar Uygulama Önerisi

- **Salt-okunur kanıt:** `public/data/linguistic/` tamamen temiz; `npm run validate:data` **49/49 PASS**.
- **Baş Mimar onayına sunulan fazlı uygulama planı (her uygulama sonrası otomatik `sync-morphology-caches.ts` tek adım koşulur):**
  1. **Faz A (En küçük, en temiz kazanç — `14` kayıt):** `R-SEB / R-SEB_2` ayrışması (`12` kayıt + `пскӀэ` + 5 parçalı WF birleşimi) ve `бзитӀ` ailesinin birleştirilmesi (`L-BZIT-SHCHHIT-YGHE`, `L-BZIT-SHCHHIT` → `R-BZE`; `L-UIT-BZIT` → `R-BZE` + `TWO_FACED`).
  2. **Faz B (`R-BZ` / `R-BZE` dil-kesme ayrımı — `18` kayıt):** `R-BZ`'deki 12 dil kaydını `R-BZE`'ye, `R-BZE`'deki 6 kesme kaydını `R-BZ`/`R-BZY`'ye taşı; `R-BZ` üstveri `meaning`'ini `"biçmek, kesmek"` olarak netleştir.
  3. **Faz C (`R-BZE` kirlilik ve homonim ayrıştırması — `80+` kayıt):** `BZE_NON_BZ_POLLUTION` (`57` sıfır-`бз` kayıt) ve `R-BZEX`/`R-BZAJ` homonimlerini ayır.
