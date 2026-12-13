# TASK-GRAPH-001F FAZ 3A — Tema Grubu UI Hazırlığı Raporu

**Tarih:** 2026-12-13
**Çalışma modu:** CODE ONLY / NO DATA MUTATION — canlı veri dosyalarına sıfır yazım.
**Görev:** TASK-GRAPH-001F-FAZ3A-UI (Semantic Graph tematik ilişkilerin ayrı gösterimi)

---

## 1. Değiştirilen Dosyalar

| Dosya | Değişiklik |
|---|---|
| `src/ui/components/discovery/conceptRelationSections.ts` | **YENİ** — saf bölümleme sözleşmesi: `bucketFor` / `labelFor` / `badgeClassFor` / `groupRelations` |
| `src/ui/components/discovery/ConceptRelationList.tsx` | Üç bölümlü render (Anlamsal İlişkiler / Tema Grubu / Doğrulanmamış İlişkiler); tip yeniden adlandırma; başlık çözümleme |
| `src/tests/ui/ConceptRelationList.test.ts` | **YENİ** — 11 test (5 saf yardımcı + 6 render sözleşmesi) |
| `app/kavram/[concept]/liste/page.tsx` | Yalnızca import/yazım güncellemesi (`RelatedConceptItem` → `DiscoveryRelatedConceptItem`) |

## 2. DTO/UI Sözleşmesi

**Bulgu:** İki FARKLI veri modeli aynı ismi taşıyordu:
- Domain DTO (`src/domain/concept/ConceptExplorerDTO.ts`): `RelatedConceptItem { conceptId, type, via }` — semantik grafik verisi
- Discovery UI (`ConceptRelationList.tsx`): `RelatedConceptItem { targetId, targetConcept, relationType, score }` — arama motoru verisi

**Çözüm (birleştirme YAPILMADI):** Discovery UI tipi `DiscoveryRelatedConceptItem` olarak yeniden adlandırıldı. Domain DTO değişmedi. `SemanticRelatedItem` (UI tarafı, domain şekliyle birebir: `conceptId/type/via`) köprü tipi olarak korundu; opsiyonel `titleTr` alanı eklendi (önceden çözülmüş başlık enjeksiyonu için).

**Bölümleme sözleşmesi (`conceptRelationSections.ts`):**

| Bölüm | Tipler | Etiket |
|---|---|---|
| Anlamsal İlişkiler | `related`, `antonym`, `part_of`, `is_a` | İlgili Kavramlar / Zıt Anlamlılar / Parça-Bütün / Tür-Alt Tür |
| Tema Grubu | `thematic_group` | Tema Grubu ("tematik üyelik — anlamsal yakınlık kanıtı değildir" açıklamasıyla) |
| Doğrulanmamış İlişkiler | `same_concept_group`, `dialect_variant`, bilinmeyen | Doğrulanmamış (eski tür) |

`same_concept_group` otomatik olarak `related` VEYA `thematic_group` kabul EDİLMEZ — açıkça etiketlenmiş üçüncü bölümde kalır.

**Kavram başlığı:** `conceptId` yerine mevcut çözümleyici `getConceptDisplayNameTr` (ConceptRegistry) kullanılır; `titleTr` verilirse o tercih edilir, çözülemeyen kimlik kimliğe düşer. Yeni çeviri/kavram üretilmedi.

## 3. Test Sonuçları

| Kapı | Sonuç |
|---|---|
| `npx vitest run --config vitest.cert.config.ts src/tests/ui/ConceptRelationList.test.ts` | **11/11 PASS** |
| `npx tsc --noEmit` | **PASS** |
| `npm test` (ana paket) | **1132/1132 PASS** |
| `npm run build` | **PASS** (statik + dinamik sayfalar) |

Test kapsamı: thematic_group yalnız Tema Grubu'nda; related/antonym doğru başlık ve etikette; same_concept_group semantik sayılmaz (Anlamsal İlişkiler bölümünde görünmez); çözülemeyen kimlik fallback'i; boş liste null render (UI hatası yok); Discovery `items` modeli geriye dönük uyumlu.

Not: ana vitest yapılandırması `src/tests/ui/**` dışarıda bıraktığından UI testleri `test:cert` altında koşar (mevcut proje düzeni).

## 4. Geriye Dönük Uyumluluk

- `app/kavram/[concept]/liste/page.tsx` yalnızca `items` (Discovery modeli) kullanır — davranış değişmedi, yalnızca tip adı güncellendi.
- `semanticRelations` prop sözleşmesi korundu (opsiyonel; alan adları değişmedi, `titleTr` eklendi).
- Domain DTO (`ConceptExplorerDTO.RelatedConceptItem`) ve `ConceptExplorerService.collectSemanticRelated` çıkışı değişmedi.
- Yeni veri dosyası üretilmedi; yasaklı dosyaların hiçbirine dokunulmadı.

## 5. Açık Riskler / Backlog

1. **Sunucu bileşeni bağımlılığı:** `ConceptRelationList` artık `ConceptRegistry`'den (node:fs) başlık çözüyor — bileşen sunucu tarafında render olmalıdır. Gelecekte bir `'use client'` sayfası içine alınırsa build kırılır. Alternatif enjeksiyon yolu (`titleTr` prop) mevcut; gerekirse çözümleyiciyi prop'a taşımak ayrı backlog maddesidir.
2. **`semanticRelations` henüz sayfaya bağlı değil:** `/kavram/[concept]/liste` yalnızca `items` geçiyor. Servis → sayfa kablolaması (semanticRelations'ın DTO'dan sayfaya aktarımı) ayrı görevdir; bu görevin kapsamı dışındaydı.
3. **Geçiş dönemi UX:** Faz 3 veri dönüşümü uygulanana dek canlıdaki tüm `same_concept_group` kayıtları "Doğrulanmamış İlişkiler" bölümünde görünecektir — bilinçli tasarım kararı (doğrulanmamış olan semantik sayılmaz), ancak kablolama yapıldığında görsel yoğunluk dikkat gerektirebilir.
4. Testte `relationType: 'SYNONYM' as never` geçici kalıbı kullanıldı (enum importunun test ortamında sade tutulması için) — estetik borç, işlevsel etki yok.

---
*Faz 3 veri uygulaması yapılmadı; `task_graph_001f_apply.py`, R3 güvenlik testi ve veri dosyaları dokunulmadı. Push yapılmadı.*
