# TASK-IPA-CURATION-016: Eksik IPA Alanlarının Doldurulması, Tkinter IPA Betiği Düzeltmesi ve Paralel Oturum Bütünleme Raporu

**Tarih:** 2026-12-19
**Başlangıç Commit:** `0e71928f`
**Durum:** TAMAMLANDI / DOĞRULANDI

---

## 1. Kapsam ve Bulgular

### 1.1 `L-GISHEV-349` ve `lexemes.json` IPA Envanteri
- `L-GISHEV-349` (`сэнэшъхьэшӀапӀ`) dahil `474` adet `L-GISHEV-*` kaydının hiçbirinde (`0`) boş IPA tespit edilmedi (`L-GISHEV-349` zaten `/sanaʂχaʃʼaːpʼ/` içeriyordu).
- `42.169` Lexeme içinde `ipa` alanı boş/eksik olan **447** kayıt belirlendi:
  - `364` adet `L-ADY-COV-*`
  - `83` adet `L-KBD-COV-*`
- Tüm `447` kayda `EASTERN_ALPHABET` / `WESTERN_ALPHABET` (`src/data/alphabetGuide.ts`) uyumlu `/.../` biçiminde IPA üretildi (`0` Kiril sızıntısı, `0` boş IPA).
- `public/data/linguistic/lexemes.json` standart tek satır kompakt JSON formatına (`73.435.631` bayt) geri sıkıştırılarak roundtrip eşitliği doğrulandı.

### 1.2 Kullanıcı Tkinter IPA Betiği Hata Düzeltmeleri
Düzeltilmiş betik `storage/ipa_curation_016/ipa_converter_fixed.py` olarak kaydedildi ve `py_compile` ile doğrulandı:
1. **`normalize_palochka` regex hatası:** `re.sub(r"(?<=[А-Яа-яЁёӀ])", "Ӏ", text)` boş eşleşme deseninden ötürü her Kiril harf sonrasına `Ӏ` ekliyordu; yalnızca Kiril komşuluğundaki `[1Il]` karakterlerini hedefleyecek şekilde düzeltildi.
2. **Yanlış alfabe kaynağı:** Klavye yerleşimi içeren `src/constants/alphabet.ts` yerine kanonik IPA verisini barındıran `src/data/alphabetGuide.ts` hedeflendi.
3. **Eksik grafem/bağlam kuralları:** `чъ`, `жь`, `ль`, `чъу`, `чӀу`, ADY `чӀ=/tʂʼ/`, ödünçleme `л=/l/`, bağlamsal `у` (`/w/` vs `/u/`) ve `е`/`и` kuralları eklendi.
4. **Eşzamanlı yazma & format koruması:** Varsayılan olarak dolu `ipa` alanlarını atlama, `mtime_ns`/`size` yarışı kontrolü, yedek alma, formatı koruma ve atomik `os.replace()` uygulandı.

### 1.3 Durdurulmuş Paralel Oturum (Claude) Bütünleme Kontrolü
Kullanıcı onayı (`"şu an claude durdurmu hazırla hadi"`) sonrası paralel oturumun bıraktığı kanonik değişiklikler incelenip doğrulandı:
- `public/data/linguistic/concepts.json`: Yalnızca `VERB` (`status: 'active'`) güncellendi (`17.995` kavram).
- `public/data/linguistic/morphemes.json`: `371 -> 373` morfem (`+M-F1E-PREV`, `+M-TEME`; `28` mevcut morfemde tip/örnek/eşdeğer güncellemesi).
- `public/data/linguistic/lexemes.json`: `189` Lexeme üzerinde çeviri/tanım/örnek güncellemesi (`0` kırık referans) + bizim `447` `ipa` eklememiz (toplam `636` güncellenmiş Lexeme vs `0e71928f`).

---

## 2. Regresyon Testi ve Doğrulama Kapıları

- `src/tests/MorphCacheIntegrity.test.ts` Test **#11** eklendi: tüm `42.169` Lexeme'de boş `ipa` sayısının `0` olduğunu ve örnek/hedef kayıtların (`L-ADY-COV-001`, `L-ADY-COV-364`, `L-KBD-COV-001`, `L-KBD-COV-083`, `L-GISHEV-349`) Kiril sızıntısı taşımadığını doğrular.

| Kontrol | Sonuç |
|---|---|
| `npm run validate:data` | **49/49 PASS** |
| `npx tsc --noEmit` | **0 hata** |
| Hedefli Vitest (IPA + Morfem + Kavram) | **16/16 dosya, 106/106 PASS** |
| `npm run test:cert` | **23/23 dosya, 103/103 PASS** |
| `npm run build` | **63/63 sayfa PASS** |
