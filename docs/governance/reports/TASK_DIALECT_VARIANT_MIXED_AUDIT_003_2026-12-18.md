# TASK-DIALECT-VARIANT-MIXED-AUDIT-003 — Kalan Karma dialectVariants.adyghe Kayıtlarının Kaynaklı Denetimi

- **Tarih:** 2026-12-18
- **Görev ID:** `TASK-DIALECT-VARIANT-MIXED-AUDIT-003`
- **Mod:** `STRICT READ-ONLY / SOURCE-BACKED AUDIT`
- **Doğrulanan Git Referansı:** `HEAD = origin/main = 4bd4f832` (`42.157` Lexeme, `4.674` Root)
- **Denetim Betiği ve Çıktılar:**
  - `storage/dialect_variant_mixed_audit_003/audit_mixed_variants.py`
  - `storage/dialect_variant_mixed_audit_003/mixed_audit_003_full.csv` (`7.227` satır)
  - `storage/dialect_variant_mixed_audit_003/mixed_audit_003_contradicted.csv` (`335` kaynak çelişkili satır)
  - `storage/dialect_variant_mixed_audit_003/mixed_audit_003_summary.json`

---

## 1. Yönetici Özeti ve Kapsam

`TASK-DIALECT-VARIANT-CANONICAL-CLEANUP-002` sonrasında kanonik `KBD` kayıtlarında korunan **7.227** `dialectVariants.adyghe != form` girdisinin tamamı (`1.744` kesin bozuk kaydın ardından kalan havuz); 8 Adıgece kaynak sözlük (`69.512` benzersiz tanıklı biçim), `lexemes.json` doğrudan `ADY` maddeleri, `HUVAJ_ADY_TO_KBD / HUVAJ_KBD_TO_ADY` (`4.679` KBD başlığı) ve `dialectConverter.ts` (`EXACT / REV`) referansları ile çapraz doğrulanmıştır.

### Genel Kanıt Dağılımı (`7.227` Kalan `KBD` Kaydı)

| Kanıt Katmanı | Kayıt Sayısı | Oran | Karar |
|---|---:|---:|---|
| `KEEP_HUVAJ_OR_VERIFIED_PAIR` (Huvaj / `crossDialectEquivalents` / `dialectConverter` EXACT eşleşmesi) | **1.213** | %16,8 | Kesin korunur |
| `KEEP_ADY_ATTESTED` (8 ADY sözlükte veya doğrudan `ADY` lexemelerde tanıklı) | **630** | %8,7 | Kesin korunur |
| `UNATTESTED_PLAUSIBLE` (Kaynakta yok; doğrudan karşıt kanıt da yok) | **5.049** | %69,9 | Otomatik silinmez; korunur |
| `CONTRADICTED_BY_HUVAJ` (Huvaj sözlüğünde farklı ADY karşılığı mevcut) | **14** | %0,2 | Kaynaklı düzeltme/kaldırma adayı |
| `CONTRADICTED_BY_ADY_DICT` (Minimal çift alternatifi ADY sözlüklerde tanıklı) | **321** | %4,4 | Kaynaklı düzeltme/kaldırma adayı |
| **Toplam Denetlenen** | **7.227** | **%100,0** | (`1.843` kaynak doğrulamalı + `335` kaynak çelişkili + `5.049` olası) |

---

## 2. Dört Öncelikli Karma Grup + M5 Örtüşme ve Ayrışma Matrisi

### Grup Bazlı Dağılım (`M1–M4` Ayrık Birleşim = **2.209** Tekil Kayıt)

- `M1 + M2` örtüşmesi: **69** kayıt
- `M2 + M4` örtüşmesi: **2** kayıt
- `M2 + M3` örtüşmesi: **2** kayıt
- `M1–M4` dışı kalan `M5_OTHER_UNATTESTED`: **5.018** tekil kayıt (`2.209 + 5.018 = 7.227`)

| Grup | Toplam | `KEEP_HUVAJ` | `KEEP_ADY` | `UNATTESTED_PLAUSIBLE` | `CONTRADICTED_HUVAJ` | `CONTRADICTED_ADY_DICT` |
|---|---:|---:|---:|---:|---:|---:|
| `M1: -жын -> -чъын` | **452** | 3 | 11 | 409 (`366` `-чъын` sonlu reversive inceleme adayı) | 0 | **29** |
| `M2: щӀ -> чӀ` | **1.784** | 49 | 43 | 1.533 | **4** | **155** |
| `M3: фэ- -> шъо-` | **34** | 5 | 7 | 18 | 0 | **4** |
| `M4: ауэ -> ао` | **12** | 2 | 0 | 10 | 0 | 0 |
| `M5: Diğer KBD->ADY kaymaları` | **5.018** | 1.155 | 570 | 3.148 | **10** | **135** |

### M5 Alt Kırılımı (`5.018` Kayıt)

