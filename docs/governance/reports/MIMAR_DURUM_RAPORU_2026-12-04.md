# Çerkesce Sözlük Veritabanı — Baş Mimara Detaylı Durum & Denetim Raporu

**Tarih:** 2026-12-04 18:04 (P0–P3, T1, `R-BORROWED-AR/TUR`, `R-LOAN-RUS`, Adım 70–80 & Tek Kelimelik `ADY` (`205 → 0`) Tamamlandı)  
**Canlı Taban:** `b6488d7` + tek kelimelik `ADY-205` kapanışı + güncel `public/admin-reports/*.json`  
**Veri Tabanı Durumu:** `public/data/linguistic/*.json` (P0–P3 + `T1` + `Adım 70–80` + `ADY-205` uygulandı; tek kelimelik KBD/COMMON `#1–397` ve tek kelimelik `ADY` **`205 → 0`** bitti, kalan P4 `428` yerli kuyruk devam ediyor)  

---

## 1. Doğrulama ve Test Özeti (Canlı Ölçüm — 2026-12-04)

| Komut / Kontrol | İlk Denetim (01:44) | Adım 80 (09:15) | **ADY-205 Kapanışı (18:04)** | Kapsam & Notlar |
|---|---|---|---|---|
| `npm run validate:data` | `15 / 15 PASS` | `21 / 21 PASS` | **21 / 21 PASS** | `41.835` lexeme · `4.498` kök (`%93,26`) · `7.734` WF/family (`Bos rootId native: 428`, `Bos wordFamilyId: 719`, `0` senkron sapması) |
| `npm run test:cert` | `92 / 92 PASS` | `92 / 92 PASS` | **92 / 92 PASS** | `22 / 22` sertifika test dosyası |
| `npm test` | `1116 / 1117` (1 FAIL) | `1120 / 1120 PASS` | **1120 / 1120 PASS** | `198 / 198` dosya PASS (`RootExtractor.ts` boş `root.form` koruması + `AlphabetGuide` dâhil) |

