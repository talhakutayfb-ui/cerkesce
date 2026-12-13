# TASK-GRAPH-001F-808-INDEPENDENT-AUDIT: 808 Güvenli Ayrım Adayının Bağımsız Denetim Raporu

- **Tarih:** 2026-12-13 15:17:42
- **Mod:** `INDEPENDENT READ-ONLY AUDIT` (Canlı `public/data/linguistic/*.json` dosyalarına sıfır yazım yapılmıştır)
- **Denetlenen Küme:** `storage/graph_001f_faz2b_dryrun.json` (`808` `SAFE_EXTRACT` kenarı)
- **Canlı `lexemes.json` SHA-256:** `bcb736c0a246073866d3e8c06b16735262a6b26e79b6bd42184bfff1e6e290ee` (`PRE == POST` doğrulandı)

## 1. Bağımsız Denetim Özeti ve Karar Matrisi

| Denetim Kriteri | Kontrol Kapsamı | Sonuç | Durum |
| :--- | :--- | :---: | :---: |
| **Kriter 1: Bütünlük & Canlı Eşleşme** | `808` kenarın tamamının canlı `lexemes.json` içinde bulunması ve tekrarsızlığı | `808 / 808` (`0` mükerrer) | **PASS** |
| **Kriter 2: Kaynak Sınıf Tutarlılığı** | `graph_001e_final_siniflandirma.json` içinde `THEMATIC_ONLY` ve `antonim=false` olması | `808 / 808` | **PASS** |
| **Kriter 3: Bağımsız Kök/Aile Doğrulaması** | Kaynak lexeme ile hedef kavram lexeme'leri arasında doğrudan ortak `rootId`/`wordFamilyId` | `808 / 808` | **PASS** |
| **Kriter 4: Registry Referans Geçerliliği** | Eşleşen `rootId` ve `wordFamilyId` kayıtlarının `roots.json` / `word_families.json` içinde geçerliliği | `717 / 808` | **WARN** |
| **Kriter 5: Ters Yönlü (Simetrik) Tutarlılık** | `hedef -> kaynak` ters kenarının `SEMANTIC_CONFIRMED` / `REVIEW_REQUIRED` / `KEEP_EXCEPTION` olmaması | `80` asimetrik çift | **REVIEW** |
| **Kriter 6: Yüksek Gloss Örtüşmesi (Eş-Anlam Sızıntısı)** | Kaynak ve hedef kavram `tr`/`en` tanımları arasında `Jaccard >= 0.50` veya birebir örtüşme | `8` yüksek örtüşmeli çift | **REVIEW** |
| **Kriter 7: İzolasyon Etki Analizi** | `808` kenar çıkarıldığında `relatedConcepts` dizisi sıfırlanan lexeme sayısı | `259 / 358` etkilenen lexeme | **INFO** |

- **Sert Engelleyici Hata (Hard Blocker):** **91**
- **Yumuşak Uyarı (Asimetri + Yüksek Gloss Örtüşmesi):** **88**
- **Tamamen Temiz (Zero-Flag) Çıkarılabilir Kenar:** **637 / 808** (`%78.84`)

## 2. Tespit Edilen Uyarıların Detay Dökümü

### 2.1. Ters Yönlü Asimetri (`ASYMMETRIC_REVERSE` — 80 Kenar)

Kaynak `->` hedef kenarı `SAFE_EXTRACT` kümesindeyken, ters yöndeki (`hedef -> kaynak`) kenar korumalı/onaylı sınıfta yer almaktadır:

