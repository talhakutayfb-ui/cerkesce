# TASK-TAXO-002L — ÜÇ `REVIEW_REQUIRED` LEXEME ANLAM VE KAVRAM DOĞRULAMASI

**Tarih:** 2026-12-14  
**Mod:** `STRICT READ-ONLY` — canlı JSON dosyalarına sıfır yazım; yeni concept/lexeme üretilmedi; commit/push yapılmadı.  
**Kaynak Rapor:** `docs/governance/reports/TASK_TAXO_002K_CANONICAL_COVERAGE_REPORT.md` (§5 — `REVIEW_REQUIRED` bulguları)  
**İncelenen Canlı Dosyalar:** `public/data/linguistic/lexemes.json` (`41.753` kayıt), `public/data/linguistic/concepts.json`, `public/data/linguistic/concept-tr.json`

---

## 1. Yönetici Özeti

`TASK_TAXO_002K` kapsamında bayraklanan üç kaydın canlı depo incelemesi, **üçünün birbirinden farklı üç kategoriye ayrıldığını** göstermiştir:

| Lexeme ID | Form | Lehçe | Mevcut `conceptId` | Canlı Doğrulama Hükmü | Önerilen Aksiyon (Ayrı Veri Görevinde) |
|---|---|---|---|---|---|
| **`L-ET1UANE`** | `етӀуанэ` | `KBD` | `EYE` | **`CONFIRMED_MISLINK`** (Kesin Hatalı Atama) | `conceptId`: `EYE` → **`SECOND_ORDINAL`** (mevcut kavram); `WF-NE` bağı da ayrıca incelenmeli |
| **`L-UE`** | `уэ` | `COMMON` | `HAIL` | **`VALID_HOMONYM_SENSE_1 / MISSING_HOMONYM_SENSE_2`** | `L-UE` (`HAIL`) **DEĞİŞTİRİLMEZ**; *"sen"* zamiri (`YOU`) için ayrı homonim zamir maddesi açılması değerlendirilir |
| **`L-GISHEV-365`** | `унагъо` | `ADY` | `OFFSPRING` | **`VALID_SOURCE_SENSE / DIALECT_POLYSEMY_REVIEW`** *(002K §5 notu düzeltildi: `tr` ve `meaning` BOŞ DEĞİL)* | Gişev (2004) `бын` (*evlat, nesil*) karşılığı olarak geçerlidir; KBD `L-UNAGHUE` (`FAMILY`, `adyghe: унагъо`) ile ilişkisi Mimar kararına sunulur |

---

## 2. Kayıt Bazlı Kanıtlı Denetim

### 2.1. `L-ET1UANE` (`етӀуанэ`) — Kesin Hatalı Atama (`EYE` → `SECOND_ORDINAL`)

- **Canlı Kayıt Alanları:**
  - `dialect`: `KBD` · `pos` / `partOfSpeech`: `num`
  - `rootId`: `R-T1U` (*iki*) · `wordFamilyId`: `WF-NE` (*göz* ailesi — şüpheli sonek çakışması)
  - `conceptId`: **`EYE`** (`concepts.json`: `tr: "Göz"`)
  - `meaning` / `literalMeaning`: `"ТӀум къытекӀа зэрызэкӀэлъыкӀуэ бжыгъэцӀэ."` (*Apaşev 2008* açıklaması: *"İkiden türeyen sıra sayısı"*)
  - `translations`: `tr: "ikinci olarak"`, `en: "second, 2nd"`, `ru: "второй, 2-й"`, `ar: "ثاني"`
  - `dialectVariants`: `{ adyghe: "етӀуанэ", kabardian: "етӀуанэ" }`
