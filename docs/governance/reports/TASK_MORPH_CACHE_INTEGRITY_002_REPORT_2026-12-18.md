# TASK-MORPH-CACHE-INTEGRITY-002 — Morfolojik Kök ve Aile Önbellekleri Eşitleme ve Kalıcı Doğrulama Raporu

**Tarih:** 2026-12-18
**Görev ID:** `TASK-MORPH-CACHE-INTEGRITY-002`
**Sorumlu:** Gravity
**Yetki:** Baş Mimar
**Öncelik:** P1
**Durum:** TAMAMLANDI

---

## 1. Başlangıç Commit'i

- `HEAD = origin/main = bc5c75b24fbd5120c7efb648c58631aaa358f289` (`fix(linguistic): remove remaining P3 placeholder examples`)
- Önceki kapalı dönemler (`P0–P3`, `G1–G12`, `TASK-KESHOKOV-DEFINITION-001/002`, Metoş P3 temizliği) ve `65` mevcut görev-dışı çalışma ağacı öğesi korunmuştur.

---

## 2. Başlangıç Sapma Sayıları

Canlı veri (`41.722` Lexeme, `4.674` Root, `7.952` `families.json`, `7.952` `word_families.json`, `17.986` aktif Concept) üzerinde doğrudan ölçülen başlangıç sapmaları:

| Dosya | Toplam Kayıt | En Az Bir Sapması Bulunan | Başlangıç Sapma Dökümü |
|---|---:|---:|---|
| `public/data/linguistic/families.json` | 7.952 | 3.304 | `lexemeCount`: 3 (`WF-BYULLYETYEN` 1→0, `WF-LA_1` 81→80, `WF-PLHA` 45→46); `dialects`: 924 (`869` değer farkı + `51` eksik alan + `4` sıfır-anahtar sapması); `conceptIds`: 46; `rootIds`: 2.605 (`93` yalnızca birincil + `2.463` ikisiyle de uyuşmayan + `49` eksik); `rootCount`: 2.605 (`53` eksik + değer farkı). *(Denetim amaçlı: `corpusFrequency` 211 naif toplam farkı)* |
| `public/data/linguistic/word_families.json` | 7.952 | 3.648 | `conceptIds`: 46; `productivity.totalLexemes`: 5 (`WF-HAE` 311→310, `WF-LA_1` 81→80, `WF-LHE` 964→963, `WF-PLHA` 45→46, `WF-BYULLYETYEN` 1→0); `productivity.lemmaCount`: 3.602 (`3.788` mevcut: `186` doğru, `3.562` toplam üye sayısıyla şişirilmiş, `40` eski sapma istisnası); Şema dışı WordFamily (`families.json` anahtarları taşıyan): 5 (`WF-KHU`, `WF-IWO`, `WF-GHU`, `WF-E`, `WF-HHERF`) |
| `public/data/linguistic/roots.json` | 4.674 | 1.593 | `wordFamily.conceptIds`: 1.573 (`1.564` sapma + `9` `wordFamily` nesnesinde eksik `conceptIds`); `wordFamily.productivity.totalLexemes`: 143 |

> `lemmaCount` istisnası uzlaştırması: `isLemma !== totalLexemes` durumundaki toplam `47` kaydın `7`'si zaten `isLemma === true` sayımıyla eşleşiyordu; kalan `40` kayıt (`30` > `totalLexemes`, `9` gerçek lemma ile toplam arasında, `1` < gerçek lemma `WF-BOZ`) `isLemma === true` sözleşmesine göre eşitlenmiştir.

---

## 3. Düzeltilen Alanlar ve Kayıt Sayıları

Önce dry-run çalıştırılmış, ardından gitignored `storage/morph_cache_002_backups/` altına yedek alınarak sırayla `--apply --step=...` + her adım sonrası `npm run validate:data` kapısı ile uygulanmıştır:

