# TASK-TAXO-002K — MEB KAYNAK ENVANTERİ VE SÖZ VARLIĞI KAPSAM DENETİMİ

**Görev ID:** `TASK-TAXO-002K`  
**Tarih:** 2026-12-14  
**Mod:** `STRICT READ-ONLY` — canlı JSON dosyalarına sıfır yazım; yeni lexeme, concept veya CAT üretilmedi; üretici betik çalıştırılmadı; mevcut Gemini/Claude raporları değiştirilmedi; commit/push yapılmadı.  
**Doğrulama Yöntemi:** `pymupdf` ve Python `zipfile`/`xml.etree.ElementTree` tabanlı salt-okunur yerel analiz betikleri + `public/data/linguistic/lexemes.json` (`41.753`), `concepts.json` (`17.988`), `taxonomy.json` (`3` alan / `27` kategori) doğrudan karşılaştırması.

---

## 1. Kaynak Erişim ve Kanıt Matrisi

| Kaynak / Dosya | Yol | Sayfa / Boyut | İçerik Niteliği | Erişim / Durum |
|---|---|---|---|---|
| **MEB 2012 (Kiril + Türkçe)** | `D:\Belgeler\Adıgece\Şablon Kurs Adı\AA HamCalismalar\AAE Belgeler\AAEC KursOgretimProgramiIzlencesi\OgretimProgramları\202291995729302-adığece öğretim programı.pdf` | 50 sf (17 Kiril sf) | 5–8. sınıf (`A1.1–A2.1`) Adığece + Abazaca karma kazanım tabloları ve örnek metinler. **Abazaca harf/blokları dışlandı** | `VERIFIED` |
| **Latin Öğretim Programı** | `...\20229199597521-adıeğece Latin Öğretim Programı.pdf` | 51 sf (2 Kiril sf) | Latin alfabesi tabanlı ortaokul Adığece öğretim programı (ayrı kaynak) | `VERIFIED` |
| **MEB 2021 Adigece A1** | `...\Adigece A1.pdf` | 24 sf (0 Kiril) | 5 tema (sf14–18); yalnızca Türkçe tema/kazanım adayları | `VERIFIED` |
| **MEB 2021 Adigece A2** | `...\Adigece A2.pdf` | 28 sf (0 Kiril) | Tema/kazanımlar (sf12–20); yalnızca Türkçe tema/kazanım adayları | `VERIFIED` |
| **MEB 2021 Adigece B1** | `...\Adigece B1.pdf` | 30 sf (0 Kiril) | **10 ana tema** (sf13–22); yalnızca Türkçe tema/kazanım ve kültürel kazanımlar | `VERIFIED` |
| **A1–C2 Müfredat Omurgası** | `...\A1-C2 Öğretim Programı.docx` | 78 paragraf | Doğu Adigece (Kabardeyce) A1–C2 sarmal omurga (MEB programlarıyla karıştırılmadı) | `VERIFIED` |
| **Türkçe A1 Ders Kitabı** | `...\Hazırlık Sınıfı Yabancı Dil Olarak Türkçe A1 Ders Kitabı-MEB.pdf` | 264 sf | Türkçe yabancı dil referansı (Çerkesçe kaynak değil) | `OUT_OF_SCOPE` |
| **`TASK_TAXO_002H` Raporu** | *(depoda arandı)* | — | Yerel depoda ve indirmelerde bulunamadı | **`MISSING_SOURCE`** |
| **Canlı Sözlük & Taksonomi** | `public/data/linguistic/{lexemes,concepts,taxonomy}.json`, `TASK_TAXO_002_CAT_SOURCE_INVENTORY.md` | 41.753 lexeme · 17.988 kavram · 27 v1 kat. · 10 CAT (448 terim) | Kanonik eşleştirme tabanı | `VERIFIED` |

---

## 2. MEB 2012 Söz Varlığı Envanteri (Abazaca Hariç)

