# TASK-MORPH-CACHE-INTEGRITY-002 / FREQUENCY REMOVAL — Tarihsel Frekans Arşivleme ve Kanonik Temizlik Raporu

**Tarih:** 2026-12-18
**Görev ID:** `TASK-MORPH-CACHE-INTEGRITY-002 / FREQUENCY REMOVAL`
**Sorumlu:** Gravity
**Yetki:** Baş Mimar
**Durum:** TAMAMLANDI
**Başlangıç Commit'i (Commit #1 Sonrası):** `09700ca24a69dafcaf5d5253e90224e3596dbef3` (`TASK-MORPH-CACHE-INTEGRITY-002`)

---

## 1. Arşivlenen Kayıt ve Alan Sayısı

Tüm tarihsel korpus frekans değerleri kanonik sözlükten çıkarılmadan **önce** mevcut korpus klasöründe arşivlenmiştir:

- **Arşiv Dosyası (gitignored):** `data/corpus/frequency/historical_lexicon_frequencies_2026-12-18.json`
- **Toplam Arşivlenen Alan Kaydı:** **37.299** (`sourceCorpus` alanı kayıtlarda açık kaynak belirtilmediği için uydurulmadan `null` bırakılmıştır; üst düzey `knownCorpusMetadata` alanı `data/corpus/metadata.json` (`adiga-ai/circassian-parallel-corpus v1.0`) referansını taşır; yedekler `storage/freq_removal_002_backups/2026-12-18T00-38-29-403Z/` altında alınmıştır).

| Kanonik Dosya | Frekans Alanı | Arşivlenen & Kaldırılan | Sıfır Olmayan |
|---|---|---:|---:|
| `public/data/linguistic/lexemes.json` | `corpusFrequency` | 13.532 | 7.977 |
| `public/data/linguistic/lexemes.json` | `frequency` | 1.371 | 819 |
| `public/data/linguistic/lexemes.json` | `corpusFrequencyKbd` | 869 | 152 |
| `public/data/linguistic/lexemes.json` | `corpusFrequencyAdy` | 868 | 66 |
| `public/data/linguistic/families.json` | `corpusFrequency` | 7.899 | 1.458 |
| `public/data/linguistic/families.json` | `productivity.corpusFrequency` | 4 | 0 |
| `public/data/linguistic/word_families.json` | `productivity.corpusFrequency` | 7.687 | 1.440 |
| `public/data/linguistic/word_families.json` | `productivity.mostFrequentLexemeId` | 1 | 1 |
| `public/data/linguistic/roots.json` | `productivity.corpusFrequency` | 4.486 | 1.434 |
| `public/data/linguistic/roots.json` | `productivity.adyFreq` | 205 | 45 |
| `public/data/linguistic/roots.json` | `productivity.kbdFreq` | 205 | 71 |
| `public/data/linguistic/roots.json` | `wordFamily.productivity.corpusFrequency` | 172 | 159 |
| **Toplam** | **12 alan yolu** | **37.299** | **13.622** |

*(Özel doğrulama: `L-PLHA` `corpusFrequency = 8` ve `L-PLHA-LOOK` `corpusFrequency = 8` eksiksiz arşivlendi; `frequency` alanının `1.204`'ü `corpusFrequency` ile birlikte `1.006` eşit değer taşırken `167` kayıt yalnızca `frequency` içeriyordu; `corpusFrequencyKbd/Ady` alanlarının `846/869`'u `Kbd + Ady = corpusFrequency` idi ve ayrı bir veri sözleşmesine bağlı değildi.)*

---

## 2. Kaldırılan Frekans Alanları

Yukarıdaki tablodaki **37.299** alan tümüyle kaldırılmıştır. Kanonik 4 dosyada (`lexemes.json`, `families.json`, `word_families.json`, `roots.json`) kalan yasaklı frekans alanı sayısı **`0`**'dır. Üç türetilmiş JSON dosyası + `lexemes.json` tek satır kompakt UTF-8 (BOM'suz, satır sonu `\n` olmadan) olarak korunmuştur (`word_families.json` yazımı `ADR-GOV-018` yetkili hattı `syncWordFamiliesFromLexemes(..., { stripFrequencies: true })` üzerinden yapılmıştır).

