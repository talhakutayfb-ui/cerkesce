# ADR-GOV-017: Historical Borrowing Stratification Model (`borrowed` vs `loanword` & `integrationPeriod`)

**Durum:** ACCEPTED (Onaylandı · Tip / UI / Validator Hizalandı — 2026-12-03)  
**Tarih:** 2026-12-03  
**Kategori:** Linguistic Taxonomy, Borrowing Governance & Metadata  
**Öneren / İnceleyen:** Küratör & Baş Mimar  
**İlgili Belgeler & Kod:**  
- [ADR-ROOTS-007](file:///d:/projeler/Cerkesce/docs/architecture/adr/ADR-ROOTS-007-LOANWORD_VE_NATIVE_ROOT_POLITIKASI.md) (`rootId` Politikası)  
- [ADR-0007](file:///d:/projeler/Cerkesce/docs/architecture/adr/ADR-0007-TRANSLATIONREPOSITORY_CONTRACT.md) (`sourceLanguage` sözleşme alanı)  
- [ADR-GOV-016](file:///d:/projeler/Cerkesce/docs/architecture/adr/ADR-GOV-016-LINGUISTIC_GOVERNANCE_CENTER.md) (Metrik & Governance Center kuralları)  
- [EditForm.tsx](file:///d:/projeler/Cerkesce/app/admin/curation/%5Bid%5D/EditForm.tsx#L81) · [grammar.ts](file:///d:/projeler/Cerkesce/src/domain/grammar.ts#L25) · [validate-linguistic.mjs](file:///d:/projeler/Cerkesce/scripts/validate-linguistic.mjs#L102)

---

## 1. Bağlam & Repo Kanıtı (Mevcut Durum)

`2026-12-03` tarihli repo taraması, ödünçleme sınıflandırmasında üç katmanlı bir boşluk ve kod-UI uyumsuzluğu ortaya koymuştur:

1. **Kürasyon UI zaten 6 değerli listeyi sunmaktadır:** [EditForm.tsx](file:///d:/projeler/Cerkesce/app/admin/curation/%5Bid%5D/EditForm.tsx#L81) içinde `ETYM_OPTIONS = ["", "native", "borrowed", "compound", "derived", "loanword", "unknown"]` tanımlıdır ve [lexeme API](file:///d:/projeler/Cerkesce/app/api/admin/curation/lexeme/route.ts#L267) bu değerleri doğrudan [lexemes.json](file:///d:/projeler/Cerkesce/public/data/linguistic/lexemes.json)'a yazabilmektedir.
2. **Tip sistemi, filtre ve doğrulayıcı bu 6 değerle senkronize değildir:**
   - [grammar.ts](file:///d:/projeler/Cerkesce/src/domain/grammar.ts#L25): `'native' | 'loanword' | 'proper_noun' | 'hybrid' | 'unknown'` (`borrowed`, `derived`, `compound` yok).
   - [EtymologyFilter.tsx](file:///d:/projeler/Cerkesce/src/components/dictionary/EtymologyFilter.tsx#L5), [KelimeKarti.tsx](file:///d:/projeler/Cerkesce/src/components/dictionary/KelimeKarti.tsx#L155), [SozlukEkrani.tsx](file:///d:/projeler/Cerkesce/src/components/dictionary/SozlukEkrani.tsx#L250): Yalnızca `loanword` ve `loan_compound` işlenir; `borrowed` seçilirse Alıntı filtresinde kaybolur.
   - [validate-linguistic.mjs](file:///d:/projeler/Cerkesce/scripts/validate-linguistic.mjs#L102): Yalnız `x.etymologyType !== 'loanword'` kontrolü yapar (`borrowed` → yanlışlıkla `Bos rootId native` sayacına düşer).
3. **Veri tabanı (`HEAD 398c2cb`, `41.846` lexeme):** `native: 22.612`, `None: 12.844`, `loanword: 6.092`, `proper_noun: 257`, `variant: 17`, `noise: 11`, `affix: 8`, `loan_compound: 3`, `phrase: 2` (`borrowed / derived / compound: 0`). Önceki belgelerde ne `borrowed`–`loanword` ayrımı ne de `integrationPeriod` katmanı tanımlanmıştır (`0` eski ADR).

---

## 2. Önerilen Sınıflandırma Kararı (Tarih Değil, Entegrasyon & Alan Modeli)

> [!IMPORTANT]
> **Kesin tarih sınırı (`borrowed = 1864 öncesi`, `loanword = 1864 sonrası`) KONULMAZ.** *газета, журнал, документ* gibi sözcükler bazı bölgelerde 1864 öncesinde de görülebildiğinden mutlak yıl kuralı tarihsel doğrulamayı kırar. Bunun yerine sosyodilbilimsel **entegrasyon + anlamsal alan + coğrafi ortaklık** kriteri esas alınır.

### 2.1 `borrowed` vs `loanword` Tanımları

| `etymologyType` | Tanım | Tipik Alanlar (`semanticDomain`) | Örnekler |
|---|---|---|---|
| **`borrowed`** | Çerkes kültür alanına yüksek entegrasyon göstermiş, coğrafyalar (Batı/Doğu/Diaspora) arası ortak kullanım kazanmış tarihsel ödünçlemeler | `religion`, `ethnonym`, `historical_institutions`, `traditional_culture` | *Kur'an, İmam, Medrese, Müezzin, Sultan, Padişah* |
| **`loanword`** | Modern, teknik, idari, bölgesel, yakın dönem ödünçlemeler (çoğunlukla diaspora sonrası bölgesel temas katmanı) | `modern_technical`, `administrative`, `media`, `science`, `regional_modern` | *газета, документ, интернет, телевизор, делегат* |
| **`native` / `derived` / `compound`** | Yerli Çerkesce kök, türemiş gövde ve bileşikler | Yerli söz varlığı | *гурыӀуэн, кӀуэжын, зэхэхыныгъэ* |
| **`unknown`** | Köken/dönem henüz doğrulanmamış (inceleme bekleyen) | — | Denetim kuyruğu |

### 2.2 Çapraz-Diyalekt Testi (1864 Sosyodilbilimsel Kırılma İlkesi)

- **Test ("okul / школ / mekteb" testi):** Aynı kavram 1864 diaspora sonrası farklı coğrafyalarda farklı alıntılar üretmişse (`post_diaspora_regional` — ör. KBD'de *школ* vs Türkiye/Diaspora'da *okul*), güçlü **`loanword`** adayıdır. Buna karşılık KBD + ADY + Diaspora genelinde sesbilimsel olarak yerleşmiş ortak biçim taşıyorsa **`borrowed`** yönünde değerlendirilir.

---

## 3. Yeni Bilgi Katmanı Alanları (Şema Tasarımı)

Bu katman yalnızca sözlüğün kendisine değil, Çerkesçenin tarihsel katmanlaşmasına ait özgün bilgi modeli ekler:

| Önerilen Alan | Tip / Değer Kümesi | Açıklama & Şema Uyarısı |
|---|---|---|
| **`integrationPeriod`** | `'pre_diaspora' \| 'post_diaspora_regional' \| 'uncertain'` | Tarihsel entegrasyon katmanı (`ADR-GOV-017` çekirdek alanı) |
| **`donorLanguage`** | ISO / kod (`'ar'`, `'tr'`, `'fa'`, `'ru'`, `'grc'`, `'en'`, `'intl'`) | **Dikkat:** Mevcut `sourceLanguage` alanı [ADR-0007](file:///d:/projeler/Cerkesce/docs/architecture/adr/ADR-0007-TRANSLATIONREPOSITORY_CONTRACT.md#L31) ve [dictionarySources.ts](file:///d:/projeler/Cerkesce/src/constants/dictionarySources.ts#L5)'te *sözlük kitabının dilini* ifade ettiğinden etimolojik kaynak dil için `donorLanguage` adı önerilir. |
| **`semanticDomain`** | Kontrollü alan etiketi (`'religion'`, `'ethnonym'`, `'historical_institutions'`, `'traditional_culture'`, `'modern_technical'`, `'administrative'`, ...) | Entegrasyon ve grup kümelenmesini taşır |

---

## 4. Gri Bölge & Veri Dönüşüm Kapısı (Zorunlu Ön Koşul)

> [!WARNING]
> *bayrak, araba, semaver, zakon* gibi gri bölge sözcükleri hiçbir koşulda doğrudan `borrowed` listesine aktarılmaz. Önce salt okunur denetim CSV'si üretilir ve her kayıt kanıtla sınıflandırılır.

Bu kural uyarınca `public/data/linguistic/lexemes.json` (`398c2cb`) içindeki **`2.515`** köksüz `loanword` kaydı için tarihsel yerel ön-denetim artefaktları (`quarantine/integration-period-audit.csv` ve `quarantine/integration_period_audit_summary.md` — Git dışı yerel artefaktlar; kalıcı sayısal özet aşağıdaki tabloda ve [MIMAR_DURUM_RAPORU_2026-12-04.md](../../governance/reports/MIMAR_DURUM_RAPORU_2026-12-04.md) içinde korunmaktadır) üretilmiştir:

| Ön-Denetim Kümesi (`auditBucket`) | Kayıt Sayısı | Aksiyon Notu |
|---|---|---|
| `misclassified_native_candidate` | `14` | Örn. `L-F-ET-YSHEN` (*фӀэтӀысхьэн*), `L-GHEUK-YTEGHUAF-E` (*гъэукӀытэгъуафӀэ*) — `loanword` yerine yerli/hybrid incelemesi |
| `borrowed_candidate` (`religion`) | `38` | Örn. *Kur'an, İmam, İblis, Hristiyan, Haç* — `borrowed` / `pre_diaspora` öncelikli inceleme |
| `gray_zone_audit` | `164` | Örn. *paçъıhь, merem, jurt, çeten, çırbış, bayrak, araba, semaver, zakon* — tek tek kanıt doğrulaması |
| `loanword_regional_modern` + `loanword_modern` | `1.082` | Rusça/uluslararası modern teknik & idari terimler → `post_diaspora_regional` |
| `loanword_unclassified` | `1.217` | `donorLanguage` & çapraz-diyalekt testiyle ayrıştırılacak havuz |

---

## 5. Onay Sonrası Kod & Politikayla Hizalama Planı

ADR onaylandığında (`ACCEPTED`) uygulanacak adımlar:

1. **Tip & Validator Senkronizasyonu (`TAMAMLANDI — 2026-12-03`):** [grammar.ts](file:///d:/projeler/Cerkesce/src/domain/grammar.ts#L25), [Lexeme.ts](file:///d:/projeler/Cerkesce/src/domain/linguistic/Lexeme.ts), [validate-linguistic.mjs](file:///d:/projeler/Cerkesce/scripts/validate-linguistic.mjs#L102), [EtymologyFilter.tsx](file:///d:/projeler/Cerkesce/src/components/dictionary/EtymologyFilter.tsx), [KelimeKarti.tsx](file:///d:/projeler/Cerkesce/src/components/dictionary/KelimeKarti.tsx), [KelimeDetayDrawer.tsx](file:///d:/projeler/Cerkesce/src/components/dictionary/KelimeDetayDrawer.tsx) ve [SozlukEkrani.tsx](file:///d:/projeler/Cerkesce/src/components/dictionary/SozlukEkrani.tsx) `borrowed`, `derived`, `compound` değerlerini ve `integrationPeriod` / `donorLanguage` / `semanticDomain` şema alanlarını destekleyecek şekilde tek ortak yardımcıyla hizalandı (`borrowed`, `Bos rootId native` sayacına düşmez ve UI'da *"Tarihsel Ödünç"* olarak filtrelenebilir).
2. **[ADR-ROOTS-007](file:///d:/projeler/Cerkesce/docs/architecture/adr/ADR-ROOTS-007-LOANWORD_VE_NATIVE_ROOT_POLITIKASI.md) Hizalaması:** `borrowed` / `loanword` kayıtları için kök/aile politikası (`R-LOAN-*` ve donör grup kökleri `R-BORROWED-AR`, `R-BORROWED-TUR`, `R-LOAN-RUS` + ayrı `WF-BORROWED-*` / `WF-LOAN-*`) ile `integrationPeriod` alanları birleştirildi.
3. **Veri Uygulaması (`TAMAMLANDI — P2, P3, T1 & Adım 70–80, 2026-12-04`):**
   - **P2 (`borrowed` bağlama):** `+23` `R-LOAN-*` kökü ile tüm `borrowed` kayıtlar köke bağlandı (`0` köksüz `borrowed`).
   - **P3 (`164 gray_zone`):** `+49` `R-LOAN-*` kökü, `80` `pre_diaspora` bağlama ve `77` modern Rusça (`post_diaspora_regional / ru`) katmanlaması uygulandı.
   - **T1 (`post_diaspora_regional / ru` toplu tarama):** `5.902` dönemsiz `loanword`/`loan_compound` kaydı taranarak (`quarantine/loan_period_scan_2026-12-04.{md,csv}`) `+2.572` kayıt `post_diaspora_regional / ru` olarak etiketlendi (`pre_diaspora / ru`: yalnızca tarihî *немыцэ*).
   - **Adım 74–80 Grup Kök Konsolidasyonu:** Yapay kelime-başı alıntı kökü yerine `R-BORROWED-AR` (`12` üye), `R-BORROWED-TUR` (`2` üye) ve `R-LOAN-RUS` (`18` üye) grup kökleri altında ayrı `WF-*` aileleriyle toplama standartlaştırıldı.
   - **Canlı Katman Özeti (`2026-12-04`):** `pre_diaspora = 136`, `post_diaspora_regional = 2.671`, `borrowed = 112` (**`0` köksüz**), `loanword = 5.993`, `loan_compound = 31` (`41.835` lexeme · `4.498` kök · `Bos rootId native: 428`).
