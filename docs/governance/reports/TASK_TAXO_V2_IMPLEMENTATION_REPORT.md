# TASK-TAXO-V2-IMPLEMENT — TAKSONOMİ JSON DOLDURMA RAPORU

**Tarih:** 2026-12-14
**Mod:** CONTROLLED IMPLEMENTATION (dry-run kapılarıyla)
**Sonuç:** V2 veri yapısı uygulandı, tüketici + UI uç-uca doğrulandı, tüm kapılar PASS. **Paralel oturum yazım çakışması tespit edildi — mimar kararı gerekli (Bölüm 6).**

---

## 1. Hedef Dosya Kesinleştirmesi (A bölümü)

| Öğe | Tespit | Karar |
|---|---|---|
| `public/data/linguistic/taxonomy.json` (v1) | CAT→conceptNorm ölü artefakt (0 tüketici, E:/ sabit yollu üretici `sprint_t1_taxonomy.py`), hiyerarşi **desteklemiyor** | **DEĞİŞTİRİLMEDİ** (görev kuralı) |
| `concepts.json` | 17.988 kavram SSOT (liste; `id/tr/status/en/ar`), relatedConcepts taşımaz | Referans kaynağı — değiştirilmedi |
| Concept Graph relation sözleşmesi | Kenar deposu `lexemes[].relatedConcepts` (lexeme düzeyi); `RelationType` enum'unda HYPONYM/HYPERNYM mevcut (K8 V5: disk yalnız alt→üst) | V2 kenarları **kavram düzeyinde** olduğundan lexeme'e değil ayrı SSOT dosyaya yazıldı |
| Runtime tüketici | `ConceptExplorerService` (lexemes+roots+families yükler, DTO üretir) → `/kavram/[concept]` sayfası | V2 yükleyici buraya eklendi |
| K8 kanıt sözleşmesi | `TASK_TAXO_002N_HIERARCHY_EVIDENCE_CONTRACT` (E1/E2/E3, V1–V5) | Staging + validator + apply betiğine işlendi |

**V2 veri yapısı kararı:** `public/data/linguistic/taxonomy_v2.json` —
`{ schemaVersion: "2.0.0", canonicalDirection: "HYPONYM_TO_HYPERNYM", edges: [{ hyponymConceptId, hypernymConceptId, evidence: { class, source, status, hyponymForm, ...LexemeId'ler } }] }`.
Ters yön (hypernym→hyponym listesi) runtime'da `resolveHierarchy` ile türetilir (K8 V5).

## 2. Staging (B–C bölümleri)

`storage/taxonomy_v2_candidates.json` (TASK-GRAPH-002 dry-run, 13 kenar) temel alındı; önceki analizler tekrarlanmadı.

- **Karantina (görev C.3):** `тхуей [OAK] → TREE` ve `жыгей [OAK_TREE] → TREE` — REVIEW_REQUIRED'a alındı.
- **Canlı aday: 11 kenar** — PINE, ASH_TREE → TREE (КЧЯ s.446); HORSE, COW, SHEEP, GOAT, OX, BULL, WATER_BUFFALO, DONKEY, MULE → CREATURE (КЧЯ s.447 bağlamı).
- Kuş grubu (10 kenar, бзухэр BIRD/SHOUTING sense çatışması) ve хьэ zinciri (2 kenar, DOG/BARLEY homonimi) canlıya alınmadı (görev C.4).
- Yeni CAT: 0 · Yeni concept: 0.

Çıktı: **`storage/taxonomy_v2_staging.json`** (SHA-256: `885c8da690ce01b85d769820bea0af9c8872a684270e1214059eb464b2cab042`).

## 3. Uygulama Kodu (değişen dosyalar)

| Dosya | Değişiklik |
|---|---|
| `src/domain/concept/ConceptExplorerDTO.ts` | `ConceptHierarchyItem` / `ConceptHierarchy` tipleri; DTO'ya `hierarchy?` alanı |
| `src/domain/concept/ConceptExplorerService.ts` | `TaxonomyV2Edge` tipi; `ensureHierarchyEdges()` (dosya yoksa boş — V2 opsiyonel katman); saf `resolveHierarchy(edges, conceptId)` (V5 ters-yön türetmesi); `buildDto`'ya hierarchy; cache sıfırlamaya dahil |
| `app/kavram/[concept]/page.tsx` | "Üst Kavram" (indigo) / "Alt Kavramlar" (cyan) bölümleri; chip etiketleri `getConceptDisplayNameTr`, tooltip'te conceptId + K8 kanıt kaynağı |
| `scripts/validate-linguistic.mjs` | Taksonomi V2 bölümü (dosya varsa): kirik referans / self-link / mükerrer / döngü / **kanıtsız canlı kenar** kontrolleri |
| `scripts/taxo_v2_apply.py` | **YENİ** — kontrollü uygulama: dry-run varsayılan, `--apply` kapısı, bağımsız Python yapısal denetimi (validator ikizi), SHA-256 kaydı, yedek, os.replace + fsync, manifest idempotensi (`storage/graph_taxo_v2_manifest.json`) |
| `src/tests/ConceptExplorerService.test.ts` | +5 test: saf `resolveHierarchy` (staging veriyle PINE→TREE, TREE→2 hyponym, CREATURE→9 hyponym, kanıt kaynağı taşınımı, boş durumlar) + canlı dosya varken koşullu uç-uca entegrasyon |

