# TASK-CORPUS-LEAK-AUDIT-001 — Latin, Çeviri, POS/Sense ve OCR Korpus Denetim Raporu

**Tarih:** 2026-12-17  
**Kanonik Veri:** [lexemes.json](file:///d:/projeler/Cerkesce/public/data/linguistic/lexemes.json) (`41.722` lexeme · `4.674` kök)  
**Yedek:** [lexemes_pre_20261217_corpus_leak_p1.json](file:///d:/projeler/Cerkesce/storage/lexemes_pre_20261217_corpus_leak_p1.json)  
**Denetim CSV Çıktıları:** `storage/corpus_leak_audit_001/`

---

## 1. FreeAI 6 Başlık Altında Salt-Okunur Tarama Özeti (Düzenleme Öncesi Ölçüm)

### 1.1 `literalMeaning` Alanındaki `6.829` Latin Karakter Eşleşmesi
`6.829` eşleşmenin tamamı hata değildir; sınıflandırma şu şekildedir ([literal_meaning_latin_classification.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_001/literal_meaning_latin_classification.csv)):

| Sınıf | Sayı | Değerlendirme |
|---|---:|---|
| `SHORT_ASCII_AMBIGUOUS` | `2.464` | Çoğunlukla kısa Türkçe ASCII (`deniz`, `su kenari`, `sira 1`) ve kısa İngilizce karşılıklar — P2 inceleme kuyruğu |
| `TURKISH_DIACRITIC_VALID` | `1.534` | Geçerli Türkçe açıklama (`ç, ğ, ı, ö, ş, ü` içerir) — hata değil |
| `ENGLISH_GLOSS_IN_LITERAL_MEANING` | `1.074` | `literalMeaning` içine sızmış İngilizce tanımlar (`indefinite someone`, `to bend, curve`) — P2 inceleme kuyruğu (toplu silinmedi) |
| `MIXED_CYRILLIC_AND_LATIN_OTHER` | `876` | Kiril tanım içinde kaynak etiketi / bilimsel ad / İngilizce karışımı — P2 inceleme kuyruğu |
| `TURKISH_ASCII_VALID` | `494` | Geçerli Türkçe (`translations.tr` veya Türkçe ek örüntüsüyle uyumlu) — hata değil |
| `CYRILLIC_WITH_ROMAN_NUMERAL` | `240` | Geçerli akademik KBD homonim numaralandırması (`Щтэн II`, `ЩӀэн I, 2`) — hata değil |
| `SCIENTIFIC_BINOMIAL_LATIN` | `82` | Geçerli botanik/zooloji Latince takson adları (`Convallaria majalis`, `Viburnum`) — hata değil |
| **`SCRAPED_BOILERPLATE_TYPE_DEF`** | **`65`** | Wiktionary/kaikki kazıma artığı (`"<kelime> Type: noun Definitions:"`) — **bu pakette temizlendi (`literalMeaning` silindi)** |

### 1.2 `translations.{tr,en,ru,ar}` Dil/Alfabe Uyuşmazlıkları ([translations_lang_mismatch.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_001/translations_lang_mismatch.csv))
- **Toplam sinyal (`7`):**
  - `en_has_turkish_words` (`3`): `L-XEHAZHYN` (`firar etmek`), `L-XEK-YZHYN` (`istifa etmek; feragat`), `L-VERIFIED-00512` (`giderilmek; tazmin etmek`) → **bu pakette İngilizceye düzeltildi.**
  - `en_has_non_ascii_diacritic` (`3`): `L-KHEKHYGUE-38087` (`Boötes`), `L-BRATOV-BIRD-061` (`Krüper's`), `L-BRATOV-BIRD-064` (`Güldenstädt's`) → geçerli Latin umlaut, **false positive (dokunulmadı).**
  - `tr_has_cyrillic` (`1`): `L-POEZD` (`tren (Rusça alıntı; yerli biçim: мафӀэгу / мэшӀоку)`) → kasıtlı yerli karşılık notu, **false positive (dokunulmadı).**

### 1.3 POS–Concept Uyuşmazlık Sinyalleri ([pos_concept_mismatch.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_001/pos_concept_mismatch.csv))
- **Toplam sinyal (`26`):** `verb_non_infinitive` (`15`), `noun_on_TO_concept` (`10`), `nonverb_mak_infinitive` (`1`).
- Kesin doğrulanan `4` kayıt bu pakette düzeltildi: `L-SHYPSYRANE` (`MIND` → `COMMON_NETTLE`), `L-XETYGH` (`WHO` → `BE_IN`), `L-KHEMBY1UN` (`noun` → `verb`), `L-DZHABGHUMK-E` (`verb` → `adv` / `"sağa, sağ tarafa"`). Kalanlar çekimli/isim-fiil nitelikli olup P2 incelemesine bırakıldı.

### 1.4 Sense–Concept Uyuşmazlıkları ([sense_concept_mismatch.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_001/sense_concept_mismatch.csv))
- **Toplam sinyal (`4`):** `L-FE`, `L-KBD-02613`, `L-WIKT-KBD-30285`, `L-WIKT-KBD-30449` → **tamamı (`4/4`) bu pakette ana `conceptId` ile senkronize edildi.**

### 1.5 Homonim Çok Anlamlılık ve Tekil Çiftler ([homonym_multi_concept.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_001/homonym_multi_concept.csv))
- **`3+` farklı kavramlı `senses` (`11` kayıt):** `L-FE` (`YOU_PLURAL` ayrımı bu pakette tamamlandı) dışındaki `10` çok anlamlı kök/lexeme (`L-GUASHE`, `L-BZE`, `L-FE-2`, `L-SH1Y`, `L-SHE` [karantina korundu], `L-ZHY`, `L-SHHE`, `L-BGHE`, `L-SHYLE`, `L-SANE`) P2 kuyruğunda korundu.
- **Aynı `(form, dialect, conceptId)` çifti (`2` kayıt / `1` çift):** `L-F1Y` ve `L-F1Y-2` (`GOOD`) — P2 birleştirme incelemesine raporlandı.

### 1.6 OCR ve Yazım Anomalileri ([ocr_anomalies.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_001/ocr_anomalies.csv))
- Biçim alanında rakam bulunan `2` anatomi ibaresi (`L-KHEKHYGUE-37817`: `Ӏ2`, `L-KHEKHYGUE-37956`: `4-р`) P2 kaynak doğrulaması için belgelendi.
- Doğrulanan Türkçe yazım hatalarından `L-NEXUNE` (`aydinlık` → `aydınlık`) ve `L-KEYZERAPSHCH` (`metrelık` → `metrelik, ölçü aleti`) bu pakette düzeltildi.

---

## 2. Uygulanan Mekanik / Doğrulanmış Düzeltmeler (`78` Benzersiz Lexeme ID)

1. **`65` kazıma artığı:** `"<kelime> Type: <pos> Definitions:"` kalıbındaki bozuk `literalMeaning` alanı silindi.
2. **`4` Sense–Concept senkronizasyonu:** `L-FE` (sadece `YOU_PLURAL` kalacak şekilde sadeleştirildi; `L-FE-2` deri anlamını taşır), `L-KBD-02613` (`QURAN_RECITER`), `L-WIKT-KBD-30285` (`PRAYER_BOOK`), `L-WIKT-KBD-30449` (`FUNERAL_WAKE`).
3. **`4` POS / Concept düzeltmesi:** `L-SHYPSYRANE`, `L-XETYGH`, `L-KHEMBY1UN`, `L-DZHABGHUMK-E`.
4. **`5` İngilizce sızıntısı ve Türkçe OCR düzeltmesi:** `L-XEHAZHYN`, `L-XEK-YZHYN`, `L-VERIFIED-00512`, `L-NEXUNE`, `L-KEYZERAPSHCH`.
5. **Korunanlar:** `L-SHE` karantinası ve `16` `crossDialectEquivalents` kaydı değişmeden korundu (`0` örtüşme, toplam `78` değişen kayıt).