---

## 3. Değiştirilen UI, Arama ve Kürasyon Bileşenleri

- `src/components/dictionary/KelimeKarti.tsx`: `corpusFrequency`, `getFrekansRozeti` ve frekans `<Badge>` bloğu kaldırıldı.
- `src/components/dictionary/KelimeDetayDrawer.tsx`: `FamilyLexemeMember.corpusFrequency`, `{seciliKelime.corpusFrequency ? <Badge>... kullanım</Badge> : null}` ve frekans sıralaması kaldırıldı; aile üyeleri kök eşleşmesi sonrası deterministik olarak biçim uzunluğu → Kiril alfabetik → `id` sırasıyla dizildi.
- `src/components/dictionary/SozlukEkrani.tsx`: `corpusFrequency` aktarımları kaldırıldı.
- `app/api/search/route.ts`: `rankTranslationMatch` içinde eşleşme öncelikleri (`isLemma` DESC → kısa biçim → `id` ASC) korunarak `corpusFrequency` kaldırıldı.
- `app/api/sozluk/family/[id]/route.ts`, `app/api/sozluk/root/[id]/route.ts`, `app/api/sozluk/search/route.ts`: yanıt DTO'larından `corpusFrequency` çıkarıldı.
- `app/kavram/[concept]/liste/page.tsx`: `isLemma` DESC → `COMMON` DESC → kısa biçim → `id` ASC deterministik sıralamasına geçildi.
- `app/kavramlar/page.tsx`: `getLexemePriority` içindeki frekans katkısı kaldırıldı.
- `app/admin/curation/[id]/EditForm.tsx`, `src/lib/curation/buildLexemeEditInitial.ts`, `app/api/admin/curation/lexeme/route.ts`, `app/admin/curation/lexemes/page.tsx`, `app/admin/curation/roots/page.tsx`: kürasyon formundaki `KORPUS FREKANS` alanı, başlangıç değeri, API `parsedFreq` kaydı ve kök önceliğindeki frekans hesabı kaldırıldı (`isLemma` korundu).

*(Önceden mevcut `src/components/ui/KelimeDetayDrawer.tsx.backup` dosyasına dokunulmamıştır.)*

---

## 4. Güncellenen Tipler, Dizinler ve Betikler

- `src/types/dictionary.ts` (`DictionaryEntry.corpusFrequency`), `src/domain/linguistic/Lexeme.ts`, `src/domain/linguistic/Root.ts`
- `src/lib/lexemeIndex.ts`: `Lexeme.corpusFrequency` ve `pickLexeme` frekans bağımlılığı kaldırıldı (`exact form` DESC → `id` ASC deterministik seçim korundu).
- `src/lib/curation/syncWordFamilies.ts`: `stripFrequencies` seçeneği eklendi; şema normalizasyonunda `corpusFrequency` üretimi kaldırıldı.
- `scripts/archive-and-remove-frequencies.ts` *(yeni)*: arşivleme + yedekleme + kaldırma betiği.
- `scripts/sync-morphology-caches.ts`: frekans denetim özeti yasaklı alan sayımına güncellendi.
- `scripts/complete-pilot-56.mjs`, `scripts/pilot-loan-roots.mjs`: yeni kök şablonlarından `corpusFrequency: 0` kaldırıldı.
- Testler: `src/tests/lib/lexemeIndex.test.ts`, `src/tests/MorphCacheIntegrity.test.ts`, `src/tests/test-word-detail.ts`.

---

## 5. Validator'a Eklenen Kontroller

`scripts/validate-linguistic.mjs` içindeki mevcut `48` kontrolün (`36` özgün + `12` morfolojik önbellek kapısı) tamamı korunarak **49. kalıcı sıfır-toleranslı kontrol** eklendi:

- `Kanonik JSON yasakli frekans alani` (`limit <= 0`): `lexemes.json` (`corpusFrequency`, `frequency`, `freq`, `corpusFrequencyKbd`, `corpusFrequencyAdy`), `families.json` (`corpusFrequency`, `productivity.corpusFrequency`), `word_families.json` (`corpusFrequency`, `productivity.corpusFrequency`, `productivity.mostFrequentLexemeId`), `roots.json` (`corpusFrequency`, `productivity.corpusFrequency`, `productivity.adyFreq`, `productivity.kbdFreq`, `wordFamily.productivity.corpusFrequency`) alanlarından herhangi biri yeniden oluşursa çıkış kodu `1` ile başarısız olur.

---

## 6. Test ve Doğrulama Sonuçları

| Kapı | Kapsam | Sonuç |
|---|---|---|
| `npm run validate:data` | `41.722` Lexeme, `4.674` Root, `7.952` Family/WF, `0` yasaklı frekans alanı | **49/49 PASS** |
| `npx tsc --noEmit` | Tüm TypeScript kod tabanı | **0 hata** |
| `npm run build` | Next.js 16.4.6 üretim derlemesi | **63/63 PASS** |
| Hedefli Vitest (`8` dosya) | `lexemeIndex`, `MorphCacheIntegrity`, `ConceptLetterGraphIntegrity`, `AdezhynBirdFamilyIntegrity`, `ConceptExplorerService`, `bulk-route`, `lexemesFileFormat`, `valueObjects` | **8/8 dosya, 67/67 PASS** |
| Tam Vitest (`npm test`) | Paralel tam paket + 2 zaman aşımı izole doğrulaması | **209/211 PASS** paralel; izolede `ConceptLetterGraphIntegrity.test.ts` (3/3) + `CanonicalIdentityGuard.test.ts` (5/5) **PASS** |
| Sertifikasyon (`npm run test:cert`) | `vitest.cert.config.ts` | **23/23 dosya, 103/103 PASS** |
| Değişmezlik Denetimi | `lexemes`: `41.722`, `roots`: `4.674`, `families`/`word_families`: `7.952`, Keşokov: `6.050`, `L-SHE`: `R-SHE2/WF-SHE/MILK`, tek satır kompakt UTF-8 (`newlines=0`) | **PASS** |

---

## 7. Commit SHA ve Push Sonucu

- **Commit #1 (`TASK-MORPH-CACHE-INTEGRITY-002`):** `09700ca24a69dafcaf5d5253e90224e3596dbef3` (`origin/main` üzerine teslim edildi)
- **Commit #2 (`FREQUENCY REMOVAL`):** *(teslimat anında güncellenecek / final yanıtta bildirilecek)*
- **Push:** `origin/main`

---

## 8. Kalan Engeller

1. Paralel `npm test` çalıştırılırken `ConceptLetterGraphIntegrity.test.ts` (5000ms) ve `CanonicalIdentityGuard.test.ts` (30000ms) yoğun disk I/O nedeniyle tek başına koşulduğunda geçmesine karşın paralel yükte varsayılan zaman aşımına takılabilmektedir (pre-existing test süresi).
2. Tarihsel `scripts/migrations/` ve `_scripts/` altındaki eski tek seferlik betiklere dokunulmamıştır.

---

## 9. RECAP

- `37.299` tarihsel korpus frekans alanı eksiksiz olarak `data/corpus/frequency/historical_lexicon_frequencies_2026-12-18.json` içine arşivlendi ve 4 kanonik JSON dosyasından kaldırıldı (`0` kalan frekans alanı).
- Sözlük kartları, detay çekmecesi, arama API/sıralamaları, `/kavramlar`, admin kürasyon formları, merkezî tipler ve üretim betikleri frekans bağımlılığından temizlendi; arama/sıralama deterministik hâle getirildi.
- `scripts/validate-linguistic.mjs` **49/49 PASS** (frekans yasağı kalıcı kapısı dâhil), `tsc` **0 hata**, `build` **63/63 PASS**, `test:cert` **103/103 PASS** ile doğrulandı.

---

## 10. KARAR: TAMAMLANDI
