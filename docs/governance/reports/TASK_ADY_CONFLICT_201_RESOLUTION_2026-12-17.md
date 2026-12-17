# TASK-ADY-CONFLICT-201-RESOLUTION — Batı Adıgecesi (ADY) 201 Çelişki Adayı Çözümleme Raporu

**Tarih:** 2026-12-17  
**Kapsam:** [ady_conflicts_review.csv](file:///d:/projeler/Cerkesce/storage/ady_lexicon_audit_002/ady_conflicts_review.csv) içindeki `celiskiTuru = REAL_CONFLICT` olan `201` kayıt  
**Kanonik Veri:** [lexemes.json](file:///d:/projeler/Cerkesce/public/data/linguistic/lexemes.json) (`41.722` lexeme · `4.674` kök)  
**Yedek:** [lexemes_pre_20261217_ady_201_p1.json](file:///d:/projeler/Cerkesce/storage/lexemes_pre_20261217_ady_201_p1.json)  
**Karar Matrisi:** [ady_201_resolution_matrix.csv](file:///d:/projeler/Cerkesce/storage/ady_lexicon_audit_002/ady_201_resolution_matrix.csv)

---

## 1. Genel Sınıflandırma Dağılımı (`201 / 201`)

| Çözümleme Sınıfı (`resolutionClass`) | Kayıt Sayısı | Açıklama |
|---|---:|---|
| `ALREADY_FIXED_HIGH` | `3` | Önceki P0 paketlerinde kapatılan HIGH öncelikli kayıtlar (`L-TSYDY`, `L-IY`, `L-FY`) |
| `FIXED_OBJECTIVE_ERROR` | `33` | Bu pakette kanıtla doğrulanan objektif kavram, POS, yazım veya çeviri hataları |
| `DEFER_CONCEPT_GOVERNANCE` | `6` | Kavram üretimi veya yetim-kavram yönetişimi gerektirdiği için P2'ye bırakılanlar |
| `RETAIN_SYNONYM_OR_GRANULARITY` | `159` | Eş anlamlılık veya sözlüksel anlam aralığı farkı; mevcut kanonik bağ korundu |
| **Toplam** | **`201`** | **Tamamı sınıflandırıldı** |

---

## 2. Uygulanan `33` Objektif Düzeltme

| `lexemeId` | Biçim | Yapılan Değişiklik (`Önce -> Sonra`) |
|---|---|---|
| `L-AREUSHCHTEU` | арэущтэу | `meaning/tr`: böylelıkle -> öylece, böylelikle; `en`: and so; ayniyla; in that way -> and so, thus, in that way |
| `L-XETEU` | хэтэу | `conceptId`: `WHO` -> `BE_IN` |
| `L-SHCHYSE` | щысэ | `meaning/tr`: numunelık -> örnek, misal, ibret; `en`: example; ders; misal; numune -> example, model, specimen |
| `L-SHCHECH` | щэч | `pos`: adj -> noun; `meaning/tr`: gerçekli -> şüphe, kuşku; `en`: doubt; evham -> doubt, suspicion |
| `L-PCHEDYZH` | пчэдыжь | `meaning/tr`: sabahlamak -> sabah, yarın sabah; `en`: morning; sabah; yarin -> morning, tomorrow morning |
| `L-FITYNYGHE` | фитыныгъэ | `meaning/tr`: hakimiyet -> özgürlük, serbestlik, yetki |
| `L-SHCHYFEN` | щыфэн | `meaning/tr`: balçıklamak -> sürmek, sıvamak |
| `L-PAKHE` | пахъэ | `meaning/tr`: buharlaşma -> buhar, buğu; `en`: steam; water vapor; sis; islim -> steam, water vapor |
| `L-TEDZHEPS` | тэджэпс | `meaning/tr`: mayalamak -> maya, ekşi hamur; `en`: maya; sourdough; to turn sour; leavened dough -> yeast, sourdough |
| `L-SHTE` | штэ | `meaning/tr`: çarpi -> çarpı |
| `L-GHOZHY` | гъожьы | `meaning/tr`: Turuncu -> sarı; `en`: yellow; sari -> yellow |
| `L-LHFYGHE` | лъфыгъэ | `meaning/tr`: doğuran -> evlat, çocuk, doğan yavru (`CHILDREN_OFFSPRING` yetim kalmaması için kavram korundu) |
| `L-IUTSON` | иуцон | `meaning/tr`: devletleşmek -> basmak, adım atmak, içine girmek; `en`: step on; basmak -> step on, step into |
| `L-IBLYS` | иблыс | `meaning/tr`: iblisane -> iblis, şeytan; `en`: cin; ehrîmen; gulyabani -> devil, demon, Iblis (`CIN` yetim kalmaması için kavram korundu) |
| `L-SHCHYK-AGHE` | щыкӀагъэ | `meaning/tr`: arıyet -> eksiklik, noksanlık, ihtiyaç |
| `L-AE` | Ӏае | `conceptId`: `CROOKED` -> `BAD`; `meaning/tr`: ağirlaşmak -> kötü, fena, çirkin; `en`: awful; bad taste; bad-tasting; crooked -> bad, awful, ugly, unpleasant |
| `L-THAMYK-E` | тхьамыкӀэ | `meaning/tr`: cıbır -> fakir, yoksul, zavallı |
| `L-PK-ENCH` | пкӀэнчъ | `meaning/tr`: faydasiz -> faydasız, boşuna, değersiz |
| `L-P-UAK-E` | пӀуакӀэ | `meaning/tr`: akici -> ince, seyrek, akıcı; `en`: liquid; thin; ince; seyrek -> thin, sparse, liquid |
| `L-BLEK-YGH` | блэкӀыгъ | `conceptId`: `WATER_SNAKE` -> `PAST`; `meaning/tr`: birdenbire -> geçmiş, geçmiş olan; `en`: water snake -> past, bygone, passed by |
| `L-ZEGURY-ONYGH` | зэгурыӀоныгъ | `meaning/tr`: antant -> anlaşma, uzlaşma, uyum |
| `L-VERIFIED-00533` | гъощагъэ | `en`: sapkin -> mistaken, erroneous, stray |
| `L-VERIFIED-00662` | пындж | `meaning/tr`: Türlü yarmalardan yapılan çorba -> pirinç |
| `L-VERIFIED-01374` | хьантхъупс | `meaning`: çorpa -> darı çorbası, çorba; `en`: fearfully -> millet soup, soup |
| `L-VERIFIED-02596` | хэгъэхьажьын | `meaning/tr`: kaçirmak -> kaçırmak, elden kaçırmak |
| `L-ASHCHE` | Ӏащэ | `conceptId`: `WEAPON` -> `ONE_ARMED`; `meaning/tr`: silah -> çolak, tek eli sakat; `ar`: سلاح -> أشلّ، مقطوع اليد |
| `L-AUTO-00022` | быдзы | `conceptId`: `MOTHER` -> `BREAST`; `meaning/tr`: anne sütü -> meme, göğüs |
| `L-AUTO-00084` | унэ шӀын | `conceptId`: `HOUSEWIFE` -> `BUILD` |
| `L-AUTO-00247` | къилъэдэн | `en`: akmak -> rush in, run inside, flow in (`AKMAK` tek üyeli olduğu için kavram korundu) |
| `L-SHHAFIT` | Шъхьафит | `pos`: propn -> adj; `meaning/tr`: Yabani armut -> özgür, hür, bağımsız; `en`: free; self sufficient; self-sufficient; azade -> free, independent, self-sufficient |
| `L-GISHEV-210` | зэчат | `conceptId`: `POOR` -> `CHARITY` |
| `L-GISHEV-256` | лыргъужъ | `meaning/tr`: nasir -> nasır |
| `L-GISHEV-326` | пшэсэн | `conceptId`: `MIND` -> `COMMON_NETTLE`; `meaning/tr`: lsırgan -> ısırgan, ısırgan otu |

---

## 3. Kavram Yönetişimi Nedeniyle P2'ye Bırakılan `6` Kayıt

1. `L-DUNAY` (дунай): `DANUBE_RIVER` tek üyeli (`cnt=1`); `WORLD` ile birleştirme/ayırma yetim kavram kontrolü gerektirir.
2. `L-XUESHCH` (хуэщӀ): KBD biçimli kayıt `ADY` etiketli; lehçe ve kaynak doğrulaması gerektirir.
3. `L-TSAKO` (цако): Çok anlamlı (`dişsiz/kör alet` vs `ceket`); P2 çok anlamlılık kuyruğunda ayrılacak.
4. `L-GISHEV-184` (жъогъобын): Ülker/Delfin/Boğa takımyıldızı ayrımı için kavram eşlemesi incelenecek.
5. `L-GISHEV-070` (тэлау): `BUYUK` kavramına bağlı veba/canavar kaydı; P2 kavram dağıtımında ele alınacak.
6. `L-PSHTEME` (пштэмэ): `TAKE_IF` (`cnt=1`) kavramı yetim bırakılmadan çekimli biçim / `MULTIPLY` ayrımı yapılacak.

---

## 4. Doğrulama Sonucu

- **Yedek fark kontrolü:** Yalnızca hedef `33` lexeme ID'si değişti (`41.722` toplam korundu, `L-SHE` karantinası ve `16` `crossDialectEquivalents` korundu).
- **`npm run validate:data`:** **36/36 PASS** (`0` yetim kavram, `0` kök/WF/concept senkron sapması).