> [!NOTE]
> **P0–P3 Onarım & Stratifikasyon Özeti:**
> - **P0–P1 ([apply_p0_p1_drift_fix.py](file:///d:/projeler/Cerkesce/scratch/apply_p0_p1_drift_fix.py)):** `roots.lexemeIds` (`1.617`), `roots.wordFamily.lexemeIds` (`1.230`), `word_families`/`families` (`124`/`279`), paylaşımlı `WF` sahipliği (`16`), `4` boş `conceptId` ve `R-TSYKHU.form` (`"цӀых"` → `"цӀыху"`) sıfırlandı *(tarihsel yerel önizleme: `quarantine/faz2_p0_p1_drift_onizleme.md` · kalıcı kapanış: [MIMAR_DURUM_RAPORU_2026-12-05_P4_P6_KAPANIS.md](./MIMAR_DURUM_RAPORU_2026-12-05_P4_P6_KAPANIS.md))*.
> - **P2 ([apply_p2_borrowed.py](file:///d:/projeler/Cerkesce/scratch/apply_p2_borrowed.py)):** `+23` `R-LOAN-*` kökü ile `32` mevcut köksüz `borrowed` + `8` yeni tarihî/Hristiyanlık ödünçlemesi bağlandı; köksüz `borrowed` **`0`** oldu *(tarihsel yerel önizleme: `quarantine/faz2_p2_borrowed_onizleme.md` · kalıcı kapanış: [MIMAR_DURUM_RAPORU_2026-12-05_P4_P6_KAPANIS.md](./MIMAR_DURUM_RAPORU_2026-12-05_P4_P6_KAPANIS.md))*.
> - **P3 ([apply_p3_gray_zone.py](file:///d:/projeler/Cerkesce/scratch/apply_p3_gray_zone.py)):** `164 gray_zone` ayrıştırıldı (`+49` `R-LOAN-*` kökü, `80` `pre_diaspora` bağlama, `77` modern `ru`/`post_diaspora_regional` etiketleme, `3` yerli/form P4'e ayrıldı; tarihsel yerel önizleme: `quarantine/faz2_p3_gray_zone_onizleme.md` · kalıcı kapanış: [MIMAR_DURUM_RAPORU_2026-12-05_P4_P6_KAPANIS.md](./MIMAR_DURUM_RAPORU_2026-12-05_P4_P6_KAPANIS.md)).

---

## 2. Canlı Veritabanı Envanteri ve Kapsama (2026-12-04 P0–P3 Sonrası)

| Metrik | 2026-12-01 Baseline | İlk Denetim (01:44) | **Canlı P0–P3 Sonrası (02:23)** | Limit / Not |
|---|---:|---:|---:|---|
| Toplam `lexeme` | `41.899` | `41.846` | **41.846** | Tekil maddede stabilize |
| Toplam `root` | `3.683` | `3.998` | **4.071** | `+1` (`R-FOCH`) + `+23` (P2) + `+49` (P3) = net `+73` |
| `families.json` / `word_families.json` | `7.192` | `7.400 / 7.400` | **7.440 / 7.440** | `0` üye sapması |
| `rootId` dolu lexeme | — | `38.332` (%91,60) | **38.457 (%91,90)** | P0–P3 sonrası `+125` ek bağ |
| `rootId` boş (ham, tümü) | `7.070` | `3.514` | **3.389** | `validate:data` limiti `<= 7.070` |
| `rootId` boş (`native/None`, non-loan) | `5.042` | `1.003` | **1.000** (`validate:data`) | Limit `<= 5.061` (`Adım 70` ile `964`'e inecek) |
| `wordFamilyId` boş | `3.246` | `1.177` | **1.118** | Limit `<= 3.246` |
| `conceptId` dolu / boş | `0` boş | `4` boş | **41.846 / 0 boş** | Regresyon kapatıldı (`<= 0` kilidi eklendi) |
| `ipa` dolu | — | `41.844` | **41.844** | %99,99 |
| `dialectVariants` dolu | — | `28.133` | **28.133** | %67,23 |
| `etymology` açıklaması dolu | — | `354` | **354** | — |
| `R-LOAN-*` kök & bağlı lexeme | — | `4` / `4` | **76 / 112** | **`borrowed` köksüz = `0`** (`loan_empty_root = 2.389`: `2.388 loanword + 1 loan_compound`) |

### Kalan `1.003` Boş `rootId` (Non-Loan) İş Kuyruğu
- **Tek kelime `KBD` / `COMMON` (`native`/`None`):** **735** (`Adım 70` hazır önizlemesi onaylanınca `36` kayıt daha düşecek → ~`699`, `roots` > `4.023`, `Bos rootId native: ~967`)
- **Tek kelime `ADY` (`native`/`None`):** **205**
- **Öbek / Sembol / Ek / Diğer (`phrase`, `symbol`, `affix`, `noise`, `hybrid`):** **63** (`53` phrase/sym + kalan ek/hybrid/gürültü)

---

## 3. Mimara Acil Kritik Bulgular (Veri & Şema Anomalileri)

Canlı veri tabanı çapraz tutarlılık taraması (`scratch/mimar_denetim_live.py`) **5 kritik yapısal anomali** tespit etmiştir:

### 3.1. `roots.json.lexemeIds` ↔ `lexemes.json.rootId` Çift Yönlü Senkron Kayması (**1.501 kök**)
- Toplam `3.998` kökün **1.501 tanesinde (%37,5)** `roots[i].lexemeIds` uzunluğu, `lexemes.json` içinde gerçekten o köke bağlı olan lexeme sayısıyla **uyuşmamaktadır**.
- Örnek mega sapmalar:
  - `R-SHHYE` (`щхьэ`): `roots.lexemeIds` **838** gösterirken `lexemes.json`'da gerçekten **426** lexeme bu köke bağlıdır.
  - `R-NE` (`нэ`): `886` vs gerçek **526**.
  - `R-1E` (`Ӏэ`): `1.469` vs gerçek **1.185**.
  - `R-LHE` (`лъэ`): `1.139` vs gerçek **1.026**.
  - `R-PE` (`пэ`): `645` vs gerçek **351**.
  - `R-P1E` (`пӀэ`): `428` vs gerçek **101**.
- **Neden:** Eski fazlarda / paralel oturumlarda yalnız `lexemes.json` veya yalnız `roots.json` üzerinde değişiklik yapılması ve `scripts/validate-linguistic.mjs`'in `roots.lexemeIds` ↔ `lexemes.rootId` çift yönlü ters eşitlik kontrolü yapmaması.
- **Öneri:** Tek seferlik salt okunur denetimli bir `roots.lexemeIds` / `wordFamily.lexemeIds` senkron tamiri + `validate-linguistic.mjs`'e 16. kontrol olarak eklenmesi.

### 3.2. `WF-LOAN-ARABIC` ve `WF-BORROWING` Ailelerinin Ele Geçirilmesi (`WF_SAHIPLI_AMA_LEXEME_KOKSUZ = 16`)
- **`WF-LOAN-ARABIC`**, `word_families.json` ve `families.json` içinde **`R-YELBET`** köküne bağlanmış durumdadır; oysa `L-CHETEN` ve `L-KBD-02081` gibi Arapça/ödünçleme kayıtlar `wordFamilyId = "WF-LOAN-ARABIC"` taşırken köksüzdür.
- **`WF-BORROWING`**, **`R-GU`** (*kalp*) köküne bağlanmış durumdadır; bu durum `L-VERIFIED-02249`, `L-NEZHES`, `L-SAKEAT`, `L-BATAT` gibi ödünçlemeleri `R-GU` ailesiyle hatalı ilişkilendirmektedir.
- Ayrıca `L-DELEGAT` kaydı `wordFamilyId = "WF-LOAN-DELEGATION"` (`rootId = "R-LOAN-DELEGATION"` sahibi varken) kendisi `rootId = None` kalmıştır.
- Toplam **16** lexeme sahipli bir `WF` taşırken kendisi köksüz (`WF_SAHIPLI_AMA_LEXEME_KOKSUZ`) görünmektedir.

### 3.3. `conceptId` Boşalmış 4 Kayıt (Regresyon)
- `2026-12-03` brifinginde `0` olan boş `conceptId` sayısı canlı veride **4**'e çıkmıştır:
  - `L-KUER-AN` (`къурӏэн`), `L-KBD-02613` (`къурӀэнаджэ`), `L-WIKT-KBD-30285` (`амдэч`), `L-WIKT-KBD-30449` (`кхъэдэс`).
- `validate-linguistic.mjs` yalnızca `conceptIds` varsa `conceptId != conceptIds[0]` kontrolü yaptığı için `conceptId === ""` durumunu yakalamamaktadır.

### 3.4. `ADR-ROOTS-007` ve `ADR-GOV-017` Uygulama Açığı (`2.510` Köksüz Ödünçleme)
- [ADR-ROOTS-007](file:///d:/projeler/Cerkesce/docs/architecture/adr/ADR-ROOTS-007-LOANWORD_VE_NATIVE_ROOT_POLITIKASI.md) gereği `loanword`/`borrowed` kayıtların özel `R-LOAN-*` kökü alması kararlaştırılmış olsa da şu an sistemde yalnızca **4** `R-LOAN-*` kökü (`R-LOAN-STEEL`, `R-LOAN-GOAL`, `R-LOAN-DELEGATION`, `R-LOAN-HONOR`) vardır ve **`2.510`** ödünçleme (`2.478` `loanword` + `32` `borrowed`) hâlâ `rootId = None` taşır.
- `quarantine/faz2_adim68` ve `Adım 70`'te yeni tespit edilen alıntılara yalnızca `loanword` işareti konulmuş; mimar onayı ile `R-LOAN-*` fazlı geçişi toplu uygulanabilir.

### 3.5. Eski Aktarım `L-*` Kayıtlarında Bozuk Çeviri / Eşsesli Kirliliği (Sözlük Taraması Bulgusu)
- Grup 4–6 (`91–180`) taramasında `L-[BÜYÜKHARF]` önekli eski içe aktarım kayıtlarının önemli bir kısmında `tr` / `en` / `ru` alanlarının birbirinden koptuğu doğrulandı (ör. `L-ABYT-E` *абытӀэ* `en="language; speech..."` / `ru="фочыбзитӀи иӀэжу"`, `L-ALER` *алэр* `tr="aynalı"` / `ru="карп"`, `L-BZHYRYBZH` *бжырыбж* `tr="Soğan"` / `ru="шабзэ жыжьэрыуэ"`, `L-EUEY` *еуей* `tr="eyvah"` / `ru="охапка сена"`).
- Bu kayıtlar yeni kök havuzunu kirletmemek için `Adım 70` paketinin dışında tutulup ayrı **"Eski Aktarım Gloss Onarım Kuyruğu"**na ayrılmıştır.

---

## 4. Son İlerleme: Faz 2 Adım 66–69 Özeti (Tamamlananlar) ve Adım 70

1. **Adım 66 (`Grup A`):** `+50 rootId` bağı (`+34 WF`).
2. **Sözlük + OCR Tarama Hattı (`scratch/sozluk_ve_ocr_ara.py`):** `34` aktif sözlük (`18 KBD`, `16 ADY`) + `roots.json` + `_ocr/*.txt` indeksleyen toplu tarayıcı kuruldu.
3. **Hakunov `COMMON` & `ADY dialectVariants` + Grup 2–3:** `31` `dialectVariants` güncellemesi, `1` `COMMON` düzeltmesi (`куандэ`), `4` `rootId` bağı, `3` `loanword` işareti (`гул`, `жылъкъы`, `къэгъэцэбэпын`).
4. **Adım 67 (`Grup 1–4 İlk Toplu Grup B`):** `+45` yeni yerli kök/WF/family (`R-AZHMYZH_2` .. `R-TXYTXYTX`), `49` `rootId` bağı (`+48 WF`).
5. **Adım 68 (`Grup 3–4`):** `+9 Grup A` bağı + `+25 Grup B` yeni yerli kök + `6 Grup C` alıntı işareti = `40` boş `rootId` temizliği.
6. **Adım 69 (`Grup 3–5`):** `+5 Grup A` bağı + `+38 Grup B` yeni yerli kök (`R-SYPEN` 4'lü fiil ailesi, `R-TXYTX` 2'li, `R-UDEFE` 2'li dâhil) = `48` boş `rootId` temizliği.
7. **Adım 70 (`Grup 4–6`, Onay Bekliyor):** tarihsel yerel önizleme `quarantine/faz2_adim70_grup4_6_onizleme.md` (`3 Grup A` + `25 Grup B` [`3` yetim WF bağlama] + `7 Grup C` = `36` kayıt; onaylanırsa kök sayısı `4.023`, kalan native boş `967`; kalıcı kapanış: [MIMAR_DURUM_RAPORU_2026-12-05_P4_P6_KAPANIS.md](./MIMAR_DURUM_RAPORU_2026-12-05_P4_P6_KAPANIS.md)).

*Not (Kaynak sözlük envanteri):* `1.Ady-Ady_AP.json` dosyası tarihsel adlandırmasına karşın gerçekte **Kabardeyce–Rusça** (`DOGU / KBD`, Apaşev 2008) sözlüğüdür; ADY kanıtı olarak kullanılmaz. Metadata kayıtları (`public/data/dictionaries.json`, `src/data/dictionaries.json`, `src/constants/dictionarySources.ts`) `DOGU/KBD (kbd → ru)` olarak hizalanmıştır.

---

## 5. Güncel Eylem Sırası & Durum

1. **[TAMAMLANDI — P0/P1] Çift Yönlü Senkron & Regresyon Onarımı:** `1.501` kökte `roots.lexemeIds` ↔ `lexemes.rootId` sapması (`1.617` set / `1.230` `wordFamily`), `WF-LOAN-ARABIC` / `WF-BORROWING` / `WF-ALPHABET` sahipliği (`16` kayıt), `4` boş `conceptId` ve `R-TSYKHU.form` (`"цӀых"` → `"цӀыху"` ile `MorphologyApi.test.ts` PASS) temizlendi; `scripts/validate-linguistic.mjs` **21/21** kontrolle kilitlendi.
2. **[TAMAMLANDI — P2] `38 borrowed_candidate` + `32` Köksüz `borrowed` (`ADR-ROOTS-007`):** `+23` `R-LOAN-*` kökü ile tüm `borrowed` kayıtlar (%100) köke bağlandı; `10` `"din"` alt-dizesi sahte pozitifi ayrıştırıldı.
3. **[TAMAMLANDI — P3] `164 gray_zone` Taraması:** `+49` `R-LOAN-*` kökü, `80` `pre_diaspora` bağlama ve `77` modern Rusça (`post_diaspora_regional` / `ru`) etiketi yazıldı (`1119/1119` ana + `92/92` cert = **1211/1211 PASS**).
4. **[TAMAMLANDI — P4 / Kısım A (`Adım 70–80` & `ADY-205`)] Tek Kelimelik `ADY` (`205 → 0`) Kapanışı:** Adım 70–80 (`KBD/COMMON #1–397`) + `T1` (`post_diaspora_regional: 2.671`) sonrasında tek kelimelik `ADY` kuyruğunun tamamı (`205` kayıt) yerel sözlükler + Adyghe Corpus + canlı `adigebze.org` çapraz doğrulamasıyla kapatıldı (`173` adet `6.Sherdjes/5.Qarden/17.Amjad` `ADY → KBD` lehçe düzeltmesi + gerçek ADY/çapraz-lehçe kök bağları + `6` gürültü/kopya silme).
5. **[DEVAM EDİYOR — P4 / Kısım B] Kalan Yerli Boş `rootId` & Eski `L-*` Gloss Onarımı (`428` Kaldı):** Kalan `428` yerli boş `rootId` kuyruğu (`344` KBD tek kelime + `17` COMMON tek kelime + `52` çok kelimeli [`43` ADY, `8` COMMON, `1` KBD] + `15` `affix/hybrid/noise/proper_noun`) sıradaki onarım/tarama turuna hazırdır (`Bos wordFamilyId: 719`, `dialect: KBD 31.061 / COMMON 7.441 / ADY 3.333`, `0` senkron sapması).
