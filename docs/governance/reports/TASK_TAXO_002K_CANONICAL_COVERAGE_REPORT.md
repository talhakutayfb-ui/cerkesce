# TASK-TAXO-002K — CANLI REPO KAPSAM DENETİMİ (CANONICAL COVERAGE REPORT)

**Tarih:** 2026-12-14
**Mod:** STRICT READ-ONLY — canlı JSON dosyalarına sıfır yazım; yeni concept/root/family/CAT üretilmedi; commit/push yapılmadı.
**Devir:** MEB 2012–2021 müfredat analizi (Gemini) `CURRICULUM ANALYSIS ACCEPTED` kabulüyle kilitlendi; bu rapor yalnız canlı depo dosyaları üzerinden kapsamı ölçer. Yeni PDF taraması yapılmadı.
**Kilit hükümler (Baş Mimar):** `Lexeme.cefrLevel` REDDEDİLDİ · yeni CAT BLOCKED · ADY/KBD otomatik dönüşüm kuralı YOK (REVIEW CANDIDATE) · canlı veri migrasyonu BLOCKED.
**Ölçüm yöntemi:** yerel salt-okunur betik — `lexemes.json` (41.753 kayıt) form/dialectVariants/eastForm/adygheEquivalent indeksleri; palochka normalizasyonu (І/Ӏ/1/l/i → eşdeğer); `concepts.json` + `concept-tr.json` etiket taraması; `taxonomy.json` (3 alan / 27 kategori).

---

## 1. Bölüm A — MEB 2012 / Modül 1–4 Biçimleri (28 biçim)

### KBD (18 biçim): 15 EXACT, 3 bulunamadı

| Biçim | Durum | lexemeId | dialect | conceptId |
|---|---|---|---|---|
| щхьэкӀэ | EXACT | L-BOTANIK-KBD-28014 | KBD | PLANT_APEX |
| сэ | EXACT | L-SE | COMMON | I_PRONOUN |
| уэ | EXACT | L-UE | COMMON | **HAIL** (bkz. §5) |
| ар | EXACT | L-AR | COMMON | HE |
| нэхъ | EXACT | L-NEKH | KBD | MORE |
| нэхъыбэ | EXACT | L-NEKHYBE | KBD | MAJORITY |
| зэгъэцӀыхун | EXACT | L-KBD-01553 | KBD | MEET |
| унагъуэ | EXACT | L-UNAGHUE | COMMON | FAMILY |
| Ӏэпкълъэпкъ | EXACT | L-1EPKYLEPK | COMMON | BODY |
| махуэ | EXACT | L-MAKHUE | COMMON | DAY |
| япэрей | EXACT | L-YAPEREY | COMMON | FIRST |
| етӀуанэ | EXACT | L-ET1UANE | KBD | **EYE** (bkz. §5) |
| ещӀанэ | EXACT | L-ESHCH1ANE | COMMON | THIRD |
| еплӀанэ | EXACT | L-EPL1ANE | KBD | DORDUNCU |
| етхуанэ | EXACT | L-ETXUANE | KBD | FIFTH |
| избан | **NOT_FOUND** | — | — | — |
| избанзар | **NOT_FOUND** | — | — | — |
| псэущхьэхэр | NOT_FOUND (çekimli) | lemma var: псэущхьэ = L-PSEUSHHE (COMMON, CREATURE) | | |

### ADY (10 biçim): 8 EXACT, 2 bulunamadı

| Biçim | Durum | lexemeId | dialect | conceptId |
|---|---|---|---|---|
| унагъо | EXACT | L-GISHEV-365 | ADY | **OFFSPRING** (bkz. §5) |
| пкъышъол | EXACT | L-GISHEV-304 | ADY | BODY_PART |
| мафэ | EXACT | L-MAFE | ADY | DAY |
| апэрэ | EXACT | L-APERE | ADY | FIRST |
| ятӀонэрэ | EXACT | L-YAT-ONERE | ADY | SECONDLY |
| ящэнэрэ | EXACT | L-YASHCHENERE | ADY | THIRD |
| яплӀэнэрэ | EXACT | L-YAPL-ENERE | ADY | DORDUNCU |
| ятфэнэрэ | EXACT | L-YATFENERE | ADY | FIFTH |
| нэӀуасэ зэфэхъун | **NOT_FOUND** (bileşik ifade; bileşen `нэӀуасэ` = L-WIKT-KBD-28165 mevcut, `зэфэхъун` yok) | | | |
| псэушъхьэхэр | **NOT_FOUND** (çoğul; ADY tekil `псэушъхьэ` de yok — gerçek ADY lemma eşiği) | | | |

**A özeti:** 23/28 biçim kanonik sözlükte (%82). Gerçek sözlük eşiği: `избан`, `избанзар`, ADY `псэушъхьэ` (+ bileşik `нэӀуасэ зэфэхъун`). Çekimli biçim `псэущхьэхэр`'in lemması mevcut (CREATURE).

## 2. Bölüm B — ADY/KBD Paralel Aday Çiftler (12 çift, REVIEW CANDIDATE)