Kazanım tablolarında (`sf41–50`) sol Adığece sütunu (`x < 482`) y-ekseni sırasıyla çekildi; örnek metin sayfalarında (`sf21–37`) `(Adığece)` / `(Abazaca)` blokları ve Abaza özel grafemleri (`ҧ, ҩ, ҵ, ӡ, ҷ, ҫ, ҭ, ҕ, ә, ӷ, х, ԥ`) filtrelendi:

| Ölçüt | Değer | Dağılım / Not |
|---|---:|---|
| **Toplam Adığece kaynak kaydı (token)** | **635** | `kazanım-tablosu: 254` · `örnek-metin: 252` · `işaretsiz-segment: 129` |
| **Benzersiz Çerkesçe biçim (küçük harf)** | **445** | Noktalama temizlenmiş |
| **Yapısal tür dağılımı (kayıt)** | **635** | `sözcük: 37` · `kalıp: 170` · `cümle: 428` |
| **Düzey dağılımı (`A1.1–A2.1`, kayıt)** | **635** | `A1.1: 67` · `A1.2: 20` · `A1.3: 27` · `A2.1: 8` · `etiketsiz örnek metin (sf21–37): 513` |
| **Abazaca dışlama durumu** | **Dışlandı** | Ancak `sf22` `işaretsiz-segment` içinde Abaza harfi taşımayan birkaç biçim (`Алхас`, `Сымреи`, `акино`, `ицеит`) tespit edildi; §6 ve §10'da ayrı tutuldu |

---

## 3. MEB 2021 Öğretim Temaları (A1 / A2 / B1)

MEB 2021 dosyalarının tamamında (`A1`, `A2`, `B1`) **0 Kiril sayfası** vardır; temalar ve söz varlığı adayları yalnızca **Türkçe** olarak yer alır. *Tema kapsamı, doğrulanmış Çerkesçe sözcük kapsamı değildir.*

### 3.1. A1 (5 Tema — `Adigece A1.pdf`, sf14–18)
1. Ben ve Yakın Çevrem (sf14)
2. Günlük Yaşam (sf15)
3. İnsanların Görünüşleri ve Tanımlamalar (sf16)
4. Zaman ve Mekân (sf17)
5. Sosyal Hayat (sf18)

### 3.2. A2 Temaları ve Öne Çıkan Türkçe Söz Varlığı Adayları (`Adigece A2.pdf`, sf12–20)
- **sf12:** Kişisel Bilgiler ve Tanıtım / Tanışma
- **sf13:** Çevrem / Şehir yapıları (*okul, cami, köprü, kaldırım, trafik*)
- **sf14–15:** Günlük problemler; hobiler / fiillerden isim türetme
- **sf16–17:** Alışveriş kalıpları; meslekler (*çalışma saatleri, ücret, izin*) + radyo/TV
- **sf18–20:** Geçmiş zaman; festival/kutlamalar; **Sağlık** (*eczane, doktor, ağrı kesici, yara bandı, merhem, gazlı bez*)

### 3.3. B1 — Doğrulanan 10 Ana Tema (`Adigece B1.pdf`, sf13–22)

