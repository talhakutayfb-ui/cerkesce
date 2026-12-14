# TASK-GRAPH-002 — STAGING / DRY-RUN EŞLEME SONUÇ RAPORU

**Tarih:** 2026-12-14
**Görev:** Taxonomy V2 — staging/dry-run eşleme (5 aşamalı hat)
**Sonuç:** **TAMAMLANDI — 33 aday kenar işlendi, 13 onaylı aday `storage/taxonomy_v2_candidates.json`'a staging edildi. Canlıya yazılmadı.**

---

## 0. Bloker Durumu

Önceki rapordaki bloker (girdi dosyası eksik) **giderildi**: `docs/governance/reports/TASK_GRAPH_002_LINGUISTIC_EVIDENCE.md` mimar tarafından sağlandı. Hat, görev tanımındaki 5 aşamayla değişikliksizin koşturuldu. Bu rapor bloker kaydının sonuçlarla güncellenmiş halidir.

## 1. Girdi ve Kurallar

| Öğe | Değer |
|---|---|
| Kanıt girdisi | `TASK_GRAPH_002_LINGUISTIC_EVIDENCE.md` **yalnız Bölüm 1** ("Üst-alt kavram adayları", IS_A) |
| Eşleştirme hedefi | `concepts.json` (17.988 kavram) + `lexemes.json` (form→conceptId çözümlemesi) |
| Sözleşme | K8 (`TASK_TAXO_002N_HIERARCHY_EVIDENCE_CONTRACT`): E1/E2/E3 kanıt sınıfları, V1–V5 yapısal kurallar |
| Kanonik yön (V5) | Diske yalnız `HYPONYM→HYPERNYM` (alt→üst); `HYPERNYM` runtime'da türetilir |
| Kanıt statüsü | Tüm Bölüm 1 kaynakları **SOURCE_CLAIMED_NOT_VERIFIED** (PDF sayfaları bağımsız doğrulanmadı; K8 E1-claim) |

Çözümleme sırası (deterministik): birebir form → palochka normalizasyonu → çoğul `-хэр` çıkarma. Türkçe tematik üst başlıklar yalnız birebir `concept-tr` etiket eşleşmesiyle çözümlenir (alt-dizi eşleşmesi yasak).

## 2. Aşama Sonuçları

| Aşama | Sonuç |
|---|---|
| 1. Girdi okuma | 6 kanıt satırı → **33 aday kenar** (zincir `A → B → C` çift halkalara ayrıştırıldı) |
| 2. conceptId eşleştirme | 13 eşleşti · 20 elendi (8 UNMAPPED_CONCEPT, 12 AMBIGUOUS_HOMONYM) |
| 3. Yön + K8 kanıt | 13 kenarda yön `HYPONYM→HYPERNYM` olarak sabitlendi; tümü E1-claim statüsünde kaynak referanslı |
| 4. Yapısal eleme | CYCLE_DETECTED: 0 · DUPLICATE: 0 · SELF_LINK: 0 |
| 5. Çıktı paketleme | `storage/taxonomy_v2_candidates.json` (dry-run artefaktı, canlıya yazılmadı) |

## 3. Onaylı Aday Kenarlar (13)

Hepsi iki üst kavrama bağlanıyor: **TREE** (4) ve **CREATURE** (9).

| Hyponym (alt) | Hypernym (üst) | Kaynak |
|---|---|---|
| уэздыгъей [PINE] | жыг [TREE] | КЧЯ s.446 |
| кӀей [ASH_TREE] | жыг [TREE] | КЧЯ s.446 |
| жыгей [OAK_TREE] | жыг [TREE] | КЧЯ s.446 |
| тхуей [OAK] | жыг [TREE] | КЧЯ s.446 |
| шы [HORSE] | псэущхьэ [CREATURE] | КЧЯ s.447 bağlamı |
| жэм [COW] | псэущхьэ [CREATURE] | КЧЯ s.447 bağlamı |
| мэл [SHEEP] | псэущхьэ [CREATURE] | КЧЯ s.447 bağlamı |
| бжэн [GOAT] | псэущхьэ [CREATURE] | КЧЯ s.447 bağlamı |
| вы [OX] | псэущхьэ [CREATURE] | КЧЯ s.447 bağlamı |
| гуу [BULL] | псэущхьэ [CREATURE] | КЧЯ s.447 bağlamı |
| хыв [WATER_BUFFALO] | псэущхьэ [CREATURE] | КЧЯ s.447 bağlamı |
| шыд [DONKEY] | псэущхьэ [CREATURE] | КЧЯ s.447 bağlamı |
| къыдыр [MULE] | псэущхьэ [CREATURE] | КЧЯ s.447 bağlamı |

## 4. Elenen Kenarlar (20) ve Neden Kodları

### AMBIGUOUS_HOMONYM — 12 kenar

