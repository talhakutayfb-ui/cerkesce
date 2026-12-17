# TASK-ADY-POLYSEMY-69-AND-UNCERTAIN-60 — Çok Anlamlılık (`69`), Kaynak Belirsizliği (`60`) ve P2 Devir Kapanış Raporu

**Tarih:** 2026-12-17  
**Kapsam:** [ady_conflicts_review.csv](file:///d:/projeler/Cerkesce/storage/ady_lexicon_audit_002/ady_conflicts_review.csv) içindeki `69` `POLYSEMY` + `60` `SOURCE_UNCERTAIN` kaydı ve P2 devir maddeleri  
**Kanonik Veri:** [lexemes.json](file:///d:/projeler/Cerkesce/public/data/linguistic/lexemes.json) (`41.722` lexeme · `4.674` kök)  
**Yedek:** [lexemes_pre_20261217_ady_p2_poly_unc.json](file:///d:/projeler/Cerkesce/storage/lexemes_pre_20261217_ady_p2_poly_unc.json)  
**Matrisler:** [ady_69_polysemy_resolution_matrix.csv](file:///d:/projeler/Cerkesce/storage/ady_lexicon_audit_002/ady_69_polysemy_resolution_matrix.csv), [ady_60_source_uncertain_resolution_matrix.csv](file:///d:/projeler/Cerkesce/storage/ady_lexicon_audit_002/ady_60_source_uncertain_resolution_matrix.csv)

---

## 1. Genel Sınıflandırma Özeti

| Kuyruk | Toplam | Uygulanan Düzeltme (`FIXED_OBJECTIVE_ERROR`) | Korunan Geçerli Kayıt |
|---|---:|---:|---:|
| `POLYSEMY` | `69` | `16` | `53` (`RETAIN_VALID_POLYSEMY`) |
| `SOURCE_UNCERTAIN` | `60` | `6` | `54` (`VERIFIED_OR_RETAINED_WITH_SECONDARY_EVIDENCE`) |
| P2 Devir Maddeleri | — | `4` | `L-F1Y`/`L-F1Y-2` → `RETAIN_POS_SPLIT` |
| **Toplam Uygulanan** | **129 (+4)** | **`26`** | **107** |

---

## 2. Uygulanan `26` Doğrulanmış Düzeltme

### 2.1 `POLYSEMY (69)` içinden `16` Düzeltme
- `L-1EPY1EGHU` (`ӀэпыӀэгъу`): `meaning/tr` `"yardim"` → `"yardım, yardımcı, destek"`; `en`: `"aid, assistance, help, assistant"`
- `L-YATESH` (`ятэш`): `conceptId` `UNCLE_MATERNAL` → `PATERNAL_UNCLE`; `meaning/tr`: `"amca (babanın erkek kardeşi, Batı Adıgece)"`; `en`: `"paternal uncle"`
- `L-SHTEN-ADY` (`штэн`): `meaning/tr` `"alim"` → `"almak, kaldırmak, toplamak"`
- `L-SHCHECHYN` (`щэчын`): `conceptId` `MOVE` → `WEIGH`; `meaning/tr` `"aciklanmak"` → `"tartmak, çekmek, katlanmak"`; `en`: `"weigh, measure, endure, withstand"`
- `L-ZAFE` (`зафэ`): `meaning/tr` `"adaletkar"` → `"adaletli, doğru, haklı"` (`RIGHTEOUS` tek üyeli olduğu için kavram korundu)
- `L-SHCHAGU` (`щагу`): `meaning/tr` `"boruk"` → `"avlu, bahçe içi"`; `en`: `"yard, courtyard"`
- `L-GHEKHYEN` (`гъэхъыен`): `en`: `"move, shake, swing, stir"`
- `L-L-EUZH` (`лӀэуж`): `meaning/tr` `"uruk"` → `"kuşak, nesil, soy"`; `en`: `"generation, lineage, descendants, posterity"` (`PERSON_DESCENT` tek üyeli olduğu için korundu)
- `L-KEYZERYK-OU` (`къызэрыкӀоу`): `meaning/tr` `"adiyen"` → `"sıradan, basitçe, alelade"`
- `L-K-OZHYN` (`кӀожьын`): `meaning/tr` `"gidişgeliş"` → `"geri dönmek, geri gitmek"`; `en`: `"go back, return, leave"`
- `L-VERIFIED-00693` (`цунтхъэн`): `meaning/tr` `"aşindirmak"` → `"aşındırmak, hırpalamak, yırtmak"`; `en`: `"tear apart, rip, fray, wear out"`
- `L-VERIFIED-01464` (`къутаф`): `meaning/tr` `"çapak"` → `"kırıntı, parça, yonga, enkaz"`
- `L-VERIFIED-02649` (`тхьабзэ`): `pos` `adj` → `noun`; `meaning/tr` `"imlemek"` → `"damga, nişan, işaret"`
- `L-SHCHYT1EN` (`щытӀэн`): `pos` `noun` → `verb` (`KNEAD_FOR_EXAMPLE` tek üyeli olduğu için kavram korundu)
- `L-GISHEV-039` (`кӀэсэн`): `meaning/tr` `"gecikmek; GECİKMEK"` → `"gecikmek, geç kalmak"`
- `L-GISHEV-365` (`унагъо`): `conceptId` `OFFSPRING` → `FAMILY`; `meaning/tr` `"evlat, nesil"` → `"aile, hane"`; `en`: `"family, household"`

### 2.2 `SOURCE_UNCERTAIN (60)` içinden `6` Düzeltme
- `L-1E-DELHEN` (`Ӏэ дэлъэн`): `en` `"dokunmak"` → `"touch with the hand, stroke"`
- `L-L-AGHE` (`лӀагъэ`): `meaning/tr` `"adamcağiz"` → `"ölü, merhum, ölmüş"`; `en`: `"dead, deceased"`
- `L-EK-OL-EN` (`екӀолӀэн`): `meaning/tr` `"rampalamak"` → `"yaklaşmak, yanına gelmek, varmak"`
- `L-VERIFIED-00063` (`чаныгъэ`): `meaning/tr` `"aktifleşmek"` → `"çeviklik, atiklik, keskinlik"`
- `L-VERIFIED-00512` (`пщыныжьын`): `meaning/tr` `"cereme"` → `"tazmin etmek, bedelini ödemek, karşılamak"`
- `L-VERIFIED-01540` (`къудыин`): `conceptId` `ONE` → `STRETCH`; `en`: `"pull, stretch, extend"`
- *(Not: `L-BITKI-00159` `Напцэ` botanik `Mespilus germanica` "muşmula" anlamında valid homonim olarak korundu.)*

### 2.3 P2 Devir Düzeltmeleri (`4` Değişiklik + `1` Hüküm)
- `L-BGYUE` (`бгыо`): `literalMeaning` `"dağ geçidi, kanyon"` → `"dağ göçüğü, heyelan"`
- `L-GUGHER` (`гугъэр`): `isLemma` `true` → `false` (çekimli sıfat-fiil)
- `L-GUPSYSER` (`гупсысэр`): `isLemma` `true` → `false` (çekimli sıfat-fiil)
- `L-TSAKO` (`цако`): `literalMeaning` `"ceket"` → `"dişsiz, körelmiş (alet)"`
- **`L-F1Y` / `L-F1Y-2` (`RETAIN_POS_SPLIT`):** `L-F1Y` (`adj`, "iyi") ve `L-F1Y-2` (`noun`, "iyilik, hayır") farklı sözcük türlerini temsil ettiği için birleştirilmeden ayrı korundu.

---

## 3. Sonraki P3 / İleri Adımlar
- P1–P2 denetimlerinden biriken kavram konsolidasyonu / emeklilik adayları (`L-GISHEV-356/394/397/400/405`, `L-DEGUSAGRO`, P1'deki 6 ertelenmiş kayıt) ayrı kontrollü kavram birleştirme paketinde ele alınabilir.
- **P3:** Paralel oturumlardan çalışma ağacında bekleyen açık UI, test ve yönetişim dosyalarının sahiplik kontrolü yapılarak görev bazında Git'e teslim edilmesi.