| # | Tema Adı | Sayfa | MEB 2012 ile Örtüşme | Eksik / B1 Kültürel Gereksinim |
|---:|---|---:|---|---|
| 1 | Kişisel Bilgiler ve Tanıtım | sf13 | Yüksek (A1.1–A1.2 tanışma) | İleri özgeçmiş / kişilik anlatımı |
| 2 | Gündelik Yaşam | sf14 | Yüksek (A1.1–A1.3 rutin) | Ayrıntılı zaman/koşul anlatımı |
| 3 | Eğitim ve İş Yaşamı | sf15 | Kısmi (okul/sınıf dili var) | Resmi yazışma, iş ilanı, meslek görüşmesi |
| 4 | Toplum ve Şehir Hayatında Birey | sf16 | Düşük (`sf34` sokak/yön var) | Kamu hizmetleri, kurumlar, trafik/şehir terimleri |
| 5 | Bilgi Kaynakları ve Medya | sf17 | Çok düşük (yalnız `радиор` sf36) | Basın, internet, dijital iletişim, kaynak doğrulama |
| 6 | Boş Zaman ve Eğlence | sf18 | Kısmi (hobi/spor/film sf42–43) | Yazın türleri (*polisiye, gerilim, macera*), kültür-sanat |
| 7 | Seyahat | sf19 | Düşük (`гъуэгур` sf36, yön sf44) | Ulaşım çizelgesi, bilet, konaklama, turizm danışma |
| 8 | Farklı Kültürler, Davet ve Kutlamalar | sf20 | Düşük (temel nezaket/kutlama sf41, sf48) | **B1 kültürel çekirdek:** *Xabze* görgü normları, davet/ziyaret, geleneksel tören/kutlama |
| 9 | Geçmişteki Olaylar ve Tarih | sf21 | Düşük (`sf36` öykü anlatımı) | Tarihî dönem, biyografi, göç/anı anlatısı |
| 10 | Sosyal ve Güncel Konular: Doğa ve Çevre | sf22 | Kısmi (`sf43` hava durumu, doğa) | Ekoloji, çevre koruma, yeşil alan, turizm kavramları |

---

## 4. Kanonik Lexeme Eşleştirme Sonuçları (MEB 2012 — 445 Benzersiz Biçim)

| Eşleşme Durumu | Benzersiz Biçim | Oran | Açıklama |
|---|---:|---:|---|
| **`EXACT_MATCH`** | **120** | %27,0 | `lexemes.json` `form` ile birebir eşleşen |
| **`NORMALIZED_MATCH`** | **48** | %10,8 | Palochka (`1`/`l`/`І` → kanonik) ve büyük/küçük harf normalizasyonuyla eşleşen |
| **`DIALECT_VARIANT`** | **1** | %0,2 | `dialectVariants` / `eastForm` / `adygheEquivalent` üzerinden eşleşen |
| **`AMBIGUOUS`** | **6** | %1,3 | Birden fazla `conceptId` adayı döndüren eşyazımlı biçim |
| **Doğrudan Eşleşen Toplam** | **175** | **%39,3** | İlk katman kanonik kapsama (`EXACT + NORMALIZED + DIALECT + AMBIGUOUS`) |
| **`NOT_FOUND` (çekimli, lemması sözlükte var)** | **84** | %18,9 | Basit çekim/hal eki soyulduğunda lemması `lexemes.json`'da bulunan biçimler (`тхылъым`→`тхылъ`, `хуабагъэр`→`хуабагъэ`, `шхыныгъуэхэр`→`шхын` vb.) |
| **`NOT_FOUND` (gerçek bulunamayan + özel ad + OCR + sızıntı)** | **186** | %41,8 | Özel adlar (`Гулиз`, `Герд`, `Сабинэ`, `Бислъэн`, `Налчик`), karmaşık fiil çekimleri, yazım sapmaları (`жэзум`, `ж1эуап`) ve `sf22` işaretsiz Abazaca kalıntıları |
| **Çekim-Duyarlı Efektif Kapsama** | **259 / 445** | **%58,2** | `175` doğrudan + `84` lemması sözlükte bulunan çekimli biçim |

- **Eşleşen lexeme'lerde lehçe dağılımı (175 eşleşen benzersiz biçim):** `COMMON: 126` · `KBD: 43` · `ADY: 6` (MEB 2012 Adığece bölümü fiilen **KBD / Doğu Çerkesçesi** ağırlıklıdır; `TASK_TAXO_002K_CANONICAL_COVERAGE_REPORT.md`'deki ADY=2.397 vs KBD=31.814 yapısal farkıyla uyumludur).

---

## 5. Concept Eşleştirme Sonuçları

