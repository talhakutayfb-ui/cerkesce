# TASK-GRAPH-001E — FINAL SINIFLANDIRMA (3.628 Kenar)

**Tarih:** 2026-12-13
**Görev:** Mimarin 2026-12-13 talimatı — kesin dağılım, P0/P1/P2 birleştirme, mükerrer/sınıfsız kontrolü, SEMANTIC kanıt listesi, 001F uygulama önerisi.
**Yetki sınırı:** Rapor + analiz artefaktı + ayrı commit. **Veri yazımı YOK.**
**Kanonik artefakt:** `storage/graph_001e_final_siniflandirma.json` (3.628 kenar, sınıf + kanıt + via)
**Betik:** `scripts/task-graph-001e-final.mjs` (yeniden üretilebilir)
**Kaynak artefaktlar:** `graph_001e_{emotion,p0,p1,p2}_siniflandirma.json` (dört Faz B teslimi)

---

## 1. Bütünlük Kontrolleri — TAMAMI SIFIR

| Kontrol | Sonuç |
|---|---:|
| Kaynak (001D) kenar sayısı | 3.628 |
| Birleşen kayıt sayısı | 3.628 |
| Geçersiz sınıflı kayıt | **0** |
| Mükerrer kayıt (birleşen küme içinde) | **0** |
| Mükerrer kenar (kaynak küme içinde) | **0** |
| Sınıflandırılmamış kaynak kenar | **0** |
| Kaynakta olmayan kayıt | **0** |

Anahtar: `lexemeId|kaynak|hedef|via` — dört artefaktın birleşimi kaynak kümeyle birebir örtüşüyor.

## 2. Kesin Dağılım

| Sınıf | Kenar | % |
|---|---:|---:|
| SEMANTIC_CONFIRMED | **272** | %7,5 |
| THEMATIC_ONLY | **2.172** | %59,9 |
| REVIEW_REQUIRED | **379** | %10,4 |
| INVALID_SEMANTIC | **805** | %22,2 |
| **TOPLAM** | **3.628** | %100 |

### Katman bazlı doğrulama (Faz B raporlarıyla birebir)

| Katman | Kenar | S | T | R | I |
|---|---:|---:|---:|---:|---:|
| P0 — EMOTION | 959 | 5 | 346 | 48 | 560 |
| P0 — P3_AUTO | 110 | 0 | 0 | 35 | 75 |
| P0 — UNCLASSIFIED | 98 | 3 | 0 | 32 | 63 |
| P1 — ACTION | 202 | 5 | 134 | 63 | 0 |
| P1 — MOVEMENT | 110 | 1 | 89 | 20 | 0 |
| P1 — HEAD_OVER | 200 | 9 | 147 | 15 | 29 |
| P1 — EYE | 86 | 1 | 56 | 10 | 19 |
| P2 — kalan 209 via | 1.863 | 248 | 1.400 | 156 | 59 |
| **TOPLAM** | **3.628** | **272** | **2.172** | **379** | **805** |

### THEMATIC_ONLY iç dağılımı (001F yönlendirme anahtarı)

| Kanıt tipi | Kenar | Yönlendirme |
|---|---:|---|
| Morfolojik (baskın kök bayrağı) | **1.246** | morfoloji katmanına (roots/word_families zaten taşıyor — çift kayıt) |
| Anatomik (R-NE + göz-domain hedef) | **56** | morfoloji/anatomi katmanına |
| Tema (kategori üyeliği) | **870** | `thematic_group` retype kararı |

## 3. SEMANTIC_CONFIRMED Kanıt Listesi (272 kenar)