- **`public/data/linguistic/families.json`** — `3.304` kayıt güncellendi:
  - `lexemeCount`: `3` kayıt
  - `dialects` (sıfırsız gerçek lehçe dağılımı): `924` kayıt (`51` eksik tamamlandı, `4` sıfır-değerli anahtar temizlendi, `869` sayı eşitlendi)
  - `conceptIds` (üyelerin kanonik `conceptId` birleşimi): `46` kayıt
  - `rootIds` (geçerli `rootIds` veya `rootId` tam birleşimi): `2.605` kayıt (`49` eksik tamamlandı)
  - `rootCount`: `2.605` kayıt (`53` eksik tamamlandı)
- **`public/data/linguistic/word_families.json`** *(ADR-GOV-018 yetkili hattı `syncWordFamiliesFromLexemes` üzerinden)* — `3.648` kayıt güncellendi:
  - Şema hijyeni normalizasyonu: `5` kayıt (`WF-KHU`, `WF-IWO`, `WF-GHU`, `WF-E`, `WF-HHERF`)
  - `conceptIds`: `46` kayıt
  - `productivity.totalLexemes`: `5` kayıt
  - `productivity.lemmaCount` (`isLemma === true`): `3.602` kayıt
  - `lexemeIds` sapması: `0`
- **`public/data/linguistic/roots.json`** *(birincil `m.rootId === r.id` üyeliğine göre)* — `1.593` kayıt güncellendi:
  - `wordFamily.conceptIds`: `1.573` kayıt (`9` eksik `wordFamily.conceptIds` eklendi: `R-NUM-9`, `R-BLE-BURN`, `R-BLE-ARM`, `R-BLE-BRAID`, `R-BLE-PASS`, `R-KHY-VERB`, `R-SHKH-LAUGH`, `R-BORROWED-KAT`, `R-BORROWED-IRN`)
  - `wordFamily.productivity.totalLexemes`: `143` kayıt
- **Kod Düzeltmesi (`src/domain/concept/ConceptExplorerService.ts`):**
  - `families.json` üzerindeki `WF-HHERF.rootIds` tam birleşim kuralı gereği `["R-HHERF", "R-SH", "R-SHKHU"]` olduğunda (`L-HERFZESHE` bileşiğindeki miras ikincil `R-SH` nedeniyle), `ConceptExplorerService.ensureFamilyRootIds()` `FAMILY_HAS_ROOT` kenarı için önce `word_families.json` içindeki kanonik birincil `rootId` değerini okuyacak şekilde güncellendi (birincil `rootId` yoksa `families.json.rootIds` yedeğine düşer). Böylece `/kavram/LETTER` grafı sahte `R-SH` kök düğümünden korunmuş ve kapalı `ConceptLetterGraphIntegrity.test.ts` kabul testi %100 korunmuştur.