- MEB 2012'den doğrudan eşleşen 175 biçim **`concepts.json` içinde `160` benzersiz kanonik `conceptId`** üretmiştir (`0` geçersiz registry referansı).
- Bu 160 kavramın v1 `public/data/linguistic/taxonomy.json` (`25` `conceptNorm`) içindeki karşılığı yalnızca **`1`** kavramdır (v1 `taxonomy.json`'ın 17/27 kategorisinin boş olması ve 19/25 `conceptNorm`'unun eski makro sınıf adları taşıması nedeniyle).

---

## 6. Lehçe ve OCR / Yazım Sorunları

1. **Standart Dışı Palochka (`Ӏ` = 0 kullanım!):** MEB 2012 Adığece metninde kanonik U+04C0 (`Ӏ`) **0 kez** geçer; onun yerine **`1` (72 kez)**, **Latin küçük `l` (59 kez)** ve **Ukraynaca `І` (37 kez)** olmak üzere toplam **`168`** standart dışı palochka kullanımı tespit edildi. Normalizasyon olmazsa `%10,8` (`48` biçim) doğrudan kaybolur.
2. **Aynı Metinde Yazım Tutarsızlığı:** `sf32`'de `Жызум` (sözlükte `L-ZHYZUM` olarak var) yazılırken `sf33`'te aynı meyve için `жэзум` / `Жэзумыр` yazılmıştır.
3. **Tipografi / OCR Bozulmaları:** `ж1эуап` (`жэуап` yerine), `хуэфажэ`, `рартийр`, `компутур`, `зэрыгьэсэн` (`гъ` yerine `гь`).
4. **İşaretsiz Abazaca Sızıntısı (`sf22`):** `(Abazaca)` etiketi konmadığı ve Abaza özel harfi içermediği için `sf22`'deki `Алхас`, `Сымреи`, `акино`, `ицеит` biçimleri otomatik filtrede yakalanmamıştır — asla Adığece sözlük adayı sayılmamalıdır.

---

## 7. CAT ve Mevcut Taksonomi Karşılaştırması

| MEB 2012–2021 Tema / Alanı | Mevcut 10 CAT (`448` terim) | v1 `taxonomy.json` (`27` kategori) | Gerçek Durum |
|---|---|---|---|
| Aile & Yakın Çevre (`A1`, `B1#1`) | `CAT.Family` (`15`), `CAT.People` (`0`) | `KINSHIP` (boş), `PEOPLE_GROUP` (boş), `PERSON` | Kavramlar sözlükte var; v1 düğümleri boş |
| Hayvanlar & Doğa / Çevre (`A1`, `B1#10`) | `CAT.Animal` (`118`), `CAT.Flora` (`73`), `CAT.Nature` (`23`) | `ANIMAL`, `PLANT` (boş), `NATURE` | En iyi karşılanan alan |
| Zaman, Sayı, Renk, Beden | `CAT.Time` (`70`), `CAT.Number` (`55`), `CAT.Color` (`53`), `CAT.Anatomy` (`40`) | `TIME`, `NUMBER` (boş), `BODY_PART` | Sözlükte yüksek kapsam; v1 `NUMBER` boş |
| Meslekler & İş Yaşamı (`A2`, `B1#3`) | `CAT.Occupation` (`1` terim) | Karşılığı yok | Sözlükte 210+ kavram var, CAT örgütlenmesi eksik |
| Yiyecek-İçecek, Giyim, Ev/Mekân | Doğrudan CAT yok | `FOOD`/`CLOTHING`/`BUILDING`/`VEHICLE` (tümü **boş**), `PLACE` (`LOCATION`) | Sözlükte var, v1 yaprakları boş |
| Medya, Seyahat, Sağlık, Kültür/Xabze, Yazın (`B1#4–9`) | Karşılığı yok | Karşılığı yok | Mevcut CAT/v1 taksonomide **hiç temsil edilmiyor** |

---

## 8. Yeni Kategori Adayları (4 Soruluk Değerlendirme)

