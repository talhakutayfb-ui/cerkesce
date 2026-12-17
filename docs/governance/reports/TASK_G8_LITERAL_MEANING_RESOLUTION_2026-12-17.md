# TASK-G8 — 4.405 `literalMeaning` Adayı Sınıflandırma ve Karar Raporu

- **Tarih:** 2026-12-17
- **Görev:** `TASK-G8` (`g2_literal_meaning_latin_live_6764.csv` içindeki `4.405` aday)
- **Mod:** `STRICT READ-ONLY` (Kanonik `public/data/linguistic/*` dosyalarına sıfır yazım)
- **Girdi:** [g2_literal_meaning_latin_live_6764.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g2_literal_meaning_latin_live_6764.csv) (`6.764` canlı Latin eşleşmesi içinden `2.359` geçerli/hata dışı kayıt elenerek yalnızca **`4.405`** inceleme adayı işlendi)
- **Çıktı CSV:** [g8_literal_meaning_resolution.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g8_literal_meaning_resolution.csv)

## 1. Alan Görevi Ayrımı ve İlkeler

- `meaning` / `circassianDefinition`: sözlük içi açıklayıcı tanım.
- `translations.{tr,en,ru,ar}`: hedef dil çevirileri.
- `literalMeaning`: kelimenin sözcüğü sözcüğüne / etimolojik veya bileşik açılımı.
- Gerçek sözcüğü sözcüğüne açıklamalar (`su tavugu`, `buyuk is`, `anne kiz kardes`) korunmuş; `4.405` adayın tamamı otomatik hata kabul edilmemiştir.

## 2. Karar Dağılımı (`4.405` Aday)

| Karar | Alt Kategori | Kayıt | Eylem Önerisi |
|---|---|---:|---|
| **`KEEP`** | `KEEP_TR_ASCII_LITERAL_OR_GLOSS` | **`180`** | `translations.tr` ile Türkçe diakritik katlama üzerinden eşleşen geçerli Türkçe ASCII açıklamaları koru |
| **`FIX_OCR`** | `FIX_CYR_LATIN_PALOCHKA_OCR` | **`4`** | Kiril tanım içinde Çerkesçe kelimeye bitişik Latin `I/l` karakterini standart palochka `Ӏ` yap (`L-ZYRYZU`, `L-OPERATSE`, `L-ISKUSSTVE` vb.) |
| **`FIX_CLEANUP`** | `FIX_EN_TRANSLATION_LEAK` | **`930`** | `translations.en` içeriğinin `literalMeaning` alanına kopyalandığı saf İngilizce tanım sızıntılarını (`indefinite someone`, `to bend, curve`, `ripe`, `everyone`) temizle |
| **`FIX_CLEANUP`** | `FIX_HUVAJ_BILINGUAL_DUMP` | **`73`** | `<kbd> / <ady> BÜYÜK_HARF_TR` ham Huvaj dump satırlarını `translations.tr` ile doğrulayarak temizle |
| **`FIX_CLEANUP`** | `FIX_TRUNCATED_OR_HTML_SCRAPE` | **`8`** | Kırık HTML varlığı (`&l`) veya kesik parantez/üç nokta artığını temizle (`L-SHEY`, `L-XEGHETYN`, `L-EPER`, `L-PEGHUNEGHU`) |
| **`REVIEW`** | `REVIEW_SHORT_ASCII_AMBIGUOUS` | **`1.683`** | Kısa ASCII Türkçe veya belirsiz Latin karşılıklar (`soz, kelime`, `deniz domuzu; Fok`, `su ordegi`) — otomatik silme yok, bağlamsal koruma/iyileştirme incelemesi |
| **`REVIEW`** | `REVIEW_MIXED_CYR_LATIN` | **`1.313`** | Kiril + Latin karışık açıklamalar (kaynak etiketi, takson adı veya gramer notu barındırabilir) — manuel inceleme |
| **`REVIEW`** | `REVIEW_ALLCAPS_TR_GLOSS` | **`195`** | Tamamı büyük harf Türkçe Huvaj etiketleri (`GENEL`, `BILHASSA`, `BAYGIN GIBI`) |
| **`REVIEW`** | `REVIEW_WIKTIONARY_MORPH_FRAGMENT` | **`17`** | `of къэхъун`, `causative of ...` türü Wiktionary morfolojik çapraz atıf parçacıkları |
| **`REVIEW`** | `REVIEW_HEADWORD_PLUS_TR` | **`2`** | `<kiril_başlık> <latin_açıklama>` kalıbı (`L-YUSYF`: `юсыф yusuf`) |
| **Toplam** | — | **`4.405`** | **`180 KEEP` · `4 FIX_OCR` · `1.011 FIX_CLEANUP` · `3.210 REVIEW`** |

## 3. Uygulama ve Güvenlik

Kanonik `public/data/linguistic/*` dosyalarına dokunulmamıştır (`0` değişiklik). Yazma yetkisi verildiğinde ilk düşük-riskli paket olarak `FIX_OCR` (`4`) + `FIX_CLEANUP` (`1.011`) uygulanabilir; `KEEP` (`180`) korunur ve `REVIEW` (`3.210`) yalnızca bağlamsal doğrulamayla işlenir.
