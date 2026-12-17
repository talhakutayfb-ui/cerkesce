# PROJECT_STATUS

## Faz Özeti (Tek Gerçek)

> Bu tablo, PHASES.md ve ROADMAP.md ile birebir uyumludur.
> Son güncelleme: 2026-12-17

| Faz | Ad | Durum |
|-----|-----|-------|
| 1 | Foundation / Dataset | CLOSED |
| 2 | Translation Platform | CLOSED |
| 3 | Concept Foundations | CLOSED |
| 4 | Morphology Engine | COMPLETED |
| 5 | Discovery Engine | COMPLETED |
| 6 | API Gateway | COMPLETED |
| 7 | Analytics & Export | COMPLETED |
| 8 | Production & Operations | COMPLETED |
| 9 | Platform Intelligence | COMPLETED |
| 10-15 | Platform Intelligence Program | COMPLETED |

**Not:** Phase 6 = API Gateway (ADR-GOV-003). Embedding ayrı Research Track.

---
## Phase 2 — Translation Platform

**Status:** CLOSED
**Karar:** ADR-GOV-006
**Kapanış Tarihi:** 2026-10-02

### Teslimatlar
- TranslationEntry
- TranslationGroup
- TranslationRepository
- TranslationTable
- MultiLanguage Search
- Reverse Translation Search
- Cross Dictionary Matching

### Test Sonucu
- Ana: 659/659 PASS
- Cert: 87/87 PASS
- Toplam: 746/746 PASS

### Sonraki
Phase 3 Planning

---
## Phase 4 — Morphology Engine
**Status:** COMPLETED
**Kanit:** PHASE_4_COMPLETION_REPORT.md

| ID | Bilesen | Durum |
|----|---------|-------|
| P4-001 | MorphologicalAnalysis | OK |
| P4-002 | RootExtractor | OK |
| P4-003 | MorphemeParser | OK |
| P4-004 | LemmaBuilder | OK |
| P4-005 | InflectionHandler | OK |

**Runtime Izolasyonu:** Korunuyor
- Discovery'ye bağlanmaz
- SemanticRelations runtime'da değil
- ADR-ROOT-001 uyumlu

**Sonraki:** P4-006 PossessivePrefixDecompiler (planlanan)

---

## Lexeme Sayıları (C-11.4)

| Kategori | Sayi |
|----------|------|
| Toplam Lexeme | 768 |
| Active Lexeme | 532 |
| Rare Lexeme | 232 |
| Test PASS | 276/276 |

> **Not:** "Lexeme Count" ile "Corpus-Verified Lexeme Count" ayri tutulur.

## Homonim Durumu

Aşağıdaki homonimler icin LEMMA ayrimi yapıldi:

| Yuzey Form | Anlam | Lemma ID |
|------------|-------|----------|
| шы | sut | LEMMA-SHE (sense: sut) |
| шы | mermi | LEMMA-SHE (sense: mermi) |
| бзэ | dil | LEMMA-BZE (sense: dil) |
| бзэ | yay | LEMMA-BZE (sense: yay) |

Referans: ADR-0024 (Model A)

---

## Phase 5 — Discovery Engine
**Status:** COMPLETED

| Sprint | Baslik | Durum |
|--------|--------|-------|
| P5-001 | Corpus Analytics | COMPLETED |
| P5-002 | Search Analytics | COMPLETED |
| P5-003 | Smart Suggestions | COMPLETED |
| P5-004 | Corpus Explorer | COMPLETED |

**Referans:** docs/phases/phase-5/PHASE_5_COMPLETION_REPORT.md

---

## Phase 6 — API Gateway
**Status:** COMPLETED
**Kanit:** ADR-GOV-005 + 87/87 cert PASS

---

## Phase 7 — Analytics & Export
**Status:** COMPLETED
**Kanit:** PHASE_7_COMPLETION_REPORT.md + ADR-P7-001



---

## Capability Track Modeli (Phase 15 Sonrasi)

**Phase 15 = SON BÜYÜK Faz**
Bundan sonraki tüm geliştirmeler Capability Track modeliyle yürütülür.

| Track | Durum |
|-------|-------|
| Track A — Operations | Aktif |
| Track B — Intelligence | Tamamlandı |
| Track C — Knowledge | Tamamlandı |
| Track D — Research | Araştırma |

**Referans:** PHASE_PROGRAM_CLOSURE.md, FUTURE_CAPABILITIES.md

---

## MVP Dönemi (2026-11)

