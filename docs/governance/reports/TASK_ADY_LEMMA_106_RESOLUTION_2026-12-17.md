# TASK-ADY-LEMMA-106-RESOLUTION — Batı Adıgecesi `106` Lemma Adayı ve Gishev OCR Düzeltme Raporu

**Tarih:** 2026-12-17  
**Kapsam:** [ady_missing_review.csv](file:///d:/projeler/Cerkesce/storage/ady_lexicon_audit_002/ady_missing_review.csv) içindeki `106` `LEMMA_CANDIDATE` kaydı  
**Kanonik Veri:** [lexemes.json](file:///d:/projeler/Cerkesce/public/data/linguistic/lexemes.json) (`41.722` lexeme · `4.674` kök)  
**Yedek:** [lexemes_pre_20261217_ady_p2_lemma106.json](file:///d:/projeler/Cerkesce/storage/lexemes_pre_20261217_ady_p2_lemma106.json)  
**Karar Matrisi:** [ady_106_lemma_resolution_matrix.csv](file:///d:/projeler/Cerkesce/storage/ady_lexicon_audit_002/ady_106_lemma_resolution_matrix.csv)

---

## 1. Genel Sınıflandırma Dağılımı (`106 / 106`)

| Çözümleme Sınıfı (`resolutionClass`) | Sayı | Açıklama |
|---|---:|---|
| `FIXED_ATTESTED_OCR_FORM` | `24` | `8` Batı sözlüğünde (`0.Ady-Ady_AIG`, `2.Ady-Ara`, `3.Ady-En`, `4.Ady-En_Adam`, `7.Ady-Rus_Tharkaho`, `8.Ady-Tur_Huvaj`, `30.Ady-Rus_ThreeVolumes`, `33.Ady-Rus-1960`) doğrudan tanıklanmış OCR biçim hataları düzeltildi |
| `FIXED_SEMANTIC_OR_EN` | `5` | `L-PSHCHEFYN`, `L-GHEBAGHU`, `L-AUTO-00083`, `L-AUTO-00085`, `L-AUTO-00227` anlam/kavram/EN düzeltmeleri uygulandı |
| `OCR_DUPLICATE_MERGE_CANDIDATE` | `5` | Düzeltilmiş biçimi zaten kanonik `lexemes.json` içinde yaşayan `5` Gishev kaydı (birleştirme/emeklilik adayı) |
| `BOTANICAL_SPECIALIZED_LEMMA` | `24` | Uzmanlaşmış botanik/flora lemma kayıtları (`L-BITKI-*` ve `L-HAKUNOV-PLANT-*`) korundu |
| `VALID_COMPOUND_OR_PHRASE_LEMMA` | `31` | Geçerli Batı bileşik ve deyim maddeleri (`L-DEGUSAGRO` için `FULL_OF_NOISE` kavram emekliliği not edildi) |
| `INFLECTED_OR_PARTICIPLE_FORM` | `5` | Çekimli/ortaç biçimler (`L-I`, `L-ZYFA-ORE`, `L-KEEK-YRE`, `L-PSALEZESHEKHER`, `L-KHUKHEM`) |
| `NEEDS_SECONDARY_SOURCE` | `12` | Tanıklanmamış kalan Gishev kayıtları ikincil kaynak doğrulamasına ayrıldı |
| **Toplam** | **`106`** | **Tamamı sınıflandırıldı** |

---

## 2. Uygulanan `24` Sözlük-Kanıtlı Gishev OCR Biçim Düzeltmesi

| ID | Eski Biçim | Yeni Biçim | Tanıklayan Sözlük Sayısı | Ek Düzeltme |
|---|---|---|---:|---|
| `L-GISHEV-040` | кӀэшъуашъхъ | кӀэшъуашъхь | 1 | `meaning/tr`: `tavan arası, çatı katı` |
| `L-GISHEV-079` | хъанч | хьанч | 3 | — |
| `L-GISHEV-091` | чэшыбзыу | чэщыбзыу | 3 | — |
| `L-GISHEV-108` | тэшъхьэтет | Ӏэшъхьэтет | 6 | — |
| `L-GISHEV-157` | допкъы | дэпкъы | 6 | — |
| `L-GISHEV-191` | жъыкорен | жьыкорен | 8 | `conceptId`: `YELLOW → WHIRLWIND`; `meaning/tr`: `hortum, kasırga` |
| `L-GISHEV-220` | куахьо | куахъо | 7 | — |
| `L-GISHEV-275` | мыхъьамел | мыхьамел | 5 | — |
| `L-GISHEV-286` | нысхэъап | нысхъап | 5 | — |
| `L-GISHEV-349` | сэнэшъхъэшӀапӀ | сэнэшъхьэшӀапӀ | 2 | — |
| `L-GISHEV-391` | хъадэкъаз | хьадэкъаз | 1 | — |
| `L-GISHEV-393` | хъакъурэжъ | хьакъурэжъ | 1 | — |
| `L-GISHEV-395` | хъалыгъуан | хьалыгъуан | 5 | — |
| `L-GISHEV-396` | хъамплъыжь | хьамплъыжь | 7 | — |
| `L-GISHEV-398` | хъантӀаркъу | хьантӀаркъу | 6 | — |
| `L-GISHEV-399` | хъапкъ | хьапкъ | 2 | — |
| `L-GISHEV-401` | хъапсычӀэс | хьапсычӀэс | 2 | — |
| `L-GISHEV-402` | хъарз | хьарз | 5 | — |
| `L-GISHEV-404` | хъасэбэкъу | хьасэбэкъу | 5 | — |
| `L-GISHEV-408` | хъэят | хьэят | 7 | — |
| `L-GISHEV-451` | щухыу | щхыу | 7 | — |
| `L-GISHEV-460` | тапӀэ | ӀапӀэ | 5 | — |
| `L-GISHEV-462` | гофшӀагъ | ӀофшӀагъ | 5 | — |
| `L-GISHEV-463` | тӀофшӀэныгъу | ӀофшӀэныгъу | 2 | — |

---

## 3. Uygulanan `5` Anlam / Kavram / EN Düzeltmesi

- `L-PSHCHEFYN` (`пщэфын`): `meaning` `"seçmece"` → `"rüşvet vermek, ayartmak"`, `en` `"how"` → `"bribe, entice, corrupt"`
- `L-GHEBAGHU` (`ГЪЭБАГЪУ`): `en` `"uretim"` → `"abundant production, yield, prosperity"`
- `L-AUTO-00083` (`унэ щэфын`, "ev almak"): `conceptId` `HOUSEWIFE` → `"BUY"`
- `L-AUTO-00085` (`унэ убытын`, "ev tutmak, kiralamak"): `conceptId` `HOUSEWIFE` → `"RENT"`
- `L-AUTO-00227` (`къытекӀэ`): `en` `"here"` → `"emerge from, originate from, stem from"`

---

## 4. Çakışma Nedeniyle `OCR_DUPLICATE_MERGE_CANDIDATE` Olarak Ayrılan `5` Kayıt

- `L-GISHEV-356` (`тхъачэт`) ↔ mevcut kanonik `L-VERIFIED-00694` (`тхьачэт`, `TURKEY`)
- `L-GISHEV-394` (`хъалыгъу`) ↔ mevcut kanonik `L-HALYGHU` (`хьалыгъу`, `BREAD`)
- `L-GISHEV-397` (`хъандзу`) ↔ mevcut kanonik `L-VERIFIED-02597` (`хьандзу`, `STACK`)
- `L-GISHEV-400` (`хъапс`) ↔ mevcut kanonik `L-HAPS` (`хьапс`, `PRISON`)
- `L-GISHEV-405` (`хъаӀу`) ↔ mevcut kanonik `L-HA-U` (`хьаӀу`, `MUSHROOM`)

*(Ayrıca `L-DEGUSAGRO` için `FULL_OF_NOISE` kavramı tek üyeli olduğu için bir sonraki kavram konsolidasyonunda `DEAF` altına taşınması önerilir.)*
