# TASK-GRAPH-001F (GEMINI): 91 İkincil Kök Üyelik Uyuşmazlığı Denetim Raporu

- **Tarih:** 2026-12-13 15:24:23
- **Sorumlu Ajan:** Gemini (`READ-ONLY`)
- **Dayanak:** Baş Mimar Kararı (`6e671ee8` — `REGISTRY_MEMBERSHIP_GAP: 91` incelemesi)

## 1. Veri Sözleşmesi Bulgusu (`lexeme.rootId` / `rootIds` <-> `roots.json[].lexemeIds`)

| Kontrol Boyutu | Küresel Veri Tabanı (`41.753` lexeme) | `91` Bulgu Kümesi | Sonuç |
| :--- | :---: | :---: | :--- |
| **Birincil `lexeme.rootId` -> `roots.lexemeIds`** | `41,753 / 41,753` (`0` eksik) | `91 / 91` | Birincil kök üyeliği senkronize |
| **İkincil `lexeme.rootIds` -> `roots.lexemeIds`** | `0 / 20,844` (`20,844` eksik) | `0 / 91` (`91` ikincil kök eksik) | `roots.json[].lexemeIds` yalnızca birincil `rootId` üzerinden üretilmiş; ikincil `rootIds` öğeleri dizide yer almıyor |
| **`wordFamilyId` -> `word_families.lexemeIds`** | — | `91 / 91` (`%100`) | Tamamında kelime ailesi kaydı eksiksiz |

## 2. `91` Kaydın Tam Dökümü (Mimari Sözleşme Kararı Bekler)

