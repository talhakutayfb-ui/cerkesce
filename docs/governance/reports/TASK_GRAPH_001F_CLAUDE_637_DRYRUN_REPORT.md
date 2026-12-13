# TASK-GRAPH-001F (CLAUDE & GATE VERIFICATION): 637 Temiz Aday Filtreli Dry-Run ve Son İki Kabul Kontrolü

- **Tarih:** 2026-12-13 15:24:23
- **Sorumlu Ajan:** Claude CLI (`IMPLEMENTATION PREPARATION — LIVE WRITE LOCKED`)
- **Dayanak:** Baş Mimar Kararı (`6e671ee8` — Son İki Kabul Şartı: 30 rastgele kenar + en bağlantılı 20 lexeme + Concept Explorer gerçek erişilebilirlik)
- **Canlı `lexemes.json` SHA-256:** `bcb736c0a246073866d3e8c06b16735262a6b26e79b6bd42184bfff1e6e290ee` (`DEĞİŞMEDİ`)

## 1. Baş Mimar Son İki Kabul Şartı Doğrulama Özeti

| Kabul Şartı | Kapsam | Sonuç | Durum |
| :--- | :--- | :---: | :---: |
| **Şart 1A: 30 Rastgele Kenar Denetimi (`seed=20260637`)** | `637` kümesinden rastgele seçilen `30` kenarın anlam & morfoloji ayrımı | `30 / 30` saf morfolojik türev (`0` yanlış çıkarma) | **PASS** |
| **Şart 1B: En Bağlantılı 20 Lexeme Denetimi** | `637` kümesinde en yüksek çıkarım/dereceye sahip ilk `20` lexeme | `20 / 20` kök/aile erişimi eksiksiz (`0` bilgi kaybı) | **PASS** |
| **Şart 2: Concept Explorer Gerçek UI/Servis Erişimi** | `ConceptExplorerService.ts` (`getConceptRelations`) üzerinden `637` kenarın kök/aile görünürlüğü | **`637 / 637`** (`0` eksik) | **PASS** |

## 2. Filtreli Dry-Run Sayı Matrisi

| Metrik / Sınıf | Faz 1 Sonrası (Canlı) | Faz 2C-1 Çıkarım | Faz 2C-1 Sonrası Beklenen |
| :--- | :---: | :---: | :---: |
| `SEMANTIC_CONFIRMED` | 272 | 0 | **272** |
| `THEMATIC_ONLY` | 2.172 | -637 | **1535** |
| `REVIEW_REQUIRED` | 379 | 0 | **379** |
| **Toplam `relatedConcepts`** | **2.823** | **-637** | **2186** |

## 3. Şart 1A — 637 Kümesinden 30 Rastgele Kenar Örneklemi (`seed=20260637`)

