# TASK-CORPUS-REMAINING-CURATION-002 — G18–G20 Sıralı Kürasyon Kapanış Raporu

**Tarih:** 2026-12-18

**Görev ID:** `TASK-CORPUS-REMAINING-CURATION-002`

**Sorumlu:** Gravity

**Yetki:** Baş Mimar

**Öncelik:** P1

**Başlangıç Commit'i:** `8bd82d954769c76919e8aa9274c7fd764389c054`

**Durum:** TAMAMLANDI (`G18 → G19 → G20`, `3.865 / 3.865` aday değerlendirildi)

---

## Genel Durum ve Kapsam Özeti

| Paket | Konu | İncelenen | Uygulanan (`APPLY`) | Korunan / Reddedilen (`KEEP`) | İncelemede (`REVIEW`) | Teslim Commit SHA |
|---|---|---:|---:|---:|---:|---|
| **G18** | `P3_AUTO` & `R-TEZ / WF-TEZ` | `10` | `3` | `1` | `6` | `b4022b30e67ff64e21f760822006362cbefc2f3a` |
| **G19** | Keşokov Belirsiz Eşleşmeleri | `607` | `117` (`+104` tanım) | `124` | `366` | `dc167f26b615f138027a9db3854824d75d141e1e` |
| **G20** | G5–G8 İnceleme Kuyruğu | `3.248` | `1.460` | `1.090` | `698` | *(bu son teslimat)* |
| **TOPLAM** | **Tüm Kalan Kuyruk** | **`3.865`** | **`1.580`** | **`1.215`** | **`1.070`** | — |

---

## A. G18 — `P3_AUTO` ve `R-TEZ / WF-TEZ` Kurasyonu (`10` aday)