**Dağılım:** 93 via; ilk 10 via (NOSE_SHAPE 27, NOSE_PART 25, HEAD_OVER 9, ACTIVITY 9, INVOLUNTARY_ACTION 9, THROW_ACTION 7, LIMIT 6, POSITION 6, COMPARISON 6, CAUSATIVE_SIT 6) = 110 kenar; kalan 83 via = 162 kenar. En çok hedef: OVER_PASS (9), NOSE_BRIDGE/NASAL_SEPTUM/TURNED_UP_NOSE/NOSE/HAWK_NOSED (8'er).

**Kanıt yöntemi:** lexeme tr anlamı ↔ hedef kavram concept-tr etiketi arasında anlamlı kök örtüşmesi (zayıf tokenlar — konum belirteçleri, 'göz', hafif fiiller — hariç; olumsuzluk eki korumalı; diakritik katlamalı).

**001F için uyarılar (liste insan incelemesinden geçmelidir):**
1. **Meronomi:** parça-bütün çiftleri (CHEEK→FACE, HAIR→HAIR_TIP, NASAL_SEPTUM→NOSE_BRIDGE) eş anlamlılık değil — Level 2'de ayrı ilişki tipi.
2. **Hub-gloss örtüşmesi:** HEAD_OVER'un 9 semantiğinin 8'i OVER_PASS hub'ına gidiyor — hub'ın genel açıklama kelimeleri ('geçmek', 'aşmak') çift-özel eş anlamlılık kanıtı zayıf.
3. **Sınır vakalar:** THROW_BACK→ANSWER ('karşılık vermek') gibi ikincil-anlam eşleşmeleri.

Tam liste Ek-A'da (via bazlı, eşleşen kanıt kelimesiyle). Makine-okunur tam kanıt: artefakttaki `kanit.hedefEslesen` / `kanit.eslesenKelime` alanları.

## 4. TASK-GRAPH-001F Uygulama Önerisi

**İlke (mimar hükmü):** "Bağlantı sayısını korumak değil, doğru ilişkiyi doğru bilgi katmanında tutmak." Fazlar risk artan sırada; her faz ayrı commit + tam kapı zinciri (`tsc`, `build`, graph/registry testleri, `validate:data`) + rastgele örneklem kabulü + arşiv kaydı.

| Faz | İşlem | Kenar | Risk | Not |
|---|---|---:|---|---|
| **0** | Hazırlık: uygulama betiği (idempotent, format-koruyucu round-trip), tam kenar listesi arşivi, geri alma planı | — | — | lexemes.json yedeği storage/_backups |
| **1** | INVALID kaldırma (arşive yazılarak) | 805 | Düşük | Kanıtlanmış gürültü; P3_AUTO/UNCLASSIFIED/EMOTION kaynaklı 698'i içerir |
| **2** | Morfolojik/anatomik THEMATIC çıkarma | 1.302 | Düşük-orta | AGENTS.md kuralı gereği semantik grafikte olmaları zaten ihlal; bilgi roots/word_families'ta mevcut; kayıp yok |
| **3** | Tema THEMATIC → `thematic_group` retype + UI etiketi ("Tema Grubu") | 870 | Orta | DTO/tip/test güncellemesi; alternatif: tamamen kaldır (mimar seçimi) |
| **4** | SEMANTIC → `related` tipine taşıma (meronomi ve hub-gloss incelemesiyle) | 272 | Orta | İnsan örneklem onayı (%10) şart; kalitesi En-A'daki uyarılara bağlı |
| **5** | REVIEW insan kuyruğu | 379 | — | Öncelik: P2'nin 14 пэ- belirsiz kenarı, HARDSHIP sınır vakaları, tr alanı bozuk kayıtlar |

**Önerilen nihai grafik:** ~272 (+ REVIEW'den onaylanacaklar) semantik `related` kenarı + ~870 `thematic_group` kenarı. Kalan 2.107 kenar (INVALID + morfolojik/anatomik) semantik grafikten çıkar; morfolojik bilgi mevcut katmanında yaşamaya devam eder.

**Veri yazımı ancak bu önerinin mimar onayıyla, Faz 0'dan başlayarak açılır.**

## 5. Uzlaştırma Kapanışı

Kanonik SEMANTIC_CONFIRMED toplamı **272**'dir (EMOTION 5 + P0-devam 3 + P1 16 + P2 248). Daha önceki "Batch 1: 1 confirmed" figürü hiçbir commit'lenmiş artefakta bulunmamaktadır; ara koşu çıktısı olarak tarihsel ölçüm sayılır. Bu tablo 001F'in tek girdisidir.

---
*Salt-okunur analiz: veri dosyalarına yazılmadı.*

---

## Ek-A — SEMANTIC_CONFIRMED Tam Kanıt Listesi (272 kenar, via bazlı)

##### NOSE_SHAPE (27 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэкъурш | HAWK_NOSED → TURNED_UP_NOSE | burunlu |
| пэкъурш | HAWK_NOSED → NOSE | burun~burunlu |
| пэкъурш | HAWK_NOSED → TIP_OF_NOSE | burun~burunlu |
| пэтӀинэ | TURNED_UP_NOSE → HAWK_NOSED | burunlu |
| пэтӀинэ | TURNED_UP_NOSE → NOSE | burun~burunlu |
| пэтӀинэ | TURNED_UP_NOSE → TIP_OF_NOSE | burun~burunlu |
| пэцӀурэ | NOSE → HAWK_NOSED | burunlu |
| пэцӀурэ | NOSE → TURNED_UP_NOSE | burunlu |
| пэцӀурэ | NOSE → TIP_OF_NOSE | burun~burunlu |
| пэнцӀыв | TIP_OF_NOSE → HAWK_NOSED | burun~burunlu |
| пэнцӀыв | TIP_OF_NOSE → TURNED_UP_NOSE | burun~burunlu |
| пэнцӀыв | TIP_OF_NOSE → NOSE | burun |
| пэӀушэ | CROOKED → HAWK_NOSED | burunlu |
| пэӀушэ | CROOKED → TURNED_UP_NOSE | burunlu |
| пэӀушэ | CROOKED → NOSE | burun~burunlu |
| пэгъум | NOSE → HAWK_NOSED | burun~burunlu, burunlu |
| пэгъум | NOSE → TURNED_UP_NOSE | burun~burunlu, burunlu |
| пэгъум | NOSE → TIP_OF_NOSE | burun, burun~burunlu |
| пэтӀей | SNUB_NOSE → HAWK_NOSED | burunlu |
| пэтӀей | SNUB_NOSE → TURNED_UP_NOSE | kalkık, burunlu |
| пэтӀей | SNUB_NOSE → NOSE | burun~burunlu |
| пэкӀыхь | LONG → HAWK_NOSED | burunlu |
| пэкӀыхь | LONG → TURNED_UP_NOSE | burunlu |
| пэкӀыхь | LONG → NOSE | burun~burunlu |
| пэплъ | RED → HAWK_NOSED | burunlu |
| пэплъ | RED → TURNED_UP_NOSE | burunlu |
| пэплъ | RED → NOSE | burun~burunlu |

##### NOSE_PART (25 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэкукъу | NASAL_SEPTUM → NOSE_BRIDGE | burun |
| пэкукъу | NASAL_SEPTUM → NOSTRIL | burun |
| пэбг | NOSE_BRIDGE → NASAL_SEPTUM | burun |
| пэбг | NOSE_BRIDGE → NOSTRIL | burun |
| пэбзий | NOSTRIL → NASAL_SEPTUM | burun |
| пэбзий | NOSTRIL → NOSE_BRIDGE | burun |
| пэбзий | NOSTRIL → NASAL_CAVITY | burun |
| пэгъуанэ | NOSTRIL → NASAL_SEPTUM | burun |
| пэгъуанэ | NOSTRIL → NOSE_BRIDGE | burun |
| пэгъуанэ | NOSTRIL → NASAL_CAVITY | burun |
| пэлынцӀ | BODY_PART → NASAL_SEPTUM | burun |
| пэлынцӀ | BODY_PART → NOSE_BRIDGE | burun |
| пэлынцӀ | BODY_PART → NOSTRIL | burun |
| пэкӀуэцӀ | NASAL_CAVITY → NASAL_SEPTUM | burun |
| пэкӀуэцӀ | NASAL_CAVITY → NOSE_BRIDGE | burun |
| пэкӀуэцӀ | NASAL_CAVITY → NOSTRIL | burun |
| пэлъащӀэ | BETWEEN_NOSE_AND_UPPER_LIP → NASAL_SEPTUM | burun |
| пэлъащӀэ | BETWEEN_NOSE_AND_UPPER_LIP → NOSE_BRIDGE | burun |
| пэлъащӀэ | BETWEEN_NOSE_AND_UPPER_LIP → NOSTRIL | burun |
| пэгъуанэхэр | NOSTRIL → NASAL_SEPTUM | burun |
| пэгъуанэхэр | NOSTRIL → NOSE_BRIDGE | burun |
| пэгъуанэхэр | NOSTRIL → NASAL_CAVITY | burun |
| пэбг къупщхьэ | NASAL_BONE → NASAL_SEPTUM | burun |
| пэбг къупщхьэ | NASAL_BONE → NOSE_BRIDGE | burun |
| пэбг къупщхьэ | NASAL_BONE → NOSTRIL | burun |

##### HEAD_OVER (9 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щхьэдэжэхын | RUN_OVER → OVER_PASS | aşmak |
| щхьэпрыпщын | OVER_CRAWL → OVER_PASS | geçmek |
| щхьэпрылъын | OVER_JUMP → OVER_PASS | geçmek |
| щхьэпрыжын | OVER_RUN → OVER_PASS | geçmek |
| щхьэпрылъэтын | OVER_FLY → OVER_PASS | geçmek |
| щхьэдэлъыхын | OVER_JUMP → OVER_PASS | aşmak |
| щхьэдэтхъухын | OVER_SCRAPE → OVER_PASS | geçmek |
| щхьэпрыкӀын | WALK_OVER → OVER_PASS | aşmak, geçmek |
| щхьэпрыфтын | OVER_FLY → OVER_PASS | geçmek, aşmak |

##### ACTIVITY (9 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| Ӏуэху | AFFAIR → BIG_WORK | iş |
| Ӏуэху | AFFAIR → WORK_STYLE | iş |
| Ӏуэху | AFFAIR → DO_WORK | iş |
| ӀуэхущӀафэ | WORK_STYLE → BIG_WORK | iş |
| ӀуэхущӀафэ | WORK_STYLE → AFFAIR | iş |
| ӀуэхущӀафэ | WORK_STYLE → DO_WORK | iş |
| ӀуэхущӀэн | DO_WORK → BIG_WORK | iş |
| ӀуэхущӀэн | DO_WORK → AFFAIR | iş |
| ӀуэхущӀэн | DO_WORK → WORK_STYLE | iş |

##### INVOLUNTARY_ACTION (9 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| ӀэщӀэгъупщыкӀын | ACCIDENTAL_FORGET → ACCIDENTAL_ROLL | elinden |
| ӀэщӀэгъупщыкӀын | ACCIDENTAL_FORGET → ACCIDENTAL_SQUEEZE | elinde~elinden |
| ӀэщӀэкӀэрэхъукӀын | ACCIDENTAL_ROLL → ACCIDENTAL_FORGET | elinden |
| ӀэщӀэкӀэрэхъукӀын | ACCIDENTAL_ROLL → ACCIDENTAL_SQUEEZE | elinde~elinden |
| ӀэщӀэкӀэрэхъухьын | SPIN → ACCIDENTAL_FORGET | elinde~elinden |
| ӀэщӀэкӀэрэхъухьын | SPIN → ACCIDENTAL_ROLL | elinde~elinden |
| ӀэщӀэкӀэрэхъухьын | SPIN → ACCIDENTAL_SQUEEZE | elinde |
| ӀэщӀэкъузэн | ACCIDENTAL_SQUEEZE → ACCIDENTAL_FORGET | elinde~elinden |
| ӀэщӀэкъузэн | ACCIDENTAL_SQUEEZE → ACCIDENTAL_ROLL | elinde~elinden |

##### THROW_ACTION (7 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэдзыжын | THROW_BACK → THROW | atmak |
| пэдзыжын | THROW_BACK → ANSWER | karşılık, vermek |
| пэдзыжын | THROW_BACK → THROW_OR_TOSS | atmak |
| пэрыдзын | THROW → THROW_OR_TOSS | atmak |
| пэдзын | ANSWER → THROW | atmak |
| пэдзын | ANSWER → THROW_OR_TOSS | atmak |
| пэрыгъэфэхъуэн | THROW_OR_TOSS → THROW | atmak |

##### LIMIT (6 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| нэсын | ARRIVE_AT → TO_LIMIT | ulaşma~ulaşmak |
| нэсыху | UNTIL → TO_LIMIT | sınır~sınırı |
| нэсыгъ | TO_LIMIT → ARRIVE_AT | ulaşma~ulaşmak |
| нэӀусын | REACH → ARRIVE_AT | ulaşmak |
| нэӀэбэсын | REACH → ARRIVE_AT | ulaşmak |
| нэсыжын | REACH → ARRIVE_AT | ulaşmak |

##### POSITION (6 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щысын | SIT → LIE_ON | bulunmak |
| Ӏулъын | LIE_NEAR → STAND | durmak |
| Ӏулъын | LIE_NEAR → LIE_ON | yatmak |
| Ӏутын | STAND_NEAR → STAND | durmak |
| Ӏутын | STAND_NEAR → LIE_ON | bulunmak |
| пэрысын | SIT_BEFORE → SIT | oturmak |

##### COMPARISON (6 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| нэхъыбэ | MAJORITY → MAINLY | çoğunluk~çoğunlukla |
| нэхъыбэу | MAINLY → MAJORITY | çoğunluk~çoğunlukla |
| нэхъыбэм | MOSTLY → MAJORITY | çoğunluk~çoğunlukla, çoğu~çoğunluk |
| нэхъыбэм | MOSTLY → MAINLY | çoğunlukla, çoğu~çoğunlukla |
| нэхъыщхьэу | MAIN → MAINLY | başlıca |
| нэхъыбапӀэ | MAJORITY → MAINLY | çoğunluk~çoğunlukla |

##### CAUSATIVE_SIT (6 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэрыгъэтӀысхьэн | SEAT_IN_FRONT → SEAT_UNDER_FRONT | oturtmak |
| пэгъэтӀысын | AMBUSH → SEAT_IN_FRONT | önüne, oturtmak |
| пэгъэтӀысын | AMBUSH → SEAT_UNDER_FRONT | oturtmak |
| пэрыгъэсын | SIT_BEFORE → SEAT_IN_FRONT | önüne, oturtmak |
| пэрыгъэсын | SIT_BEFORE → SEAT_UNDER_FRONT | oturtmak |
| пэщӀэгъэтӀысхьэн | SEAT_UNDER_FRONT → SEAT_IN_FRONT | oturtmak |

##### EMOTION (5 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| гугъэ | HOPE → DREAM | hayal |
| гуфӀэгъуэ | CELEBRATION → JOY | sevinç, neşe |
| гукъыдэж | CHEERFUL_MOOD → JOY | neşe |
| гупсэхугъуэ | RELIEF → CALM | huzur |
| зыгъэсэбырын | CALM_DOWN → CALM | sükun |

##### ACTION (5 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щыдзын | THROW_OFF → TAKE_OFF_CLOTHES | giysi~giysiyi, çıkarmak |
| щылъэфын | DRAG → TAKE_OFF_CLOTHES | çıkarmak, giysi |
| Ӏуегъэдзын | DISCARD → TAKE_OFF_CLOTHES | çıkarmak |
| Ӏурыхуэн | ENTER_MOUTH → SMEAR | sürmek |
| щыудын | TEAR → TAKE_OFF_CLOTHES | çıkarmak, giysi |

##### HEAD_FREE (5 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щхьэхуитыныгъэ | FREEDOM → INDEPENDENT | bağımsız~bağımsızlık |
| щхьэхуит | FREE → FREEDOM | özgür~özgürlük |
| щхьэхуит | FREE → FREELY | özgür~özgürce, serbest~serbestçe |
| щхьэхуит | FREE → INDEPENDENT | bağımsız |
| щхьэхуиту | FREELY → INDEPENDENT | bağımsız |

##### FIELD (5 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| губгъуэ | STEPPE → FIELD | tarla |
| губгъуэ | STEPPE → FIELD_CENTER | tarla~tarlanın |
| губгъу | FIELD → STEPPE | bozkır |
| хьэсэгу | FIELD_CENTER → FIELD | tarla~tarlanın |
| губгъуэшхуэ | FIELD → FIELD_CENTER | tarla~tarlanın |

##### INTELLIGENCE (4 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| губзыгъэ | CLEVER → SMART | akıllı~akıllılık |
| губзыгъагъэ | MIND → CLEVER | akıl~akıllı |
| губзыгъагъэ | MIND → SMART | akıl~akıllılık |
| губзыгъ | SMART → CLEVER | zeki, akıllı |

##### HEAD_SELF (4 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щхьэхуэ | SEPARATE → SEPARATELY | ayrı, müstakil |
| щхьэхуэу | SEPARATELY → SEPARATE | ayrı~ayrılmak |
| щхьэхуэ-щхьэхуэу | SEPARATELY → SEPARATE | ayrı~ayrılmak |
| щхьэхуэныгъэ | ISOLATION → SEPARATELY | ayrı~ayrıntı |

##### LOCATION (4 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щытыпӀэ | LOCATION → THRESHING_FLOOR | yeri |
| щытыпӀэ | LOCATION → PLAYGROUND | yeri |
| ӀуапӀэ | THRESHING_FLOOR → PLAYGROUND | yeri |
| джэгупӀэ | PLAYGROUND → THRESHING_FLOOR | yeri |

##### POUR_ACTION (4 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэрыкӀэн | SPILL_ON_FIRE → POUR_OR_SPRINKLE | dökmek, ateşe |
| пэрыкӀэн | SPILL_ON_FIRE → POUR | dökmek |
| пэрыкӀутэн | POUR_OR_SPRINKLE → SPILL_ON_FIRE | ateşe, dökmek |
| пэрыкӀутэн | POUR_OR_SPRINKLE → POUR | dökmek |

##### UNCLASSIFIED (3 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| гумэкӀ | ANXIETY → WORRY | endişe~endişelenmek |
| гумэкӀын | WORRY → ANXIETY | endişe~endişelenmek, kaygı~kaygılanmak, telaş~telaşlanmak |
| губжыпх | ANGRY → RUDE | hırçın |

##### HEAD_HAIR (3 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щхьэц | HAIR → HAIR_TIP | saç |
| щхьэфэц | HAIR → HAIR_TIP | saç |
| щхьэцыпэ | HAIR_TIP → HAIR | saç |

##### LIGHT (3 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| нэхулъэ | LIGHT → DAWN | şafak, tan |
| нэхукӀэ | LIGHT → DAWN | şafak |
| нэхумыщу | LIGHT → DAWN | şafak |

##### KINSHIP (3 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щыкъу адэ | WIFE_FATHER → WIFE_MOTHER | karının |
| щыкъу адэ | WIFE_FATHER → WIFE_SISTER | karının |
| щыкъу адэ | WIFE_FATHER → WIFE_BROTHER | karının |

##### CLOTHES (3 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щыгъын | CLOTHING → OLD_CLOTHES | giysi |
| щыдзэн | THROW → CLOTHING | giysi |
| щыдзэн | THROW → OLD_CLOTHES | giysi |

##### TRUTH_ADV (3 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэжу | TRULY → ACTUALLY | doğrusu |
| пэжу жыпӀэмэ | CLEARLY_PLAIN → TRULY | doğrusu |
| пэжу жыпӀэмэ | CLEARLY_PLAIN → ACTUALLY | doğrusu |

##### RELIGION (3 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| нэмэз | PRAYER → NAMAZ_WORSHIPER | namaz, namaz~namazı |
| нэмэзыбзэ | PRAYER → NAMAZ_WORSHIPER | namaz |
| нэмэзыщӀ | NAMAZ_WORSHIPER → PRAYER | namaz |

##### HEAD_DISEASE (3 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щхьэкӀуае | GRIEF → MESSENGER | haber~haberci |
| щхьэкӀуае | GRIEF → SADDEN | haber~haberle |
| щхьэкӀуэ | MESSENGER → SADDEN | haber~haberle |

##### PLANT_SPECIES (3 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэлъауэ | STRAIGHT_CINQUEFOIL → BUTTERCUP | düğün~düğünçıçeğı |
| пэлъыркъиху | BUTTERCUP → STRAIGHT_CINQUEFOIL | düğün, çiçeği |
| пэлъкъауэ | BUTTERCUP → STRAIGHT_CINQUEFOIL | düğün, çiçeği |

##### MOVE_AWAY (3 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэщӀэкӀуэтын | FRONT → RETREAT | çekilmek |
| пэщӀэкӀуэтын | FRONT → STEP_AWAY | uzaklaşmak, çekilmek |
| пэрыцӀэфтын | RETREAT → STEP_AWAY | uzaklaşmak |

##### DEPART_ACTION (3 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэрыкӀын | RETREAT → QUICKLY_LEAVE | uzaklaşmak |
| пэрыкӀын | RETREAT → MOVE_AWAY_FROM_FRONT | uzaklaşmak |
| пэщӀэкӀын | MOVE_AWAY_FROM_FRONT → QUICKLY_LEAVE | uzaklaşmak |

##### FACE (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| нэкӀу | CHEEK → FACE | yüz |
| нэкӀущхьэплъ | RED_CHEEKED → CHEEK | yanak~yanaklı |

##### GU_VERB (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| гурыӀуэн | AGREE → REALIZE | anlaşmak |
| гурыӀуэжын | REALIZE → AGREE | anlaşmak |

##### LEG_BODY (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| лъакъуэ | LEG_FOOT → FOOT | ayak |
| лъакъу | FOOT → LEG_FOOT | ayak, bacak |

##### BODY_PART (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэфыкъ | FLAT_NOSE → NOSE | burun~burunlu |
| пэщхъын | NOSE → FLAT_NOSE | burun~burunlu |

##### ETHICS (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| нэмысыншэу | ETHICS → RUDENESS | yakışıksız~yakışıksızlık |
| нэпцӀэу | FALSIFICATION → LIE_FALSEHOOD | yalan~yalandan |

##### HEAD_MILL (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щхьэл | MILL → MILL_WATER | degirmen≈değirmen |
| щхьэлыпс | MILL_WATER → MILL | değirmen |

##### ANIMAL (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щыды | DONKEY → SHEASS | eşek |
| щыдыбз | SHEASS → DONKEY | eşek |

##### HEAVY_WEIGHT (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| хьэлъэ | HEAVY → LABORIOUS | ağır, güç |
| хьэлъэн | LABORIOUS → HEAVY | ağır, ağır~ağırlaşmak |

##### TRUTH_QUALITY (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэжагъэ | TRUTH → LOYALTY | doğruluk |
| пэжыныгъэ | TRUTH → LOYALTY | doğruluk, sadakat |

##### DOG (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| хьэ | DOG → MONGREL_DOG | köpek |
| хьэпарий | MONGREL_DOG → DOG | köpek |

##### TRUTH (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэж | TRUE → REAL | gerçek |
| пэжыпкъэ | REAL → TRUE | gerçek, doğru~doğruluk |

##### CONTAINER (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэгун | BUCKET → BUCKET_HANDLE | kova |
| пэгуныкъу | BUCKET_HANDLE → BUCKET | kova |

##### HEAD_BOUND (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щхьэхуимыт | DEPENDENT → DEPENDENCE | bağımlı~bağımlılık |
| щхьэхуимытыныгъэ | DEPENDENCE → DEPENDENT | bağımlı~bağımlılık |

##### WEIGHT (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| хьэлъэу | HEAVILY → WEIGHT_LOAD | ağır~ağırlık |
| хьэлъагъэ | WEIGHT_LOAD → HEAVILY | ağır~ağırlık |

##### HEAD_SKIN (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щхьэфэ | SCALP → RED_HEAD | yüzeyi |
| щхьэфэплъ | RED_HEAD → SCALP | yüzeyi |

##### PROXIMITY_ADV (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэблагъэу | NEARBY_ADV → NEAR | yakın~yakınında |
| пэмыжыжьэу | NEARBY → NEAR | yakın~yakında, yakında, yakın~yakınlarda |

##### BREAD (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| хьэлыгъуанэ | BAGEL → FLATBREAD | ekmek |
| хьэлыгъу | FOOD → BAGEL | çörek |

##### COMPLAINT_GRIEF (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| тхьэусыхэ | COMPLAINT → COMPLAIN | şikayet |
| тхьэусыхафэ | COMPLAINT → COMPLAIN | şikayet |

##### HEAD_TALK (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щхьэгъавэ | TALKATIVE → CHATTER | geveze~gevezelik |
| щхьэгъавагъэ | CHATTER → TALKATIVE | geveze~gevezelik |

##### HEAD_COVER (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щхьэтепхъуэ | VEIL → HEADBAND | başörtüsü |
| щхьэфэщӀэпхэ | HEADBAND → VEIL | başörtüsü |

##### PRAYER_REQUEST (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| тхьэлъэӀу | PRAYER → FEAST | yeme~yemeği |
| тхьэлъэӀупэ | FEAST → PRAYER | dua |

##### CHEEK (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| нэкӀы | EMPTY → FASTING | boş, aç |
| нэкӀэу | FASTING → EMPTY | boş |

##### CARRIAGE (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| гуимэ | CART → CARRIAGE | binek, arabası |
| гухъыринэ | CARRIAGE → CART | at, arabası |

##### EAT (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| Ӏурыкуэн | QUICKLY_PUT → PUT_IN_MOUTH | ağzına |
| Ӏурылъхьэн | PUT_IN_MOUTH → QUICKLY_PUT | ağzına |

##### MENTAL_ANXIETY (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| гурыгъу | ANXIETY → WORRY | endişe~endişelenmek |
| гурыгъу-гурыщӀэ | WORRY → ANXIETY | endişe, kaygı, telaş |

##### TONGS_TOOL (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэрыьмбэ | PLIERS → FIRE_TONGS | maşa~maşası |
| пэрыӀэмбэ | FIRE_TONGS → PLIERS | maşa, kıskaç |

##### BRIDLE_STRAP (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэбгырылъ | STRAP → HALTER_BRIDLE_STRAP | yular, kayışı, kayış~kayışı |
| пэбгидзэ | HALTER_BRIDLE_STRAP → STRAP | kayışı, kayış~kayışı |

##### OPPOSITION_NOUN (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэщӀэт | AGAINST → BAHIS | karşı, mukavemet |
| пэщӀэув | BAHIS → AGAINST | karşı |

##### STAMP_TYPE (2 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэрыкӀуэ защӀэ | KHEKHYGUE_38018 → KHEKHYGUE_37936 | çizgi, çekmek, damga |
| пэрыкӀуэ тӀууащӀэ | KHEKHYGUE_37936 → KHEKHYGUE_38018 | çizgi, çekmek, damga |

##### MOVEMENT (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| ӀугъэкӀыжын | REMOVE → TURN_AWAY | uzaklaştırmak |

##### EYE (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| нэпс | TEAR → TEARFUL | ağlama~ağlamaklı |

##### LIFE (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| псэуныгъэ | SOULMATE → LIVE | yaşam~yaşamak |

##### SADNESS (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| нэщхъейуэ | SADNESS → GLOOMY | üzgün~üzgünce |

##### HARDSHIP (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| гугъусыгъу | DIFFICULT → HARDSHIP | sıkıntılı |

##### JEWELRY (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| хьэзырыпсу | WILLINGLY → VOLUNTEER | gönüllü~gönüllüce |

##### COLOR (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| ӀурыуфӀыцӀыкӀын | CRY → NUMB_LIPS | dudakları, morarmak |

##### WHEAT (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| гуадзэ | ATTACHMENT → WHEAT | buğday |

##### HEAD_PAIN (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щхьэгъэуз | ANNOYING → HEADACHE | baş |

##### HONESTY (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэжырыщӀэ | TRUTHFUL → TRUTH | doğru~doğruluk |

##### LEAF_PLANT (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| тхьэмпищ | CLOVER → LEAF | yaprak~yapraklı |

##### VISIBILITY (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| нэрылъагъущ | VISIBILITY → CLEAR | açık~açıkça |

##### INATTENTIVE (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| гулъытэншэ | MIND → INDIFFERENTLY | kayıtsız~kayıtsızca |

##### KINDNESS (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| хьэлэлу | MORALITY → HONESTLY | dürüstçe |

##### OBJECT_RING (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| тхьэгъуш | BELL → RING | çan |

##### HEAD_SOLO (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щхьэзакъуэ | ALONE → SELF_WORKER | tek |

##### DARKNESS (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| мэзэхэ | NIGHT → DARKNESS | karanlık |

##### EAR_MARK (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| тхьэбзэ | MARK → UNMARKED | kulağı~kulağına |

##### BARN (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| гуэщ | SHED → BARN | ahır |

##### CHEERFUL (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| нэгузыужь | AMUSEMENT → TERRIBLE | verici |

##### HEAD_PANIC (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| щхьэхь-псэхьу | FAST → QUICKLY | hızlıca |

##### ANSWER_CALL (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэжыӀэн | REPLY → RESPOND | cevap~cevaplandırmak |

##### MEAL_TIME (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| шхэгъуэ | TIME → DINING_COMPANION | yemek |

##### BEHAVIOR (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| хьэлыншэу | MANNER → BE_ILL_MANNERED | kaba, terbiyesiz~terbiyesizce |

##### RESTLESS (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| гулэгущтэу | ANXIOUSLY → RESTLESS | huzursuz~huzursuzca |

##### EXPERIENCE_DEEP_GRIEF_OR_WOE (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| гузэсэн | WORRY → DEEP_GRIEF | derin, keder |

##### GENEROUS (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| нэшхуэгушхуэ | BRAVE → BRAVELY | cesur~cesurca |

##### OATH_FALSE (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| тхьэгъэпцӀыгъэ | OATH → PERJURER | yalan~yalancı, yemin~yeminini, yalancı~yalancılık |

##### RESIST_ACTION (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэщӀэты | RESIST → IN_FRONT_OF | direnmek |

##### FUSSY_QUALITY (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэщэщэх | BUSTLING → FUSSY | telaşlı |

##### CAUSATIVE_LIE (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэрыгъэлъын | LEAVE_LYING → MAKE_LIE_IN_FRONT | önünde |

##### RETALIATE_ACTION (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэдэлъэн | RESPOND → ANSWER | karşılık, vermek |

##### CAUSATIVE_RUN (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэрыгъэлъэдэн | RUN_TOWARD → MAKE_RUN_UP_FRONT | koşturmak |

##### CAUSATIVE_FALL (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэщӀэгъэукӀуриикӀын | FALL → MAKE_FALL_UNDER_FRONT | önden |

##### FALL_UNDER (1 kenar)

| Lexeme | Kaynak → Hedef | Eşleşen kanıt |
|---|---|---|
| пэщӀэукӀуриен | OVERTURN → FALL_UNDER | altına, düşmek |