| `lexemeId` | Form | Kaynak | Hedef | `via` | Ters Yön Durumu |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `L-GUBZHYGE` | губзыгъэ | `CLEVER` | `MIND` | `INTELLIGENCE` | `SEMANTIC_CONFIRMED(INTELLIGENCE)` |
| `L-GUBZYGH` | губзыгъ | `SMART` | `MIND` | `INTELLIGENCE` | `SEMANTIC_CONFIRMED(INTELLIGENCE)` |
| `L-SHHYEKHUIT` | щхьэхуитыныгъэ | `FREEDOM` | `FREE` | `HEAD_FREE` | `SEMANTIC_CONFIRMED(HEAD_FREE)` |
| `L-SHCHHEXUITU` | щхьэхуиту | `FREELY` | `FREE` | `HEAD_FREE` | `SEMANTIC_CONFIRMED(HEAD_FREE)` |
| `L-VERIFIED-01131` | щхьэщэхуж | `INDEPENDENT` | `FREEDOM` | `HEAD_FREE` | `SEMANTIC_CONFIRMED(HEAD_FREE)` |
| `L-VERIFIED-01131` | щхьэщэхуж | `INDEPENDENT` | `FREE` | `HEAD_FREE` | `SEMANTIC_CONFIRMED(HEAD_FREE)` |
| `L-VERIFIED-01131` | щхьэщэхуж | `INDEPENDENT` | `FREELY` | `HEAD_FREE` | `SEMANTIC_CONFIRMED(HEAD_FREE)` |
| `L-NE-DAWN` | нэхущ | `DAWN` | `LIGHT` | `LIGHT` | `SEMANTIC_CONFIRMED(LIGHT)` |
| `L-VERIFIED-02449` | нэфылъ | `DAWN` | `LIGHT` | `LIGHT` | `SEMANTIC_CONFIRMED(LIGHT)` |
| `L-KBD-03726` | нэхулъэфӀ | `DAWN` | `LIGHT` | `LIGHT` | `SEMANTIC_CONFIRMED(LIGHT)` |
| `L-KBD-03728` | нэхущхьэху | `DAWN` | `LIGHT` | `LIGHT` | `SEMANTIC_CONFIRMED(LIGHT)` |
| `L-NEMYSYNSHE` | нэмысыншэ | `RUDENESS` | `ETHICS` | `ETHICS` | `SEMANTIC_CONFIRMED(ETHICS)` |
| `L-SHCHYPSEUN` | щыпсэун | `LIVE` | `SOULMATE` | `LIFE` | `SEMANTIC_CONFIRMED(LIFE)` |
| `L-NESHXH` | нэщхъ | `GLOOMY` | `SADNESS` | `SADNESS` | `SEMANTIC_CONFIRMED(SADNESS)` |
| `L-1UEKHUASHHUE` | Ӏуэхушхуэ | `BIG_WORK` | `AFFAIR` | `ACTIVITY` | `SEMANTIC_CONFIRMED(ACTIVITY)` |
| `L-1UEKHUASHHUE` | Ӏуэхушхуэ | `BIG_WORK` | `WORK_STYLE` | `ACTIVITY` | `SEMANTIC_CONFIRMED(ACTIVITY)` |
| `L-1UEKHUASHHUE` | Ӏуэхушхуэ | `BIG_WORK` | `DO_WORK` | `ACTIVITY` | `SEMANTIC_CONFIRMED(ACTIVITY)` |
| `L-GUGHUEGHE` | гугъуехь | `HARDSHIP` | `DIFFICULT` | `HARDSHIP` | `SEMANTIC_CONFIRMED(HARDSHIP)` |
| `L-NESYGH` | нэсыгъ | `TO_LIMIT` | `UNTIL` | `LIMIT` | `SEMANTIC_CONFIRMED(LIMIT)` |
| `L-KBD-03735` | нэхъыжьыбжьэ | `HONORARY_GLASS` | `AGE` | `AGE` | `THEMATIC_ONLY(AGE)` |
| `L-VERIFIED-02714` | губгъу | `FIELD` | `FIELD_CENTER` | `FIELD` | `SEMANTIC_CONFIRMED(FIELD)` |
| `L-GUBGHUE-SHKHUE` | губгъуэшхуэ | `FIELD` | `STEPPE` | `FIELD` | `SEMANTIC_CONFIRMED(FIELD)` |
| `L-SHCHYGHUPSHCHEN` | щыгъупщэн | `FORGET` | `CONFUSE` | `MIND` | `REVIEW_REQUIRED(MIND)` |
| `L-SHCHYGHUEZEN` | щыгъуэзэн | `KNOWLEDGE` | `FORGET` | `MIND` | `REVIEW_REQUIRED(MIND),THEMATIC_ONLY(MIND)` |
| `L-SHCHYGHUEZEN` | щыгъуэзэн | `KNOWLEDGE` | `CONFUSE` | `MIND` | `REVIEW_REQUIRED(MIND)` |
| `L-SHCHHEUZ` | щхьэуз | `HEADACHE` | `ANNOYING` | `HEAD_PAIN` | `SEMANTIC_CONFIRMED(HEAD_PAIN)` |
| `L-NEKHYBER` | нэхъыбэр | `MAJORITY` | `MAINLY` | `COMPARISON` | `SEMANTIC_CONFIRMED(COMPARISON)` |
| `L-GUERXER` | гуэрхэр | `SOME_CERTAIN` | `SOMEBODY` | `INDEFINITE` | `THEMATIC_ONLY(INDEFINITE)` |
| `L-PEZHU` | пэжу | `TRULY` | `CLEARLY_PLAIN` | `TRUTH_ADV` | `SEMANTIC_CONFIRMED(TRUTH_ADV)` |
| `L-AUTO-01547` | пэжым ухуейм | `ACTUALLY` | `CLEARLY_PLAIN` | `TRUTH_ADV` | `SEMANTIC_CONFIRMED(TRUTH_ADV)` |
| `L-PEZHYGHE` | пэжыгъэ | `TRUTH` | `TRUTHFUL` | `HONESTY` | `SEMANTIC_CONFIRMED(HONESTY)` |
| `L-SHCHHEXUEU` | щхьэхуэу | `SEPARATELY` | `ISOLATION` | `HEAD_SELF` | `SEMANTIC_CONFIRMED(HEAD_SELF)` |
| `L-SHCHHEXUE-SHCHHEXUEU` | щхьэхуэ-щхьэхуэу | `SEPARATELY` | `ISOLATION` | `HEAD_SELF` | `SEMANTIC_CONFIRMED(HEAD_SELF)` |
| `L-NEMAZ` | нэмаз | `PRAYER` | `NAMAZ_WORSHIPER` | `RELIGION` | `SEMANTIC_CONFIRMED(RELIGION)` |
| `L-THEMPE` | тхьэмпэ | `LEAF` | `CLOVER` | `LEAF_PLANT` | `SEMANTIC_CONFIRMED(LEAF_PLANT)` |
| `L-THEMPEXER` | тхьэмпэхэр | `LEAF` | `CLOVER` | `LEAF_PLANT` | `SEMANTIC_CONFIRMED(LEAF_PLANT)` |
| `L-NERYLHAGHU` | нэрылъагъу | `CLEAR` | `VISIBILITY` | `VISIBILITY` | `SEMANTIC_CONFIRMED(VISIBILITY)` |
| `L-PEGHUNEGHU` | пэгъунэгъу | `NEAR` | `NEARBY` | `PROXIMITY` | `SEMANTIC_CONFIRMED(PROXIMITY_ADV)` |
| `L-GULHYTENSHEU` | гулъытэншэу | `INDIFFERENTLY` | `MIND` | `INATTENTIVE` | `SEMANTIC_CONFIRMED(INATTENTIVE)` |
| `L-PEGHUNEGHUU` | пэгъунэгъуу | `NEAR` | `NEARBY_ADV` | `PROXIMITY_ADV` | `SEMANTIC_CONFIRMED(PROXIMITY_ADV)` |
| `L-PEGHUNEGHUU` | пэгъунэгъуу | `NEAR` | `NEARBY` | `PROXIMITY_ADV` | `SEMANTIC_CONFIRMED(PROXIMITY_ADV)` |
| `L-PEGHUENEGHUU` | пэгъуэнэгъуу | `NEAR` | `NEARBY_ADV` | `PROXIMITY_ADV` | `SEMANTIC_CONFIRMED(PROXIMITY_ADV)` |
| `L-PEGHUENEGHUU` | пэгъуэнэгъуу | `NEAR` | `NEARBY` | `PROXIMITY_ADV` | `SEMANTIC_CONFIRMED(PROXIMITY_ADV)` |
| `L-HELYGHUANE` | хьэлыгъуанэ | `BAGEL` | `FOOD` | `BREAD` | `SEMANTIC_CONFIRMED(BREAD)` |
| `L-KBD-04412` | тхьэусыхалэ | `COMPLAIN` | `COMPLAINT` | `COMPLAINT_GRIEF` | `SEMANTIC_CONFIRMED(COMPLAINT_GRIEF)` |
| `L-VERIFIED-01962` | щхьэзакъуэрылажьэ | `SELF_WORKER` | `ALONE` | `HEAD_SOLO` | `SEMANTIC_CONFIRMED(HEAD_SOLO)` |
| `L-MEZAXE` | мэзахэ | `DARKNESS` | `NIGHT` | `DARKNESS` | `SEMANTIC_CONFIRMED(DARKNESS)` |
| `L-VERIFIED-00580` | мэзах | `DARKNESS` | `NIGHT` | `DARKNESS` | `SEMANTIC_CONFIRMED(DARKNESS)` |
| `L-GUEN` | гуэн | `BARN` | `SHED` | `BARN` | `SEMANTIC_CONFIRMED(BARN)` |
| `L-VERIFIED-02292` | щхьэхьу | `QUICKLY` | `FAST` | `HEAD_PANIC` | `SEMANTIC_CONFIRMED(HEAD_PANIC)` |
| `L-KBD-00002` | ӀуапӀэ | `THRESHING_FLOOR` | `LOCATION` | `LOCATION` | `SEMANTIC_CONFIRMED(LOCATION)` |
| `L-KBD-00906` | джэгупӀэ | `PLAYGROUND` | `LOCATION` | `LOCATION` | `SEMANTIC_CONFIRMED(LOCATION)` |
| `L-VERIFIED-01349` | шхэгъу | `DINING_COMPANION` | `TIME` | `MEAL_TIME` | `SEMANTIC_CONFIRMED(MEAL_TIME)` |
| `L-VERIFIED-01622` | гузэвэх | `RESTLESS` | `ANXIOUSLY` | `RESTLESS` | `SEMANTIC_CONFIRMED(RESTLESS)` |
| `L-KBD-00219` | ӀэщӀэгъупщыкӀын | `ACCIDENTAL_FORGET` | `SPIN` | `INVOLUNTARY_ACTION` | `SEMANTIC_CONFIRMED(INVOLUNTARY_ACTION)` |
| `L-KBD-00223` | ӀэщӀэкӀэрэхъукӀын | `ACCIDENTAL_ROLL` | `SPIN` | `INVOLUNTARY_ACTION` | `SEMANTIC_CONFIRMED(INVOLUNTARY_ACTION)` |
| `L-KBD-00225` | ӀэщӀэкъузэн | `ACCIDENTAL_SQUEEZE` | `SPIN` | `INVOLUNTARY_ACTION` | `SEMANTIC_CONFIRMED(INVOLUNTARY_ACTION)` |
| `L-KBD-00539` | гузэсэжын | `DEEP_GRIEF` | `WORRY` | `EXPERIENCE_DEEP_GRIEF_OR_WOE` | `SEMANTIC_CONFIRMED(EXPERIENCE_DEEP_GRIEF_OR_WOE)` |
| `L-KBD-03738` | нэшхуэгушхуэу | `BRAVELY` | `BRAVE` | `GENEROUS` | `SEMANTIC_CONFIRMED(GENEROUS)` |
| `L-PERYDZYN` | пэрыдзын | `THROW` | `THROW_BACK` | `THROW_ACTION` | `SEMANTIC_CONFIRMED(THROW_ACTION)` |
| `L-PERYDZYN` | пэрыдзын | `THROW` | `ANSWER` | `THROW_ACTION` | `SEMANTIC_CONFIRMED(THROW_ACTION)` |
| `L-PEDZYN` | пэдзын | `ANSWER` | `THROW_BACK` | `THROW_ACTION` | `SEMANTIC_CONFIRMED(THROW_ACTION)` |
| `L-KBD-04101` | пэрыгъэтӀысхьэн | `SEAT_IN_FRONT` | `SIT_BEFORE` | `CAUSATIVE_SIT` | `SEMANTIC_CONFIRMED(CAUSATIVE_SIT)` |
| `L-WIKT-KBD-33821` | пэщӀэгъэтӀысхьэн | `SEAT_UNDER_FRONT` | `SIT_BEFORE` | `CAUSATIVE_SIT` | `SEMANTIC_CONFIRMED(CAUSATIVE_SIT)` |
| `L-KBD-04102` | пэрыгъэтын | `STAND` | `RISE` | `CAUSATIVE_STAND` | `REVIEW_REQUIRED(CAUSATIVE_STAND)` |
| `L-WIKT-KBD-33820` | пэщӀэгъэтын | `MAKE_STAND_IN_FRONT` | `RISE` | `CAUSATIVE_STAND` | `REVIEW_REQUIRED(CAUSATIVE_STAND)` |
| `L-KBD-04397` | тхьэгъэпцӀ | `PERJURER` | `OATH` | `OATH_FALSE` | `SEMANTIC_CONFIRMED(OATH_FALSE)` |
| `L-KBD-05429` | щхьэкӀуэ | `MESSENGER` | `GRIEF` | `HEAD_DISEASE` | `SEMANTIC_CONFIRMED(HEAD_DISEASE)` |
| `L-KBD-05430` | щхьэкӀуэн | `SADDEN` | `GRIEF` | `HEAD_DISEASE` | `SEMANTIC_CONFIRMED(HEAD_DISEASE)` |
| `L-KBD-05430` | щхьэкӀуэн | `SADDEN` | `MESSENGER` | `HEAD_DISEASE` | `SEMANTIC_CONFIRMED(HEAD_DISEASE)` |
| `L-PESHCHYTYN` | пэщытын | `IN_FRONT_OF` | `RESIST` | `RESIST_ACTION` | `SEMANTIC_CONFIRMED(RESIST_ACTION)` |
| `L-WIKT-KBD-33796` | пэрыкӀуэтын | `STEP_AWAY` | `FRONT` | `MOVE_AWAY` | `SEMANTIC_CONFIRMED(MOVE_AWAY)` |
| `L-WIKT-KBD-33796` | пэрыкӀуэтын | `STEP_AWAY` | `RETREAT` | `MOVE_AWAY` | `SEMANTIC_CONFIRMED(MOVE_AWAY)` |
| `L-PESHCHESHCHEREY` | пэщэщэрей | `FUSSY` | `BUSTLING` | `FUSSY_QUALITY` | `SEMANTIC_CONFIRMED(FUSSY_QUALITY)` |
| `L-PESHCHESHCHALE` | пэщэщалэ | `FUSSY` | `BUSTLING` | `FUSSY_QUALITY` | `SEMANTIC_CONFIRMED(FUSSY_QUALITY)` |
| `L-PESHCHESHCHERILE` | пэщэщэрилэ | `FUSSY` | `BUSTLING` | `FUSSY_QUALITY` | `SEMANTIC_CONFIRMED(FUSSY_QUALITY)` |
| `L-WIKT-KBD-33819` | пэщӀэгъэлъын | `MAKE_LIE_IN_FRONT` | `LEAVE_LYING` | `CAUSATIVE_LIE` | `SEMANTIC_CONFIRMED(CAUSATIVE_LIE)` |
| `L-WIKT-KBD-33783` | пэрыгъэкӀуэтэн | `MOVE` | `APPROACH` | `CAUSATIVE_APPROACH` | `REVIEW_REQUIRED(CAUSATIVE_APPROACH)` |
| `L-WIKT-KBD-33818` | пэщӀэгъэлъэдэн | `MAKE_RUN_UP_FRONT` | `RUN_TOWARD` | `CAUSATIVE_RUN` | `SEMANTIC_CONFIRMED(CAUSATIVE_RUN)` |
| `L-WIKT-KBD-33822` | пэщӀэгъэукӀуриен | `MAKE_FALL_UNDER_FRONT` | `FALL` | `CAUSATIVE_FALL` | `SEMANTIC_CONFIRMED(CAUSATIVE_FALL)` |