| Çift (KBD/ADY) | Anlam | Durum | KBD kaydı | ADY kaydı | Not |
|---|---|---|---|---|---|
| щхьэ / шъхьэ | Baş | **AYRI_KAYIT** | L-SHHXHE2 | varyant alanında | KBD kaydının `dialectVariants.adyghe` alanı da шъхьэ taşıyor (artıklık, çakışma değil) |
| жэм / чэм | İnek | **AYRI_KAYIT** | L-ZHEM | L-CHEM | varyant bağı yok |
| махуэ / мафэ | Gün | **AYRI_KAYIT** | L-MAKHUE | L-MAFE | varyant artıklığı var |
| унагъуэ / унагъо | Aile/Ev | **AYRI_KAYIT** | L-UNAGHUE (FAMILY) | L-GISHEV-365 (**OFFSPRING** — §5) | anlamsal atama uyumsuz |
| щӀы / чӀы | Yer | **AYRI_KAYIT** | L-SH1Y | varyant alanında | varyant artıklığı |
| мыщэ / мышъэ | Ayı | **AYRI_KAYIT** | L-MYSHE | varyant alanında | varyant artıklığı |
| жьы / жъы | Eski | **AYRI_KAYIT** | L-ZHY | L-ZHZHY-ADY | varyant artıklığı |
| щӀэ / шӀэ | Yeni | **ADY_EKSİK** | L-SH1E | **yok** | tek gerçek çift eşiği |
| жэщ / чэщ | Gece | **AYRI_KAYIT** | L-ZHESHCH | L-CHESHCH | varyant bağı yok |
| вы / цу | Öküz | **AYRI_KAYIT** | L-VY | L-TSU | varyant artıklığı |
| фо / шхо | Bal | **AYRI_KAYIT** | L-FO | L-SHXO | varyant bağı yok |
| уэ / о | Sen | **AYRI_KAYIT** | L-UE (**HAIL** atamalı — §5) | varyant alanında | zamir anlamı literalMeaning içinde ikincil |

**B özeti:** 12 çiftin **11'i ayrı kayıt** olarak yaşıyor (8'inde ek olarak KBD kaydının `dialectVariants.adyghe` alanında artıklık var — veri çatışması değil, yedeklilik), **1 çift ADY eksik** (шӀэ 'yeni'). Hiçbir çift "birleşik/kaybolmuş" değil. Baş Mimar kilidi gereği otomatik dönüşüm kuralı önerilmez; şӀэ eşiği ve унагъо ataması insan denetim adayıdır.

## 3. Bölüm C — 7 Müfredat Tema Alanının Kapsamı

Yöntem: `concepts.json` + `concept-tr.json` Türkçe etiketlerinde alan-anahtar kelime taraması; "lexemeli" = eşleşen kavrama bağlı en az bir lexeme.

| # | Alan | Kavram | Lexemeli | Karşılayan CAT/taksonomi | Değerlendirme |
|---|---|---:|---:|---|---|
| 1 | Dijital iletişim, bilişim, medya | 42 | 42 | **CAT yok**; v1 taksonomide MEDIA/TECHNOLOGY kategorisi yok | KAVRAM DÜZEYİNDE KARŞILANIYOR (haber 17, radyo 9, TV 4, gazete 3, bilgisayar 2, telefon 2, e-posta 1, mesaj 1, ekran 1, medya 1, iletişim 1) — örgütleme (CAT) eksiği, sözlük eşiği değil |
| 2 | Seyahat, ulaşım, kamu hizmetleri | 245 | 245 | CAT yok; v1 PLACE/VEHICLE kategorileri **boş** | KARŞILANIYOR (yol 107, araba 63, gar 33, uçak 7, tren 4, bilet 1, otel 1, restoran 1…) — en zengin alan |
| 3 | Çağdaş meslekler, resmi/iş yazışmaları | 210 | 210 | CAT.Occupation **yalnız 1 terim**; PEOPLE_GROUP boş | KARŞILANIYOR (iş 144, çalışma 26, işçi 7, mektup 5, maaş 5, mühendis 4, doktor 4…) |
| 4 | Yazın türleri, özet/gerekçelendirme | 63 | 63 | CAT yok | **KISMİ** — korku 30 / şiir 7 / roman 5 / masal 4 kavramları duygusal-edebi söz varlığı olarak var; **tür terimleri eksik: polisiye 0, gerilim 1, macera 3** → gerçek sözlük eşiği (lexical gap) |
| 5 | Sınıf içi yönergeler | 7 | 7 | yok | **MÜFREDAT GAP'I** — pedagojik üst-düzey etkinlik dili (işaretleme, boşluk doldurma); sözlük söz varlığı değil |
| 6 | Sayı sistemleri, saat, ölçü, fiyat | 192 | 192 | CAT.Number (55 terim); v1 NUMBER kategorisi boş | KARŞILANIYOR (sayı 39, para 53, ölçü 37, saat 20, tartı 16, metre 13, onluk 2…) |
| 7 | ADY paralel lemma kapsamı | — | — | CAT değil, lehçe boyutu | **ADY = 2.397 lexeme vs KBD = 31.814** (1:13) — asıl yapısal eşik |

