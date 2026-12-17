# Guncel Test Baseline

**Tarih:** 2026-12-17
**Durum:** KANONIK (SSOT)

---

## Son Dogrulanmis Sonuc

| Olcut | Deger |
|---|---|
| Ana Test Files | 210 (210 PASS) |
| Ana Tests | 1203 |
| Ana PASS | 1203 |
| Cert Test Files | 23 (23 PASS) |
| Cert Tests | 103 |
| Cert PASS | 103 |
| Toplam PASS | 1306 / 1306 |
| FAIL | 0 |

**Komutlar:** `npx tsc --noEmit` (**0 hata**) + `npx vitest run --maxWorkers=2` (**1203/1203 PASS**) + `npm run test:cert` (**103/103 PASS**) + `npm run validate:data` (**36/36 PASS**) + `npm run build` (**63/63 statik sayfa PASS**)
**Tarih:** 2026-12-17 (`41.722` lexeme [`KBD: 31.813 · COMMON: 7.518 · ADY: 2.391`], `4.674` root, `7.952` WF/family, `17.987` aktif concept, `18.913` `concept-tr`, `371` morfem, `1.535` Taksonomi V2 kenarı; `Bos rootId/WF: 0` · `Üyesiz root/WF: 0` · `Yetim concept: 0` · `Taksonomi V2 / CEFR sapma: 0`)

> **Not (2026-12-11 Dalga 1–7 & 4 Akademik Kaynak Kapanışı):** **Batch 56–63** (7 dalga kök-yayılımlı kirli kavram kümeleri temizliği: `7.858` kavram, `1.417` TR, `1.234` EN düzeltmesi) ve **Batch 64–71** (Bratov, Gişev, Şagirov, Urusov 4 PDF OCR & karşılaştırmalı kürasyonu: `+108` ADY + `+28` KBD kuş türü, `45` yanlış köklü alıntı temizliği, `32` homonim kök ayrımı + `R-NUM-9`, `56` kavram/ADY↔KBD birleştirmesi, `+8` morfem) ile tüm kontroller tam geçiştir (`29/29 validate:data`, `1218/1218 PASS`; detay: `docs/governance/reports/MIMAR_DURUM_RAPORU_2026-12-11_DALGA_1_7_VE_4_KAYNAK_KAPANIS.md`).

---

## Son Eklenen Moduller

### Morphology (P4-018: PhraseAnalyzer) — 2026-10-16 kaydi (tarihsel)
- **Dosya:** src/tests/domain/morphology/PhraseAnalyzer.test.ts
- **Test sayisi:** 30+ (PH-001 ... PH-030)
- **Kapsam:** 8 obek tipi (BARE, NumP, AdjP, PossP, PP, PartP, VP, NP)
- **Katki:** +18 test (1010 -> 1028)

### 2026-11 sonrası değişiklikler
- latinNormalize.test.ts eklendi (MVP-2, 6 test)
- ConceptId.test.ts eklendi (SSOT migration, +11)
- Budanan altyapı servislerinin 26 yetim testi silindi (commit 3bf3f96)
- Morfoloji/sözdizimi genişletmeleri (ön ek çözme, birleşik fiiller vb.)

---

## Test Sayisi Degisimi