## 4. Doğrulama Sonuçları (D bölümü)

| Kapı | Sonuç |
|---|---|
| Dry-run (`python scripts/taxo_v2_apply.py`) | PASS — 11 kenar; kirikReferans 0 · selfLink 0 · mükerrer 0 · kanitsız 0 · dongu 0 |
| `npx tsc --noEmit` | PASS (0 hata) |
| `npm test` (tam paket) | **201 dosya / 1136 test PASS** (ilk koşuda CanonicalIdentityGuard 1 flaky başarısızlık — tek başına ve tekrar koşuda PASS; bu değişiklikle ilişkisiz, yük altında dosya tarama zamanlaması) |
| `npm run validate:data` | **PASS — 34/34** (yeni 5 Taksonomi V2 kontrolü dahil, canlı dosyayla) |
| `npm run build` | PASS |
| UI uç-uca (production server, `/kavram/PINE`) | "Üst Kavram" bölümü görünüyor, chip `ağaç` → `/kavram/TREE` bağlantısı çalışıyor |
| UI uç-uca (`/kavram/TREE`) | "Alt Kavramlar" bölümü görünüyor, PINE/ASH_TREE bağlantıları çalışıyor |
| Entegrasyon testi (canlı dosyayla) | `getConceptExplorer('PINE').hierarchy.hypernyms == [TREE]` PASS |

## 5. Kabul Kriterleri

| Kriter | Sonuç |
|---|---|
| Yeni CAT | **0** ✅ |
| Yeni concept | **0** ✅ |
| Geçersiz referans | **0** ✅ |
| Döngü | **0** ✅ |
| Mükerrer ilişki | **0** ✅ |
| Kanıtsız canlı ilişki | **0** ✅ (her kenarda E1 + kaynak; statü SOURCE_CLAIMED_NOT_VERIFIED — PDF sayfaları bağımsız doğrulanmadı, şeffaf biçimde metadata'da) |
| `validate:data` | **PASS** ✅ |

## 6. ⚠️ PARALEL OTURUM ÇAKIŞMASI — MİMAR KARARI GEREKLİ

Görev sürerken (2026-12-14 04:10, test koşum sırasında) **başka bir oturum** `public/data/linguistic/taxonomy_v2.json`'ı doğrudan yazdı:

- **12 kenar** içeriyor: benim 11 onaylı kenarım + **`OAK_TREE → TREE`** (жыгей).
- Görev tanımının **C.3 karantina talimatını ihlal ediyor** ("Şüpheli OAK / OAK_TREE / тхуей eşleşmesini karantinada tut").
- Farklı şema (taskId/mod/updatedAt anahtarları), **manifest yok, yedek yok, dry-run kaydı yok** — 001F güvenlik modelini atlıyor.
- SHA-256: `c6668019e0d190a57c7d7683481c46c954da080d3c5a57388df74ccb33ede4a6`

Bu oturum paralel yazıma **dokunmadı** (AGENTS.md sahiplik kuralı). Yapısal olarak dosya geçerli (validator PASS); yalnızca OAK_TREE kenarı görev karantinası dışında. Seçenekler:

- **(a)** OAK_TREE kenarı karantinada kalsın: `python scripts/taxo_v2_apply.py --apply` ile 11 kenarlık gated sürüm dosyayı değiştirir (otomatik yedek + manifest).
- **(b)** Paralel oturumun 12 kenarlı sürümü kalsın (C.3 yorumunun "yalnız тхуей" olduğuna mimar karar verirse).

## 7. Kalan REVIEW_REQUIRED Kayıtları (teslimat 5)

1. **Karantina (C.3):** тхуей [OAK]→TREE, жыгей [OAK_TREE]→TREE — OAK/OAK_TREE kavram ikiliği ve тхуей formunun anlamı insan incelemesi bekliyor.
2. **Homonim:** хьэ (DOG/BARLEY) — псэущхьэ→хьэ→мэлыхъуэхьэ zinciri sense seçimi bekliyor.
3. **Sense çatışması:** бзухэр (L-BZUKHER=SHOUTING fiil öbeği vs бзу=BIRD çoğul) — 10 kuş kenarı; L-BZUKHER kaydının sense/POS incelemesi.
4. **UNMAPPED (8):** къыдрыгу, щыжьдадэ, псыбабыщыхъу, псыпцӀэбабыщ; "Tarım aletleri" grubu (бацэжыхапхъэ, бел/хьэнцэ, джыдэ, жыласэ).
5. **Veri kalitesi:** жыласэ → PLANT_KINGDOM (kanıttaki "tarım aleti" iddiasıyla çelişiyor); L-PSEY остыгъай → PINE eşleşmesi şüpheli (тхуей ile benzer desen).

## 8. Teslimatlar

1. `storage/taxonomy_v2_staging.json` ✅
2. `docs/governance/reports/TASK_TAXO_V2_IMPLEMENTATION_REPORT.md` (bu rapor) ✅
3. Validator sonuçları: Bölüm 4 ✅
4. Değişen dosyalar: Bölüm 3 (canlı veri: yalnız paralel oturumun taxonomy_v2.json yazımı — bu oturum dry-run'da kald) ✅
5. Kalan REVIEW_REQUIRED: Bölüm 7 ✅

**Commit/push yapılmadı. Yeni görev/ADR açılmadı.** Canlı yazım (apply) ayrı Baş Mimar onayı bekler — Bölüm 6'daki seçenek kararıyla birlikte.