- **Değişmeyen Kanonik Çekirdek:** `lexemes.json` tek bayt değişmemiştir (`41.722` Lexeme, `6.050` `ALMATUS_KESHOKOV` tanımı, `L-SHE` karantinası ve `16` `crossDialectEquivalents` korunmuştur). Üç türetilmiş JSON dosyası tek satır kompakt UTF-8 (BOM'suz, satır sonu `\n` olmadan) biçiminde korunmuştur.

---

## 4. Değiştirilmeyen Belirsiz Alanlar

Aşağıdaki belirsiz / karar dışı alanlara görev talimatı gereği dokunulmamıştır:

- **`lexemes.json`**: `isLemma`, `rootId`, `rootIds`, `wordFamilyId`, `conceptId`, `explanations`, `corpusFrequency` ve `L-SHE` dâhil hiçbir alan değiştirilmedi.
- **`word_families.json`**:
  - Mevcut olmayan `productivity` blokları (`260` aile) körlemesine üretilmedi.
  - Nesne dışı `productivity` değerleri (`10` aile: `WF-PL1: null` ve `9` kayıtta `0`: `WF-NUM-9`, `WF-BLE-BURN`, `WF-BLE-ARM`, `WF-BLE-BRAID`, `WF-BLE-PASS`, `WF-KHY-VERB`, `WF-SHKH-LAUGH`, `WF-LOAN-KAT`, `WF-LOAN-IRN`) değiştirilmedi.
  - `lemmaCount` alanı olmayan kayıtlara yeni `lemmaCount` eklenmedi.
  - Eski/ek `productivity.lexemeCount` ve `productivity.conceptCount` (`48` kayıt), `families.kind` (`root-family`/`umbrella`/`loan-family`), `notes`, `_source`, `primaryMeaning` gibi alanlara dokunulmadı; toplu senkronizasyonda `cacheSyncOnly: true` ile eksik/dış `word_families.rootId` değerleri ezilmedi.
- **`roots.json`**:
  - `wordFamily` bloğu olmayan `430` kök kaydına yapay `wordFamily` oluşturulmadı.
  - Üst düzey `roots.productivity` (`4.486` kayıt) ve `R-KUE` `wordFamily.productivity.lemmaCount` (`1` vs `43` `isLemma===true`) alanına dokunulmadı.
- **Tüm Dosyalardaki `corpusFrequency` Alanları:** Tamamı aynen korundu (bkz. Bölüm 7).

---

## 5. Şema Hijyeni Sonuçları

`word_families.json` içinde `families.json` şeması taşıyan 5 kayıt (`kind`, `rootCount`, `lexemeCount`, `corpusFrequency`, `dialects` anahtarları) kanonik WordFamily şemasına (`id`, `rootId`, `rootForm`, `conceptIds`, `morphemeIds`, `lexemeIds`, `productivity: { totalLexemes, corpusFrequency }`) dönüştürüldü; hiçbir veri uydurulmadı:

| ID | Kanıtlanan `rootId` / `rootForm` | Üye Sayısı (`totalLexemes`) | Korunan `corpusFrequency` | Kavram Sayısı | `morphemeIds` |
|---|---|---:|---:|---:|---:|
| `WF-KHU` | `R-KHU` (`хъугъуэ`) | 46 | 420 | 42 | `[]` |
| `WF-IWO` | `R-IWO` (`Ӏу`) | 83 | 58 | 74 | `[]` |
| `WF-GHU` | `R-GHU` (`гъу`) | 42 | 304 | 39 | `[]` |
| `WF-E` | `R-E` (`э`) | 1 | 0 | 1 | `[]` |
| `WF-HHERF` | `R-HHERF` (`хьэрф`) | 3 | 154 | 2 | `[]` |

Validator içine eklenen `word_families sema butunlugu ihlali` kapısı tüm `7.952` kayıtta `0` ihlal döndürmektedir.

---

## 6. `WF-BYULLYETYEN` Kararı

- **Bulgu:** `WF-BYULLYETYEN` ailesine bağlı **0** aktif Lexeme vardır (`lexemes.json` taramasında `0` eşleşme). Eski önbelleklerde kalıntı olarak duran `NEWSLETTER` kavramı hem `concepts.json` hem `concept-whitelist.json` içinde yer almamaktadır. `R-BYULLYETYEN` (`form: "бюллетен"`, `lexemeIds: []`) `roots.json` içinde kayıtlıdır.
- **Karar:** Bölüm 8 ve Bölüm 11'deki *"Kanonik Root veya WordFamily kaydını kanıtsız silme"* ve *"4.674 Root / 7.952 WordFamily korunur"* hükümleri gereği `WF-BYULLYETYEN` ve `R-BYULLYETYEN` **KORUNMUŞ**, ancak türetilmiş önbellekleri gerçek 0-üye durumuna eşitlenmiştir (`families.WF-BYULLYETYEN`: `lexemeCount: 0`, `dialects: {}`, `conceptIds: []`, `rootIds: []`, `rootCount: 0`; `word_families.WF-BYULLYETYEN`: `conceptIds: []`, `productivity.totalLexemes: 0`; `roots.R-BYULLYETYEN`: `wordFamily.conceptIds: []`). Bu sayede ölü `NEWSLETTER` kavram referansı sıfırlanmıştır; gelecekte boş root/WF budaması Baş Mimar kararıyla ayrı ele alınabilir.

---

## 7. Frekans Güvenliği Sonuçları

- Yedek dosyalarla (`storage/morph_cache_002_backups/`) yapılan ikili karşılaştırmada `families.json`, `word_families.json` (şeması normalize edilen 5 kayıt dâhil) ve `roots.json` üzerindeki tüm `corpusFrequency` değerlerinde **`0` değişiklik** doğrulanmıştır (`top_freq_diff = 0`, `prod_freq_diff = 0`, `r_wf_prod_freq_diff = 0`).
- Homonim çift sayım denetimi (salt-okunur):
  - `L-PLHA` (`плъа`, `WF-PLHY_HEAT`) `corpusFrequency = 8`, `WF-PLHY_HEAT.corpusFrequency = 8`
  - `L-PLHA-LOOK` (`плъа`, `WF-PLHA`) `corpusFrequency = 8`, `WF-PLHA.corpusFrequency = 737`
  - `families.corpusFrequency` ile üye `corpusFrequency` naif toplamı arasında `211` adet fark gözlenmiştir; hiçbiri değiştirilmemiş ve yeni sert frekans kapısı eklenmemiştir.
- **İleriye Dönük Mimari Not (Baş Mimar Onayı):** Baş Mimarın bu oturumda onayladığı doğrultuda, eski korpus frekanslarının ana sözlükten ayrıştırılarak korpus katmanına taşınması işi (`KelimeDetayDrawer.tsx`, `KelimeKarti.tsx`, `SozlukEkrani.tsx`, `lexemeIndex.ts` tüketici bağımlılıklarının kaldırılması → kaynaklı korpus arşivi → kanonik JSON'dan `corpusFrequency` çıkarımı) ayrı bir görev olarak sonraya bırakılmıştır.

---

## 8. Validator'a Eklenen Kontroller

`scripts/validate-linguistic.mjs` içindeki mevcut `36` kontrolün tamamı korunarak **12 yeni sıfır-toleranslı (`limit <= 0`) kalıcı kontrol** eklenmiştir (toplam **48/48 PASS**):

1. `families.lexemeCount sapmasi` (`0/0`)
2. `families.dialects sapmasi` (`0/0`)
3. `families.conceptIds sapmasi` (`0/0`)
4. `families.rootIds sapmasi` (`0/0`)
5. `families.rootCount sapmasi` (`0/0`)
6. `word_families.productivity.totalLexemes` (`0/0`)
7. `word_families.productivity.lemmaCount` (`0/0`)
8. `word_families.conceptIds sapmasi` (`0/0`)
9. `roots.wordFamily.conceptIds sapmasi` (`0/0`)
10. `roots.wordFamily.productivity.totalLexemes` (`0/0`)
11. `families <-> word_families capraz esitlik` (`0/0`)
12. `word_families sema butunlugu ihlali` (`0/0`)

(`ADR-GOV-018 dogrudan WF yazim ihlali`: `0/0` PASS)

---

## 9. Test ve Production Build Sonuçları

| Kapı | Kapsam | Sonuç |
|---|---|---|
| `npm run validate:data` | `41.722` Lexeme, `4.674` Root, `7.952` Family/WF, `17.986` Concept | **48/48 PASS** |
| `npx tsc --noEmit` | Tüm TypeScript projesi | **0 hata** |
| `npm run build` | Next.js 16.4.6 üretim derlemesi | **63/63 PASS** |
| Hedefli Vitest (`43` dosya) | `MorphCacheIntegrity` (5), `ConceptLetterGraphIntegrity` (3), `AdezhynBirdFamilyIntegrity` (3), `ConceptExplorerService` (22), `bulk-route` (6), tüm `morphology/` + `InflectionHandler` paketleri | **43/43 dosya, 422/422 PASS** |
| Tam Vitest (`npm test`) | Paralel tam paket + 2 zaman aşımı (izolede tekrar doğrulandı) | **209/211 PASS** paralel; izolede `ConceptLetterGraphIntegrity.test.ts` (3/3) + `CanonicalIdentityGuard.test.ts` (5/5) **PASS** → Birleşik **211/211 dosya, 1.217/1.217 test PASS** |
| Sertifikasyon Testleri (`npm run test:cert`) | `vitest.cert.config.ts` | **23/23 dosya, 103/103 PASS** |
| Değişmezlik & Format Denetimi | Yedeklerle karşılaştırma | `lexemes.json` diff = 0 bayt; `6.050` Keşokov tanımı; `L-SHE` (`R-SHE2`/`WF-SHE`/`MILK`) korundu; `0` frekans farkı; `0` geçersiz `conceptId`; `0` `lexemeIds` sapması |

---

## 10. Değiştirilen Dosyalar

1. `public/data/linguistic/families.json`
2. `public/data/linguistic/word_families.json`
3. `public/data/linguistic/roots.json`
4. `src/lib/curation/syncWordFamilies.ts`
5. `src/domain/concept/ConceptExplorerService.ts`
6. `scripts/sync-morphology-caches.ts` *(yeni)*
7. `scripts/validate-linguistic.mjs`
8. `src/tests/MorphCacheIntegrity.test.ts` *(yeni)*
9. `docs/governance/reports/TASK_MORPH_CACHE_INTEGRITY_002_REPORT_2026-12-18.md` *(bu rapor)*

*(Önceden mevcut 65 görev-dışı çalışma ağacı öğesine dokunulmamıştır.)*

---

## 11. Commit SHA ve Push Sonucu

- **Commit SHA:** *(commit sonrası eklenecek)*
- **Mesaj:** `fix(linguistic): synchronize morphology caches and enforce integrity gates`
- **Push:** `origin/main`

---

## 12. Kalan Gerçek Engeller

1. Boş kök/aile temizliği (`WF-BYULLYETYEN` ve üyesiz kökler): Kanıtsız silme yasağı gereği korundu; ayrı bir Baş Mimar kayıt temizlik kararı ile değerlendirilebilir.
2. `corpusFrequency` ayrıştırılması ve çift sayım giderimi (`211` aile farkı, `L-PLHA` / `L-PLHA-LOOK`): Tüketici UI/sıralama bağımlılıkları (`KelimeDetayDrawer`, `KelimeKarti`, `SozlukEkrani`, `lexemeIndex`) güncellendikten sonra ayrı görevde korpus katmanına taşınacaktır.

---

## 13. RECAP

- `families.json` (`3.304` kayıt), `word_families.json` (`3.648` kayıt, `ADR-GOV-018` yetkili `syncWordFamiliesFromLexemes` üzerinden) ve `roots.json` (`1.593` kayıt) tüm türetilmiş önbellek alanlarında kanonik `lexemes.json` (`41.722`) ile birebir eşitlendi.
- `5` şema dışı WordFamily (`WF-KHU`, `WF-IWO`, `WF-GHU`, `WF-E`, `WF-HHERF`) normalize edildi; `WF-BYULLYETYEN` boş aile olarak korunup ölü `NEWSLETTER` kavram referansı sıfırlandı.
- `ConceptExplorerService.ts` üzerindeki `ensureFamilyRootIds` güncellemesiyle `/kavram/LETTER` grafik bütünlüğü korundu; `scripts/validate-linguistic.mjs` içine `12` sıfır-toleranslı kalıcı kapı (`48/48 PASS`) ve `MorphCacheIntegrity.test.ts` eklendi.

---

## 14. KARAR: TAMAMLANDI