| # | `lexemeId` | Form | Kaynak | Hedef | `via` | Birincil `rootId` | Eksik İkincil `rootIds` | `wordFamilyId` |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :---: |
| 1 | `L-GURYYUEN` | гурыӀуэн | `AGREE` | `JOIN` | `GU_VERB` | `R-IWO` (OK) | `R-GU` | `WF-GU` (OK) |
| 2 | `L-GURYYUEN` | гурыӀуэн | `AGREE` | `LATE` | `GU_VERB` | `R-IWO` (OK) | `R-GU` | `WF-GU` (OK) |
| 3 | `L-GURYYUEZHYN` | гурыӀуэжын | `REALIZE` | `JOIN` | `GU_VERB` | `R-IWO` (OK) | `R-GU` | `WF-GU` (OK) |
| 4 | `L-GURYYUEZHYN` | гурыӀуэжын | `REALIZE` | `LATE` | `GU_VERB` | `R-IWO` (OK) | `R-GU` | `WF-GU` (OK) |
| 5 | `L-GUPSYSEN` | гупсысэн | `THINK` | `AGREE` | `GU_VERB` | `R-GWP` (OK) | `R-GU` | `WF-GUP` (OK) |
| 6 | `L-GUPSYSEN` | гупсысэн | `THINK` | `REALIZE` | `GU_VERB` | `R-GWP` (OK) | `R-GU` | `WF-GUP` (OK) |
| 7 | `L-GUPSYSEN` | гупсысэн | `THINK` | `COURAGE` | `GU_VERB` | `R-GWP` (OK) | `R-GU` | `WF-GUP` (OK) |
| 8 | `L-GUPSYSEN` | гупсысэн | `THINK` | `JOIN` | `GU_VERB` | `R-GWP` (OK) | `R-GU` | `WF-GUP` (OK) |
| 9 | `L-GUPSYSEN` | гупсысэн | `THINK` | `LATE` | `GU_VERB` | `R-GWP` (OK) | `R-GU` | `WF-GUP` (OK) |
| 10 | `L-VERIFIED-01117` | гувэн | `LATE` | `AGREE` | `GU_VERB` | `R-GUV` (OK) | `R-GU` | `WF-GUVE` (OK) |
| 11 | `L-VERIFIED-01117` | гувэн | `LATE` | `REALIZE` | `GU_VERB` | `R-GUV` (OK) | `R-GU` | `WF-GUVE` (OK) |
| 12 | `L-VERIFIED-01117` | гувэн | `LATE` | `THINK` | `GU_VERB` | `R-GUV` (OK) | `R-GU` | `WF-GUVE` (OK) |
| 13 | `L-VERIFIED-01117` | гувэн | `LATE` | `COURAGE` | `GU_VERB` | `R-GUV` (OK) | `R-GU` | `WF-GUVE` (OK) |
| 14 | `L-VERIFIED-01117` | гувэн | `LATE` | `JOIN` | `GU_VERB` | `R-GUV` (OK) | `R-GU` | `WF-GUVE` (OK) |
| 15 | `L-VERIFIED-01259` | гуоун | `SHOUT` | `AGREE` | `GU_VERB` | `R-GUOU` (OK) | `R-GU` | `WF-GUOU` (OK) |
| 16 | `L-VERIFIED-01259` | гуоун | `SHOUT` | `REALIZE` | `GU_VERB` | `R-GUOU` (OK) | `R-GU` | `WF-GUOU` (OK) |
| 17 | `L-VERIFIED-01259` | гуоун | `SHOUT` | `THINK` | `GU_VERB` | `R-GUOU` (OK) | `R-GU` | `WF-GUOU` (OK) |
| 18 | `L-VERIFIED-01259` | гуоун | `SHOUT` | `COURAGE` | `GU_VERB` | `R-GUOU` (OK) | `R-GU` | `WF-GUOU` (OK) |
| 19 | `L-VERIFIED-01259` | гуоун | `SHOUT` | `JOIN` | `GU_VERB` | `R-GUOU` (OK) | `R-GU` | `WF-GUOU` (OK) |
| 20 | `L-NEXULHE` | нэхулъэ | `LIGHT` | `BLIND` | `LIGHT` | `R-NEXU` (OK) | `R-NE,R-NE-LIGHT` | `WF-NE-LIGHT` (OK) |
| 21 | `L-NEFYN` | нэфын | `LIGHT` | `BLIND` | `LIGHT` | `R-NE-LIGHT` (OK) | `R-NE` | `WF-NE-LIGHT` (OK) |
| 22 | `L-NEFYN` | нэфын | `LIGHT` | `CLEAR` | `LIGHT` | `R-NE-LIGHT` (OK) | `R-NE` | `WF-NE-LIGHT` (OK) |
| 23 | `L-NEFYN` | нэфын | `LIGHT` | `BELOVED` | `LIGHT` | `R-NE-LIGHT` (OK) | `R-NE` | `WF-NE-LIGHT` (OK) |
| 24 | `L-VERIFIED-02449` | нэфылъ | `DAWN` | `BLIND` | `LIGHT` | `R-NE-LIGHT` (OK) | `R-NE` | `WF-NE-LIGHT` (OK) |
| 25 | `L-VERIFIED-02449` | нэфылъ | `DAWN` | `CLEAR` | `LIGHT` | `R-NE-LIGHT` (OK) | `R-NE` | `WF-NE-LIGHT` (OK) |
| 26 | `L-KBD-03724` | нэхуапӀэ | `REALITY` | `BLIND` | `LIGHT` | `R-NEXU` (OK) | `R-NE,R-NE-LIGHT,R-P1E` | `WF-NE-LIGHT` (OK) |
| 27 | `L-KBD-03725` | нэхукӀэ | `LIGHT` | `BLIND` | `LIGHT` | `R-NEXU` (OK) | `R-NE,R-NE-LIGHT` | `WF-NE-LIGHT` (OK) |
| 28 | `L-KBD-03726` | нэхулъэфӀ | `DAWN` | `BLIND` | `LIGHT` | `R-NEXU` (OK) | `R-FIY,R-NE,R-NE-LIGHT` | `WF-NE-LIGHT` (OK) |
| 29 | `L-KBD-03727` | нэхумыщу | `LIGHT` | `BLIND` | `LIGHT` | `R-NEXU` (OK) | `R-NE,R-NE-LIGHT,R-SHCH` | `WF-NE-LIGHT` (OK) |
| 30 | `L-KBD-03728` | нэхущхьэху | `DAWN` | `BLIND` | `LIGHT` | `R-NEXU` (OK) | `R-NE,R-NE-LIGHT,R-SHCHH` | `WF-NE-LIGHT` (OK) |
| 31 | `L-KBD-03731` | нэхъу-нэхъуу | `STARE` | `BLIND` | `LIGHT` | `R-NE-VISION` (OK) | `R-N,R-NE,R-XU_2` | `WF-NE-VISION` (OK) |
| 32 | `L-KBD-03731` | нэхъу-нэхъуу | `STARE` | `LIGHT` | `LIGHT` | `R-NE-VISION` (OK) | `R-N,R-NE,R-XU_2` | `WF-NE-VISION` (OK) |
| 33 | `L-KBD-03731` | нэхъу-нэхъуу | `STARE` | `DAWN` | `LIGHT` | `R-NE-VISION` (OK) | `R-N,R-NE,R-XU_2` | `WF-NE-VISION` (OK) |
| 34 | `L-SHCHYPSEUN` | щыпсэун | `LIVE` | `SOULMATE` | `LIFE` | `R-PSA` (OK) | `R-PSEU` | `WF-PSA` (OK) |
| 35 | `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `ANGRY` | `SADNESS` | `R-NESHCHKHYEY` (OK) | `R-NE` | `WF-NE` (OK) |
| 36 | `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `SULLEN` | `SADNESS` | `R-NESHCHKHYEY` (OK) | `R-NE` | `WF-NE` (OK) |
| 37 | `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `FROWNINGLY` | `SADNESS` | `R-NESHCHKHYEY` (OK) | `R-NE` | `WF-NE` (OK) |
| 38 | `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `SULLENLY` | `SADNESS` | `R-NESHCHKHYEY` (OK) | `R-NE` | `WF-NE` (OK) |
| 39 | `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `ANGRY` | `SADNESS` | `R-NESHCHKHYEY` (OK) | `R-NE` | `WF-NE` (OK) |
| 40 | `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `SULLEN` | `SADNESS` | `R-NESHCHKHYEY` (OK) | `R-NE` | `WF-NE` (OK) |
| 41 | `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `FROWNINGLY` | `SADNESS` | `R-NESHCHKHYEY` (OK) | `R-NE` | `WF-NE` (OK) |
| 42 | `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `SULLENLY` | `SADNESS` | `R-NESHCHKHYEY` (OK) | `R-NE` | `WF-NE` (OK) |
| 43 | `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `ANGRY` | `SADNESS` | `R-NESHCHKHYEY` (OK) | `R-NE` | `WF-NE` (OK) |
| 44 | `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `SULLEN` | `SADNESS` | `R-NESHCHKHYEY` (OK) | `R-NE` | `WF-NE` (OK) |
| 45 | `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `FROWNINGLY` | `SADNESS` | `R-NESHCHKHYEY` (OK) | `R-NE` | `WF-NE` (OK) |
| 46 | `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `SULLENLY` | `SADNESS` | `R-NESHCHKHYEY` (OK) | `R-NE` | `WF-NE` (OK) |
| 47 | `L-NESHCHKHYTSEU` | нэщхъыцэу | `ANGRY` | `GLOOMY` | `SADNESS` | `R-TS` (OK) | `R-NE,R-NESHCHKH` | `WF-NE-EXPRESSION` (OK) |
| 48 | `L-VERIFIED-01189` | нэщхъыцэ | `SULLEN` | `GLOOMY` | `SADNESS` | `R-TS` (OK) | `R-NE,R-NESHCHKH` | `WF-NE-EXPRESSION` (OK) |
| 49 | `L-KBD-03747` | нэщхъеялэ | `SADNESS` | `GLOOMY` | `SADNESS` | `R-NESHCHKHYEY` (OK) | `R-NE` | `WF-NE-EXPRESSION` (OK) |
| 50 | `L-NESYXU` | нэсыху | `UNTIL` | `EDGE` | `LIMIT` | `R-S` (OK) | `R-NE` | `WF-S-VARMAK` (OK) |
| 51 | `L-NESAUE` | нэсауэ | `REAL` | `TO_LIMIT` | `LIMIT` | `R-U` (OK) | `R-NE,R-S` | `WF-NE-DIGER` (OK) |
| 52 | `L-NESYXUK-E` | нэсыхукӀэ | `UNTIL` | `TO_LIMIT` | `LIMIT` | `R-S` (OK) | `R-NE` | `WF-S-VARMAK` (OK) |
| 53 | `L-NESYXUK-E` | нэсыхукӀэ | `UNTIL` | `EDGE` | `LIMIT` | `R-S` (OK) | `R-NE` | `WF-S-VARMAK` (OK) |
| 54 | `L-NEKHYZH` | нэхъыжь | `AGE` | `HONORARY_GLASS` | `AGE` | `R-NEKH_2` (OK) | `R-NEX,R-ZH` | `WF-NEKH_2` (OK) |
| 55 | `L-KBD-03735` | нэхъыжьыбжьэ | `HONORARY_GLASS` | `AGE` | `AGE` | `R-NE` (OK) | `R-BZHYE,R-NEX,R-ZH` | `WF-NE` (OK) |
| 56 | `L-SHCHYGHUPSHCHEN` | щыгъупщэн | `FORGET` | `KNOWLEDGE` | `MIND` | `R-PSHCHA` (OK) | `R-SHCH` | `WF-PSHA` (OK) |
| 57 | `L-SHCHYGHUPSHCHEN` | щыгъупщэн | `FORGET` | `CONFUSE` | `MIND` | `R-PSHCHA` (OK) | `R-SHCH` | `WF-PSHA` (OK) |
| 58 | `L-VERIFIED-02199` | пэжыныгъэ | `TRUTH` | `VALID` | `TRUTH_QUALITY` | `R-PE` (OK) | `R-PEZH` | `WF-PE` (OK) |
| 59 | `L-NEKHYBEM` | нэхъыбэм | `MOSTLY` | `MORE` | `COMPARISON` | `R-B` (OK) | `R-NE,R-NEX` | `WF-NE-DIGER` (OK) |
| 60 | `L-NEKHYBERE` | нэхъыбэрэ | `OFTEN` | `MORE` | `COMPARISON` | `R-B` (OK) | `R-NE,R-NEX` | `WF-NE-DIGER` (OK) |
| 61 | `L-NEKHAPEM` | нэхъапэм | `BEFORE` | `MAINLY` | `COMPARISON` | `R-YA` (OK) | `R-NE,R-NEX,R-P` | `WF-NE-DIGER` (OK) |
| 62 | `L-NEHESYN` | нэхьэсын | `REACH` | `MORE` | `COMPARISON` | `R-S` (OK) | `R-H,R-NE` | `WF-S-VARMAK` (OK) |
| 63 | `L-NEHESYN` | нэхьэсын | `REACH` | `COMPARISON` | `COMPARISON` | `R-S` (OK) | `R-H,R-NE` | `WF-S-VARMAK` (OK) |
| 64 | `L-NEHESYN` | нэхьэсын | `REACH` | `MAJORITY` | `COMPARISON` | `R-S` (OK) | `R-H,R-NE` | `WF-S-VARMAK` (OK) |
| 65 | `L-NEHESYN` | нэхьэсын | `REACH` | `MAINLY` | `COMPARISON` | `R-S` (OK) | `R-H,R-NE` | `WF-S-VARMAK` (OK) |
| 66 | `L-KBD-03734` | нэхъыбапӀэ | `MAJORITY` | `MORE` | `COMPARISON` | `R-B` (OK) | `R-NE,R-NEX,R-P1E` | `WF-NE-DIGER` (OK) |
| 67 | `L-KBD-03734` | нэхъыбапӀэ | `MAJORITY` | `PRIMARY` | `COMPARISON` | `R-B` (OK) | `R-NE,R-NEX,R-P1E` | `WF-NE-DIGER` (OK) |
| 68 | `L-PEZHU` | пэжу | `TRULY` | `CLEARLY_PLAIN` | `TRUTH_ADV` | `R-PE` (OK) | `R-PEZH` | `WF-PE` (OK) |
| 69 | `L-PEZHYGHE` | пэжыгъэ | `TRUTH` | `TRUTHFUL` | `HONESTY` | `R-PE` (OK) | `R-PEZH` | `WF-PE` (OK) |
| 70 | `L-NERYLHAGHU` | нэрылъагъу | `CLEAR` | `GLANCE` | `VISIBILITY` | `R-N` (OK) | `R-LA_1,R-NE,R-NE-VISION` | `WF-NE-VISION` (OK) |
| 71 | `L-NERYMYLHAGHUU` | нэрымылъагъуу | `VISIBILITY` | `GLANCE` | `VISIBILITY` | `R-N` (OK) | `R-LA_1,R-NE,R-NE-VISION` | `WF-NE-VISION` (OK) |
| 72 | `L-NERLHEGHU` | нэрлъэгъу | `VISIBILITY` | `GLANCE` | `VISIBILITY` | `R-NE-VISION` (OK) | `R-NE` | `WF-NE-VISION` (OK) |
| 73 | `L-NERYMYLHAGHU` | нэрымылъагъу | `INVISIBLE` | `GLANCE` | `VISIBILITY` | `R-N` (OK) | `R-LA_1,R-NE,R-NE-VISION` | `WF-NE-VISION` (OK) |
| 74 | `L-VERIFIED-01646` | нэплъэжыгъуэ | `BREATHING_SPACE` | `GLANCE` | `VISIBILITY` | `R-NE-VISION` (OK) | `R-N,R-NE,R-PLH,R-ZHE` | `WF-NE-VISION` (OK) |
| 75 | `L-KBD-03711` | нэплъапӀэ | `AMUSEMENT` | `GLANCE` | `VISIBILITY` | `R-NE-VISION` (OK) | `R-N,R-NE,R-P1E,R-PLH` | `WF-NE-VISION` (OK) |
| 76 | `L-HEDE` | хьэдэ | `DEAD` | `GRAVE` | `DEAD_BODY` | `R-LHE` (OK) | `R-HED` | `WF-LHE` (OK) |
| 77 | `L-VERIFIED-01976` | хьэдащхьэ | `GRAVE` | `DEAD` | `DEAD_BODY` | `R-SHCHH` (OK) | `R-HED,R-SHHYE` | `WF-SHHA` (OK) |
| 78 | `L-KBD-03714` | нэпэпкъ | `FACIAL_FEATURES` | `SHAME` | `SHAME` | `R-PQH` (OK) | `R-N,R-NE,R-NE-ANATOMY,R-P` | `WF-NE-ANATOMY` (OK) |
| 79 | `L-KBD-03714` | нэпэпкъ | `FACIAL_FEATURES` | `PERSECUTE` | `SHAME` | `R-PQH` (OK) | `R-N,R-NE,R-NE-ANATOMY,R-P` | `WF-NE-ANATOMY` (OK) |
| 80 | `L-KBD-03720` | нэукӀытэ | `SHAME` | `PERSECUTE` | `SHAME` | `R-UKYT` (OK) | `R-N,R-NE` | `WF-NE-EXPRESSION` (OK) |
| 81 | `L-KBD-03720` | нэукӀытэ | `SHAME` | `FACIAL_FEATURES` | `SHAME` | `R-UKYT` (OK) | `R-N,R-NE` | `WF-NE-EXPRESSION` (OK) |
| 82 | `L-HELYGHUANE` | хьэлыгъуанэ | `BAGEL` | `FOOD` | `BREAD` | `R-ANA` (OK) | `R-HELE,R-N` | `WF-ANA` (OK) |
| 83 | `L-KBD-03721` | нэутхэ | `CHEERFUL` | `DILIGENT` | `SHARP_MIND` | `R-N` (OK) | `R-NE,R-UTX` | `WF-NE-EXPRESSION` (OK) |
| 84 | `L-UNE` | Ӏунэ | `NAIL` | `KEY` | `TOOL` | `R-1E` (OK) | `R-IWO,R-UN,R-UNE` | `WF-WNA` (OK) |
| 85 | `L-KBD-00906` | джэгупӀэ | `PLAYGROUND` | `LOCATION` | `LOCATION` | `R-DZHE_1` (OK) | `R-P1E` | `WF-DZHE_1` (OK) |
| 86 | `L-KBD-04075` | пэжыпӀэ | `TRUTH_PLACE` | `REAL` | `REALITY` | `R-PE` (OK) | `R-P1E,R-PEZH` | `WF-PE` (OK) |
| 87 | `L-KBD-04845` | хьэдагъэкӀэ | `OF_COURSE` | `MEMORIAL_MEAL` | `FUNERAL` | `R-1E` (OK) | `R-HED,R-K1E` | `WF-K1E` (OK) |
| 88 | `L-KBD-04845` | хьэдагъэкӀэ | `OF_COURSE` | `OUTCAST` | `FUNERAL` | `R-1E` (OK) | `R-HED,R-K1E` | `WF-K1E` (OK) |
| 89 | `L-KBD-04854` | хьэдэтемыхьэ | `OUTCAST` | `OF_COURSE` | `FUNERAL` | `R-LHE` (OK) | `R-H,R-HED` | `WF-LHE` (OK) |
| 90 | `L-KBD-04894` | хьэмыгъашхэ | `A_SHELF` | `INHOSPITABLE` | `GREED` | `R-LHE` (OK) | `R-SHKH,R-XEM` | `WF-LHE` (OK) |
| 91 | `L-KBD-04930` | хьэщӀэмыгъашхэ | `INHOSPITABLE` | `A_SHELF` | `GREED` | `R-KHE_2` (OK) | `R-1E,R-SHKH,R-XESHCH1` | `WF-KHE_2` (OK) |