### 1. İncelenen Kayıt Sayısı
- `10` aday (`5` kaynaksız P3 otomatik lemma: `L-FOSH`, `L-DEL`, `L-KHUERE`, `L-IUZH`, `L-NOS` + `5` korunmuş `R-TEZ / WF-TEZ` üyesi: `L-VERIFIED-01435`, `L-KBD-04291`, `L-TEZYR`, `L-TEZ`, `L-KBD-04293`).
- Çıktı CSV: `storage/curation_final_002/g18_decision.csv` (`10` satır).
- Betik: [curate-g18-p3auto-tez.ts](file:///d:/projeler/Cerkesce/scripts/curate-g18-p3auto-tez.ts).

### 2. Uygulanan Düzeltmeler (`3` Lexeme + morfolojik önbellek eşitlemesi)
1. **`L-VERIFIED-01435` (`тезэрэгон`, ADY `verb`):** Bozuk `"istilâi"` / `"table"` / `conceptId: "TABLE"` → `"topluca saldırmak, üşüşmek, üzerine çullanmak"` / `"rush upon, pounce on, crowd onto (of many)"` / `conceptId: "CROWD_PILE_ON_ATTACK"`. Kanıtlar: `30.Ady-Rus_ThreeVolumes` (*"1. Повалить (толпой, гурьбой)... 2. Навалиться, напасть..."*), `7.Ady-Rus_Tharkaho`, `2.Ady-Ara` (*"يتدافع على، يتزاحم على"*), canlı `ru`.
2. **`L-KBD-04291` (`тезын`, KBD `verb`):** Bozuk `"rengi"` (`meaning`, `tr`, `translations.tr`, `senses[0].tr`) → `"bir yüzeyde topluca bulunmak, yer almak"`. Kanıtlar: `36.Kbd-Rus-Aciklamali-LSD` (*"располагаться, находиться где-л., на поверхности чего-л."*), `18.Kbd-Ru&En`, canlı `en` / `ru`.
3. **`L-TEZYR` (`тезыр`, COMMON `noun`):** Yazım hatası `"cezali"` (`meaning`, `tr`, `senses[0].tr`) → `"ceza, para cezası"`. Kanıtlar: `36.Kbd-Rus-Aciklamali-LSD`, `18.Kbd-Ru&En`, canlı `translations.tr`. (Türkçe/Arapça *ta'zir* alıntısı etimolojik notu CSV'de korundu.)
4. **Morfolojik Önbellek Eşitlemesi:** [sync-morphology-caches.ts](file:///d:/projeler/Cerkesce/scripts/sync-morphology-caches.ts) `--apply --step=all` çalıştırıldı (`families.json`: 1, `word_families.json`: 1 ADR-GOV-018 uyumlu, `roots.json`: 1 kayıt `TABLE → CROWD_PILE_ON_ATTACK` güncellendi).

### 3. Korunan ve İncelemeye Ayrılan Kayıtlar (`1 KEEP`, `6 REVIEW`)
- **`KEEP` (`1`):** `L-KBD-04293` (`тезэрыхьын`, tüm alanları `36.Kbd-Rus-Aciklamali-LSD` ve `1.Ady-Ady_AP` ile uyumlu).
- **`REVIEW` (`6`):** `L-FOSH`, `L-DEL`, `L-KHUERE`, `L-IUZH`, `L-NOS` (bağımsız yerel sözlük madde başı tanığı yok; silme yasağı uyarınca korundu; `L-NOS` sözlüklerde yalnızca Rusça *"burun"* anlamında) ve `L-TEZ` (`17.Kbd-En_Amjad` / `5.Ady-Rus_Qarden` *"dolu (adj)"* verirken canlı kayıt *"tez, hızlı (noun)"* sahte kökteş içeriyor — silinmeden korundu).

### 4. G18 Doğrulamaları, Bellek ve Commit
- **Doğrulamalar:** `npm run validate:data` **49/49 PASS**, `npx tsc --noEmit` **0 hata**, `8/8` hedefli Vitest (**64/64 PASS**), `npm run build` **63/63 PASS**.
- **Bellek:** Sistem `%50.1`, Antigravity `1.08 GB` (`0` uyarı/durdurma).
- **Commit:** `b4022b30e67ff64e21f760822006362cbefc2f3a` (`origin/main` güncel).
- **RECAP:** `10` adaydan kaynakla kanıtlı `3` anlam/kavram/yazım hatası düzeltildi, önbellekler eşitlendi, `7` kayıt silinmeden korundu.
- **KARAR:** G18 **TAMAMLANDI / KAPATILDI**.

---

## B. G19 — Keşokov Belirsiz Eşleşmeleri (`607` aday)

### 1. İncelenen Kayıt Sayısı
- `607` aday (`storage/curation_final_001/g15_keshokov_resolution.csv` içinde uygulanmamış tüm adaylar).
- Başlangıç Keşokov tanım sayısı: `6.285` (G15 kapanışı).
- Çıktı CSV & Önizleme: `storage/curation_final_002/g19_decision.csv` (`607` satır) ve `storage/curation_final_002/g19_apply_preview.tsv` (`117` aday önizleme).
- Betik: [curate-g19-keshokov-remaining.py](file:///d:/projeler/Cerkesce/scripts/curate-g19-keshokov-remaining.py).

### 2. Uygulanan Keşokov Tanımları (`117` Lexeme, `+104` yeni `ALMATUS_KESHOKOV` tanımı)
- `6.285 → 6.389` (`139` temizlenen alt-anlamdan mükerrer `35` alt-anlam güvenlik gereği atlandı).
- **Alt Dağılım:**
  - `APPLY_VERIFIED_COMMON_NOUN` (`46`): `63` büyük-harfli isim adayının tamamı (`g19_noun_candidates_preview.tsv`) incelenerek özel ad, toponim, araba markası (`Москвич`), ülke adı (`Китай`, `Куржы`) ve POS/anlam uyumsuzlukları (`Ефэрей`, `Емынэунэ`, `Тхьэгъэлэдж`) dışlandıktan sonra anlam/TR/RU uyumlu ortak isimler eklendi.
  - `APPLY_VERIFIED_RELAXED_HTML_POS` (`43`): Keşokov HTML gramer başlığında nokta öncesi boşluk veya özel biçim (`лъэӀ .`, `лъэмыӀ .`, `частицэ.`, `вводнэ п.`, `бжыгъэцӀэ.`) içeren açık POS eşleşmeleri eklendi.
  - `APPLY_VERIFIED_UNTAGGED_NON_NOUN` (`13`): Etiketsiz sıfat/sayı/zamir kayıtları (`еджа`, `езанэ`, `екӀу`, `емызэшыж`, `емыкӀу`, `емылыдж`, `ерыщ`, `ес`, `етӀуанэрей`, `ещхьыркъабзэ`, `илъэпкъ`, `иугъащӀэ`, `иужьрей`, `хъыжьэ` önizlemesi doğrulandı).
  - `APPLY_VERIFIED_EXACT_LOWERCASE_HOMONYM` (`7`): Çoklu katalog maddeleri arasında birebir küçük-harf ortak madde başı (`аслъэн`, `нащхъуэ`, `нэгъуджэ`, `шагъдий`, `щищ`, `щитху`, `щыгъуазэ`); `L-DEGHUEN`, `L-TOK`, `L-TYRCU`, `L-TYRCU-2`, `L-SHCHAY`, `L-SHCHEXU` homonim sızıntıları önizleme denetimiyle elendi.
  - `APPLY_VERIFIED_ROMAN_HOMONYM_POS` (`3`): `L-AUE` (`союз.`), `L-SYTMI` (`частицэ.`), `L-1EY` (`плъыф.`).
  - `APPLY_VERIFIED_MULTI_LEXEME_POS_MATCH` (`3`): `L-K1ESH1` (`кӀэщӀ`, `adj`), `L-TYN-2` (`тын`, `verb`), `L-UEY-INTERJ` (`уей`, `interj`).
  - `APPLY_VERIFIED_COMMON_DEF_FALSE_PROPN` (`2`): `L-ZEGHETXYN`, `L-UNEK1UESHCH` (tanımda *"soyadı (`унэцӀэ`)"* sözcüğü geçtiği için yanlış özel-ad bayrağı almış genel sözcükler).
- **Palochka ve Güvenlik:** Eklenen `104` tanımda küçük harf `ӏ` (`U+04CF`) = `0` (`U+04C0` `Ӏ` uyumlu), mükerrer = `0`, `L-SHE` karantinası korundu.

### 3. Reddedilen (`124 KEEP`) ve İncelemede Korunanlar (`366 REVIEW`)
- **`KEEP` (`124`):** `66` Rusça yönlendirme/kısaltma taslağı (`еплъ` / `Урысыбзэ`), `42` doğrulanmış özel ad belirteci, `5` anlam uyuşmazlığı (`L-MOSKVICH`, `L-AUTO-00575`, `L-KBD-02291`, `L-KURZHY`, `L-THEGHELEDZH`), `4` ünlem/isim çatışması, `3` POS çatışması (`L-EFEREY`, `L-KBD-01345`, `L-ISHCH-Y-UK-E`), `3` çoklu-lexeme diğer POS homonimi, `1` ülke özel adı (`L-VERIFIED-00776` İran).
- **`REVIEW` (`366`):** `277` Romen `I/II` homonim bölümü, `41` çoklu katalog homonimi, `22` aynı-POS eşyazımlı homonim (`шу`, `дамыгъэ`, `шхэн`, `хьэ` vb.), `26` diğer belirsiz/eksik katalog kayıtları.

### 4. G19 Doğrulamaları, Bellek ve Commit
- **Doğrulamalar:** `npm run validate:data` **49/49 PASS**, `npx tsc --noEmit` **0 hata**, `8/8` hedefli Vitest (**64/64 PASS**), `npm run build` **63/63 PASS**.
- **Bellek:** Sistem `%48.1`, Antigravity `1.09 GB` (`0` uyarı/durdurma).
- **Commit:** `dc167f26b615f138027a9db3854824d75d141e1e` (`origin/main` güncel).
- **RECAP:** `607` adaydan `117` doğrulanmış kayda `+104` yeni Keşokov tanımı (`6.285 → 6.389`) sıfır Palochka/özel-ad/mükerrer ihlaliyle eklendi; `490` aday `KEEP`/`REVIEW` ile korundu.
- **KARAR:** G19 **TAMAMLANDI / KAPATILDI**.

---

## C. G20 — G5–G8 İnceleme Kuyruğu (`3.248` kayıt)

### 1. İncelenen Kayıt Sayısı
- `3.248` kayıt (`storage/curation_final_001/g16_review_remaining.csv` tüm satırlar: `2` `G5`, `40` `G7`, `3.206` `G8`).
- Her bir satıra tekil `APPLY` / `KEEP` / `REVIEW` kararı atandı (`1.460 + 1.090 + 698 = 3.248`).
- Çıktı CSV & Önizleme: `storage/curation_final_002/g20_decision.csv` (`3.248` satır) ve `storage/curation_final_002/g20_sample_preview.tsv`.
- Betik: [curate-g20-review-queue.py](file:///d:/projeler/Cerkesce/scripts/curate-g20-review-queue.py).

### 2. Uygulanan Temizlik ve Düzeltmeler (`1.460` `APPLY`)
Tüm `1.460` değişiklik `G8 literalMeaning` alanındaki kanıtlı sözlük/scrape sızıntılarının temizliğidir:
1. **`APPLY_CLEAR_18KBD_GRAMMAR_MT_LEAK` (`1.001`):** `18.Kbd-Ru&En` kaynaklı gramer kısaltmalı (`перех. гл.`, `неперех. гл.`, `nepereh. ch.`, `move. ch.`, `kuban-zelenchuk`) makine çevirisi tanım dökümleri.
2. **`APPLY_CLEAR_RU_EN_DICT_DEF_LEAK` (`215`):** Sonu İngilizce makine çevirisi paranteziyle biten Rusça sözlük tanımları (`борец (спортсмен) (wrestler (athlete))`) ve alan etiketi (`устар.`, `бот.` vb.) sızıntıları.
3. **`APPLY_CLEAR_ALLCAPS_LEGACY_NOISE` (`195`):** `g20_allcaps_preview.tsv` ile `195/195` satırı denetlenen, eski uyumsuz büyük-harfli Türkçe aktarım kalıntıları (`GENEL`, `BILHASSA`, `BAYGIN GIBI`, `ALACAK`, `GARIP`, `HARAM`, `ABES`, `PALANKA` vb.).
4. **`APPLY_CLEAR_WIKT_GRAMMAR_XREF_LEAK` (`16`):** `n.f.`, `act of`, `see`, `cf.` gramer/yönlendirme artıkları.
5. **`APPLY_CLEAR_WIKT_MORPH_FRAGMENT` (`15`):** `of <lemma>` / `c.f <lemma>` Wiktionary çekim parçaları (`15/15`).
6. **`APPLY_CLEAR_CYR_FULL_DEF_LEAK` (`10`):** Tam Kabardeyce sözlük tanımı/cümlesi sızıntıları.
7. **`APPLY_CLEAR_EXAMPLE_PARADIGM_DIALECT_LEAK` (`8`):** Örnek cümle (`~`), çekim tablosu (`КЪИХЫН / ...`) veya lehçe notu sızıntıları.

### 3. Korunan Gerçek Literal Anlamlar (`1.090 KEEP`) ve İnceleme Kuyruğu (`698 REVIEW`)
- **`KEEP` (`1.090`):**
  - `1.074` `KEEP_GENUINE_COMPOUND_LITERAL_CANDIDATE`: `REVIEW_SHORT_ASCII_AMBIGUOUS` içindeki çok sözcüklü birleşik anlamlar (*`su ordegi`*, *`su kenari`*, *`baba kiz kardes`*, *`deniz domuzu; Fok`*) toplu silme yasağı gereği korundu.
  - `12` `KEEP_GENUINE_MIXED_LITERAL`: `ныкъуэ + жьэ` gibi `+` / `lit.` bileşen ayrışımları korundu.
  - `4` `KEEP_GENUINE_SHORT_PLUS_LITERAL`: `bas + sebep` bileşen kayıtları korundu.
- **`REVIEW` (`698`):**
  - `605` `KEEP_REVIEW_SHORT_ASCII_AMBIGUOUS`: Tek/kısa ASCII kayıtlar (gerçek literal/ek ayrımı için korundu).
  - `51` `KEEP_REVIEW_MIXED_BORDERLINE`: Sınır durumundaki karma/parantezli Kiril-Latin kayıtları korundu.
  - `40` `KEEP_REVIEW_G7_NO_STANDALONE_RU`: Yerel sözlüklerde (`36.Kbd-Rus-Aciklamali-LSD`, `18.Kbd-Ru&En`, `1.Ady-Ady_AP`) madde başı yalnızca deyim alt-maddesi veya başka maddeye `см.` yönlendirmesi olduğundan tahminle Rusça anlam uydurulmadı; sözlük kanıtlarıyla incelemede korundu.
  - `2` `KEEP_REVIEW_G5_NO_LOCAL_SOURCE`: `L-WIKT-KBD-31988` ve `L-AUTO-00265` yerel sözlük tanığı bulunmadığından tahminle doldurulmadı.

### 4. G20 Doğrulamaları, Bellek ve Final Durum
- **`npm run validate:data`:** **49/49 PASS**
- **`npx tsc --noEmit`:** **0 hata**
- **Hedefli Vitest (`8` dosya):** **8/8 dosya, 64/64 PASS** (`MorphCacheIntegrity`, `ConceptLetterGraphIntegrity`, `AdezhynBirdFamilyIntegrity`, `ConceptExplorerService`, `bulk-route`, `lexemesFileFormat`, `lexemeIndex`, `CanonicalIdentityGuard`)
- **`npm run test:cert`:** **23/23 dosya, 103/103 PASS**
- **`npm run build`:** **63/63 PASS**
- **Bellek:** Sistem `%47.9` (`47.96 GB` toplam), Antigravity `1.12 GB` (`0` uyarı/durdurma olayı).
- **RECAP:** `3.248` inceleme kaydının tamamı sınıflandı (`1.460 APPLY`, `1.090 KEEP`, `698 REVIEW`); yalnızca kanıtlı Wiktionary/makine-çevirisi/`ALLCAPS` sızıntıları temizlendi, tüm gerçek bileşen literal anlamları ve yerel tanığı olmayan `G5/G7` kayıtları korundu.
- **KARAR:** G20 **TAMAMLANDI / KAPATILDI**.

---

## Değişmezler ve Yedekler

- **Lexeme:** `41.722` (`0` silme, `0` ekleme)
- **Root / Family / WordFamily:** `4.674` / `7.952` / `7.952` (`0` sapma, `0` ADR-GOV-018 ihlali)
- **Keşokov `ALMATUS_KESHOKOV` Tanımları:** `6.285 → 6.389` (`+104`, `L-SHE` korundu)
- **Yasaklı Frekans Alanları:** `0` (`corpusFrequency`, `frequency`, `freq`)
- **Dosya Formatı:** Tek satır kompakt UTF-8, BOM yok, sondaki newline yok
- **Yedek Konumları (`storage/curation_final_002/backups/`, gitignored):**
  - `lexemes_pre_g18_2026-12-18T01-37-51-637Z.json`
  - `lexemes_pre_g19_20261218T014745Z.json`
  - `lexemes_pre_g20_20261218T015207Z.json`
- **Çalışma Ağacı:** Önceki `65` görev-dışı değişiklik eksiksiz korundu.