### 2.2. Yüksek Gloss Örtüşmesi / Eş-Anlamlılık Sızıntısı (`HIGH_GLOSS_OVERLAP` — 8 Kenar)

Ortak kök/aile paylaşsa da Türkçe veya İngilizce tanımları yüksek oranda örtüşen (potansiyel eş-anlamlı / `related` adayı) kenarlar:

| `lexemeId` | Form | Kaynak | Kaynak Tanım | Hedef | Hedef Tanım | `via` | Jaccard |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| `L-GUGHUEGHE` | гугъуехь | `HARDSHIP` | zor ve sıkıntılı dönem /  | `DIFFICULT` | güç, zor, sıkıntılı /  | `HARDSHIP` | `0.5` |
| `L-NEKH` | нэхъ | `MORE` | daha /  | `COMPARISON` | daha /  | `COMPARISON` | `1.0` |
| `L-NEKHRE` | нэхърэ | `COMPARISON` | daha /  | `MORE` | daha /  | `COMPARISON` | `1.0` |
| `L-NEUZHYM` | нэужым | `COMPARISON` | daha /  | `MORE` | daha /  | `COMPARISON` | `1.0` |
| `L-NEKHRI` | нэхъри | `COMPARISON` | daha /  | `MORE` | daha /  | `COMPARISON` | `1.0` |
| `L-NEKHAPE` | нэхъапэ | `COMPARISON` | daha /  | `MORE` | daha /  | `COMPARISON` | `1.0` |
| `L-NEKHEY` | нэхъей | `COMPARISON` | daha /  | `MORE` | daha /  | `COMPARISON` | `1.0` |
| `L-NEKHUEINSHEU` | нэхъуеиншэу | `COMPARISON` | daha /  | `MORE` | daha /  | `COMPARISON` | `1.0` |