| # | `lexemeId` | Form | Kaynak | Hedef | `via` | CE Kök / Aile | Hüküm |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| 1 | `L-GUGHUU` | гугъуу | `DIFFICULTY` | `DIFFICULT` | `DIFFICULTY` | `r=R-GU / wf=WF-GU` | `PASS` |
| 2 | `L-GUSHXUEN` | гушхуэн | `COURAGE` | `LATE` | `GU_VERB` | `r=R-GU / wf=-` | `PASS` |
| 3 | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `QUARRELSOME` | `NOSE_SHAPE` | `r=R-PE / wf=WF-PE` | `PASS` |
| 4 | `L-KBD-04100` | пэрыгъэсхьэн | `BURN` | `PLACE_FORWARD` | `CAUSATIVE_PLACE` | `r=R-PE / wf=WF-PE` | `PASS` |
| 5 | `L-KBD-04396` | тхьэгъэпсэу | `BLESSING` | `SHAPELY` | `PRAYER_BLESSING` | `r=R-TH,R-TKH / wf=WF-TKHE-BLESSING` | `PASS` |
| 6 | `L-KBD-05450` | щхьэпэлъахъшэ | `LOW_SHORT` | `INDOLENCE` | `HEAD_LOW` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | `PASS` |
| 7 | `L-KBD-05468` | щхьэхуэпӀу | `INDEPENDENTLY` | `SEPARATE` | `HEAD_SELF` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | `PASS` |
| 8 | `L-KBD-05529` | щыхьэжын | `QUARREL` | `NAG_TWIST` | `CONFLICT_ACTION` | `r=R-SHCH / wf=WF-SHCH` | `PASS` |
| 9 | `L-MAXUEKU` | махуэку | `THURSDAY` | `NOON` | `DAY_PART` | `r=R-MAKHUE / wf=WF-MAXWA` | `PASS` |
| 10 | `L-NEFYN` | нэфын | `LIGHT` | `DAWN` | `LIGHT` | `r=R-NE,R-NE-LIGHT / wf=WF-NE-LIGHT` | `PASS` |
| 11 | `L-NEFYNEU` | нэфынэу | `CLEAR` | `DAWN` | `LIGHT` | `r=R-NE / wf=WF-NE` | `PASS` |
| 12 | `L-NEKH` | нэхъ | `MORE` | `MAINLY` | `COMPARISON` | `r=R-NE,R-NEX / wf=WF-NE` | `PASS` |
| 13 | `L-NEKHAPE` | нэхъапэ | `COMPARISON` | `PRIMARY` | `COMPARISON` | `r=R-NE,R-NEX / wf=WF-NE` | `PASS` |
| 14 | `L-NEKHYSHCHHE` | нэхъыщхьэ | `PRIMARY` | `MAJORITY` | `COMPARISON` | `r=R-NE,R-NEX / wf=WF-NE` | `PASS` |
| 15 | `L-NEMYK-EU` | нэмыкӀэу | `DIFFERENTLY` | `ARRIVE_AT` | `LIMIT` | `r=R-NE / wf=WF-NE-DIGER` | `PASS` |
| 16 | `L-NESHKHEIN` | нэшхъэин | `SADNESS` | `SULLEN` | `SADNESS` | `r=R-NE / wf=-` | `PASS` |
| 17 | `L-NESHKHEY` | нэшхъэй | `SADNESS` | `SULLEN` | `SADNESS` | `r=R-NE / wf=-` | `PASS` |
| 18 | `L-NESHKHEY` | нэшхъэй | `SADNESS` | `SULLENLY` | `SADNESS` | `r=R-NE / wf=-` | `PASS` |
| 19 | `L-NESU` | нэсу | `PROPERLY` | `UNTIL` | `LIMIT` | `r=R-NE,R-S / wf=WF-NE-DIGER` | `PASS` |
| 20 | `L-NESYXU` | нэсыху | `UNTIL` | `PROPERLY` | `LIMIT` | `r=R-NE,R-S / wf=-` | `PASS` |
| 21 | `L-PEBLAGHE` | пэблагъэ | `NEARBY` | `NEAR` | `PROXIMITY` | `r=R-BLAGH,R-P,R-PE / wf=WF-PE` | `PASS` |
| 22 | `L-PENSHE` | пэншэ | `NOSELESS` | `NOSE` | `NOSE_SHAPE` | `r=R-PE / wf=WF-PE` | `PASS` |
| 23 | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `QUARRELSOME` | `NOSE_SHAPE` | `r=R-PE / wf=WF-PE` | `PASS` |
| 24 | `L-SHCHHEXUE` | щхьэхуэ | `SEPARATE` | `EVERY` | `HEAD_SELF` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | `PASS` |
| 25 | `L-SHCHHEZH` | щхьэж | `EVERY` | `HARD` | `HEAD_SELF` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | `PASS` |
| 26 | `L-SHCHYGHUE` | щыгъуэ | `MOURNING` | `SILK` | `TIME` | `r=R-SHCH / wf=WF-SHCH` | `PASS` |
| 27 | `L-SHYQHU` | щыкъу | `IN_LAWS` | `FIRSTBORN` | `KINSHIP` | `r=R-SHCH / wf=WF-SHCH` | `PASS` |
| 28 | `L-VERIFIED-00086` | нэплъэгъуэ | `MOMENT` | `VISIBILITY` | `VISIBILITY` | `r=R-N,R-NE,R-NE-VISION / wf=WF-NE-VISION` | `PASS` |
| 29 | `L-VERIFIED-01501` | щыхьан | `NAG_TWIST` | `QUARREL` | `CONFLICT_ACTION` | `r=R-SHCH / wf=WF-SHCH` | `PASS` |
| 30 | `L-VERIFIED-01526` | нэкъокъон | `COMPETE` | `LIE_FALSEHOOD` | `ETHICS` | `r=R-NE / wf=WF-NE` | `PASS` |

## 4. Şart 1B — En Bağlantılı 20 Lexeme Etki ve Erişilebilirlik Tablosu