## 4. Sözlükleme Eşiği (Lexical Coverage Gap) ile Müfredat Eşiği (Curriculum Gap) Ayrımı

**Gerçek sözlük eksikleri (sözlüğe eklenmesi gereken):**
1. KBD `избан`, `избанзар` (Modül kaynaklı, kanonik sözlükte hiç yok)
2. ADY `псэушъхьэ` (KBD `псэущхьэ`/CREATURE paraleli) ve `шӀэ` (KBD `щӀэ` 'yeni' paraleli)
3. Bileşik ifade `нэӀуасэ зэфэхъун` (bileşen `нэӀуасэ` var, `зэфэхъун` yok)
4. Yazın **tür** terimleri: polisiye (0 kavram), gerilim (1) — alan 4'ün tür boyutu

**Yalnız müfredat gereksinimi olan (sözlükte karşılığı VAR, örgütlenmesi eksik):**
- Alan 1 (medya/bilişim), 2 (seyahat/ulaşım), 3 (meslekler), 6 (sayı/ölçü/fiyat): kavram+lexeme mevcut; eksik olan CAT düzeyinde örgütlenme — ancak Baş Mimar kilidi gereği **yeni CAT açılmaz**, mevcut tek-sözcüklü CAT kimlikleriyle eşleme yapılır (alan 6 ↔ CAT.Number; alan 3 ↔ CAT.Occupation/People; alan 2 ↔ CAT.Nature'ın 'yol/yer' alt kümesi ancak birebir değil).
- Alan 5 (sınıf içi yönergeler): pedagojik etkinlik dili — sözlük kapsamı dışı kabul edilir.
- Alan 7 (ADY): 2.397 kayıtlık ADY havuzu KBD'nin %7,5'i — müfredatın iki-lehçeli hedefi için yapısal kısıt; otomatik dönüşüm YASAK kilitte, insan onaylı paralel kayıt üretimi ayrı karar gerektirir.

## 5. Veri Kalitesi Bulguları — REVIEW_REQUIRED (canlı veride, salt-okunur tespit; düzeltme bu görevde yapılmaz)

1. **`REVIEW_REQUIRED` — `L-ET1UANE` (етӀуанэ, "ikinci olarak") → conceptId: EYE** — sıra sayısının göz kavramına bağlanmış görünmesi homograf kaynaklı yanlış atama şüphesi (ADY paraleli `ятӀонэрэ` = SECONDLY ile tutarsız). tr alanı "ikinci olarak" — kavram ataması düzeltilmelidir (bu raporda düzeltilmedi).
2. **`REVIEW_REQUIRED` — `L-UE` (уэ) → conceptId: HAIL, tr: "dolu (yağış)"** — zamir "sen" anlamı yalnız literalMeaning içinde ikincil anlam olarak kayıtlı; müfredattaki zamir kullanımı için kavram ataması yok (homografi).
3. **`REVIEW_REQUIRED` — `L-GISHEV-365` (унагъо, ADY) → conceptId: OFFSPRING, tr/literalMeaning boş** — müfredat karşılığı "aile/ev" ile uyumsuz; Gişev kaynaklı ADY kaydı anlamsız bırakılmış.
4. 8 ADY/KBD çiftinde KBD kaydının `dialectVariants.adyghe` alanı ayrı ADY kaydıyla **yedekli** taşıyor — çatışma değil, kürasyon tutarlılığı için not.

## 6. Baş Mimara Önerilen Karar

1. **Kapsam hükmü:** MEB 2012/Modül biçimlerinin **%82'si** (23/28) ve yedi alanın **dördü** (1, 2, 3, 6) kavram+lexeme düzeyinde karşılanıyor — "sözlük müfredatı karşılamıyor" genel hükmü **doğru değildir**; eşik sınırlı ve adlandırılmıştır (§4).
2. **Onaya sunulan insan denetim adayları:** (a) §5'teki üç şaşırtan kavram ataması (ayrı veri-düzeltme görevi olarak); (b) ADY eşiği `шӀэ` ve `псэушъхьэ` için paralel kayıt kararı (otomatik dönüşüm yok); (c) yazın tür terimlerinin (polisiye vb.) kürasyon kapsamına alınıp alınmayacağı.
3. **CAT kilidine uygunluk:** yeni kategori önerilmez; alan 6 ↔ `Number`, alan 3 ↔ `Occupation`/`People` eşlemeleri mevcut CAT kimlikleriyle yeterlidir. Alan 1/2/5 için CAT açılması gerekiyorsa bu, kilidin Baş Mimar tarafından kaldırılmasına bağlıdır — bu rapor öneri olarak sunmaz.

---
*STRICT READ-ONLY: yalnızca bu rapor yazıldı; `lexemes.json`, `concepts.json`, `taxonomy.json` ve tüm canlı dosyalar değiştirilmedi; betikler yalnız okuma yaptı (temp dizininde); commit/push yapılmadı.*
