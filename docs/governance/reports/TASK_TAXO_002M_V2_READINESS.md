# TASK-TAXO-002M — TAXONOMY V2 UYGULAMA HAZIRLIĞI (READINESS RAPORU)

**Tarih:** 2026-12-14
**Mod:** READ-ONLY doğrulama + rapor — canlı JSON değiştirilmedi, yeni CAT/concept/lexeme üretilmedi, migrasyon/commit/push yapılmadı.
**Kilit yeniden çerçeveleme (Baş Mimar, 2026-12-14):** **Taksonomi V2 = Kavram → Alt kavram hiyerarşisidir; CAT genişletmesi DEĞİLDİR.** CAT tartışmasına dönülmez. Sonraki adım: mevcut Concept Graph sözleşmesinin doğrulanması ve kavram-alt kavram ilişkilerinin doğrudan uygulanması.

---

## 0. Kaynak Doğrulaması

| Öğe | Durum |
|---|---|
| Repo yolu | Görev metninde `E:\projeler\Cerkesce` verildi; **o yol mevcut değil** — fiili repo `D:\projeler\Cerkesce` (tüm ölçümler orada yapıldı; `sprint_t1_taxonomy.py` satır 4'teki E:/ sabiti de bu nedenle çalışamaz, 002G bulgusu) |
| `CONSTITUTION.md`, `PHASES.md`, `DECISIONS.md`, `MIMAR_KARARI.md`, `AGENTS.md` | Tümü mevcut ve okundu (SSOT ilkesi CONSTITUTION satır 113) |
| `TASK_TAXO_002K_CANONICAL_COVERAGE_REPORT.md` | ✅ mevcut (MİMAR kabulü: AUDIT COMPLETE) |
| `TASK_TAXO_002K_MEB_LEXICON_COVERAGE_AUDIT.md` | ❌ **yok** — bu dosya hiç üretilmedi (002K görevi devirle CANONICAL_COVERAGE raporuna dönüştü) |
| `TASK_TAXO_002L_THREE_LEXEME_SENSE_VALIDATION.md` | ❌ **yok** — repoda bulunamadı |
| `taxonomy/TASK_TAXO_002_CAT_MATCHES.csv` + envanter | ✅ mevcut (commit `b5142659`) |

## 1. Mevcut Sözleşme Ölçümleri (yeni, bu denetimde)

| Bileşen | Ölçüm | Durum |
|---|---|---|
| `concepts.json` | **17.988** kavram, 0 mükerrer kimlik | ✅ |
| `concept-tr.json` | 18.916 Türkçe etiket | ✅ |
| `concept_mapping.json` | **9.825** alias→kanonik girdi (örn. `ABADZEKHI→ABADZEKH`) | ✅ kanonikleşme altyapısı mevcut |
| `lexemes.json relatedConcepts` | 2.186 kenar, tamamı `same_concept_group` (2C-1 sonrası durum) | ✅ bilinen ara durum |
| **Kod sözleşmesi** | `RelationType` enum'ında **HYPERNYM / HYPONYM / PART_OF / HOLONYM zaten tanımlı** (`src/domain/concept/types/ConceptRelation.ts` satır 7–15) | ✅ üst-alt kavram ilişkisinin tip sözleşmesi HAZIR |
| Resolver | `SemanticRelationResolver` (Level 2: antonym/related/semantic_field; self-link/mükerrer red; alias kanonikleştirme) | ✅ |
| UI | Faz 3A teslimi: `is_a` "Tür / Alt Tür" ve `part_of` "Parça-Bütün" etiketleri + bölüm ayrımı (`1136749e`) | ✅ |
| `validate:data` | **PASS** (bu denetimde koşuldu) | ✅ |
| **Hiyerarşi sinyali** | **5.953 önek-ilişkili kavram çifti** (`X_Y` biçimli kimlikte `X` de kayıtlı: ABILITY→ABILITY_TO_LIE, ABLUTION→ABLUTION_WATER…) | ⚠️ sinyal — kanıt DEĞİL (bkz. §4) |
| `taxonomy.json` (v1) | 3 alan / 27 kategori / 6-25 registry-geçerli conceptNorm; 0 runtime tüketici (002G) | v2-hiyerarşi yönünde **tamamen ilgisiz** artefakt |

## 2. Doğrulanmış Kapsam (mevcut raporlardan)

- **MEB 2012–2021 (002K):** biçimlerin %82'si (23/28) sözlükte; 7 tema alanından 4'ü (medya 42, seyahat 245, meslek 210, sayı/ölçü 192 kavram) kavram+lexeme düzeyinde karşılanıyor. Curriculum Gap ≠ Lexical Coverage Gap ayrımı geçerli. `Lexeme.cefrLevel` KİLİTLİ (eklenmez).
- **CAT (002 envanteri):** 10 CAT dosyası, 448 terim, 217 registry-eşleşmiş. Yeni CAT açılmaz (MİMAR kilidi); CAT kimlikleri tek sözcüklü ve değiştirilmez.
- **ADY/KBD (002K):** 11/12 paralel çift ayrı kayıt; otomatik dönüşüm kuralı YASAK.

## 3. Eksik ve Çakışan Bağlantılar

| # | Bulgu | Nitelik |
|---|---|---|
| 1 | `taxonomy.json` v1: 19/25 conceptNorm registry-dışı, 17/27 kategori boş, 0 tüketici | v2 için engel DEĞİL — hiyerarşi yönünde ilgisiz; arşiv kararı ayrı tutulmalı |
| 2 | **Kanıt sözleşmesi yok:** HYPERNYM/HYPONYM kenarlarının hangi kanıtla üretileceği tanımlı değil — 5.953 önek çifti yalnızca adlandırma sinyalidir; AGENTS.md kuralı gereği paylaşılan önek/etiket otomatik semantik ilişki KANITI SAYILMAZ | **tek gerçek hazırlık eşiği** |
| 3 | 002K'nın andığı iki rapor dosyası repoda yok (`MEB_LEXICON_COVERAGE_AUDIT`, `002L`) | referans temizliği — engel değil |
| 4 | `REVIEW_REQUIRED` üç kayıt (V2'den bağımsız, değiştirilmez): `L-ET1UANE`→EYE, `L-UE`→HAIL, `L-GISHEV-365`→OFFSPRING | ayrı tutuldu ✅ |
| 5 | Yetim/kayıp kavram: validate `Yetim concept: 0`, mükerrer `0` | temiz ✅ |

## 4. Kabul Kriterleri (V2 = kavram→alt kavram hiyerarşisi)

| Kriter | Durum |
|---|---|
| K1. CAT kimlik bütünlüğü | ✅ 10 CAT, tek sözcüklü, değişiklik yok |
| K2. Concept→CAT bağlantı geçerliliği | ✅ CAT_MATCHES.csv 217 eşleşme kayıt dışı referans olarak geçerli; v2'de CAT bağlantısı kullanılmaz |
| K3. Yetim referanslar | ✅ kavram düzeyinde 0; v1 taksonominin 19 conceptNorm'u v2 dışı (arşivlik) |
| K4. Yinelenen kategori ilişkileri | ✅ 0 (002G) |
| K5. ADY/KBD izolasyonu | ✅ ayrı kayıt modeli korunuyor; otomatik dönüşüm yok |
| K6. Validator | ✅ `validate:data` PASS |
| K7. MEB tema → CAT eşlemesi | ✅ 002K ile ölçüldü (4/7 alan kavram düzeyinde karşılanıyor); v2'de CAT eşlemesi gerekmez |
| **K8. Hiyerarşi kanıt sözleşmesi** | ❌ **TANIMLI DEĞİL** — üst-alt kavram kenarının kabul kanıtı (sözlük tanımı, kürasyon onayı, örneklem) belgelenmeli |

## 5. Karar: **CONDITIONAL_GO**

**Hazır olanlar:** kavram registry'si (17.988, sıfır sapma), alias kanonikleştirme (9.825), tip sözleşmesi (HYPERNYM/HYPONYM/PART_OF/HOLONYM), saf resolver + işlem güvenliği (001F R3 zinciri), UI etiketleri (Faz 3A), validator, MEB kapsam ölçümü.

**Tek koşul (GO'nun açılması için):** kavram→alt kavram kenarlarının **kanıt sözleşmesinin** tanımlanıp Baş Mimar onayıyla kanonik belgeye bağlanması — 001E dersleri gereği (paylaşılan önek/etiket/kök ≠ semantik kanıt), 5.953 önek çifti yalnızca aday havuzudur, otomatik kenar üretimi için kullanılamaz.

**Somut engel yoktur** — altyapı eksiksiz; eksik olan tek şey uygulama öncesi kanıt kuralının yazılı sözleşmesidir.

---
*READ-ONLY: yalnızca bu rapor yazıldı; `lexemes.json`, `concepts.json`, `taxonomy.json` değiştirilmedi; üç REVIEW_REQUIRED kayda dokunulmadı; commit/push yapılmadı.*
