# TASK-KESHOKOV-DEFINITION-002 — Keşokov Bucket B İkinci Kaynak Tanım Aktarımı Raporu

**Tarih:** 2026-12-18
**Sorumlu:** Gravity (Baş Mimar emriyle yürütüldü)
**Başlangıç Commit'i:** `ce9b4e5b`
**Öncelik:** P1
**Durum:** CLOSED / DELIVERED

---

## 1. İncelenen Bucket B Adayı ve Kesişim Dağılımı

Mevcut yerel indeks `storage/keshokov_fill/keshokov_catalog.json` (`11.823` benzersiz madde) ile `public/data/linguistic/lexemes.json` içindeki `explanations` alanı dolu `28.403` `KBD` / `COMMON` Lexeme (`ce9b4e5b` tabanı) tam madde başı ve normalize form üzerinden kesiştirilmiştir.

| Sınıf | Kayıt Sayısı | Açıklama |
|---|---|---|
| **İncelenen KBD/COMMON `explanations` dolu toplam** | **28.403** | Katalog öncesi canlı KBD+COMMON açıklamasahibi küme |
| **Katalog ile eşleşen toplam Bucket B adayı** | **7.303** | Başlangıç `7.285` tahminine Bucket A (`+10` ana madde) + iyileştirilmiş ayrıştırıcıyla güncellenmiş kesin eşleşme |
| **Kaynak eşleşmesi bulunamayan** | **21.100** | `keshokov_catalog.json` içinde ana madde eşleşmesi olmayan KBD/COMMON kayıtları |
| **Başarıyla eklenen Keşokov tanımı (`SAFE_BUCKET_B`)** | **5.277 lexeme** (**6.035** anlam) | Pilot (`50` lexeme / `58` anlam) + `53` paket (`5.227` lexeme / `5.977` anlam) |
| **Zaten mevcut olduğu için atlanan (toplam)** | **1.247 lexeme** | `330` kayıtta `Alim Kesokov` / `ALMATUS_KESHOKOV` zaten var; `917` kayıtta Keşokov metni mevcut `Apaşev 2008` / `Wiktionary (kbd)` metniyle birebir aynı |
| **Homonim / POS / Özel ad nedeniyle incelemeye ayrılan** | **778 lexeme** | `storage/keshokov_fill/bucket_b_review.csv` içine ayrıldı (otomatik yazılmadı) |
| **Karantina (`L-SHE`)** | **1 lexeme** | `L-SHE` karantinası korundu, dokunulmadı |

---

## 2. Homonim / POS / Özel Ad Nedeniyle İncelemeye Ayrılanlar (`778` Kayıt)

Otomatik birleştirilmeyip `storage/keshokov_fill/bucket_b_review.csv` dosyasına ayrılan kayıtların kırılımı:

| Neden Kodu | Adet | Açıklama |
|---|---|---|
| `CASE_DIFF_PROPN_RISK` | **345** | `lex.form` küçük harfli ve `pos != 'propn'` iken Keşokov başlığının büyük harfli olması |
| `KESHOKOV_HOMONYM_I_II` | **331** | Keşokov maddesinde `I` / `II` homonim ayrımı veya çoklu ana madde bulunması |
| `RUSSIAN_GLOSS_HOMONYM` | **64** | `Урысыбзэ...` biçiminde Rusça alıntı açıklaması içeren homonimler |
| `MULTIPLE_LEXEMES_SAME_FORM` | **32** | `lexemes.json` (KBD+COMMON) içinde aynı normalize forma sahip birden fazla lexeme bulunması |
| `POS_CONFLICT_INTERJ_VS_NOUN` | **3** | Keşokov `междом.` vs `lex.pos = noun` çatışması |
| `PROPER_NOUN_DEF_FOR_COMMON_LEXEME` | **2** | Kişi/soyad/marka tanımı taşıyan ortak ad kaydı |
| `POS_CONFLICT_INTERJ_VS_ADV` | **1** | Keşokov `междом.` vs `lex.pos = adv` çatışması |
| **Toplam** | **778** | — |

---

## 3. Paketleme, İzlenebilirlik ve Bütünlük Güvenceleri

- **Yedek:** `storage/backup_pre_keshokov_b_20261218/lexemes.json` (`72.348.404` bayt, gitignored).
- **Pilot (`pilot_50`):** `50` lexeme (`58` anlam) uygulandı (`8.76s`). Pilot sonrası ham çıktıda görülen son 2 ayrıştırıcı kenar durumu (sondaki tire `–` ve yalnız POS+sayı kalan fragmanlar) `build_keshokov_bucket_b.py` içinde temizlenip aday havuzunda `trailing_dash = 0`, `leading_num_or_freq = 0`, `trailing_page_num = 0`, `U+04CF = 0`, `LatinI = 0` sağlandı.
- **100'lük Paketler (`batch_001` – `batch_053`):** `53` paket (`52 x 100 + 1 x 27 = 5.227` lexeme, `5.977` anlam). **54/54** paketin her birinde şu 5 kapı art arda `PASS` verdi:
  1. `npm run validate:data` → `36/36 PASS`
  2. Önceki `explanations[]` öğeleri ve `meaning`/`conceptId`/`rootId`/`wordFamilyId` korundu; G9–G12 sentinelleri ve `L-SHE` sağlam
  3. Yeni eklenen `ALMATUS_KESHOKOV` açıklamalarında mükerrer kaynak/metin = `0` (`Apaşev 2008` baz çizgisi `3` aşılmadı)
  4. Korpus geneli `explanations[].kbd` Palochka kontrolü: `U+04CF = 0`, Kiril bitişik Latin `I = 0`
  5. Değişen Lexeme sayısı tam beklenen paket boyutuna eşit