- **Hata Kök Nedeni:** `етӀуанэ` sıra sayısındaki `-нэ` soneki, `нэ` (*göz*) kökü/ailesi (`WF-NE`) ile karıştırıldığı için hem `wordFamilyId: WF-NE` hem `conceptId: EYE` atanmıştır.
- **Karşılaştırma & Mevcut Hedef Kavramlar (`concepts.json`'da hazır, yeni kavram gerekmez):**
  - **`SECOND_ORDINAL`:** `tr: "ikinci"`, `en: "second, 2nd"` — en doğru doğrudan karşılık.
  - **`SECONDLY`:** `tr: "ikinci olarak, ikincisi"`, `en: None` — ADY paraleli `L-YAT-ONERE` (`ятӀонэрэ`, `pos: noun`, `rootId: R-NE`, `wordFamilyId: WF-NE`, `AIG 2006`) şu an burada yer alıyor.
  - **`SECOND`:** `tr: "Saniye"`, `en: "second (unit of time)"` — zaman birimi olduğu için **KESİNLİKLE SEÇİLMEMELİ**.
- **Öneri:** Ayrı düzeltme paketinde `L-ET1UANE` `conceptId` değeri `EYE` → **`SECOND_ORDINAL`** (veya `L-YAT-ONERE` ile birlikte ikisi `SECOND_ORDINAL` / `SECONDLY` tutarlılığına göre hizalanarak) güncellenmeli; `wordFamilyId: WF-NE` üyeliği de `R-T1U` ile hizalanmak üzere incelenmelidir.

---

### 2.2. `L-UE` (`уэ`) — Geçerli Homonim Anlam 1 (`HAIL`), Eksik Homonim Anlam 2 (`YOU`)

- **Canlı Kayıt Alanları:**
  - `dialect`: `COMMON` · `pos` / `partOfSpeech`: `noun`
  - `rootId`: `R-U` · `wordFamilyId`: `WF-UE-HAIL`
  - `conceptId`: **`HAIL`** (`concepts.json`: `tr: "dolu (yağış)"`)
  - `meaning`: `"dolu (yağış)"`
  - `literalMeaning`: `"dolu (yağış); sen (2. tekil şahıs zamiri); vay, ooo, eyvah (şaşkınlık/sevinç ünlemi); ardışıklık/zaman partikülü"`
  - `translations`: `tr: "dolu (yağış)"`, `en: "hail (precipitation)"`, `ru: "град"`, `ar: "بَرَد (هطول)"`
  - `dialectVariants`: `{ adyghe: "о", kabardian: "уэ", adygheAlt: ["ошъу"] }`
  - `sources`: `['Vikisozluk', 'Aparsev (2008)', 'Kardanov (1957)']`
  - `notes`: `"Dogrulandi: dolu (yağış). Abaze (2005): уэ, уэф. | homonim (anlam 1)"`
  - `explanations`: `Wiktionary (kbd)` dolu tanımı.
- **Tam Form Araması:** `lexemes.json` içinde `form = "уэ"` için yalnızca **1** kayıt (`L-UE`), `form = "о"` (ADY zamir biçimi) için **0** kayıt bulunmaktadır.
- **Kanonik Hedef Kavram (`concepts.json`'da mevcut):** **`YOU`** (`tr: "sen"`). (Ayrıca `YOU_PLURAL` = `"siz"`, `I_PRONOUN` = `"ben"` mevcuttur.)
- **Karar:** `L-UE` (`HAIL`) **doğrudur ve değiştirilmemelidir**. MEB 2012/müfredat zamir kapsamı için *"sen"* zamiri (`YOU`) `L-UE`'nin üzerine yazılarak çözülemez; ayrı bir kürasyon görevinde `pos: pron` olan yeni homonim zamir kaydı (KBD `уэ` / ADY `о` → `conceptId: YOU`) açılması önerilir.

---

### 2.3. `L-GISHEV-365` (`унагъо`, ADY) — Kaynak Sadakati Doğru, Çok Anlamlılık / Lehçe Paraleli İncelemesi

- **Önceki Rapor Düzeltmesi (`002K` §5):** `002K` raporunda `L-GISHEV-365` için *"tr/literalMeaning boş"* ifadesi geçmişse de canlı `lexemes.json` incelemesinde `meaning`, `translations.tr`, `en`, `ru`, `ar` alanlarının **dolu** olduğu görülmüştür (`literalMeaning` alanı yoktur, diğerleri tamdır):
  - `dialect`: `ADY` · `pos` / `partOfSpeech`: `noun`
  - `rootId`: `R-BYN` · `wordFamilyId`: `WF-BYN`
  - `conceptId`: **`OFFSPRING`** (`concepts.json`: `tr: "evlatlar, soy sop, zürriyet"`)
  - `meaning`: `"evlat, nesil"`
  - `translations`: `tr: "evlat, nesil"`, `en: "child, family"`, `ru: "дитя, семья"`, `ar: "ذرية، أبناء، عائلة"`
  - `dialectVariants`: `{ adyghe: "унагъо", kabardian: "бын" }`
  - `notes`: `"Gishev (2004) ADY-KBD sozlugu (T1B): унагъо <-> KBD бын (L-BYN-2)."`
- **KBD Paraleliyle Karşılaştırma (`L-UNAGHUE`):**
  - `L-UNAGHUE` (`form: "унагъуэ"`, `dialect: COMMON`, `pos: noun`, `rootId: R-SHHYE`, `wordFamilyId: WF-SHHA`, **`conceptId: FAMILY`**, `tr: "aile, ev halkı"`, `en: "family, household"`, `dialectVariants: { adyghe: "унагъо", kabardian: "унагъуэ" }`, `Apaşev 2008`).
- **Dilbilimsel Durum:** Adıgecede `унагъо` hem KBD `унагъуэ` (*aile, ev halkı* — `FAMILY`) hem de KBD `бын` (*evlat, çoluk çocuk, nesil* — `OFFSPRING`) karşılığı olarak kullanılmaktadır; Gişev (2004) ADY–KBD sözlüğü `унагъо ↔ бын` eşlemesini vermiştir.
- **Baş Mimara İki Seçenek (Önerilen: Seçenek A):**
  - **Seçenek A (Önerilen — Kaynak Sadakati):** `L-GISHEV-365` (`R-BYN` / `WF-BYN` / `OFFSPRING`) Gişev (2004) `бын` anlamı olarak korunur; ADY `унагъо` ("aile") kullanımı `L-UNAGHUE` (`COMMON`, `FAMILY`, `dialectVariants.adyghe: "унагъо"`) üzerinden zaten temsil edilmektedir (gerekirse ayrı bir kürasyon görevinde `унагъо` `FAMILY` için bağımsız ADY homonim kaydı açılabilir).
  - **Seçenek B:** `L-GISHEV-365` doğrudan `FAMILY` / `унагъуэ` kümesine taşınır (ancak bu durumda `R-BYN` / `WF-BYN` / Gişev `бын` eşlemesiyle çelişir — **önerilmez**).

---

## 3. Teslimat Sonrası Durum

- **Canlı Veri:** Değiştirilmedi (`STRICT READ-ONLY`).
- **Yeni Concept / Lexeme / CAT:** Üretilmedi.
- **Sonraki Adım:** Baş Mimar onayı halinde (1) `TASK-TAXO-002N` (K8 Sözleşmesi) onaylanarak Taksonomi V2 `GO` durumuna alınabilir ve (2) `L-ET1UANE` (`EYE → SECOND_ORDINAL`) ile `YOU` (`уэ`/`о` zamiri) ayrı, küçük bir veri düzeltme paketine alınabilir.
