# TASK-G2 — FreeAI Devir Çok Dilli Veri, OCR, POS/Sense ve `literalMeaning` Salt-Okunur Denetim Raporu

- **Tarih:** 2026-12-17
- **Görev:** `GRAVITY GÖREV EMRİ — Görev G2 (FreeAI Çok Dilli Veri Denetimi)`
- **Mod:** `STRICT READ-ONLY` (Claude'un `TASK-KESHOKOV-DEFINITION-001` çalışması nedeniyle [lexemes.json](file:///d:/projeler/Cerkesce/public/data/linguistic/lexemes.json) ve diğer kanonik JSON dosyalarına **sıfır yazım** yapılmıştır.)
- **Taban:** `41.722` lexeme · Commit `52b77e8d` sonrası güncel canlı veri
- **Önceki Kapanmış Paket:** `d490d5a4` ([TASK_CORPUS_LEAK_AUDIT_001_2026-12-17.md](file:///d:/projeler/Cerkesce/docs/governance/reports/TASK_CORPUS_LEAK_AUDIT_001_2026-12-17.md) — `78` lexeme temizlendi, yeniden açılmadı)
**Yerel CSV Çıktıları (`.gitignore` altında `storage/corpus_leak_audit_002/`):**
- [g2_verified_fix_proposals.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g2_verified_fix_proposals.csv) (`32` doğrulanmış alan önerisi / `27` benzersiz lexeme)
- [g2_legacy_concept_drift_54.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g2_legacy_concept_drift_54.csv) (`54` mekanik `concept` vs `conceptId` senkron sapması)
- [g2_ru_broken_see_stubs.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g2_ru_broken_see_stubs.csv) (`97` kesik Rusça `См.` yönlendirme artığı)
- [g2_review_queue.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g2_review_queue.csv) (`41` inceleme / yönetişim / doğrulanmış false-positive kaydı)
- [g2_literal_meaning_latin_live_6764.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g2_literal_meaning_latin_live_6764.csv) (`6.764` canlı `literalMeaning` Latin eşleşmesi)

---

## 1. Kapsam İçi 9 Alanın Canlı Özeti

| Alan | Canlı Bulgu | Doğrulanmış Hata | İnceleme / Kuyruk | False Positive (Hata Değil) |
|---|---|---:|---:|---:|
| `translations.tr` | `0` mojibake, `0` HTML; `2` boş + `1` tire + `1` İngilizce + `3` OCR/yabancı artık | **7** | `0` | `1` (`L-POEZD` yerli not) |
| `translations.en` | `1` Ermenice karakter (`U+0570`), `1` zero-width + MT artığı, `1` soft-hyphen, `7` Türkçe/Osmanlıca/scrap sızıntı | **11** *(10 lexeme + `L-KKHUKHTS1YK1U`)* | `0` | `3` (astronomi/kuş umlaut) |
| `translations.ru` | `2` `>` placeholder, `1` kesik `1.`, `1` Kabardeyce+Latin I sızıntısı, `1` kesik `каузатив к ii`; ayrıca `97` `<form>: См.` artığı | **5** *(kesin)* | **97** *(kesik `См.`)* + `1.364` *(karma/gramer)* | `904` *(gramer çapraz atıf)* |
| `translations.ar` | `0` boş, `0` Arapça dışı kayıt; `80` sayısal parantez, `2` Latince kısaltma (`HIV`, `DNA`), `2` Kiril not (`(нэфынэ)`, `(ь)`) | **0** | `0` | `4` *(geçerli kısaltma/not)* |
| `literalMeaning` | Önceki `6.829` → **`6.764`** (`d490d5a4`'te `65` Wiktionary boilerplate tamamen silindi; kalan `0`) | **0** *(mekanik artık kalmadı)* | **`4.405`** *(EN/karma/kısa ASCII kuyruğu)* | **`2.359`** *(geçerli TR, Romen, takson)* |
| `POS–Concept` | `pos_concept_mismatch.csv` içindeki `26` kaydın `4`'ü `d490d5a4`'te kapandı; kalan `22` kaydın `8`'i kaynakla kesin hata | **8** | **14** *(çekimli/deyim/masdar)* | — |
| `Sense–Concept` | `senseConceptId != conceptId` farkı **`0`** (`4/4` `d490d5a4`'te kapandı); ancak legacy `concept != conceptId` **`54`** | **0** *(senses)* | **54** *(legacy `concept` senkronu)* | — |
| Homonim Ayrımı | `11` çok anlamlı kayıttan `L-FE` kapandı; `L-F1Y`/`L-F1Y-2` POS farkı (`adj`/`noun`) — eşsesli tekrar değil; `L-SHE` karantinada | **0** | **9** *(P2 sense split)* | **2** (`L-F1Y`, `L-F1Y-2`) + **1** (`L-SHE` karantina) |
| Form OCR (`[0-9]`) | `form` alanında rakam içeren `2` kayıt: `L-KHEKHYGUE-37817` (`Ӏ2` palochka OCR) gerçek hata; `L-KHEKHYGUE-37956` (`4-р`) geçerli | **1** | `0` | **1** (`4-р`) |

---

## 2. `literalMeaning` Güncel `6.764` Latin Karakter Sınıflandırması

Önceki denetimde raporlanan `6.847` / `6.829` eşleşmeden `65` kazıma artığı (`SCRAPED_BOILERPLATE_TYPE_DEF`) `d490d5a4` ile temizlenmiştir; canlı veride bu kalıptan **`0`** kayıt kalmıştır. Güncel `6.764` eşleşmenin dağılımı:

| Sınıf | Kayıt | Durum |
|---|---:|---|
| `TURKISH_DIACRITIC_VALID` | `1.437` | Geçerli Türkçe (hata değil) |
| `TURKISH_ASCII_MATCHES_TR` | `574` | `translations.tr` ile uyumlu geçerli Türkçe (hata değil) |
| `CYRILLIC_WITH_ROMAN_NUMERAL` | `240` | Geçerli akademik KBD homonim numarası (`I, II`) (hata değil) |
| `SCIENTIFIC_BINOMIAL_LATIN` | `108` | Geçerli botanik/zooloji Latince takson adı (hata değil) |
| `ENGLISH_GLOSS_MATCHES_EN` | `652` | `literalMeaning` içine sızmış İngilizce karşılık (P2 kuyruğu) |
| `ENGLISH_GLOSS_PATTERN` | `361` | İngilizce tanımlayıcı kalıp içeren `literalMeaning` (P2 kuyruğu) |
| `MIXED_CYRILLIC_AND_LATIN_OTHER` | `1.417` | Kiril + Latin karışık açıklama / bilimsel ad (P2 kuyruğu) |
| `SHORT_ASCII_AMBIGUOUS` | `1.975` | Kısa ASCII Türkçe veya İngilizce (bağlam incelemesi) |
| **Toplam** | **`6.764`** | **`2.359` hata değil · `4.405` P2 inceleme kuyruğu** |

---

## 3. Doğrulanmış Düzeltme Önerileri (`27` Lexeme · `32` Alan)

Aşağıdaki tüm öneriler **salt-okunur** hazırlanmıştır; yazım yetkisi açıldığında uygulanmak üzere tam kanıtıyla [g2_verified_fix_proposals.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g2_verified_fix_proposals.csv) dosyasına aktarılmıştır:

### 3.1 `translations.tr` (`7` kayıt)
1. `L-UE-YOU` (`уэ`, `KBD`, `YOU`): `""` → `"sen"` *(Jonty KBD-EN `you`, RU `ты`)*
2. `L-O-YOU` (`о`, `ADY`, `YOU`): `""` → `"sen"` *(Huvaj ADY, EN `you`, RU `ты`)*
3. `L-AUTO-01415` (`Ӏуэхутхьэбзэ`, `KBD`, `UTILITY`): `"-"` → `"hizmet, servis"` *(Jonty KBD-EN `service`, EN `utility`, RU `услуга`)*
4. `L-ZY-YGHYN` (`зыӀыгъын`, `KBD`, `RESTRAIN_ONESELF`): `"refrain"` → `"kendini tutmak, kaçınmak"` *(1.Ady-Ady_AP `держаться; сдерживать себя`, Jonty KBD-EN `refrain; restraint`)*
5. `L-KEEK-UHYREY` (`къэкӀухьырей`, `KBD`): `"gezgın"` → `"gezgin"` *(Türkçe `ı→i` OCR hatası)*
6. `L-VERIFIED-01467` (`пэубл`, `ADY`, `INTRODUCTION`): `"gırızgâh"` → `"girizgâh, giriş"` *(Türkçe `ı→i` OCR hatası; RU `начало; пролог`)*
7. `L-AUSHCHTEU` (`аущтэу`, `ADY`, `MANNER`): `"bélı"` → `"öyle, o şekilde"` *(RU `так, таким образом`, EN `that way, in that manner`)*

### 3.2 `translations.en` (`11` öneri)
1. `L-KBD-00520` (`гуащӀэгъуэ`, `KBD`): `"հeat; swing; ..."` → `"heat; swing; ..."` *(Ermenice `հ` `U+0570` → Latin `h`)*
2. `L-ZY-YGHYN` (`зыӀыгъын`, `KBD`): `"\u200b\u200bmove. ch. hold on; ..."` → `"hold on; restrain oneself, keep oneself in check"` *(zero-width space `U+200B` ve makine çevirisi artığı temizliği)*
3. `L-KEEK-UHYREY` (`къэкӀухьырей`, `KBD`): `"saun\xadtering"` → `"sauntering"` *(`U+00AD` soft hyphen temizliği)*
4. `L-VERIFIED-01467` (`пэубл`, `ADY`): `"methal; girizgâh"` → `"introduction; prologue; preface"` *(RU `начало; пролог`, concept `INTRODUCTION`)*
5. `L-YAKHEPSELYKHYN` (`яхэпсэлъыхьын`, `KBD`, `ADDRESS_SPEECH`): `"laf; lisan; nutuk; lâkirdi"` → `"to make a speech; to address; to speak in public"` *(RU `выступать с речью`, TR `konuşma yapmak, nutuk vermek`)*
6. `L-IMYGUEU` (`имыгъуэу`, `KBD`): `"final; son; nihaî"` → `"excessively; immoderately"` *(RU `не в меру`, TR `ölçüsüzce, aşırı`; `FINAL` kavramı yönetişim incelemesine alındı)*
7. `L-TANDZH` (`тандж`, `ADY`, `TAC`): `"beyza; kapelâ; head-piece"` → `"crown; war helmet, headpiece"` *(Huvaj ADY-TR `ТАНДЖ ТАЖ, КОРОН TAÇ`, RU `шлем`)*
8. `L-AUSHCHTEU` (`аущтэу`, `ADY`): `"like that; béli; ..."` → `"like that; that way; in that manner"` *(`béli` artığı temizliği)*
9. `L-VERIFIED-02690` (`ащтэу`, `ADY`, `LIKE_THAT`): `"like that; béli"` → `"like that; in that way"` *(RU `таким образом, так`)*
10. `L-ZELEPAG` (`зэлъэпагъ`, `KBD`): `"«valet» – video description"` → `"type of ornament (stamp)"` *(RU `вид орнамента (штамп)`, TR `süsleme türü (damga)`; `VALET_VIDEO_DESCRIPTION → ORNAMENT` kavram incelemesi)*
11. `L-KKHUKHTS1YK1U` (`кхъухьцӀыкӀу`, `KBD`): `"to the one who catches"` → `"boat, launch, small motorboat"` *(RU `лодка, катер, баркас`, TR `çatana`; bkz. §3.4)*

### 3.3 `translations.ru` (`5` kesin + `97` yönlendirme artığı)
1. `L-ALZHIR` (`алжир`, `COMMON`, `ALGERIA`): `">"` → `"Алжир"` *(form/TR/EN/concept kanıtlı)*
2. `L-EGIPET` (`египет`, `COMMON`, `ONE`): `">"` → `"Египет"` *(TR `Mısır (ülke)`, EN `Egypt`; ayrıca `concepts.json`'da `EGYPT` kavramı olmadığı için yönetişim talebi açılmalı)*
3. `L-WIKT-KBD-31988` (`къылъэгъэӀэсын`, `KBD`, `LET_TOUCH_REACH`): `"1."` → `"дать дотронуться, позволить достать (рукой)"` *(TR/EN uyumlu)*
4. `L-OPERATSE` (`операцэ`, `COMMON`, `OPERATION`): `"Урысыбзэ ныкъуэкӀэ: ... Iэпкълъэпкъым…"` → `"операция (хирургическая)"` *(Kabardeyce tanım + Latin `I` OCR sızıntısı; Jonty KBD-EN `operation; surgery`)*
5. `L-SHCH-EGHEXUN` (`ЩӀэгъэхун`, `COMMON`, `DROP_OR_UNHITCH`): `"каузатив к ii"` → `"каузатив к щӀэхун II"` *(ana sözlük maddesi doğrulamasıyla tamamlanmalı)*
- **Ek RU Kuyruğu (`97` kayıt):** `<biçim>: См.` kalıbında kesilmiş yönlendirmeler ([g2_ru_broken_see_stubs.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g2_ru_broken_see_stubs.csv); örn. `L-1UEKHUASHHUE`, `L-PSEKHUP1E`, `L-K1UE-IMP`). Toplu tahmin yapılmayacak, kaynak sözlükten tamamlanacaktır.

### 3.4 `POS–Concept` Doğrulanmış Hataları (`8` kayıt / `9` alan önerisi) ve Form OCR (`1` kayıt)
- `L-AFE1ELE` (`афэӀэлъэ`, `VAMBRACE`, `"zırh kolluk"`): `pos`: `verb` → `noun` *(RU `поручи.`)*
- `L-BAPSHCHE` (`бапщэ`, `EXHALATION`, `"soluk verme"`): `pos`: `verb` → `noun` *(RU `выдох.`)*
- `L-LEUEINE` (`лъэуеинэ`, `STEP`, `"merdiven basamağı"`): `pos`: `verb` → `noun` *(RU `ступенька.`)*
- `L-AUTO-00265` (`дэгупсэ`, `SAGIR`, `"sağır, sessiz"`): `pos`: `verb` → `adj` *(RU `глухой`)*
- `L-AUTO-00813` (`къэмылгъашэ`, `"kamış çatı örtüsü"`): `pos`: `verb` → `noun` *(1.Ady-Ady_AP `см. бгъэн.`; ayrıca `BED_COVER → ROOF` kavram incelemesi)*
- `L-IZHYRABGHUMK-E` & `L-IZHRABGHUMK-E` (`TO_THE_RIGHT`, `"sağa"`): `pos`: `noun` → `adv` *(Jonty KBD-EN `to the right` / `right`, RU `направо`)*
- `L-KKHUKHTS1YK1U` (`кхъухьцӀыкӀу`, `"çatana"`): `conceptId`: `TO_THE_ONE_WHO_CATCHES` → `BOAT` *(mevcut kanonik kavram; RU `лодка, катер, баркас` + yanlış EN `to the one who catches` düzeltmesiyle birlikte)*
- `L-KHEKHYGUE-37817` (`кӀапцӀэм къыкӀэлъокӀуэ ӀэпапӀэ Ӏ2 кӀэтӀий цӀыкӀур`): `form` içindeki `Ӏ2` palochka-rakam OCR hatası → `12` *(RU `двенадцатиперстная кишка.`, TR `onikiparmak bağırsağı`)*

---

## 4. Çekirdek Kısıt ve Yönetişim Notu

- `54` kayıtta legacy `concept` alanı güncel `conceptId` alanından farklı kalmıştır ([g2_legacy_concept_drift_54.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g2_legacy_concept_drift_54.csv)). Mekanik senkron yazma izni açıldığında tek geçişte hizalanabilir.
- `L-F1Y` (`фӀы`, `adj`, `"iyi"`) ile `L-F1Y-2` (`фӀы`, `noun`, `"iyilik, hayır"`) aynı `GOOD` kavramını taşısa da sözcük türü (POS) ayrımı meşrudur (`GOODNESS` ayrımı ayrıca değerlendirilebilir, mükerrer kayıt olarak silinmemelidir).
- `L-SHE` karantinası ve `16` `crossDialectEquivalents` kaydı korunmuştur.
- **Kanonik veri durumu:** `public/data/linguistic/` altında **0 değişiklik**.