- **İzlenebilirlik:** Her kaydın kaynak URL'si (`amaltus.com ... dict_id=keshokov`), madde başı ve eklenen `n` indeksleri `storage/keshokov_fill/bucket_b_trace.jsonl` (`5.277` satır) ve `storage/keshokov_fill/bucket_b_batch_log.json` (`54` paket) dosyalarına yazıldı.
- **Dosya Formatı ve Boyutu:** `public/data/linguistic/lexemes.json` tek satır sıkı UTF-8 JSON (sonunda yeni satır yok) formatında `72.348.404` bayttan `73.805.617` bayta (`+1,39 MiB`, `70,39 MiB`) güncellendi.

---

## 4. Önceki ve Sonraki Kaynak Dağılımı (`explanations[].source`)

`explanations` nesnesi toplamı: `35.643` → **`41.678`** (`+6.035`). `explanations` dolu Lexeme sayısı: `29.215` → `29.215` (tüm mevcut kaynaklar tek bir nesne dahi silinmeden korundu).

| Kaynak (`explanations[].source`) | Önce (`ce9b4e5b`) | Sonra | Fark |
|---|---|---|---|
| `Apaşev 2008` | 18.512 | 18.512 | 0 |
| `Wiktionary (kbd)` | 14.588 | 14.588 | 0 |
| `ALMATUS_KESHOKOV — Alim Keşokov Dili Sözlüğü (amaltus.com)` | 15 | **6.050** | **+6.035** |
| `Şerdces Aliy` | 992 | 992 | 0 |
| `Adıgey Enstitüsü (2011)` | 600 | 600 | 0 |
| `AIG (2006)` | 526 | 526 | 0 |
| `Alim Kesokov` | 407 | 407 | 0 |
| `Abaze` | 1 | 1 | 0 |
| `36.Kbd-Rus-Aciklamali-LSD` | 1 | 1 | 0 |
| `Apaşev 2008 / Багъы П.М. I` | 1 | 1 | 0 |
| **Toplam** | **35.643** | **41.678** | **+6.035** |

---

## 5. Son Doğrulama ve Test Sonuçları

| Kontrol | Sonuç |
|---|---|
| `npm run validate:data` | **36/36 PASS** (`SONUC: TUM KONTROLLER GECTI`) |
| `npx tsc --noEmit` | **0 hata** |
| `npx vitest run CorpusExplorerService.test.ts AdezhynBirdFamilyIntegrity.test.ts ConceptLetterGraphIntegrity.test.ts` | **3/3 dosya · 11/11 PASS** |
| `npm run build` | **63/63 PASS** |
| Paket bütünlüğü (`bucket_b_batch_log.json`) | **54/54 PASS** (`5.277` lexeme, `6.035` anlam) |
| Palochka (`U+04CF` / Kiril bitişik Latin `I`) | **0 / 0** |

---

## 6. Commit ve Git Teslimatı

- **Taban Commit:** `ce9b4e5b`
- **Teslimat Kapsamı (seçici 2 dosya):** `public/data/linguistic/lexemes.json`, `docs/governance/reports/TASK_KESHOKOV_DEFINITION_002_REPORT_2026-12-18.md` (`git add .` kullanılmadı; görev dışı çalışma ağacı dosyaları korundu).
- **Teslimat Commit SHA:** Commit/push adımıyla `main` ve `origin/main` üzerine işlenir ve teslimat yanıtında raporlanır.

---

## RECAP

1. `keshokov_catalog.json` (`11.823` madde) ile `28.403` açıklamalı KBD/COMMON Lexeme kesiştirilerek `7.303` Bucket B eşleşmesi doğrulandı (`21.100` katalog dışı).
2. `1.247` mükerrer/halihazırda mevcut kayıt atlandı, `778` homonim/POS/özel ad adayı inceleme CSV'sine (`bucket_b_review.csv`) ayrıldı, `L-SHE` karantinası (`1`) korundu.
3. Kalan `5.277` güvenli Lexeme kaydına (`6.035` edebi Keşokov tanımı) önce `50` kayıtlık pilot, ardından `53` adet `<=100` kayıtlık paketle ve her pakette `validate:data` + bütünlük + mükerrer + Palochka kapıları çalıştırılarak eksiksiz aktarım yapıldı.
4. Mevcut tüm `35.643` açıklama tek satır dahi değiştirilmeden korundu; `ALMATUS_KESHOKOV` açıklamaları `15 → 6.050` seviyesine yükseldi; `validate:data`, `tsc`, Vitest ve `npm run build` tamamı PASS verdi.

## KARAR

**TASK-KESHOKOV-DEFINITION-002 → CLOSED / ACCEPTED.**
`ALMATUS_KESHOKOV` Bucket B ikinci kaynak tanım aktarımı tüm güvenlik, şema, Palochka ve doğrulama kapılarından geçerek tamamlanmıştır. Kalan `778` homonim/POS/özel ad adayı (`storage/keshokov_fill/bucket_b_review.csv`) ayrı bir manuel inceleme işi olarak izole bırakılmıştır.