| M5 Ses/Yazım Kayma Sınıfı | `KEEP_HUVAJ` | `KEEP_ADY` | `UNATTESTED_PLAUSIBLE` | `CONTRADICTED_HUVAJ` | `CONTRADICTED_ADY_DICT` | Toplam |
|---|---:|---:|---:|---:|---:|---:|
| `M5_SHCH_TO_SHW` (`щ -> шъ`) | 72 | 54 | 918 | 7 | 67 | **1.118** |
| `M5_UE_TO_O` (`уэ -> о`) | 187 | 149 | 796 | 1 | 27 | **1.160** |
| `M5_ZH1_TO_ZHW` (`жь -> жъ`) | 14 | 30 | 508 | 0 | 29 | **581** |
| `M5_XU_TO_F` (`ху -> ф`) | 94 | 33 | 417 | 2 | 12 | **558** |
| `M5_F1_TO_SH1` (`фӀ -> шӀ`) | 59 | 31 | 183 | 0 | 0 | **273** |
| `M5_F_TO_SHWU_SHWO` (`ф -> шъу/шъо`) | 27 | 7 | 9 | 0 | 0 | **43** |
| `M5_ZH_TO_CHW_OR_ZHW` (`ж -> чъ/жъ`) | 15 | 10 | 13 | 0 | 0 | **38** |
| `M5_V_TO_ZHWU_ZHWO` (`в -> жъу/жъо`) | 16 | 1 | 9 | 0 | 0 | **26** |
| `M5_KXH_TO_Q` (`кхъ -> къ`) | 7 | 1 | 1 | 0 | 0 | **9** |
| `M5_OTHER_SHIFT` (diğer/karma) | 664 | 254 | 294 | 0 | 0 | **1.212** |

---

## 3. Somut Kanıt Örnekleri

### A. Mutlaka Korunan Huvaj ve ADY Sözlük Eşleşmeleri
- `M1`: `L-KBD-04548` (`фӀэгъэжын -> шӀогъэчъын`, Huvaj + `5` ADY sözlük), `L-WIKT-KBD-33413` (`щӀэгъэжын -> чӀэгъэчъын`, Huvaj + `3` ADY sözlük), `L-KBD-00030` (`Ӏужын -> Ӏучъын`, `2` ADY sözlük).
- `M2`: `L-SH1E` (`щӀэ -> чӀэ`, `8` ADY sözlük), `L-KBD-03982` (`пщӀын -> пчӀын`, `5` ADY sözlük), `L-KBD-05304` (`щӀэнэн -> чӀэнэн`, `5` ADY sözlük).
- `M3`: `L-FE` (`фэ -> шъо`, Huvaj + `8` ADY sözlük), `L-FEGHETEDZH` (`фэгъэтэдж -> шъогъэтэдж`, `6` ADY sözlük), `L-WIKT-KBD-28006` (`фэрыщӀыгъэ -> шъорышӀыгъ`, Huvaj + `3` ADY sözlük).
- `M4`: `L-GUAUE` (`гуауэ -> гуао`, Huvaj + `2` ADY sözlük), `L-EUELHAUE` (`Ӏэуэлъауэ -> Ӏаолъау`, Huvaj + `1` ADY sözlük).

### B. Kaynakla Çelişen Hatalı Varyant Örnekleri (`335` Kayıt)
- **`M1` `-жын -> -чъын` yerine reversive `-жьын` (`29` kayıt):**
  `L-KBD-00014` (`ӀугъэкӀыжын -> ӀугъэкӀычъын`, ADY sözlüklerde `ӀугъэкӀыжьын`), `L-KBD-00707` (`гъуэтыжын -> гъотычъын`, gerçek `гъотыжьын`), `L-KBD-01038` (`дэкӀыжын -> дэкӀычъын`, gerçek `дэкӀыжьын`).
- **`M2` `щӀ -> чӀ` yerine `шӀ` veya `кӀ` / Huvaj farklılığı (`159` kayıt):**
  `L-ISHCH-YN` (`ищӀын -> ичӀын`, gerçek `ишӀын`), `L-ESHCH-EN` (`ещӀэн -> ечӀэн`, gerçek `ешӀэн`), `L-KBD-00057` (`ӀунщӀэн -> ӀунчӀэн`, gerçek `ӀункӀэн`), `L-KBD-05161` (`щӀыӀуб -> чӀыӀуб`, Huvaj `шӀумбыякъ`).
- **`M3` `фэ- -> шъо-` aşırı dönüşüm (`4` kayıt):**
  `L-KBD-04636` (`фэн -> шъон`, gerçek `шъун`), `L-KBD-04638` (`фэрэзэн -> шъорэзэн`, ADY `фэрэзэн`), `L-FEPS` (`фэпс -> шъопс`, ADY `фэпс`).
- **`M5` Huvaj / ADY çelişkileri (`145` kayıt):**
  `L-SHHYEGUBZHE` (`щхьэгъубжэ -> шъхьэгъубжэ`, ADY sözlüklerde `щхьэгъубжэ`), `L-GUZHEY` (`гужьей -> гужъей`, ADY `гужьей`), `L-KBD-05040` (`шхупцӀатэ -> шфпцӀатэ`, Huvaj `шхыухадзэ`), `L-PSHCH1AMP1EDELH` (`пщӀампӀэдэлъ -> пшъӀампӀэдэлъ`, Huvaj `пкӀэмпӀэдэлъ`).

---

## 4. Baş Mimara Öneri ve Sıradaki Adım

1. **Kesin Korumalı Küme:** `1.213` Huvaj/doğrulanmış çift + `630` ADY sözlük tanıklıklı + `5.049` olası (toplam `6.892` kayıt) otomatik silmeye kapalı tutulur (`409` `M1` içindeki `366` `-чъын` fiili yalnızca morfolojik inceleme kuyruğu olarak işaretlenmiştir).
2. **İsteğe Bağlı Kontrollü Mikro-Temizlik:** Yalnızca `335` kaynak çelişkili kayıt (`mixed_audit_003_contradicted.csv`) iki alt gruba ayrılarak (`14` Huvaj çelişkisi + `321` minimal çift çelişkisi) kaynakla birebir doğrulandıktan sonra kaldırılabilir veya kaynak karşılığıyla değiştirilebilir.
3. **Sıradaki Ana Görev:** Emriniz gereği artık doğrudan **`USELESS`, `HYPOCRISY`, `WINDING` ve `TAME` semantik kürasyonuna** geçmeye hazırız.
