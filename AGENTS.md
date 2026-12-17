# AGENTS



---

## FAZ DURUMU

**Tarih:** 2026-12-17
**Durum:** Faz 1-15 CLOSED · MVP-1 / MVP-1.1 / MVP-2 CLOSED · Semantic Graph MVP IMPLEMENTED / ACCEPTANCE PENDING · Veri Kalitesi, Taksonomi V2, ADR-GOV-016 / 017 / 018 & ADR-ROOTS-007 Aktif

| Dönem | Durum |
|---|---|
| Faz 1-15 (numerik fazlar) | CLOSED / COMPLETED (2026-10-03) |
| MVP-1 — Arama → Sonuç → Detay | CLOSED (KARAR-13/14, 2026-11-08) |
| MVP-1.1 — Öneriler | CLOSED (KARAR-14, 2026-11-08) |
| MVP-2 — Latin Arama | CLOSED (KARAR-15, 2026-11-11) |
| Semantic Graph MVP (`TASK-GRAPH-001C`) | **IMPLEMENTED / ACCEPTANCE PENDING** (`e6cd706e`, 2026-12-12 · mekanik kapılar PASS · `dialect_variant` 104 homonim kenarı `eb298eb2` ile temizlendi · kalan engel: `same_concept_group` %40-60 semantik gürültü — `TASK-GRAPH-001D` hükmü NEGATİF) |
| Kürasyon | `lexemes.json`'a doğrudan yazım (KARAR-16, 2026-11-14) · **2026-12-17 UI & Format Güncellemesi:** `/admin/curation/single` tam alan denkliği (`EditForm` + `FamilyList`), `/admin/curation/concepts` sayfalı liste & çakışmasız `ConceptGraph`, yalnızca `☰ Menü` duyarlı kabuk (`CurationShell`) ve `serializeLexemesPreservingFormat` kaydetme onarımı (`docs/governance/reports/KAVRAMLAR_VE_KURASYON_UI_GUNCELLEME_RAPORU_2026-12-17.md`) |
| Veri & Yönetişim (ADR-GOV-016/017/018, ROOTS-007) | **41.722 lexeme** (`KBD: 31.813 · COMMON: 7.518 · ADY: 2.391`) · **4.674 kök** · **7.952 WF/family** · **17.987 aktif kavram** · **18.913 `concept-tr`** · **371 morfem** · **1.535 Taksonomi V2 kenarı** · `validate:data` **36/36 PASS** (`0` senkron sapması · `0` üyesiz kök/WF · `0` yetim kavram · `/kavramlar` lehçe/köken uyumu `TASK-ETYMOLOGY-UI-ALIGN-001`, `L-FY`/`L-FE` & `L-P1E` homonim/IPA onarımları, lehçe dönüştürücü güvenilirlik katmanı + `crossDialectEquivalents` entegrasyonu, ADY `201`/`106`/`69`/`60` kürasyon çözümlemeleri, korpus sızıntı temizliği ve `TASK-TAXO-UI-002` tamamlandı) |

**Test:** Ana 1203/1203 (210 dosya) + Cert 103/103 (23 dosya) = **1306/1306 PASS** · `npx tsc --noEmit`: **0 hata** · `npm run build`: **63/63 PASS** (2026-12-17)

> Kanonik kaynak: docs/governance/status/CURRENT_TEST_BASELINE.md
**Kritik Teknik Borc:** 0 (P0–P3, T1, Adım 70–80, tek kelimelik `ADY` (`205 → 0`), Öncelik 1 tek kelimelik `KBD + COMMON` (`361 → 0`), P4–P7 kapanışı, **Dalga 1–7 kirli kavram kümeleri (Batch 56–63)** ve **4 akademik PDF OCR kürasyonu (Batch 64–71)** kapandı: `docs/governance/reports/MIMAR_DURUM_RAPORU_2026-12-11_DALGA_1_7_VE_4_KAYNAK_KAPANIS.md`)

---

## SEMANTIC GRAPH VE PARALEL OTURUM KURALLARI (2026-12-12)

- **Registry & Bütünlük:** Graph yazımında kaynak ve hedef `conceptId` `concepts.json` registry'sinde bulunmalıdır; self-link (`target === source`) ve mükerrer bağlantı yasaktır.
- **Morfoloji / Semantik Ayrımı:** `same_root` ve `same_word_family`, semantik yakınlık kanıtı değildir ve semantik `relatedConcepts` içinde yer almaz. `concept_mapping.json` üzerinden otomatik semantik bağlantı üretilmez.
- **Doğrulama Kapısı:** Kod veya grafik verisi değişiklikleri sonrası `npx tsc --noEmit`, `npm run build`, graph/registry testleri ve `npm run validate:data` çalıştırılmalıdır.
- **Paralel Oturum Sahipliği:** Çalışma ağacındaki paralel oturumlara ait değişiklikler sahiplik kontrolü yapılmadan commit'e alınmaz.