**Kuş grubu (10 kenar):** `бзухэр` üst terimi **sense çatışması** veriyor: form birebir `L-BZUKHER` → SHOUTING kavramına bağlı ("kuşlar cıvıldıyor, şarkı söylüyor..." — fiil öbeği), buna karşılık `-хэр` kırpılmış gövde `бзу` → BIRD kavramına çözümleniyor. Kanıt belgesi çoğul isim (kuşlar) olarak kullanıyor. İki aday kavram (BIRD/SHOUTING) deterministik ayrıştırılamadığı için kenarlar elendi; birebir eşleşme önceliği kuralı gereği otomatik olarak SHOUTING seçilmedi (semantik olarak yanlış kenar üretirdi: `EAGLE is_a SHOUTING`).

Elenen kenarlar: бгъэ [EAGLE], бгъащхъуэ, пцӀащхъуэ, уэрэдбзу, уэгунэбзу, хытхьэрыкъуэ, хьэрхъуп, псыджэд, пшахъуэджэд, псыхэуэ → бзухэр.

**Köpek zinciri (2 kenar):** `хьэ` gerçek homonim: `L-KHHE` → DOG ("köpek") ve `L-KHHE-2` → BARLEY ("arpa"). Kanıt bağlamı köpek anlamındadır ("hayvan → köpek → çoban köpeği") ancak repo düzeyinde ayrım insan kararı gerektirir; `псэущхьэ → хьэ` ve `хьэ → мэлыхъуэхьэ [SHEEPDOG]` kenarları elendi.

### UNMAPPED_CONCEPT — 8 kenar

| Grup | Kenar(lar) | Neden |
|---|---|---|
| Tarım aletleri (4) | бацэжыхапхъэ, бел/хьэнцэ, джыдэ, жыласэ | Üst terim "Tarım aletleri" Türkçe **tematik başlık**; `concept-tr` içinde birebir etiketi yok. Kanıt belgesinin kendi kuralı gereği tematik başlık → öğe IS_A kabul edilmez; yeni conceptId üretilmez |
| Sukunov kuşları (4) | къыдрыгу, щыжьдадэ, псыбабыщыхъу, псыпцӀэбабыщ | Form `lexemes.json` içinde bulunamadı (palochka + çoğul normalizasyonuyla da) |

### MISSING_SOURCE: 0 · CYCLE_DETECTED: 0 · DUPLICATE: 0 · SELF_LINK: 0

(İlk koşuda бгъащхъуэ iki Sukunov satırında geçtiği için DUPLICATE kodlanmıştı; üst terimin AMBIGUOUS elenmesiyle bu kayıt kuş grubu elenenlerine dahil oldu.)

## 5. Tespit Edilen Veri Kalitesi Notları (canlı yazım YASAK — mimar kararına sunulur)

1. **`L-BZUKHER` (бзухэр → SHOUTING):** fiil öbeği ("kuşlar cıvıldıyor...") tek başına kavram lexeme'i olarak kayıtlı. Kanıt belgesindeki çoğul-isim kullanımıyla çakışıyor. Kuş grubunun grafiğe alınabilmesi için bu kaydın sense/POS açısından incelenmesi gerekir.
2. **`хьэ` (DOG/BARLEY) homonimi:** çoban köpeği zincirinin (псэущхьэ → хьэ → мэлыхъуэхьэ) açılması için insan onaylı sense seçimi gerekir.
3. **`жыласэ` → PLANT_KINGDOM (tr "mıbzer"):** kanıt belgesi bu formu tarım aleti olarak listeliyor; repo kaydı bitki/fide anlamında. Üst başlık unmapped olduğundan kenar zaten elendi, ancak kaynak uyuşmazlığı not edilir.

## 6. Çıktı Artefaktı

`storage/taxonomy_v2_candidates.json` — dry-run staging dosyası: 13 kenar, her biri `type: HYPONYM`, `hyponymConceptId`, `hypernymConceptId`, lexeme formları/id'leri, `evidence {class: E1-claim, source, status: SOURCE_CLAIMED_NOT_VERIFIED}` ve kaynak satırı alanlarıyla; ayrıca 20 elenen kayıt neden kodlarıyla. **Canlı `concepts.json`/`lexemes.json` değiştirilmedi.**

## 7. Uyum Beyanı

- Yalnız Bölüm 1 (IS_A) işlendi; Bölüm 2–7'ye (antonim, eş anlamlı, homonim, ADY-KBD, türetim, PART_OF) dokunulmadı.
- Yeni conceptId/CAT üretilmedi; araştırma/madencilik yapılmadı; canlı JSON'a yazılmadı; commit/push yapılmadı.
- Tüm kanıtlar SOURCE_CLAIMED_NOT_VERIFIED statüsünde korundu; K8 V5 gereği yalnız alt→üst yönü depolandı.