**25 kategori üst sınırı yoktur** ve kimlikler tek sözcüklüdür. Ancak Baş Mimar'ın `TASK_TAXO_002M` (2026-12-14) kilidi gereği **Taksonomi V2 yeni CAT açmak yerine Kavram → Alt Kavram hiyerarşisidir (`HYPERNYM / HYPONYM / PART_OF / HOLONYM`)**. Bu çerçevede tek-sözcüklü aday alanlar aşağıdaki 4 soruyla değerlendirilmiştir:

| Aday Kimlik | 1. Mevcut karşılığı var mı? | 2. Eş anlamlı kategori var mı? | 3. Gerçekten yeni mi / gerekli mi? | 4. Kaynak söz varlığıyla destekli mi? | V2 Hiyerarşi Rolü |
|---|---|---|---|---|---|
| **`MEDIA`** | Yok (`CAT` yok, v1 yok) | Yok | **Evet** (B1 Tema 5 + A2 TV/radyo) | Kısmi (MEB 2012 `радиор`, sözlükte 42 kavram) | Üst kavram düğümü (`CONCEPT`) |
| **`TRAVEL`** | Kısmi (`PLACE` çok dar) | `VEHICLE` (boş) | **Evet** (B1 Tema 7, yön/ulaşım) | Güçlü (sözlükte 245 kavram, `гъуэгур`, yönler) | Üst kavram düğümü |
| **`HEALTH`** | Yok | `BODY_PART` (yalnız anatomi) | **Evet** (A2 sf20 sağlık/eczane) | Sözlükte var, A2/B1 modern tıp/eczane boşluğu | Üst kavram düğümü |
| **`COMMERCE`** | Yok | Yok | **Evet** (A1.2 fiyat, A2 alışveriş) | Orta (sayı/para/fiyat 192 kavram) | Üst kavram düğümü |
| **`CULTURE`** | Yok | `RELIGION` (dar) | **Evet** (B1 Tema 8 + *Xabze*/tören) | Güçlü (gelenek/halkbilim sözlüğü) | Üst kavram düğümü |
| **`LITERATURE`** | Yok | Yok | **Evet** (B1 Tema 6 yazın türleri) | Zayıf (`polisiye=0`, `gerilim=1` — eksik alan) | Üst kavram düğümü |
| **`CIVIC`** | Yok | `LAW` (boş) | Kısmi (`LAW` ile birleşebilir/ayrılabilir) | Zayıf-Orta (B1 Tema 4, A2 sf13 şehir) | `LAW` / toplum üst kavramı |
| **`EDUCATION`** | Kısmi (v1'de boş var) | Yok | V1'de kimlik zaten var (`EDUCATION` boş) | Orta (okul/sınıf yönergeleri) | Mevcut `EDUCATION` doldurulabilir |

---

## 9. CEFR Düzey ve Söz Varlığı Ayrımı

- **`Lexeme.cefrLevel` REDDEDİLDİ** (Baş Mimar kilidi): Aynı sözcük birden fazla düzeyde bağlamsal olarak geçebilir (`тхылъ`, `махуэ`, `унагъуэ` vb.).
- Katman ayrımı zorunludur: **`Lexeme`** (sözlük maddesi) ↔ **`Concept`** (anlam kimliği) ↔ **`Curriculum`** (MEB 2012 / 2021 / A1–C2 tema ve kazanımları) ↔ **`CurriculumVocabulary`** (düzey-kelime eşleme tablosu — gelecek ayrı katman).

---

## 10. Eksik Söz Varlığı Listesi (Kategorize)

1. **Sözlükte bulunmayan gerçek adaylar (`002K` birleşik):**
   - `избан`, `избанзар` (KBD Modül 1–4); `нэӀуасэ зэфэхъун` (ADY bileşik).
   - ADY temel paraleller: `псэушъхьэ` (canlı/hayvan), `шӀэ` (yeni).
   - MEB 2021 A2/B1 Türkçe hedeflerinden modern sözlük eşikleri: yazın türleri (*polisiye*, *gerilim*, *macera*), A2 sağlık seti (*yara bandı, ağrı kesici, gazlı bez* karşılıkları), B1 dijital/medya ve şehir/ulaşım modern terimleri.
2. **Sözlükte lemması olup çekim nedeniyle `NOT_FOUND` düşen örnekler (eklenmemeli, lemmatize edilmeli):**
   - `тхылъым`, `Тхылъыр`, `Тхылък1э` (`L-TX`), `шхыну`, `шхыныгъуэхэр` (`L-SHKHYN`), `хуабагъэр` (`L-XUABAGHE`), `уэрамхэм` (`уэрам`), `гъуэгур` (`гъуэгу`), `махуэр` (`махуэ`), `псалъэхэр` (`псалъэ`), `нэужьым` (`нэужь`).
3. **Kesinlikle sözlüğe alınmayacaklar:**
   - Özel adlar: `Гулиз`, `Герд`, `Сабинэ`, `Бислъэн`, `Жанбэрд`, `Мейкъуапэ`, `Сосрыкъуэ`, `К1унэ`, `Ендырей`, `Налчик`, `Германием`.
   - `sf22` işaretsiz Abazaca sızıntıları: `Алхас`, `Сымреи`, `акино`, `ицеит`.

---

## 11. Veri Kalitesi Riskleri (7 Zorunlu Kontrol Noktası)

| Biçim / Konu | MEB 2012 Geçişi | Canlı `lexemes.json` Durumu | Bulgular & Risk |
|---|---|---|---|
| **`тхылъ`** | `Тхылък1э`, `Тхылъыр`, `тхылъым` (sf21) | `L-TX` (`тхылъ`, `COMMON`, `BOOK`, *"kitap"*) | Lemma mevcut; çekim soyulmadan doğrudan eşleşme kaçıyor |
| **`шхын`** | `шхын` (sf32), `Шхыну` (sf33), `шхыныгъуэхэр` (sf42) | `L-SHKHYN` (`шхын`, `COMMON`, `EAT_FOOD`) | Yalın biçim `NORMALIZED/EXACT`; türev/çoğul biçimler ayrı lemma sanılmamalı |
| **`джэд`** | `Джэд` (sf32, sf33) | `L-DZHED` (`джэд`, `KBD`, `CHICKEN`, *"tavuk"*) | Birebir eşleşti |
| **`хуабагъэ`** | `хуабагъэр` (sf35), `хуабжьэу` (sf32/33), `хуабэщ` (sf43) | `L-XUABAGHE` (`хуабагъэ`, `COMMON`, `WARMTH`, *"sıcaklık derecesi, ısı"*) | `хуабагъэр` ergatif/belirli hal çekimi; `хуабжьэу` (*çok/şiddetli*) farklı kökle karıştırılmamalı |
| **`жызум / жэзум`** | `Жызум` (sf32) vs `жэзум`/`Жэзумыр` (sf33) | `L-ZHYZUM` (`жызум`, `COMMON`, `GRAPE`, *"üzüm"*) var; **`жэзум` YOK** | Aynı metnin 32. ve 33. sayfalarındaki yazım sapması — `жэзум` için yeni kanonik lemma **ÜRETİLMEMELİ** |
| **`Ӏ` / `1` / `l` / `І`** | `1`: 72 · `l`: 59 · `І`: 37 · kanonik `Ӏ`: **0** | Kanonik `Ӏ` (U+04C0) | Palochka normalizasyonu olmadan 48 geçerli eşleşme kaybediliyor |
| **Çekim → Lemma** | 84 çekimli biçim | Morfoloji soyma | Kaynak metindeki çekimli biçimler otomatik yeni lemma kabul edilmemelidir |

---

## 12. Baş Mimara Önerilen Karar

1. **Kapsam Kapanışı:** MEB 2012 Adığece (Abazaca hariç `445` benzersiz biçim) için doğrudan eşleşme **`175/445` (%39,3)**, çekim-duyarlı efektif kapsama **`259/445` (%58,2)** olarak ölçülmüştür; `TASK_TAXO_002K_CANONICAL_COVERAGE_REPORT.md` ile birlikte `TASK-TAXO-002K` tamamen kapatılabilir (`TASK_TAXO_002H = MISSING_SOURCE`).
2. **Taksonomi Yönü (`TASK_TAXO_002M` + `002N` ile Uyum):** CAT genişletmesi açılmamalı; yukarıdaki 8 yeni alan (`MEDIA`, `TRAVEL`, `HEALTH`, `COMMERCE`, `CULTURE`, `LITERATURE`, `CIVIC/LAW`, `EDUCATION`) Taksonomi V2 konsept hiyerarşisinde (`HYPERNYM / HYPONYM / PART_OF / HOLONYM`) `E1/E2/E3` kanıt sözleşmesi altında **üst kavram düğümü** olarak ele alınmalıdır.
3. **Veri Hijyeni:** `жэзум`, `ж1эуап` ve `sf22` Abazaca sızıntıları sözlüğe alınmasın; `Lexeme.cefrLevel` kilidi ve `STRICT READ-ONLY` durumu korunsun.

---

### Bitiş Koşulu: Üç Zorunlu Sorunun Cevabı

1. **MEB kaynaklarındaki Çerkesçe söz varlığının ne kadarı mevcut sözlükte bulunuyor?**
   - MEB 2012 (Abazaca hariç) `635` kaynak kaydı içindeki **`445` benzersiz biçimin `175` adedi (%39,3)** doğrudan (`120` EXACT + `48` NORMALIZED + `1` DIALECT_VARIANT + `6` AMBIGUOUS) mevcut `lexemes.json` içinde bulunuyor; ek **`84` (%18,9)** çekimli biçimin de lemması sözlükte mevcut olduğundan **çekim-duyarlı efektif kapsama `259 / 445` (%58,2)**'dir (`160` benzersiz `conceptId`). MEB 2021 (`A1`, `A2`, `B1`) dosyalarında ise `0` Kiril Çerkesçe biçim vardır (yalnız Türkçe tema/kazanımlar içerir).
2. **Mevcut taksonomi hangi anlamsal alanları karşılıyor, hangileri eksik?**
   - Mevcut 10 CAT (`448` terim) ve v1 `taxonomy.json` (`27` kategori) **Hayvanlar (`ANIMAL`), Bitkiler (`Flora`/`PLANT`), Doğa (`NATURE`), Zaman (`TIME`), Sayılar (`Number`), Beden Parçaları (`Anatomy`/`BODY_PART`), Aile (`Family`) ve Renkler (`Color`)** alanlarını kavramsal olarak karşılıyor (ancak v1 `taxonomy.json`'ın 17/27 yaprağı boş ve `160` MEB kavramından yalnız `1`'i v1 `conceptNorm` kümesine düşüyor). **Bilgi Kaynakları ve Medya, Seyahat ve Ulaşım, Sağlık, Ticaret/Alışveriş, Yazın Türleri, Modern İş/Kamu Yaşamı ve B1 Kültürel Davet/Tören (*Xabze*)** alanları ise mevcut taksonomide eksik.
3. **Taxonomy v2 için hangi kategori genişletmeleri gerçekten gerekli?**
   - Baş Mimar'ın `TASK_TAXO_002M` kararı gereği V2 yeni CAT açmak yerine **Kavram → Alt Kavram hiyerarşisi (`HYPERNYM / HYPONYM / PART_OF / HOLONYM`)** olarak kurulduğu için, CAT tablosuna yeni kategori eklenmesine **gerek yoktur**. Bunun yerine V2 kavram grafında **`MEDIA`, `TRAVEL`, `HEALTH`, `COMMERCE`, `CULTURE`, `LITERATURE`, `CIVIC` (veya `LAW`) ve boş duran `EDUCATION`** alanlarının `TASK_TAXO_002N` kanıt sözleşmesiyle üst-kavram düğümü olarak doldurulması gerçekten gereklidir.
