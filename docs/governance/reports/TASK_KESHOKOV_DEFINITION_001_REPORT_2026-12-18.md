# TASK-KESHOKOV-DEFINITION-001 — Alim Keşokov Dili Sözlüğü (`ALMATUS_KESHOKOV`) İndeksleme ve Bucket A Uygulama Raporu

**Tarih:** 2026-12-18
**Sorumlu:** Gravity (Claude oturumu devralındı)
**Taban Commit:** `74c55bf5`
**Durum:** CLOSED / DELIVERED

---

## 1. Önceki `0/20` Eşleşme Sorununun Kök Neden Analizi

Claude oturumunda çalıştırılan `pilot_keshokov_001.py` (0/20) ve `pilot_keshokov_002.py` (0/18 yeni eşleşme) betiklerinin başarısızlığının iki temel kök nedeni doğrulanmıştır:

1. **Çekimli/Nadir Örnek Havuzu:** `storage/keshokov_fill/havuz.json[:20]` ve `havuz002.json` listeleri ağırlıklı olarak çekimli biçimler (`гум`, `псом`, `нэр`, `хъунущ`, `дзэр`, `урысхэм`) ve nadir bileşiklerden oluşuyordu.
2. **API Palochka ve Sayfalama Davranışı:** `amaltus.com` (`dict_id=keshokov`) veritabanında Palochka karakteri yalnızca **Latin `I`** olarak saklanmaktadır (`ӏ`/`Ӏ` aramaları 0 sonuç döndürür). Ayrıca sözlük `searchType=2` + `offset=0, 20, 40, ...` + `more='true'` parametreleriyle 20'şerli sayfalar halinde bütünüyle taranabilmektedir.

---

## 2. Katalog İndeksleme ve Ayrıştırma Sonuçları

Tam indeksleme (`storage/keshokov_fill/crawl_keshokov_catalog.py`, 33 önek: `а–я` + `I`, `ё` → `е` eşleştiği için hariç) ve HTML-farkındalıklı ayrıştırma (`storage/keshokov_fill/build_keshokov_candidates.py`) sonuçları:

| Ölçüm | Değer |
|---|---|
| Ham / Benzersiz Keşokov maddesi (`keshokov_catalog.json`) | **11.823** |
| İki noktalı kolokasyon/deyim kapsayıcısı (`headword:`) | **324** |
| Tanımı başarıyla ayrıştırılan ana madde | **10.200** (`11.480` anlam) |
| **Bucket B** (halihazırda `explanations` dolu KBD/COMMON kesişimi) | **7.285** lexeme (dokunulmadı) |
| **Bucket A** (`explanations` boş, tam doğrulanmış güvenli eşleşme) | **13** lexeme (`10` ana madde + `3` alt deyim) |
| Homonim / Özel Ad / POS Çatışması İnceleme Kuyruğu (`keshokov_homonym_review.csv`) | **16** satır |

### Ayrıştırma ve Normalizasyon Kuralları

- Gerçek madde başı her zaman HTML içindeki ilk `<b>...</b>` etiketinden (`(n)` frekans parantezi soyularak) alınmıştır; böylece `<a>` link başlığının kısaltıldığı (`культурнэ` → `культурнэ революцэ`, `зэрыхъун` → `зэрыхъун хъуащ`) sahte eşleşmeler elenmiştir.
- `head:` (`аборт:`, `хуит:`, `жэрыгъэ:`) kapsayıcıları tek sözcüklü lexeme olarak kullanılmamış, yalnızca içindeki alt deyim çıkarılmıştır.
- `<i>...</i>` içindeki uzun edebi alıntı cümleleri ve eser/sayfa atıfları (`Мазэ ныкъуэ щхъуантӀэ, ...`, `«...», 46.`) kesilmiş, yalnızca tanım öncesindeki kısa dilbilgisi kısaltmaları (`нареч.`, `плъыф.`) korunmuştur.
- Korpus kanonik sözleşmesiyle uyum için `explanations[].kbd` metinlerindeki tüm Kiril'e bitişik Latin `I`, rakam `1` ve küçük `ӏ` (`U+04CF`) karakterleri **büyük Kiril Palochka `Ӏ` (`U+04C0`)** karakterine dönüştürülmüştür.

---

## 3. Uygulanan Kanonik Değişiklikler (`15` `ALMATUS_KESHOKOV` Kaydı)

Yedek dosyası: `storage/backup_pre_keshokov_20261218/lexemes.json` (gitignored).

