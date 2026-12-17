# Çerkesce Sözlük — Proje Durum ve Veri Temizliği Raporu

**Tarih:** 2026-12-01  
**Durum:** Faz 1–15 `CLOSED / COMPLETED` · MVP-1 / MVP-1.1 / MVP-2 `CLOSED` · ADR-GOV-016 Aktif  
**Başlıca Kanonik Belgeler:** [PROJECT_STATUS.md](../status/PROJECT_STATUS.md) · [CURRENT_TEST_BASELINE.md](../status/CURRENT_TEST_BASELINE.md) · [ROADMAP.md](../status/ROADMAP.md) · [AGENTS.md](../../../AGENTS.md)

---

## 1. Yönetici Özeti

Çerkesce Sözlük platformunun çekirdek motorları (Morfoloji, Keşif, API Ağ Geçidi, Analitik/Dışa Aktarım, Yönetişim ve MVP arama akışı) tamamlanmış durumdadır. 26 Kasım – 1 Aralık 2026 dönemindeki çalışmalarla **ADR-GOV-016** Yönetişim Merkezi (`/admin/ceviri-denetimi`), **Çerkes Alfabeleri ve Sesletim Rehberi** (`/sozluk/alfabe`) ve **`41.899` lexeme** üzerinde kapsamlı çok dilli veri/çeviri temizliği tamamlanmıştır.

Güncel doğrulama sonuçları (`HEAD: fe207b5` veri tabanı üzerinde):
- **`npm test` (Ana Suit):** **195** dosya / **1.102** test **PASS** (`0` hata)
- **`npm run test:cert` (Sertifika Suiti):** **22** dosya / **92** test **PASS** (`0` hata)
- **Toplam Test Başarısı:** **1.194 / 1.194 PASS**
- **`npm run validate:data`:** **15 / 15 PASS** (`0` mükerrer ID, `0` kırık `rootId`/`wordFamilyId` referansı)

---

## 2. Veri Envanteri ve Yönetişim Ölçümleri (`ADR-GOV-016`)

### 2.1 Genel Envanter (`health.json` & `validate-linguistic.mjs`)

| Ölçüt | Değer | Limit / Durum |
|---|---:|---|
| Toplam Lexeme (`lexemes.json`) | **41.899** | PASS |
| Toplam Kök (`roots.json`) | **3.683** | PASS |
| Toplam Kelime Ailesi (`word_families.json`) | **7.192** | PASS |
| Mükerrer ID / Eksik Çekirdek Alan | **0 / 0** | Limit `<= 0` PASS |
| Geçersiz Dialect / Geçersiz POS / POS Çakışması | **0 / 0 / 0** | Limit `<= 0` PASS |
| Kırık `rootId` / `wordFamilyId` (`families` & `word_families`) | **0 / 0 / 0** | Limit `<= 0` PASS |
| Üyesiz Kök / Üyesiz Kelime Ailesi | **14 / 5** | İsteğe bağlı temizlik |

### 2.2 Lehçe ve POS Dağılımı

| Boyut | Dağılım |
|---|---|
| **Lehçe (`dialect-audit.json`)** | `KBD`: **30.929** · `COMMON`: **7.440** · `ADY`: **3.530** (`0` geçersiz; Apazhev işaretli: `518`, Çoklu-lehçe form: `6`) |
| **Sözcük Türü (`pos-audit.json`)** | `noun`: **19.516**, `verb`: **16.005**, `adj`: **2.661**, `adv`: **1.742**, `phrase`: **876**, `propn`: **441**, `interj`: **233**, `num`: **120**, `part`: **91**, `pron`: **71**, `prefix`: **41**, `adp`: **39**, `symbol`: **32**, `conj`: **31** |

### 2.3 Çeviri Kalitesi Dönüşümü (`translations-audit.json`)

| Metrik | Son Oturum Başlangıcı (`a18985b` sonrası) | Güncel Durum (2026-12-01) | Notlar |
|---|---:|---:|---|
| `TR` içinde Kiril sızıntısı | 2 | **0** | `L-APAZHEV-G12-26/27` Türkçeleştirildi, etimoloji `notes`'a alındı |
| `TR` içinde Arapça sızıntısı | 0 | **0** | Önceki adımda (`9fbf8a7`) 3 kayıt temizlenmişti |
| `EN` içinde Kiril / Arapça | 2 / 0 | **0 / 0** | `L-APAZHEV-G12-26/27` dahil sıfırlandı |
| `RU` içinde Latin kelime / kesik OCR | 11 | **0** | `b10fb20`'deki `90` kayda ek olarak kalan `11` botanik/OCR kaydı giderildi |
| `TR` / `EN` / `RU` boş alan | 1 / 1 / 1 | **0 / 0 / 0** | `L-HAKUNOV-PLANT-225` tamamlandı |
| `conceptId` boş alan | 1 | **0** | `L-HAKUNOV-PLANT-225` → `PLANT` |
| `TR İngilizce B` (karma) | 0 | **0** | Önceki temizlikte sıfırlandı |
| `TR İngilizce A` (tam) | 6 | **4** | Kalan 4 kayıt Türkçe yanlış pozitif (`Kur'an`, `not`, `an`) |
| `TR == EN` eşleşmesi | 345 | **96** | **249** kayıt düzeltildi (`2e17451`); kalan **96** geçerli ortak sözcük/özel ad |