| Donem | Ana Test | Fark | Neden |
|---|---|---|---|
| Onceki baseline | 1010 | - | - |
| 2026-10-16 | 1028 | +18 | Morphology (PhraseAnalyzer) |
| 2026-11-11 | 1048 (+6 latinNormalize) | +20 | MVP-2: latinNormalize testleri (MVP-2-KAPANIS.md) |
| 2026-11-13 | 1085 | +11 | SSOT ConceptId migration (SSOT_MIGRATION_FINAL_REPORT_2026-11-13.md) |
| **2026-11-23** | **1006 (+102 cert)** | **-79** | Budanan altyapı servisleriyle ilişiksiz testler silindi (commit 3bf3f96, 26 yetim test) + sonraki test düzenlemeleri |
| 2026-11-23 (öğleden sonra) | 1040 | +34 | curationValidate birim testleri (+32), bulk-route AUDIT-02 senaryoları, gün içindeki test düzenlemeleri |
| **2026-11-23 15:17** | **1039 (+102 cert)** | **-1** | Yetim Hotfix001_DataLoading.test.ts silindi (dictionaryService modülüyle birlikte — check-unused-modules temizliği) |
| 2026-11-23 17:41 | 1044 | +5 | Moderasyon test izolasyonu, gün içi düzenlemeler (commit fd66580: taban 1044) |
| **2026-11-24 13:31** | **1075 (+102 cert)** | **+31** | Morfoloji inflect bağlantı testleri (InflectionWiring, +10), moderasyon/kavram-agi gün içi testleri, yonetim merkezleştirme ve P4-C export commitleriyle doğrulandı (tsc 0 hata) |
| **2026-11-24 22:08** | **1078 (+102 cert)** | **+3** | REPORT-001: ReportGeneratorService ürünleştirildi — Rapor İndir (Markdown) butonu kavram-agi'ye bağlandı, REP-007/008/009 testleri (tsc 0 hata, build PASS) |
| **2026-11-25 01:43** | **1101 (+102 cert)** | **+23** | AUTH-001: admin rol modeli + oturum guard'ı — 23 auth testi (session 6, guard 11, credentials 6); 12 senaryoluk canlı duman testi + build PASS |
| **2026-11-25 03:19** | **1103 (+95 cert)** | **+2 ana / −7 cert** | A5-UI-DEMO-001: ölü demo sayfaları silindi (5 dosya, −417 satır) + 7 cert testi; NEP-003/005 canlı LayoutEngineService kapsamı yeni test dosyasına taşındı (LE-001/002) |
| **2026-11-25 (2. paket)** | **1103 (+93 cert)** | **−2 cert** | A5 devamı: ölü explorer bileşenleri silindi (ConceptDetailDrawer stub + NetworkExplorerToolbar mojibake) + NetworkExplorerPhase7_1.test.ts (UI-001/002 — yalnız isValidElement, korunacak kapsam yok) |
| **2026-11-25 (3. paket)** | **1099 (+93 cert)** | **−4 ana** | B1 başlangıcı: kök dialect.ts tip dökümü + DialectRule alt-zinciri silindi (kural depoları: 2×IDialectRuleRepository, DialectRuleRepository, DialectRule + self-contained test — hiçbiri gerçek kodu test etmiyordu). İzlenmeyen yetim kopya Dialect.ts diskten temizlendi. Alt-zincir B (Variant/DialectResolver/Bridge) incelemede |
| **2026-11-25 (MULTILINGUAL-RETIRE-001)** | **1072 (+92 cert)** | **−27 ana / −1 cert** | MultilingualExplorer alt sistemi tam emeklilik: 10 kod dosyası (~380 satır) + 11 test dosyası (28 test). Üretim tüketicisi sıfırdı; canlı servis kapsamı kaybı yok (GraphTraversal/Assembler/ConceptId/DTO testleri bağımsız duruyor). Dialect.ts ve DialectTypes.ts KORU kararı. Kod referansı ripgrep ile sıfır doğrulandı, tsc+build PASS |
| **2026-11-26 (Gunun-Kelimesi-001)** | **1080 (+92 cert)** | **+8 ana** | Günün Kelimesi yeniden yapılandırıldı: build-time havuz (SSOT senses.examples + Abaze İbrahim, 292 KB), örnekli aday önceliklendirme, çevirili iki katmanlı örnek gösterimi; GK-001..008 testleri |
| **2026-11-27 .. 2026-12-01 (ADR-GOV-016, Alfabe Rehberi & Kürasyon)** | **1102 (+92 cert)** | **+22 ana** | ADR-GOV-016 v1–v3 (`reportGovernance.test.ts`, `/admin/ceviri-denetimi`), `dialectConverter` (`щ/ш`, Palochka, Latin koruması), kompakt `lexemes.json` kürasyon yazım testleri (`bulk-route.test.ts`, `valueObjects.test.ts`), Çerkes Alfabeleri ve Sesletim Rehberi (`/sozluk/alfabe`, `AlphabetGuide.test.ts`) ve `41.899` kayıt veri/çeviri temizliği (`validate:data` 15/15 PASS) |
| **2026-12-02 .. 2026-12-04 (ADR-GOV-017, ROOTS-007, P0–P3, Adım 70–80 & ADY-205 Kapanışı)** | **1120 (+92 cert)** | **+18 ana (0 FAIL)** | P0–P1 veri/morfoloji onarımı + P2/P3 (`0` köksüz `borrowed`) + **Adım 70–80** (tek kelimelik KBD/COMMON `#1–397`) + `R-BORROWED-AR/TUR` + `R-LOAN-RUS` + **T1** (`post_diaspora_regional: 2.671`) + `RootExtractor` boş `root.form` koruması (+1) + **tek kelimelik `ADY` (`205 → 0`) kapanışı** (`adigebze.org` + yerel sözlük doğrulaması; `173` hatalı `ADY → KBD`, gerçek ADY kök bağları, `6` artifakt temizliği) + `21/21 validate:data` (`41.835` lexeme · `4.498` kök [`%93,26`] · `7.734` WF/family · `Bos rootId native: 428`) |
| **2026-12-04 .. 2026-12-05 (Öncelik 1: Tek Kelimelik `KBD + COMMON` `361 → 0` Kapanışı)** | **1120 (+92 cert)** | **0 FAIL (veri/kök +138)** | 12 kürasyon paketi (`Paket 1A`, `1B`, `2A–2E`, `3A–3E`; canlı `adigebze.org` + `5.Qarden` + `6.Sherdjes` doğrulaması) ile `17 COMMON` (`→ 0`), `33 L-WIKT-KBD-*` (`→ 0`), `145` sözlüklü `LEGACY-L` (`→ 0`) ve `152` sıfır-sözlüklü `KBD` (`→ 0`) tamamen kapatıldı (`Boş rootId native: 428 → 68`, `Boş WF: 719 → 523`); `21/21 validate:data` (`41.823` lexeme · `4.636` kök [`%94,09`] · `7.726` WF/family · `0` senkron sapması) |
| **2026-12-05 (ADR-GOV-018 WF SSOT & Veri Senkronu)** | **1120 (+92 cert)** | **0 FAIL** | `word_families.json` tek türetim hattı (`syncWordFamiliesFromLexemes`), `lexemes.json` format round-trip koruması, kanonik `circassianDefinition` şema/UI alanı; `22/22 validate:data` (`41.823` lexeme · `4.647` kök [`%94,14`] · `7.727` WF/family · `0` senkron sapması) |
| **2026-12-05 (Paket 4A–6C: `Boş rootId native 68 → 0` & `Boş WF 523 → 0`)** | **1120 (+92 cert)** | **0 FAIL (kök +11, WF +338)** | **Paket 4A–4B** (`16` özel + `52` çok kelimeli ifade) ile `Boş rootId native: 68 → 0`, ardından **Paket 5** (`105` köklü ama WF-siz) ve **Paket 6A–6C** (`363` köksüz ödünç + `4` `46985225` eşseslisi + `EN/RU boş: 4 → 0`) ile **`Boş wordFamilyId: 523 → 0` (`%100,00`)** kapandı; `22/22 validate:data` (`41.823` lexeme · `4.685` kök [`%94,35`] · `8.065` WF/family · `0` senkron sapması) |
| **2026-12-06 (KARAR-17 Homonim Kuyruğu Kapanışı + Apashev Batch 35)** | **1120 (+92 cert)** | **0 FAIL (lexeme +26)** | KARAR-17 kuyruğunun `30` girdisinin tamamı işlendi: `26` yeni homonim kaydı (`L-*-2`/`L-*-3`/`L-PREF-QUE`/`L-BE-1`), paralel oturumun açtığı `3` kayda Apashev tanım dolgusu, `1` mevcut kayıt açıklamalandı (`L-MYSYRDZHED`) — tüm tanımlar Apashev 2008'de birebir doğrulandı; ardından **Batch 35** (`20` tek-tanımlı kayıt). HOLD: `L-KHU`, `L-KHUN-3` (GOV kimlik kararı). Yeni bilinen borç: `26` homonim kaydı ailesiz (`Boş wordFamilyId: 26`); `22/22 validate:data` (`41.821` lexeme · `4.685` kök · `8.064` WF/family · `0` senkron sapması) |
| **2026-12-06 (Mikro Temizlik + Paket 7: KARAR-17 `26` Homonim Kapanışı)** | **1120 (+92 cert)** | **0 FAIL (kök +25, WF +25)** | **Mikro Temizlik** (`WF-ENEB → WF-YENEB` ile `Üyesiz WF: 1 → 0`, `15` TR/EN/RU sızıntı onarımı) + **Paket 7** (`L-BE-1 → R-BE-2/WF-BE-2` + `25` bağımsız homonim kökü/WF + `EN/RU boş: 26 → 0` + `TR Kiril: 10 → 0` + `L-SHYR-2` `бабыщ` *"ördek"* düzeltmesi); **`22/22 validate:data`**, `41.821` lexeme · `4.683` kök (`%94,35`) · `8.089` WF/family (`%100,00`) · **`Boş rootId native: 0` · `Boş WF: 0` · `Üyesiz root/WF: 0`** |
| **2026-12-06 (Apashev Batch 36–41 + KARAR-16 Concept Kuyruğu + тэрэз/къеджэн Homonim Düzeltmeleri)** | **1120 (+92 cert)** | **0 FAIL** | **Batch 36–41** (`120` tek-tanımlı kayıt, Amaltus KR-40k **on-teyitli** — şüpheli concept'ler yazım öncesi sorgulanır) + **тэрэз düzeltmesi** (homonim II pergel tanımı `L-TEREZ-2`'ye taşındı, `CORRECT` doğru çıktı; terazi = ayrı kelime `тэрэзэ` → `L-TEREZE` açıklamalandı) + **къеджэн ayrımı** (`L-KEEDZHEN-2` `READ` — parent `CALL` doğru) + **KARAR-16 concept kuyruğu**: `79` düzeltme + `17` yeni kavram (`HOW`, `MOURNING`, `AT_LEAST`, `ACCORDING_TO`, `CLEARING`, `AND_OTHERS`, `THIRD`, `SEVERAL`, `HOMESTEAD`, `ADVICE`, `DISCUSS`, `UNTIL`, `TRADE`, `RELATIVELY`, `EXCESSIVE`, `I_WONDER`, `KABARDIAN`; concept-tr `10.215+`) — hepsi Amaltus KR-40k + kullanıcı (native speaker) teyitli; teyit aracı `_scripts/Almatus_Sozlukleri.py`; `explanations` `734 → 905`; `22/22 validate:data` (`41.642` lexeme · `4.689` kök [`%97,13`] · `8.091` WF/family · `0` senkron sapması) |
| **2026-12-08 .. 2026-12-11 (Dalga 1–7 Batch 56–63 + 4 Akademik PDF OCR Kürasyonu Batch 64–71)** | **1126 (+92 cert)** | **+6 ana (200 dosya, 0 FAIL)** | `conceptRegistryCoverage.test.ts` (+3) ve yeni doğrulama testleriyle `1120 → 1126` (+`92` cert = **`1218/1218 PASS`**); **Batch 56–63** (7 dalga kök-yayılımlı kirli kavram temizliği: `7.858` kavram, `1.417` TR, `1.234` EN) + **Batch 64–71** (Bratov, Gişev, Şagirov, Urusov 4 PDF OCR kürasyonu: `+108` ADY + `+28` KBD kuş, `45` alıntı kök temizliği, `32` homonim kök ayrımı + `R-NUM-9`, `56` kavram/ADY↔KBD birleştirmesi, `+8` morfem); **`29/29 validate:data`**, `41.384` lexeme · `4.670` kök · `7.941` WF/family · `18.028` kavram · `223` morfem |
| **2026-12-12 .. 2026-12-17 (`/kavramlar`, Taksonomi V2 / CEFR, Kürasyon UI & Format Onarımı)** | **1194 (+103 cert)** | **+68 ana / +11 cert (232 dosya, 0 FAIL)** | Yeni doğrulama paketleri (`KavramlarDialectLeak.test.ts`, `KavramlarExplorer.originFilter.test.ts`, `lexemesFileFormat.test.ts`, `AdezhynBirdFamilyIntegrity.test.ts`, `ConceptLetterGraphIntegrity.test.ts`, `ConceptExplorerService` Taksonomi V2/CEFR, `root-api-404.test.ts` +11 cert) ile `1218 → 1297/1297 PASS`; `/kavramlar` lehçe sızıntı/köken ayrımı + 40 alıntı düzeltmesi, `/admin/curation/single` tam alan denkliği, `☰ Menü` duyarlı kabuk, `/admin/curation/concepts` grafik/sayfalama yenilemesi ve `serializeLexemesPreservingFormat` yazım onarımı (`36/36 validate:data`, `tsc` 0 hata; rapor: `docs/governance/reports/KAVRAMLAR_VE_KURASYON_UI_GUNCELLEME_RAPORU_2026-12-17.md`) |
| **2026-12-17 (P0–P3 Teslimatı: Dönüştürücü Güvenilirliği, ADY 201/106/69/60, Korpus Sızıntısı, Kürasyon & Keşif UI)** | **1203 (+103 cert)** | **+9 ana (233 dosya, 0 FAIL)** | P0: `TASK-ETYMOLOGY-UI-ALIGN-001` (`231f03a6`), `L-FY`/`L-FE` homonim (`961199ee`), `L-P1E` (`97fe3d2e`); P1: lehçe dönüştürücü güvenilirlik katmanı & bozuk Huvaj temizliği (`f0ea033e` · `dialectConverterAuthority.test.ts`), ADY `201` çözümlemesi (`c3d76bc2`), korpus sızıntı temizliği (`d490d5a4`); P2: `crossDialectEquivalents` entegrasyonu (`808fe098`), ADY `106` lemma/`24` Gishev OCR (`2001e5d9`), `69` çok anlamlılık + `60` kaynak belirsizliği (`52a887bc`); P3: kürasyon UI/testler (`d78401f6`, `0871b924`) + `TASK-TAXO-UI-002` (`0d485151`) — **`36/36 validate:data`**, `tsc` `0` hata, `npm run build` `63/63` statik sayfa PASS |