Capability Track modelinin yerini MVP modeli aldı (KARAR-13 / KARAR-14).
P1 servisleri donduruldu (QuerySemanticMapper, KnowledgeRanker, DiscoveryFacade,
WordFamilyResolver, RelatedConceptResolver, MultilingualExplorer, ContextClusterer),
analytics/services/* grubu arşiv adayı (KARAR-14).

| MVP | Kapsam | Durum | Karar / Tarih |
|---|---|---|---|
| MVP-1 | Arama → Sonuç Listesi → Kelime Detayı | CLOSED | KARAR-13 + KARAR-14 (2026-11-08) |
| MVP-1.1 | Öneriler (/api/search yan ürünü) | CLOSED | KARAR-14 (2026-11-08) |
| MVP-2 | Latin Arama (normalize katmanı, KARAR-15 test tablosu) | CLOSED | KARAR-15 + Mimar onayı (2026-11-11) |

**İlke (KARAR-14):** Yeni özellikler mevcut MVP-1 akışına eklenir; yeni paralel sistem kurulmaz.
**Kürasyon yazma yeri:** doğrudan `lexemes.json` (KARAR-16, 2026-11-14).
**SSOT ConceptId migration:** TAMAMLANDI (2026-11-13).
**Güncel test:** Ana 1119/1119 + Cert 92/92 = **1211/1211 PASS** (2026-12-04)
— kanonik kaynak: CURRENT_TEST_BASELINE.md

---

## Veri Kalitesi, Yönetişim (ADR-GOV-016 / 017, ROOTS-007) ve UI Durumu (2026-12-04)

| Ölçüt / Bileşen | Güncel Değer / Durum |
|---|---|
| **Veri Büyüklüğü (`validate:data`)** | `41.642` lexeme · `4.148` kök · `7.492` family/WF (**21/21 PASS**, `0` mükerrer ID, `0` kırık ref, `0` çift yönlü senkron sapması) |
| **Lehçe Dağılımı** | `KBD`: `30.878` · `COMMON`: `7.440` · `ADY`: `3.528` (`dialectVariants` dolu: `28.133`) |
| **Kapsama (`rootId` / `WF` / `conceptId`)** | `rootId` dolu: `38.548` (**%92,12**) · `wordFamilyId` dolu: `40.786` · `conceptId` dolu: `41.642` (**%100 / 0 boş**) |
| **Açık Veri Alanları (`validate:data`)** | `WF boş: 0` (limit `<= 3.246`) · `rootId boş (ham): 3.298` (limit `<= 7.070`) · `rootId/rootIds boş: 0` (limit `<= 5.061`) · `R-LOAN-*` kök/üye: `79` / `117` (`0` köksüz `borrowed`) |
| **Kalan Mimar Öncelik Kuyruğu** | P0–P3 & Adım 70–72 **KAPANDI**; sıradaki **P4 (`902` kalan yerli kuyruk / Adım 73)** |

> Detaylı oturum, anomali ve mimar brifingi: `docs/governance/reports/MIMAR_DURUM_RAPORU_2026-12-04.md` (önceki: `PROJE_DURUM_VE_TEMIZLIK_OZETI_2026-12-01.md`)

## Güncel Canlı Veri ve Belge Senkronu (2026-12-08)

> Son doğrulama: 2026-12-08 · Canlı kaynak: `public/data/linguistic/lexemes.json`

| Metrik / Alan | Canlı Durum (2026-12-08) | Referans / Not |
|---|---|---|
| **Toplam Lexeme** | `41.642` | Benzersiz ID (`4.696` kök · `7.981` WF) |
| **Lehçe Dağılımı** | `KBD: 31.843 · COMMON: 7.434 · ADY: 2.365` | `Paket 7–11` sonrası canlı denetim (`dialect-audit.json`) |
| **Boş `rootId` / `rootIds`** | `0` | Kök kapsama `%100,00` |
| **Boş `wordFamilyId`** | `0` | WF kuyruğu kapalı |
| **Test & Doğrulama Tabanı** | **1212/1212 PASS** (`1120` ana + `92` cert), `validate:data` **22/22 PASS** | Kanonik kaynak: `docs/governance/status/CURRENT_TEST_BASELINE.md` ve `AGENTS.md` |

---

## Semantic Graph MVP ve Canlı Repo Doğrulaması (2026-12-12 · HEAD `e6cd706e`)

> Doğrulama düzeyi: **Depodan doğrudan doğrulandı** (`e6cd706e`, 2026-12-12) · Detay rapor: `docs/governance/reports/SEMANTIC_GRAPH_MVP_DOGRULAMA_RAPORU_2026-12-12.md`

| Kontrol / Metrik | Sonuç (`HEAD e6cd706e`) | Durum |
|---|---|---|
| **Faz Statüsü** | `IMPLEMENTED / ACCEPTANCE PENDING` | Kapanış askıda (P0 semantik bulgu) |
| **Veri Büyüklüğü** | `41.753` lexeme · `4.674` kök · `17.990` concept (`17.987` aktif + `3` whitelist) | ✅ PASS |
| **`npx tsc --noEmit`** | `0` hata | ✅ PASS |
| **`npm run build`** | Next.js 16.4.6 (Turbopack), 63/63 statik sayfa, `0` Turbopack trace uyarısı (`a40233f1` ile giderildi) | ✅ PASS |
| **`npm run validate:data`** | **29/29 PASS** (`0` senkron sapması, `0` kırık ref) | ✅ PASS |
| **Graph & Registry Testleri** | `conceptRegistryCoverage` **3/3 PASS** + 5 graph/explorer test dosyası **16/16 PASS** | ✅ PASS |
| **`relatedConcepts` Kapsamı** | `1.232` lexeme · `3.732` bağlantı (`same_concept_group: 3.628` · `dialect_variant: 104`) | ✅ Ölçüldü |
| **Teknik Grafik Bütünlüğü** | Geçersiz hedef: `0` · Self-link: `0` · Mükerrer: `0` · `same_root`: `0` · `same_word_family`: `0` · `concept_mapping`: `0` | ✅ PASS |
| **Semantik Kalite (`same_concept_group`)** | Örneklem (`JOY → SOUL_DEPTH, DREAM, CALM, GRIEF, HOPE`) anlamca tutarlı | 🟡 Geniş örneklem onayı bekleniyor |
| **Semantik Kalite (`dialect_variant`)** | **BLOKLAYICI BULGU:** 104 bağlantıda homonim çarpışma gürültüsü tespit edildi (`TURK → TUMOR`, `WIDE → NINE_TIMES/RAM`, `HEART → LETTER`, `EAT → PLASTER/SCRATCH`) | ❌ FAIL (Kapanış engeli) |

> **Tarihsel Not:** İlk Level 1 üretimindeki `342.819` ve ara üretimdeki `159.755` (`157.196 same_word_family`) bağlantı sayıları semantik gürültü nedeniyle geçersiz kılınmıştır (`TASK-GRAPH-001C`, commit `4bda75bc`). `same_root` ve `same_word_family` morfolojik katmanda kalır; semantik `relatedConcepts` içinde yer almaz.

---

## Kavramlar UI, Kürasyon Paneli ve Canlı Doğrulama (2026-12-17)

> Doğrulama düzeyi: **Depodan ve canlı doğrulama kapılarından doğrudan ölçüldü (2026-12-17)** · Detay rapor: `docs/governance/reports/KAVRAMLAR_VE_KURASYON_UI_GUNCELLEME_RAPORU_2026-12-17.md`

| Ölçüt / Teslimat | Güncel Sonuç (2026-12-17) | Durum |
|---|---|---|
| **Veri Büyüklüğü (`validate:data`)** | `41.722` lexeme (`KBD: 31.813 · COMMON: 7.518 · ADY: 2.391`) · `4.674` kök · `7.952` WF · `17.987` aktif concept · `18.913` `concept-tr` · `371` morfem · `1.535` Taksonomi V2 kenarı | ✅ **36/36 PASS** |
| **`npx tsc --noEmit` & `npm run build`** | TypeScript `0` hata · Next.js 16.4.6 (Turbopack) `63/63` statik sayfa | ✅ PASS |
| **Test Tabanı (`vitest` + `test:cert`)** | Ana `1203/1203` (`210` dosya) + Cert `103/103` (`23` dosya) = **1306/1306 PASS** | ✅ PASS |
| **P0–P1 (UI, Homonim, Dönüştürücü & Korpus)** | `TASK-ETYMOLOGY-UI-ALIGN-001` (`231f03a6`), `L-FY`/`L-FE` (`961199ee`), `L-P1E` (`97fe3d2e`), lehçe dönüştürücü güvenilirlik katmanı & Huvaj temizliği (`f0ea033e`), ADY `201` çözümlemesi / `33` düzeltme (`c3d76bc2`), korpus sızıntı temizliği / `78` kayıt (`d490d5a4`) | ✅ Teslim Edildi |
| **P2 (Çapraz Lehçe & ADY Kuyrukları)** | `crossDialectEquivalents` entegrasyonu (`808fe098`), ADY `106` lemma / `24` sözlük-kanıtlı Gishev OCR + `5` semantik (`2001e5d9`), `69` çok anlamlılık + `60` kaynak belirsizliği + devirler / `26` düzeltme (`52a887bc`) | ✅ Teslim Edildi |
| **P3 (Kürasyon, Test & Keşif UI)** | `/admin/curation/*` + `ConceptGraph` + `lexemesFileFormat` (`d78401f6`), alfabe/Adezhyn kuş bütünlük testleri (`0871b924`), `TASK-TAXO-UI-002` Türkçe etiket & Anlam/Biçim filtresi (`0d485151`) | ✅ Teslim Edildi |