### 2.3. Registry Üyelik Farkları (`REGISTRY_MEMBERSHIP_GAP` — 91 Kenar)

| `lexemeId` | Form | Kaynak | Hedef | `via` | Kök / Aile |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `L-GURYYUEN` | гурыӀуэн | `AGREE` | `JOIN` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-GURYYUEN` | гурыӀуэн | `AGREE` | `LATE` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-GURYYUEZHYN` | гурыӀуэжын | `REALIZE` | `JOIN` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-GURYYUEZHYN` | гурыӀуэжын | `REALIZE` | `LATE` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-GUPSYSEN` | гупсысэн | `THINK` | `AGREE` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-GUPSYSEN` | гупсысэн | `THINK` | `REALIZE` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-GUPSYSEN` | гупсысэн | `THINK` | `COURAGE` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-GUPSYSEN` | гупсысэн | `THINK` | `JOIN` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-GUPSYSEN` | гупсысэн | `THINK` | `LATE` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-VERIFIED-01117` | гувэн | `LATE` | `AGREE` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-VERIFIED-01117` | гувэн | `LATE` | `REALIZE` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-VERIFIED-01117` | гувэн | `LATE` | `THINK` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-VERIFIED-01117` | гувэн | `LATE` | `COURAGE` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-VERIFIED-01117` | гувэн | `LATE` | `JOIN` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-VERIFIED-01259` | гуоун | `SHOUT` | `AGREE` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-VERIFIED-01259` | гуоун | `SHOUT` | `REALIZE` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-VERIFIED-01259` | гуоун | `SHOUT` | `THINK` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-VERIFIED-01259` | гуоун | `SHOUT` | `COURAGE` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-VERIFIED-01259` | гуоун | `SHOUT` | `JOIN` | `GU_VERB` | `r=['R-GU'] / wf=[]` |
| `L-NEXULHE` | нэхулъэ | `LIGHT` | `BLIND` | `LIGHT` | `r=['R-NE'] / wf=[]` |
| `L-NEFYN` | нэфын | `LIGHT` | `BLIND` | `LIGHT` | `r=['R-NE'] / wf=[]` |
| `L-NEFYN` | нэфын | `LIGHT` | `CLEAR` | `LIGHT` | `r=['R-NE'] / wf=[]` |
| `L-NEFYN` | нэфын | `LIGHT` | `BELOVED` | `LIGHT` | `r=['R-NE'] / wf=[]` |
| `L-VERIFIED-02449` | нэфылъ | `DAWN` | `BLIND` | `LIGHT` | `r=['R-NE'] / wf=[]` |
| `L-VERIFIED-02449` | нэфылъ | `DAWN` | `CLEAR` | `LIGHT` | `r=['R-NE'] / wf=[]` |
| `L-KBD-03724` | нэхуапӀэ | `REALITY` | `BLIND` | `LIGHT` | `r=['R-NE'] / wf=[]` |
| `L-KBD-03725` | нэхукӀэ | `LIGHT` | `BLIND` | `LIGHT` | `r=['R-NE'] / wf=[]` |
| `L-KBD-03726` | нэхулъэфӀ | `DAWN` | `BLIND` | `LIGHT` | `r=['R-NE'] / wf=[]` |
| `L-KBD-03727` | нэхумыщу | `LIGHT` | `BLIND` | `LIGHT` | `r=['R-NE'] / wf=[]` |
| `L-KBD-03728` | нэхущхьэху | `DAWN` | `BLIND` | `LIGHT` | `r=['R-NE'] / wf=[]` |
| `L-KBD-03731` | нэхъу-нэхъуу | `STARE` | `BLIND` | `LIGHT` | `r=['R-NE'] / wf=[]` |
| `L-KBD-03731` | нэхъу-нэхъуу | `STARE` | `LIGHT` | `LIGHT` | `r=['R-N', 'R-NE'] / wf=[]` |
| `L-KBD-03731` | нэхъу-нэхъуу | `STARE` | `DAWN` | `LIGHT` | `r=['R-NE'] / wf=[]` |
| `L-SHCHYPSEUN` | щыпсэун | `LIVE` | `SOULMATE` | `LIFE` | `r=['R-PSEU'] / wf=[]` |
| `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `ANGRY` | `SADNESS` | `r=['R-NE'] / wf=[]` |
| `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `SULLEN` | `SADNESS` | `r=['R-NE'] / wf=[]` |
| `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `FROWNINGLY` | `SADNESS` | `r=['R-NE'] / wf=[]` |
| `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `SULLENLY` | `SADNESS` | `r=['R-NE'] / wf=[]` |
| `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `ANGRY` | `SADNESS` | `r=['R-NE'] / wf=[]` |
| `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `SULLEN` | `SADNESS` | `r=['R-NE'] / wf=[]` |
| `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `FROWNINGLY` | `SADNESS` | `r=['R-NE'] / wf=[]` |
| `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `SULLENLY` | `SADNESS` | `r=['R-NE'] / wf=[]` |
| `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `ANGRY` | `SADNESS` | `r=['R-NE'] / wf=[]` |
| `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `SULLEN` | `SADNESS` | `r=['R-NE'] / wf=[]` |
| `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `FROWNINGLY` | `SADNESS` | `r=['R-NE'] / wf=[]` |
| `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `SULLENLY` | `SADNESS` | `r=['R-NE'] / wf=[]` |
| `L-NESHCHKHYTSEU` | нэщхъыцэу | `ANGRY` | `GLOOMY` | `SADNESS` | `r=['R-NE', 'R-NESHCHKH'] / wf=[]` |
| `L-VERIFIED-01189` | нэщхъыцэ | `SULLEN` | `GLOOMY` | `SADNESS` | `r=['R-NE', 'R-NESHCHKH'] / wf=[]` |
| `L-KBD-03747` | нэщхъеялэ | `SADNESS` | `GLOOMY` | `SADNESS` | `r=['R-NE'] / wf=[]` |
| `L-NESYXU` | нэсыху | `UNTIL` | `EDGE` | `LIMIT` | `r=['R-NE'] / wf=[]` |
| `L-NESAUE` | нэсауэ | `REAL` | `TO_LIMIT` | `LIMIT` | `r=['R-NE'] / wf=[]` |
| `L-NESYXUK-E` | нэсыхукӀэ | `UNTIL` | `TO_LIMIT` | `LIMIT` | `r=['R-NE'] / wf=[]` |
| `L-NESYXUK-E` | нэсыхукӀэ | `UNTIL` | `EDGE` | `LIMIT` | `r=['R-NE'] / wf=[]` |
| `L-NEKHYZH` | нэхъыжь | `AGE` | `HONORARY_GLASS` | `AGE` | `r=['R-NEX', 'R-ZH'] / wf=[]` |
| `L-KBD-03735` | нэхъыжьыбжьэ | `HONORARY_GLASS` | `AGE` | `AGE` | `r=['R-NEX', 'R-ZH'] / wf=[]` |
| `L-SHCHYGHUPSHCHEN` | щыгъупщэн | `FORGET` | `KNOWLEDGE` | `MIND` | `r=['R-SHCH'] / wf=[]` |
| `L-SHCHYGHUPSHCHEN` | щыгъупщэн | `FORGET` | `CONFUSE` | `MIND` | `r=['R-SHCH'] / wf=[]` |
| `L-VERIFIED-02199` | пэжыныгъэ | `TRUTH` | `VALID` | `TRUTH_QUALITY` | `r=['R-PEZH'] / wf=[]` |
| `L-NEKHYBEM` | нэхъыбэм | `MOSTLY` | `MORE` | `COMPARISON` | `r=['R-NE', 'R-NEX'] / wf=[]` |
| `L-NEKHYBERE` | нэхъыбэрэ | `OFTEN` | `MORE` | `COMPARISON` | `r=['R-NE', 'R-NEX'] / wf=[]` |
| `L-NEKHAPEM` | нэхъапэм | `BEFORE` | `MAINLY` | `COMPARISON` | `r=['R-NE', 'R-NEX'] / wf=[]` |
| `L-NEHESYN` | нэхьэсын | `REACH` | `MORE` | `COMPARISON` | `r=['R-NE'] / wf=[]` |
| `L-NEHESYN` | нэхьэсын | `REACH` | `COMPARISON` | `COMPARISON` | `r=['R-NE'] / wf=[]` |
| `L-NEHESYN` | нэхьэсын | `REACH` | `MAJORITY` | `COMPARISON` | `r=['R-NE'] / wf=[]` |
| `L-NEHESYN` | нэхьэсын | `REACH` | `MAINLY` | `COMPARISON` | `r=['R-NE'] / wf=[]` |
| `L-KBD-03734` | нэхъыбапӀэ | `MAJORITY` | `MORE` | `COMPARISON` | `r=['R-NE', 'R-NEX'] / wf=[]` |
| `L-KBD-03734` | нэхъыбапӀэ | `MAJORITY` | `PRIMARY` | `COMPARISON` | `r=['R-NE', 'R-NEX'] / wf=[]` |
| `L-PEZHU` | пэжу | `TRULY` | `CLEARLY_PLAIN` | `TRUTH_ADV` | `r=['R-PEZH'] / wf=[]` |
| `L-PEZHYGHE` | пэжыгъэ | `TRUTH` | `TRUTHFUL` | `HONESTY` | `r=['R-PEZH'] / wf=[]` |
| `L-NERYLHAGHU` | нэрылъагъу | `CLEAR` | `GLANCE` | `VISIBILITY` | `r=['R-NE'] / wf=[]` |
| `L-NERYMYLHAGHUU` | нэрымылъагъуу | `VISIBILITY` | `GLANCE` | `VISIBILITY` | `r=['R-NE'] / wf=[]` |
| `L-NERLHEGHU` | нэрлъэгъу | `VISIBILITY` | `GLANCE` | `VISIBILITY` | `r=['R-NE'] / wf=[]` |
| `L-NERYMYLHAGHU` | нэрымылъагъу | `INVISIBLE` | `GLANCE` | `VISIBILITY` | `r=['R-NE'] / wf=[]` |
| `L-VERIFIED-01646` | нэплъэжыгъуэ | `BREATHING_SPACE` | `GLANCE` | `VISIBILITY` | `r=['R-NE', 'R-PLH'] / wf=[]` |
| `L-KBD-03711` | нэплъапӀэ | `AMUSEMENT` | `GLANCE` | `VISIBILITY` | `r=['R-NE', 'R-PLH'] / wf=[]` |
| `L-HEDE` | хьэдэ | `DEAD` | `GRAVE` | `DEAD_BODY` | `r=['R-HED'] / wf=[]` |
| `L-VERIFIED-01976` | хьэдащхьэ | `GRAVE` | `DEAD` | `DEAD_BODY` | `r=['R-HED'] / wf=[]` |
| `L-KBD-03714` | нэпэпкъ | `FACIAL_FEATURES` | `SHAME` | `SHAME` | `r=['R-N', 'R-NE', 'R-P'] / wf=[]` |
| `L-KBD-03714` | нэпэпкъ | `FACIAL_FEATURES` | `PERSECUTE` | `SHAME` | `r=['R-NE'] / wf=[]` |
| `L-KBD-03720` | нэукӀытэ | `SHAME` | `PERSECUTE` | `SHAME` | `r=['R-NE'] / wf=[]` |
| `L-KBD-03720` | нэукӀытэ | `SHAME` | `FACIAL_FEATURES` | `SHAME` | `r=['R-N', 'R-NE'] / wf=[]` |
| `L-HELYGHUANE` | хьэлыгъуанэ | `BAGEL` | `FOOD` | `BREAD` | `r=['R-HELE'] / wf=[]` |
| `L-KBD-03721` | нэутхэ | `CHEERFUL` | `DILIGENT` | `SHARP_MIND` | `r=['R-NE'] / wf=[]` |
| `L-UNE` | Ӏунэ | `NAIL` | `KEY` | `TOOL` | `r=['R-UN'] / wf=[]` |
| `L-KBD-00906` | джэгупӀэ | `PLAYGROUND` | `LOCATION` | `LOCATION` | `r=['R-P1E'] / wf=[]` |
| `L-KBD-04075` | пэжыпӀэ | `TRUTH_PLACE` | `REAL` | `REALITY` | `r=['R-PEZH'] / wf=[]` |
| `L-KBD-04845` | хьэдагъэкӀэ | `OF_COURSE` | `MEMORIAL_MEAL` | `FUNERAL` | `r=['R-HED'] / wf=[]` |
| `L-KBD-04845` | хьэдагъэкӀэ | `OF_COURSE` | `OUTCAST` | `FUNERAL` | `r=['R-HED'] / wf=[]` |
| `L-KBD-04854` | хьэдэтемыхьэ | `OUTCAST` | `OF_COURSE` | `FUNERAL` | `r=['R-HED'] / wf=[]` |
| `L-KBD-04894` | хьэмыгъашхэ | `A_SHELF` | `INHOSPITABLE` | `GREED` | `r=['R-SHKH'] / wf=[]` |
| `L-KBD-04930` | хьэщӀэмыгъашхэ | `INHOSPITABLE` | `A_SHELF` | `GREED` | `r=['R-SHKH'] / wf=[]` |