### Pilot Onarımı & Doğrulama (`2` kayıt)
- `L-P1E` (`пӀэ`): `ALMATUS_KESHOKOV` ek tanımındaki 3 adet küçük `ӏ` (`U+04CF`) büyük `Ӏ` (`U+04C0`) ile onarıldı (`Зыгуэрым хухэха, и увыӀэ` → `и увыпӀэ, щытыпӀэ, щылъыпӀэ.`).
- `L-GORI` (`гори`): `Грузием хыхьэ къалэ.` tanımının temizliği doğrulandı.

### Bucket A Yeni Eklenenler (`13` kayıt)
1. `L-LYGYN` (`лъыгъын`, `verb`): `Лъакъуэм вакъэ фӀэлъын.`
2. `L-MOBY` (`мобы`, `noun`): `ЦӀыху, хьэпшып е щӀыпӀэ гуэр ирагъэлъагъуэ.`
3. `L-MYDEN` (`мыдэн`, `verb`): `Пэубыдын, пэрыуэн.`
4. `L-MYMASHCH-EU` (`мымащӀэу`, `adv`): `ИкъукӀэ, егъэлеяуэ куэду.`
5. `L-MYKHUN` (`мыхъун`, `adj`): `«Хъун» псалъэм и щымыӀэныгъэ къегъэлъагъуэ.`
6. `L-MER` (`мэр`, `noun`): `Къалэм и Ӏэтащхьэ.`
7. `L-NAP-EZYP-EU` (`напӀэзыпӀэу`, `adv`): `нареч. Зэман кӀэщӀкӀэ, напӀэ зэтелъхьэгъуэкӀэ, зэшэзэпӀэу.`
8. `L-NARKOZ` (`наркоз`, `noun`): `ЦӀыху операцэ ящӀынур ягъэмэхын, ягъэундэрэщхъуэн папщӀэ хаӀу мастэ.`
9. `L-NAXUEU` (`нахуэу`, `adv`): `нареч. Мыщэхуу, белджылыуэ.`
10. `L-ERYSHE` (`Ӏэрышэ`, `noun`): `плъыф. ӀэкӀэ яша (псы).`
11. `L-AUTO-01292` (`ба хуэщӀын`, `verb` subphrase): `Ӏупэр зэгуэрым егъэӀусэн.`
12. `L-AUTO-01395` (`иджыри къэс`, `phrase` subphrase): `Къыздэсым.`
13. `L-AUTO-01608` (`фӀэщ хъун`, `verb` subphrase): `Пэжу къэлъытэн.`

### Sözlük Meta Verisi Güncellemesi
- `public/data/dictionaries.json` ve `src/data/dictionaries.json` içine Claude oturumunda eklenen `ALMATUS_KESHOKOV` sözlük kaydının `total_words` değeri ölçülen **`11823`** sayısına güncellendi.

### Korunan Sınırlar
- `meaning`, `literalMeaning`, `translations`, `conceptId`, `concept`, `pos`, `partOfSpeech`, `rootId`, `rootIds`, `wordFamilyId`, `ipa`, `dialect`, `dialectVariants`, `crossDialectEquivalents` ve karantina altındaki `L-SHE` kaydına dokunulmamıştır.
- `74c55bf5` ile teslim edilen G9–G12 sentinel kontrolleri (`L-KKHUKHTS1YK1U`, `L-UE-YOU`, `L-KHEKHYGUE-37817`, `L-TSYDY`, `L-F-YSHCH-EK-E`, `L-ZYRYZU`, `L-GUER`) ve korpus geneli `explanations[].kbd` Palochka bütünlüğü (`U+04CF = 0`, Kiril bitişik Latin `I = 0`) doğrulanmıştır.

---

## 4. Doğrulama Kapıları

| Kontrol | Sonuç |
|---|---|
| `npm run validate:data` | **36/36 PASS** (`SONUC: TUM KONTROLLER GECTI`) |
| `npx tsc --noEmit` | **0 hata** |
| `npx vitest run CorpusExplorerService.test.ts AdezhynBirdFamilyIntegrity.test.ts ConceptLetterGraphIntegrity.test.ts` | **3/3 dosya · 11/11 PASS** |
| `npm run build` | **63/63 PASS** |

---

## 5. Açık Takip / Mimari Not

- **Bucket B (`7.285` KBD/COMMON lexeme):** Halihazırda `Apaşev 2008` veya `Wiktionary` tanımı bulunan ancak `ALMATUS_KESHOKOV` edebi açıklaması içermeyen ~6.900 kayıt (`386` kayıt zaten `Alim Kesokov` etiketli açıklama taşır) yerel `storage/keshokov_fill/keshokov_catalog.json` içinde hazır durumdadır. Çoklu edebi açıklama ekleme politikası onaylanırsa ayrı bir kontrollü paket olarak uygulanabilir.
- **`16` homonim/POS/özel ad satırı:** `storage/keshokov_fill/keshokov_homonym_review.csv` içinde izole edilmiştir.