> **Not (2026-12-17):** Ana suit `npx vitest run --maxWorkers=2` (`210` dosya, `1203` test), sertifika suiti `npm run test:cert` (`23` dosya, `103` test) ayrı çalışır. Toplam = `1203 + 103 = 1306/1306 PASS`.

---

## Tarihsel Kayitlar

Asagidaki belgeler tarihsel test sayilari icerir, degistirilmez:

| Belge | Sayi | Donem |
|---|---|---|
| CERTIFICATION_PHASE_02_DICTIONARY.md | 104/104 | Phase 2 |
| ADR-0015 | 104/104 | Phase 2 |
| PROJECT_ROADMAP.md | 287/287 | Phase 1 |
| PROJECT_ROADMAP.md | 621/621 | Phase 4 |
| PROJECT_STATUS.md | 87/87 | Phase 6 |
| AGENTS.md | 231/231 | FAZ 5 (tarihsel) |
| MVP-2-KAPANIS.md | 1048/1048 + 6 | MVP-2 (2026-11-11) |
| SSOT_MIGRATION_FINAL_REPORT_2026-11-13.md | 1085 | SSOT migration (2026-11-13) |
| Bu belge (eski surum) | 1028/1028 | 2026-10-16 baseline (tarihsel) |

---

*Bu belge SSOT'dur. Guncelleme: yeni test sonucu alindiginda.*