## 3. Dağılım İstatistikleri (`via`, En Yoğun Kökler ve İzolasyon Etkisi)

### 3.1. En Yoğun 15 `via` Etiketi

| `via` Etiketi | Kenar Sayısı | Oran |
| :--- | :---: | :---: |
| `COMPARISON` | 92 | %11.39 |
| `LIMIT` | 78 | %9.65 |
| `LIGHT` | 55 | %6.81 |
| `SADNESS` | 50 | %6.19 |
| `NOSE_SHAPE` | 43 | %5.32 |
| `ETHICS` | 39 | %4.83 |
| `GU_VERB` | 38 | %4.70 |
| `VISIBILITY` | 38 | %4.70 |
| `HEAD_SELF` | 30 | %3.71 |
| `KNOWLEDGE` | 20 | %2.48 |
| `HEAD_MILL` | 18 | %2.23 |
| `RELIGION` | 15 | %1.86 |
| `HEAD_BARE` | 15 | %1.86 |
| `KINSHIP` | 12 | %1.49 |
| `MOTION` | 12 | %1.49 |

### 3.2. En Yoğun 15 Kök (`rootId`) ve Kelime Ailesi (`wordFamilyId`)

| Kök / Aile ID | Tür | Kenar Sayısı |
| :--- | :---: | :---: |
| `R-NE` (нэ) | `root` | 384 |
| `R-SHHYE` (щхьэ) | `root` | 94 |
| `R-SHCHH` (щхьэ) | `root` | 73 |
| `R-PE` (пэ) | `root` | 66 |
| `R-SHCH` (щы) | `root` | 60 |
| `R-NEX` (нэхъ) | `root` | 56 |
| `R-GU` (гу) | `root` | 54 |
| `R-S` (с) | `root` | 34 |
| `R-N` (н) | `root` | 27 |
| `R-1E` (Ӏэ) | `root` | 23 |
| `WF-NE` (нэ) | `wordFamily` | 141 |
| `WF-SHHA` (бжэ) | `wordFamily` | 95 |
| `WF-PE` (пэ) | `wordFamily` | 63 |
| `WF-NE-DIGER` (нэ) | `wordFamily` | 60 |
| `WF-SHCH` (щы) | `wordFamily` | 50 |