---

## 3. Dönemsel Öne Çıkan Teslimatlar (2026-11-26 – 2026-12-01)

### 3.1 Arayüz ve Altyapı Özellikleri
- **Çerkes Alfabeleri ve Sesletim Rehberi (`/sozluk/alfabe` — commit `cbf48b3`):** Adige (Batı), Kabardey (Doğu), Evrensel Latin, 2015 Türkiye Çerkes Alfabesi eşlemeleri, IPA ses değerleri, harf grupları ve `AlphabetGuide.test.ts` doğrulaması.
- **ADR-GOV-016 v1–v3 & Çeviri Denetimi UI (`781d2ae`, `d1168dc`, `be2f237`, `0798491`):** Sağlık, kök, kavram, çeviri, POS ve lehçe denetim raporlarını üreten yönetişim hattı ve arayüzü; `TR homograf` filtresi.
- **Dönüştürücü & Kürasyon Sertleştirme (`916e408`, `4279161`):** `щ/ш`, Palochka (`Ӏ`) ve Latin koruma testleri; kompakt single-line `lexemes.json` yazımı ile `rootId`/`meaning` senkron garantisi.
- **Günün Kelimesi Birleşik Havuzu (`999a32f`):** İstemcide `lexemes.json` parse etmeden build-time üretilen birleşik örnekli havuz (`292 KB`) + iki katmanlı çevirili örnek gösterimi.

### 3.2 Sözlük Kürasyonu ve Veri Onarımları
- ***Çerkes Alfabeleri (2015)* Sözlük Katkısı (`af91cee`, `a28fb9e`):** Batı (`ADY`) diyalektine **51** yeni temiz madde (`45` ana + `6` Hold Batch 2) eklendi.
- **Yapısal Referans Temizliği (`c6b50c5`, `73e9483`):** `families.json` (`5` ölü `L-`), `roots.json` (`25 + 20` ölü `L-`), `word_families.json` (`169` ölü `R-`) ve `lexemes.json` `derivation.rootIds` içindeki kırık bağlar temizlendi.
- **Çok Dilli Sızıntı & Anlam Onarımları (`7760f42`, `9fbf8a7`, `b10fb20`, `a18985b`, `2e17451`, `fe207b5`):**
  - `L-GHEY` anlam onarımı (*kıtlık yılı, bereketsiz yıl*).
  - **263** `TR İngilizce` ve çok kelimelik `TR == EN` kaydının temizlenmesi (`a18985b`).
  - **345** kalan `TR == EN` kaydının tam tasnifi: **249** çeviri/anlam onarımı (`157` TR + `92` EN; `L-DAMBYRE`, `L-P1YREGU`, `L-VERIFIED-01538` dahil) ve **96** ortak sözcük/özel adın korunması (`2e17451`).
  - Kalan **28** denetim maddesinin (`7` kaymış `abaze_*`/`L-IORDAN` `RU` kaydı, `3` bozuk `TR`/`EN` (`L-GHESHCH-EKHUN`, `L-P-REGU`, `L-KHEKHYGUE-37565`), `2` Apazhev Kiril sızıntısı, `11` botanik/OCR `RU` Latin sızıntısı, `4` `TR` kalite düzeltmesi, `1` boş `L-HAKUNOV-PLANT-225`) topluca kapatılması (`fe207b5` içinde doğrulandı).
- **Paralel Kürasyon Akışları:** `Synonyms Batch 21–32`, `Apasev Batch 1–4`, `Hakunov` bitki/kök çalışmaları ve `Wiktionary IPA 590` / `AR` zenginleştirmeleri.

---

## 4. Açık Alanlar ve Sonraki Adımlar

| Alan | Mevcut Sayı | Öncelik / Not |
|---|---:|---|
| Eksik Arapça çeviri (`AR boş`) | **8.185** | Hedefli batch'ler ile düşürülmeye devam ediyor |
| Boş kelime ailesi (`WF boş`) | **3.246** | Mevcut baseline limitinde (`<= 3.246`), eşleştirme bekliyor |
| Boş `rootId` (ham / native) | **7.070** / **5.042** | Mevcut baseline limitlerinde (`<= 7.070` / `<= 5.061`) |
| Kavram asılı WF referansı | **341** aile (`364` değer) | `concepts-audit.json` üzerinde izleniyor |
| Üyesiz kök / kelime ailesi | **14** kök / **5** WF | Kullanılmayan kayıtların ileride arşivlenmesi |
| Kritik Teknik Borç / Regresyon | **0** | Tüm testler (`1.194/1.194`) ve şema kontrolleri (`15/15`) yeşil |