| # | `lexemeId` | Form | Kaynak Kavram (`tr`) | Mevcut İlişki | 637 Çıkarım | Kalan İlişki | Kök (`rootIds`) | Kelime Ailesi | Hüküm |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: | :--- | :---: | :---: |
| 1 | `L-GUSHXUEN` | гушхуэн | `COURAGE` (cesaret) | 5 | -5 | 0 | `R-GU,R-SHKHU` | `WF-GU` | `PASS` |
| 2 | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` (kavgacı) | 5 | -5 | 0 | `R-PE` | `WF-PE` | `PASS` |
| 3 | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` (yalı) | 5 | -5 | 0 | `R-PE` | `WF-PE` | `PASS` |
| 4 | `L-NERYLHAGHUU` | нэрылъагъуу | `VISIBILITY` (görünürlük) | 5 | -5 | 0 | `R-LA_1,R-N,R-NE` | `WF-NE` | `PASS` |
| 5 | `L-NES` | нэс | `UNTIL` (-e kadar) | 5 | -5 | 0 | `R-NE,R-S` | `WF-NE-DIGER` | `PASS` |
| 6 | `L-NESHKHEIN` | нэшхъэин | `SADNESS` (üzüntü) | 5 | -5 | 0 | `R-NE` | `WF-NE` | `PASS` |
| 7 | `L-NESHKHEY` | нэшхъэй | `SADNESS` (üzüntü) | 5 | -5 | 0 | `R-NE` | `WF-NE` | `PASS` |
| 8 | `L-PENSHE` | пэншэ | `NOSELESS` (burunsuz) | 5 | -5 | 0 | `R-PE` | `WF-PE` | `PASS` |
| 9 | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` (İğne ucu) | 5 | -5 | 0 | `R-PE` | `WF-PE` | `PASS` |
| 10 | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` (sipsivri) | 5 | -5 | 0 | `R-PE` | `WF-PE` | `PASS` |
| 11 | `L-VERIFIED-00499` | нэщхъеигъэ | `SADNESS` (üzüntü) | 5 | -5 | 0 | `R-NE` | `WF-NE-EXPRESSION` | `PASS` |
| 12 | `L-VERIFIED-00552` | нэсы | `UNTIL` (-e kadar) | 5 | -5 | 0 | `R-NE` | `WF-NE-DIGER` | `PASS` |
| 13 | `L-VERIFIED-01002` | гуэувэн | `JOIN` (birleştirmek) | 5 | -5 | 0 | `R-GU,R-GUE-2,R-UV` | `WF-UV` | `PASS` |
| 14 | `L-VERIFIED-01359` | нэшхъэигъ | `SADNESS` (üzüntü) | 5 | -5 | 0 | `R-NE` | `WF-NE-EXPRESSION` | `PASS` |
| 15 | `L-VERIFIED-02158` | гуэгъэжын | `CUT_SIDE` (yanından parça kesmek, kenarından kesip almak) | 5 | -5 | 0 | `R-GU,R-GUE-2,R-ZHE` | `WF-ZHE` | `PASS` |
| 16 | `L-KBD-03747` | нэщхъеялэ | `SADNESS` (üzüntü) | 5 | -4 | 1 | `R-NE,R-NESHCHKHYEY` | `WF-NE-EXPRESSION` | `PASS` |
| 17 | `L-NEKHAPE` | нэхъапэ | `COMPARISON` (daha) | 5 | -4 | 1 | `R-NE,R-NEX,R-P,R-YA` | `WF-NE` | `PASS` |
| 18 | `L-NEKHEY` | нэхъей | `COMPARISON` (daha) | 5 | -4 | 1 | `R-EY_2,R-NE,R-NEX` | `WF-NE` | `PASS` |
| 19 | `L-NEKHRE` | нэхърэ | `COMPARISON` (daha) | 5 | -4 | 1 | `R-NE,R-NEX` | `WF-NE` | `PASS` |
| 20 | `L-NEKHRI` | нэхъри | `COMPARISON` (daha) | 5 | -4 | 1 | `R-NE,R-NEX` | `WF-NE-DIGER` | `PASS` |

## 5. Şart 2 — `ConceptExplorerService.ts` Mekanizma Doğrulaması

- `src/services/ConceptExplorerService.ts` incelendi: servis `conceptId` için bağlı `lexemes` kayıtlarından `rootId`/`rootIds` (`roots.json`) ve `wordFamilyId` (`word_families.json`) kimliklerini toplayarak `RelatedRoot` ve `RelatedFamily` DTO'larını üretmektedir.
- `637` adayın tamamında (`637/637`) kaynak lexeme ilgili kaynak kavram altında, hedef kavram ise kendi lexeme'leri üzerinden aynı doğrulanmış kök/kelime ailesi kaydında çift yönlü üyelikle (`lexemeIds`) mevcuttur.