### 3.3. İzolasyon Etkisi (`relatedConcepts` Sıfırlanan Lexeme Özeti: 259 / 358)

- **Etkilenen Toplam Benzersiz Lexeme:** `358`
- **`relatedConcepts` Dizisi Kısmen Azalan (En Az 1 İlişkisi Kalan) Lexeme:** `99`
- **`relatedConcepts` Dizisi Tamamen Boşalan (`0` İlişki Kalan) Lexeme:** `259` (Tamamı `rootId`/`wordFamilyId` üzerinden CE morfoloji sekmesinde görünür)

## 4. Katmanlı Rastgele Örneklem Denetimi (`seed=20260808`, 30 Kayıt)

| # | `lexemeId` | Form | Kaynak (`tr`) | Hedef (`tr`) | `via` | Kök / Aile Kanıtı | Denetim Bayrağı |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 28 | `L-VERIFIED-01002` | гуэувэн | `JOIN` (birleştirmek) | `COURAGE` (cesaret) | `GU_VERB` | `r=R-GU / wf=-` | `ROOT_ONLY_NO_WF` |
| 35 | `L-VERIFIED-01259` | гуоун | `SHOUT` (bağırmak, haykırmak) | `AGREE` (uzlaşmak, sözleşip anlaşmak) | `GU_VERB` | `r=R-GU / wf=-` | `REGISTRY_MEMBERSHIP_GAP, ROOT_ONLY_NO_WF` |
| 58 | `L-PETINE` | пэтӀинэ | `TURNED_UP_NOSE` (kalkık burunlu) | `QUARRELSOME` (kavgacı) | `NOSE_SHAPE` | `r=R-PE / wf=WF-PE` | `CLEAN` |
| 88 | `L-PENSHE` | пэншэ | `NOSELESS` (burunsuz) | `TURNED_UP_NOSE` (kalkık burunlu) | `NOSE_SHAPE` | `r=R-PE / wf=WF-PE` | `CLEAN` |
| 130 | `L-NEFYN` | нэфын | `LIGHT` (ışık) | `BELOVED` (sevgili, can, yürekten sevilen) | `LIGHT` | `r=R-NE / wf=-` | `REGISTRY_MEMBERSHIP_GAP, ROOT_ONLY_NO_WF` |
| 139 | `L-KBD-03725` | нэхукӀэ | `LIGHT` (ışık) | `CLEAR` (arındırmak, temizlemek; açık ve net) | `LIGHT` | `r=R-NE,R-NEXU / wf=-` | `CLEAN` |
| 211 | `L-NESHKHEY` | нэшхъэй | `SADNESS` (üzüntü) | `FROWNINGLY` (somurtarak) | `SADNESS` | `r=R-NE / wf=-` | `ROOT_ONLY_NO_WF` |
| 249 | `L-1UEKHUASHHUE` | Ӏуэхушхуэ | `BIG_WORK` (Büyük iş) | `INFORM` (bilgilendirmek) | `ACTIVITY` | `r=R-1UEKHU / wf=WF-1UEKHU` | `CLEAN` |
| 300 | `L-NES` | нэс | `UNTIL` (-e kadar) | `ARRIVE_AT` (ulaşmak) | `LIMIT` | `r=R-NE,R-S / wf=WF-NE-DIGER` | `CLEAN` |
| 353 | `L-KBD-03677` | нэӀэбэсын | `REACH` (uzanmak, el uzatmak) | `UNTIL` (-e kadar) | `LIMIT` | `r=R-NE,R-S / wf=WF-S-VARMAK` | `CLEAN` |
| 368 | `L-KBD-03717` | нэскӀэ | `APPROXIMATELY` (yaklaşık, sularında, aşağı yukarı) | `ARRIVE_AT` (ulaşmak) | `LIMIT` | `r=R-NE,R-S / wf=WF-S-VARMAK` | `CLEAN` |
| 389 | `L-WIKT-KBD-28403` | пэжагъ | `LOYALTY` (sadakat, bağlılık, doğruluk) | `VALID` (geçerli) | `TRUTH_QUALITY` | `r=R-PEZH / wf=WF-PEZH` | `CLEAN` |
| 424 | `L-NEKHYSHCHHER` | нэхъыщхьэр | `PRIORITY` (Öncelik) | `MAINLY` (çoğunlukla, başlıca) | `COMPARISON` | `r=R-NE / wf=-` | `ROOT_ONLY_NO_WF` |
| 448 | `L-NEKHYBER` | нэхъыбэр | `MAJORITY` (çoğunluk) | `PRIMARY` (Asil) | `COMPARISON` | `r=R-NE / wf=WF-NE` | `CLEAN` |
| 468 | `L-KBD-03729` | нэхъеиж | `WORST` (en kötü) | `COMPARISON` (daha) | `COMPARISON` | `r=R-EY_2,R-NE,R-NEX / wf=WF-NE-DIGER` | `CLEAN` |
| 476 | `L-KBD-03733` | нэхъуей | `SELF_CONTROL` (özdenetim) | `COMPARISON` (daha) | `COMPARISON` | `r=R-NE,R-NEXUEY / wf=-` | `CLEAN` |
| 509 | `L-VERIFIED-01690` | щхьэхуэныгъэ | `ISOLATION` (izolasyon) | `EVERY` (her, her bir) | `HEAD_SELF` | `r=R-SHHYE / wf=WF-SHHA` | `CLEAN` |
| 510 | `L-VERIFIED-01690` | щхьэхуэныгъэ | `ISOLATION` (izolasyon) | `SEPARATE` (ayrılmak, ayırmak) | `HEAD_SELF` | `r=R-SHHYE / wf=WF-SHHA` | `CLEAN` |
| 553 | `L-KBD-03710` | нэмэзыщӀ | `NAMAZ_WORSHIPER` (namaz kılan kimse) | `CURSE` (beddua, lânetlemek) | `RELIGION` | `r=R-NE,R-SH1Y / wf=WF-NE` | `CLEAN` |
| 608 | `L-GULHYTENSHEU` | гулъытэншэу | `INDIFFERENTLY` (kayıtsızca) | `MIND` (zihin) | `INATTENTIVE` | `r=R-GU / wf=WF-GU` | `ASYMMETRIC_REVERSE[SEMANTIC_CONFIRMED(INATTENTIVE)]` |
| 629 | `L-PROMPT-00055` | хьэлыгъу | `FOOD` (yiyecek, yemek) | `FLATBREAD` (lavaş, yufka ekmeği, ince ekmek) | `BREAD` | `r=R-LHE / wf=WF-LHE` | `CLEAN` |
| 635 | `L-VERIFIED-01962` | щхьэзакъуэрылажьэ | `SELF_WORKER` (tek) | `ALONE` (yalnız) | `HEAD_SOLO` | `r=R-SHHYE / wf=WF-SHHA` | `ASYMMETRIC_REVERSE[SEMANTIC_CONFIRMED(HEAD_SOLO)]` |
| 656 | `L-KBD-04847` | хьэджэсэ | `DAGGER` (kama, hançer) | `PILGRIM` (haci) | `PILGRIM_RELIGION` | `r=R-LHE / wf=WF-LHE` | `CLEAN` |
| 658 | `L-KBD-04848` | хьэджэш | `PILGRIMAGE` (fabaotu) | `PILGRIM` (haci) | `PILGRIM_RELIGION` | `r=R-LHE / wf=WF-LHE` | `CLEAN` |
| 693 | `L-VERIFIED-00176` | лъабэдий | `TEACH_CHILD_WALK` ((çocuğa) yürümeyi öğretmek) | `SHIN` (kaval kemiği, bacak) | `LEG_LENGTH` | `r=R-DIY,R-LHE / wf=WF-LHE` | `CLEAN` |
| 698 | `L-VERIFIED-01065` | щхьэфэкъу | `BALD` (Akçıl) | `HORNLESS` (boynuzsuz) | `HEAD_BARE` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | `CLEAN` |
| 752 | `L-KBD-04101` | пэрыгъэтӀысхьэн | `SEAT_IN_FRONT` (önüne oturtmak) | `SIT_BEFORE` (refakat) | `CAUSATIVE_SIT` | `r=R-S / wf=WF-S` | `ASYMMETRIC_REVERSE[SEMANTIC_CONFIRMED(CAUSATIVE_SIT)]` |
| 755 | `L-KBD-04102` | пэрыгъэтын | `STAND` (durmak) | `MAKE_STAND_IN_FRONT` (önünde durdurtmak, destekletmek) | `CAUSATIVE_STAND` | `r=R-T / wf=-` | `ROOT_ONLY_NO_WF` |
| 796 | `L-WIKT-KBD-33796` | пэрыкӀуэтын | `STEP_AWAY` (önünden uzaklaşmak, önünden çekilmek) | `RETREAT` (geri çekilmek, soğumak) | `MOVE_AWAY` | `r=R-KUET / wf=WF-KUET` | `ASYMMETRIC_REVERSE[SEMANTIC_CONFIRMED(MOVE_AWAY)]` |
| 803 | `L-WIKT-KBD-33783` | пэрыгъэкӀуэтэн | `MOVE` (hareket etmek, yer değiştirmek, kımıldamak) | `APPROACH` (yaklaşmak) | `CAUSATIVE_APPROACH` | `r=R-KUET / wf=WF-KUET` | `ASYMMETRIC_REVERSE[REVIEW_REQUIRED(CAUSATIVE_APPROACH)]` |
