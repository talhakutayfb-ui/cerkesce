# TASK-LEX-RECON-001: Tarihsel Kök, Anlamsal Aile ve Kavram Modeli Uzlaştırması

**Görev:** `TASK-LEX-RECON-001`  
**Öncelik:** P0  
**Mod:** STRICT READ-ONLY / HISTORICAL RECONCILIATION  
**Tarih:** 2026-12-14  
**Kapsam:** `R-SHE` (`шэ`), `R-SHCH1E` (`щӀэ`), `R-GU` (`гу`)  
**Kanıt Kaynakları:** Git tarihsel commit `149e72f5` (`docs/adr/`, `storage/audits/`, `storage/mappings/`), arşiv yedekleri (`_archive/`, `_backups/`), canlı veri (`public/data/linguistic/`) üzerinde salt-okunur doğrulama ve NotebookLM (*Grammar and Transitivity of the Kabardian-Cherkess Language* — kullanıcı oturum çıktısı ile birleştirildi).

---

## 1. Önceki Mimari Kararların Özeti

2026-10-26/28 dönemindeki tarihsel veri mimarisi, homonim köklerin yarattığı kavram kirliliğini çözmek amacıyla iki kilit ADR ile tanımlanmıştır:

1. **`ADR-LEX-003` (`149e72f5:docs/adr/ADR-LEX-003.md` & `docs/adr/_archive/20261027_230228_ADR-LEX-003-*.md`, 2026-10-27 — FINAL / Mimar Onaylı):**
   - **Temel veri modeli:** `ROOT → SEMANTIC WORD FAMILY → LEXEME → CONCEPT` (+ `DIALECT VARIANT`, `PHRASELAYER`, `CROSS-FAMILY`).
   - **Concept Sahipliği (`K1`–`K3`):** Kök (`ROOT`) yalnızca etimolojik/morfolojik akrabalığı temsil eder (KBD omurgası kanonik root kabul edilir); doğrudan `conceptId` sahibi **Lexeme**'dir.
   - **Homonim ve Lehçe Sınırı (`K2`, `K4`, `K5`):** Aynı yazıma sahip sesteş birimler `WordFamily` katmanında ayrılır; Adıgece (`ADY`) biçimleri yeni kök açmak yerine KBD omurgasına `DIALECT VARIANT` ile bağlanır (`Dialect Equivalence ≠ Semantic Equivalence`). Preverb ve fiiller somatik/mekân köklerinin kavramını otomatik miras almaz.
2. **`ADR-LEX-004` (`149e72f5:docs/adr/ADR-LEX-004.md` & `docs/adr/_archive/20261027_230228_ADR-LEX-004-*.md`, 2026-10-27/28 — FINAL / Mimar Onaylı):**
   - **Migration Sözleşmesi:** Yalnızca `FINAL` statüsündeki semantik aileler canlı migrasyona girer; `PROPOSED` aileler dışlanır. İlk aşamada `conceptId` taşınmaz, yalnızca `rootIds` ve `wordFamilyId` güncellenir.
   - **`canonical_mapping_table_20261028_003631_CANONICAL.json`:** `28.115` mapping kaydı içinde `61 APPROVED` (`61/61` pilot migrasyon uygulandı), `28.054 PENDING (NONE)` olarak kayda geçirildi.
3. **Sonraki Yönetişim Kayması (2026-11 / 2026-12):**
   - **`ADR-ROOTS-002`** (2026-11-26 kapanışı, `faz9_build_families.py`): `KAV-*` eski ID'ler temizlendi; `families.json` şemasında aileler yeniden kök-bazlı (`root-family` ≤ 10 kök / `umbrella` > 10 kök) kuruldu ve 2026-10-27 semantik alt-ailelerinin çoğu düzleştirildi veya canlı sözlükten düştü.
   - **`ADR-ROOTS-003`** (2026-11-26): `Lexeme.conceptId` kanonik alan kilitlendi; `Anlam → conceptIds[0] → conceptId` sırası ve `0` sapma validator kuralı getirildi.
   - **`ADR-GOV-018`:** `lexemes.json` tek doğruluk kaynağı (SSOT) olarak belirlendi ve `word_families.json` / `families.json` senkronizasyonu `validate:data` ile kilitlendi.

---

## 2. `R-SHE` (`шэ`) Tarihsel Model ve Zorunlu Karşılaştırma Matrisi

- **Tarihsel Audit Kaynağı:** `149e72f5:storage/audits/she_audit.json` (2026-10-26, `auditStatus: VERIFIED`, kaynaklar: `AIG`, `AP`, `Qarden`, `SHE-AUDIT`), `149e72f5:storage/audits/master_homonym_audit_report.md` ve `docs/adr/_archive/20261027_230228_ADR-LEX-004-before-final.md`.
- **Tarihsel Ayrım:** `master_homonym_audit_report.md` ve `ADR-LEX-004-before-final.md` üç `FINAL` aile tanımlar: `WF-SHE-MILK` (süt), `WF-SHE-BULLET` (kurşun/mermi) ve `WF-SHE-LEAD` (götürmek/rehberlik etmek; `шэн` fiil kökü/emir biçimiyle ilişkili). `she_audit.json` çekirdeğinde `WF-SHE-MILK` (`L-SHE-MILK-1` → `MILK`) ve `WF-SHE-BULLET` (`L-SHE-BULLET-1` → `BULLET`) yer alır.
- **Canlı Durum Özeti:** Canlı veride **`шэ` ile `щэ` kök kimlikleri yer değiştirmiştir**:
  - Canlı `R-SHE` (`302` lexeme) form olarak **`щэ`** (*yağ + sayılar + partikel*, `L-SHHE` = `щэ` / `FAT`) kökünü taşır.
  - Gerçek **`шэ`** kökü canlıda **`R-SHE2`** (`446` lexeme: `434` `WF-SHA`, `6` `WF-SHE2`, `2` `WF-SHE`) kimliği altındadır.
  - `L-SHE` (`шэ`, KBD, noun, `MILK`) karantinası canlıda korunmaktadır (`rootId=R-SHE2`, `wordFamilyId=WF-SHE`, `conceptId=MILK`). `L-SHEN` (`шэн`, `LEAD`) `R-SHE2` / `WF-SHA` altındadır.
  - `WF-SHE-MILK`, `WF-SHE-BULLET`, `WF-SHE-LEAD` ve `L-SHE-MILK-1`, `L-SHE-BULLET-1` canlıda yoktur. Canlı `WF-SHE` (`317` lexeme) `word_families.json` içinde hatalı olarak `rootId=R-BYD` görünmektedir.

| Alan | Tarihsel audit | NotebookLM kanıtı | Canlı durum | Karar |
|---|---|---|---|---|
| **Root** | `R-SHE` (`шэ`, `ş + -э`, `she_audit.json`) | `шэ` [ʃa] ile `щэ` [ɕa] ve `щӀэ` [ɕʼa] fonolojik/etimolojik olarak ayrı köklerdir (*КЧЯ-в-двух-томах.pdf*; *Айдемир Ильхан*) | `R-SHE` canlıda `щэ` (`302` lexeme); `шэ` kökü canlıda `R-SHE2` (`446` lexeme) | **Eşleme Bekliyor:** `R-SHE` (`щэ`) ↔ `R-SHE2` (`шэ`) ayrımı yazım/kimlik tablosunda kanonikleştirilmeli; canlıya dokunma |
| **WordFamily** | `WF-SHE-MILK`, `WF-SHE-BULLET`, `WF-SHE-LEAD` (`FINAL`, `ADR-LEX-004-before-final.md`) | *Resimli Sözlük* s. 197 (`Шэ`=süt), s. 183+ (`Шэ`=kurşun/mermi) ve *Айдемир Ильхан* (`шэн` emir `-шэ!`) üç ayrı semantik aileyi doğrular | Alt aileler yok; `WF-SHE` (`317` lexeme, `word_families.json`'da `rootId=R-BYD`) ve `WF-SHA` (`434` in `R-SHE2`), `WF-SHE2` (`6`) | **Eski ≠ Canlı:** Tarihsel 3 aile canlı `WF-SHE` ile aynı varsayılamaz; `WF-SHE` başlık `rootId=R-BYD` sapması incelenmeli |
| **Lexeme** | `L-SHE-MILK-1`, `L-SHE-BULLET-1` (`she_audit.json`); `L-SHE` (pilot diff) | `Шэ` (süt: `шэжыпс`, `шэмэжаджэ`; *КЧЯ* s. 658 `шэгъуантӀкӀуэ`), `Шэ` (kurşun/mermi: `шэпхъ`), `шэн`/`-шэ!`/`умышэ!`/`фшэ!` (emir, *Айдемир Ильхан*) | `L-SHE` (`шэ`, `R-SHE2`, `WF-SHE`), `L-SHEN` (`шэн`, `R-SHE2`, `WF-SHA`), `L-SHHE` (`щэ`, `R-SHE`); `L-SHE-MILK-1`/`BULLET-1` YOK | **`L-SHE` Karantinası Korunur:** Süt (`L-SHE`), kurşun/mermi ve `шэн` emir biçimi ayrı lexeme karantinasında tutulmalı |
| **Concept** | `MILK`, `BULLET` (ayrı semantik aileler); `щэ` için `HUNDRED` (`WF-SHCH-HUNDRED`) | Gıda (süt), silah/mühimmat (kurşun/mermi) ve yönlendirme eylemi (götürmek) üç bağımsız kavramsal alandır | `L-SHE`=`MILK`, `L-SHEN`=`LEAD`, `L-SHHE`=`FAT`; `R-SHE2` altında `251` / `R-SHE` altında `251` benzersiz kavram | **Koru:** Aynı biçimli `шэ` anlamları tek `conceptId` altında birleştirilemez |
| **Homonym** | `шэ` (süt vs mermi vs götür) + `щэ` (yağ vs yüz/100) kesin ayrımı | `шэ` (süt / kurşun / `-шэ!` emir) gerçek homonim/homograf; `щэ` (100 / satmak) fonolojik olarak ayrıdır | Kısmi canlı ayrım: `шэ` (`R-SHE2`) ile `щэ` (`R-SHE`) ayrı köklerde ama `L-SHE` içinde mermi/emir ayrı müstakil `шэ` maddesi yok | **Eksik:** `шэ` (kurşun/mermi) ve `шэ` (`шэн` emir) homonim maddelerinin kanonik eşlemesi beklemede |
| **Migration** | `ADR-LEX-004` düşük riskli pilot adayı (`R-SHE`) | `Veri Göçü Öncesi Canonical Mapping Stratejisi` + `ADR-LEX-004` (`R-SHE` 280 lexeme %94 boş kavram → pilot iptal, `NOT AUTHORIZED`) | Pilot aile isimleri canlıda yaşamıyor; 2026-11 `WF` yeniden inşası eski `WF-SHE-*` yapısını ezdi | **Bloke:** Kök kimliği (`R-SHE` vs `R-SHE2`) ve tek aile şeması kararı olmadan migrasyon başlatılamaz |

---

## 3. `R-SHCH1E` (`щӀэ`) Tarihsel Model ve Zorunlu Karşılaştırma Matrisi

- **Tarihsel Audit Kaynağı:** `149e72f5:storage/audits/shchie_audit.json` (`status: ONAYLANDI`, `auditStatus: MIGRATED`, 2026-10-27), `149e72f5:storage/audits/migration_shchie_report.md`, `149e72f5:storage/audits/master_homonym_audit_report.md` (kaynaklar: `ДЫГЭБЗЭ`, `Ady_AP`, `Qarden`, `Jonty`, `Korpus`).
- **Önerilen Aile Sayısı ve Statüler:**
  - **9 adet `FINAL` semantik aile** (`proposedFamilies: []`, `REVIEW_REQUIRED: 0`): `WF-SHCH1E-BOTTOM`, `WF-SHCH1E-HALF`, `WF-SHCH1E-FOLD`, `WF-SHCH1E-NEW`, `WF-SHCH1E-DO`, `WF-SHCH1E-KNOW`, `WF-SHCH1E-UNDER`, `WF-SHCH1E-MEET`, `WF-SHCH1E-PASS`.
  - **Ek morfolojik/deyim katmanları:** `PREV-SHCH1E` (`щӀэ-`, `щӀы-`, `щӀ-`), `SUFFIX-NUM` (`з-а-щӀэ`), `SUFFIX-EXCESS` (`гъу-щӀэ-н`) ve 3 `PhraseLayer` deyimi (`Лъы щӀэжын`, `Уи щхьэ и пӀалъэ щӀэжын`, `ПхулъэкӀынур щӀэжын`).
- **Bağlanan Lexeme ve Concept Ayrımları (`migration_shchie_report.md`):**
  - 4 aileye canlı yazım yapılmıştı: `L-SH1E` (`WF-SHCH1E-NEW` / `щӀэ` sıfat: yeni, taze), `L-SH1E-BOTTOM` (`WF-SHCH1E-BOTTOM` / `щӀэ` isim: dip, alt), `L-SHCH1EZHYN-1` (`WF-SHCH1E-UNDER` / `MOTION_OUT`: çıkmak, akmak), `L-SHCH1EZHYN-2` (`WF-SHCH1E-KNOW` / `RECALL`: hatırlamak), `L-PHRASE-LY-SHCH1EZHYN` (`PhraseLayer` / kan intikamı), `L-PHRASE-SHCH1E-BOTTOM` (`WF-SHCH1E-BOTTOM` / `INNUMERABLE`: `щӀэ щӀэмытын`). `HUV4-ЩӀЭ` silinerek `L-SH1E`'ye birleştirilmişti.
  - Kalan 5 aile (`DO`, `HALF`, `FOLD`, `MEET`, `PASS`) 2026-10-27 raporunda *"keşif bekliyor (0 lexeme)"* statüsündeydi.
- **Canlı Veriye Aktarım Durumu:**
  - **`R-SHCH1E` canlı `roots.json`'da YOKTUR.** Canlıdaki `щӀэ` kökü **`R-SH1E`** (`444` lexeme: `422` `WF-SH1E`, `1` `WF-SHCH1E`) kimliğiyle durmaktadır.
  - 9 adet `WF-SHCH1E-*` alt-ailesinin hiçbiri canlıda yoktur; `WF-SHCH1E` (`35` lexeme) `word_families.json` içinde **`rootId=R-SHCHE` (`щэӀ`)** olarak görünmektedir (`JUDGE: 3`, `NEWNESS: 2`, `GRUMBLE: 2` vb. heterojen).
  - 2026-10-27 migrasyonundaki 6 kayıttan **4'ü canlıda vardır** (`L-SH1E` `rootId=R-SH1E`, `wfId=WF-SHCH1E`, `conceptId=NEWNESS`; `L-SHCH1EZHYN-1` `rootId=R-ZHE`, `wfId=WF-SHCH1E`, `conceptId=MOTION_OUT`; `L-PHRASE-LY-SHCH1EZHYN` `rootId=R-SHCHE`, `wfId=WF-SHCH1E`, `conceptId=BLOOD_VENGEANCE`; `L-PHRASE-SHCH1E-BOTTOM` `rootId=R-SHCHE`, `wfId=WF-SHCH1E`, `conceptId=INNUMERABLE`), ancak **`L-SH1E-BOTTOM` ve `L-SHCH1EZHYN-2` canlı `lexemes.json`'da YOKTUR**.

| Alan | Tarihsel audit | NotebookLM kanıtı | Canlı durum | Karar |
|---|---|---|---|---|
| **Root** | `R-SHCH1E` (`щӀэ`, `shchie_audit.json`) | `щӀэ` [ɕʼa] (`шэ`/`щэ`'den ayrı); yeni, dip/alt, yapmak (`щӀын`), bilmek (`щӀэн`) anlamlarıyla tanıklıdır | `R-SHCH1E` YOK; canlı karşılığı `R-SH1E` (`444` lexeme); `R-SHCHE` (`щэӀ`, `3` lexeme) ayrı kök | **Eşleme Bekliyor:** Tarihsel `R-SHCH1E` ↔ canlı `R-SH1E` eşitlenmeli; `R-SHCHE` (`щэӀ`) ile karıştırılmamalı |
| **WordFamily** | 9 `FINAL` aile (`BOTTOM, HALF, FOLD, NEW, DO, KNOW, UNDER, MEET, PASS`), `0` `PROPOSED` | *Resimli Sözlük* (`Щ1э`=genç/yeni) ve *Circassian morphology - Wikipedia* (`чӀэ-/щӀэ-`=dip/alt) iki ana anlam ailesini doğrudan doğrular | 9 alt-aile YOK; düzleştirilmiş `WF-SHCH1E` (`35` lexeme, `rootId=R-SHCHE`) ve `WF-SH1E` (`422` in `R-SH1E`) | **Geri Düşmüş:** Tarihsel 9 alt-aile canlıda mevcut değil; `WF-SHCH1E`'nin `R-SHCHE` bağlantısı düzeltme adayı |
| **Lexeme** | 6 migrate kayıt (`L-SH1E`, `L-SH1E-BOTTOM`, `L-SHCH1EZHYN-1/2`, 2 `L-PHRASE-*`) | Sıfat (`щӀэ`=yeni), konum/isim (`щӀэ`=dip/alt), fiil (`щӀын`=yapmak, *Айдемир Ильхан*; `щӀэн`=bilmek, *КЧЯ* *цӀыхун* maddesi) ve deyim (`лъы щӀэжын`) | 4'ü mevcut (`L-SH1E`, `L-SHCH1EZHYN-1`, 2 `L-PHRASE-*`); **`L-SH1E-BOTTOM` ve `L-SHCH1EZHYN-2` KAYIP** | **Kayıp Kayıt İncelemesi:** Silinen/kaybolan 2 anlam ayrımının arşive göre akıbeti doğrulanmalı |
| **Concept** | `NEW` (`L-SH1E`), `BOTTOM` (`L-SH1E-BOTTOM`), `MOTION_OUT`, `RECALL`, `BLOOD_VENGEANCE`, `INNUMERABLE` | Nitelik (yeni/genç), uzam (dip/alt), eylem (yapmak) ve biliş (bilmek) birbirine indirgenemez | `L-SH1E`=`NEWNESS`, `L-SHCH1EZHYN-1`=`MOTION_OUT`, `L-PHRASE-*`=`BLOOD_VENGEANCE` & `INNUMERABLE`; `R-SH1E`'de `JUMP/RUN/POUR/FALL` | **Ayrım Korunmalı:** Sıfat (`yeni`) ile isim (`dip/alt`) ve preverb fiilleri aynı kavrama indirgenemez |
| **Homonym** | 4 katmanlı ayrım: sıfat/isim + `PREV-SHCH1E` + `SUFFIX-NUM/EXCESS` + `PhraseLayer` | *КЧЯ-в-двух-томах.pdf* s. 430 homonimi kuramı ve gramer kaynakları `щӀэ` çoklu homonim katmanlarını belgeler | `щӀэжын` (`L-SHCH1EZHYN-2` = hatırlamak) ve `щӀэ` (`L-SH1E-BOTTOM` = dip) canlıda ayrı madde olarak yok | **Eksik:** `L-SH1E-BOTTOM` ve `L-SHCH1EZHYN-2` homonim çiftleri canlıda yeniden doğrulanmalı |
| **Migration** | `2026-10-27` `auditStatus=MIGRATED` (`4` dolu + `5` keşif bekleyen aile) | `ADR-LEX-004` ilk 11 onaylı kümede değil; `Seçenek B` (`L-SH1E`, `L-SH1E-BOTTOM`, `L-SHCH`) altında bekletiliyor (`NOT AUTHORIZED`) | 2026-11 yeniden inşasında `WF-SHCH1E-*` şeması korunmamış; 2/6 migrate lexeme kayıp | **Kısmen Geri Alınmış:** Yeniden migrasyon için `R-SH1E` vs `R-SHCH1E` ve alt-aile politikası netleştirilmeli |

---

## 4. `R-GU` (`гу`) Tarihsel Model ve Zorunlu Karşılaştırma Matrisi

- **Tarihsel Audit Kaynakları:**
  - `149e72f5:storage/audits/FAZ3_GU_AUDIT_REPORT_20261028_024822.md` (`GU Root Audit: ANA KISIM TAMAMLANDI`, 2026-10-28): Amaltus 7 kategori hipotezini doğrular (`R-GU` kalp, `WF-GU-CART` araba, `WF-GU-FILL` doldur, `WF-GU-POUND` + `WF-KHUGU` döv/darı, `R-GUVE` gecikmek, `PREVERB-GU` yanında; `R-GU-BGWE` tarla belirsiz/ayrı). `13` lexeme düzeltildi (`L-BZEGU`, `L-WEGU`, `L-KHUGU` `OAK_TREE→CEREAL`, `L-VERIFIED-02226` `гун` noun→verb).
  - `149e72f5:storage/audits/faz3_4.1c-2_wf_gu_alt_aile.md` (`PROPOSED`, 2026-10-28): `WF-GU` içindeki `1.129` lexeme'in anlam kümeleri (`(concept yok): 849`, `MIND: 15`, `GRIEF: 13`, `ACTION: 12`, `FEAR: 9`, `CLEAR: 7`, `COMPASSION: 6`, `LOVE: 6`, `JOY: 2`, `HEART: 2` vb.).
  - `_archive/.../pre_679_20261118-041520/linguistic/word_families_yeni.json`: Kısa süreliğine somatik/duygu/zihin alt-aileleri açıldı (`WF-GU-KALP`, `WF-GUPSYS` `MIND`, `WF-GUSHQUE` `EMOTION`, `WF-GUBZH` `EMOTION`, `WF-GUZEV` `EMOTION`, `WF-GUF1E` `EMOTION`, `WF-GUSHY1E` `COMMUNICATION`, `WF-GU-FILL`, `WF-GU-POUND`, `WF-GU-CART`, `WF-GUE-1`, `WF-GUE-2`).
  - `MIMARI_DURUM_VE_TEMIZLIK_RAPORU.md` (2026-11-13): Önceki `WF-GU` üyelik uyuşmazlığı (`1.399 → 1.310`) ve substring yanlış pozitifleri (`L-GUAVA`) temizlendi *(bu sayılar tarihseldir, güncel ölçüm değildir)*.
- **Canlı Durum Özeti (`public/data/linguistic/`):**
  - `R-GU`: **`1.210` lexeme** (`1.568` `rootIds` içinde), **`861` farklı `conceptId`** (kalp/gönül/duygu/düşünce/zihinsel durumlar/türemiş fiiller/deyimler tek `HEART` kavramına indirgenmemiştir: `WORRY: 12`, `JOY: 10`, `GRIEF: 9`, `BREAK: 8`, `ANIMAL_CALL: 8`, `ANGRY: 7`, `ANXIETY: 7`, `HEART: 6`, `ANGER: 6`, `SPLIT: 6`).
  - `R-GU` içinde **`106` farklı `wordFamilyId`** bulunur: `WF-GU: 602`, **`WF-BORROWING: 385`** (dikkat çeken büyük küme), `WF-GHU: 18`, `WF-GUGH: 14`, `WF-PY-: 12`, `WF-GUBGHWE: 11`, `WF-GUGU: 9`.
  - **`R-GU` ↔ `WF-GU` Üyelik Uyuşmazlığı (Güncel):** `|R-GU| = 1.210`, `|WF-GU| = 707`, kesişim `|R-GU ∩ WF-GU| = 602`; `|R-GU \ WF-GU| = 608` (ağırlıkla `WF-BORROWING` ve spesifik `WF-*` aileleri); **`|WF-GU \ R-GU| = 105`** (başka köklerden gelen üyeler: `R-SHCHH: 18`, `R-X: 13`, `R-IWO: 9`, `R-V: 6`, `R-K: 6`).
  - **Homonim ve Harf Ayrımı:** `L-GU` (`гу`, `COMMON`, `noun`, `R-GU`, `WF-GU`, `HEART` — not: *"Aile 'WF-GU-KALP' -> 'WF-GU' olarak birleştirildi"*) ile `L-GU-LETTER` (`гу`, `COMMON`, `symbol`, `R-GU-LETTER`, `WF-ALPHABET`, `LETTER`) temiz biçimde ayrılmıştır.
  - **Alt Dize (Substring) Kuralı:** `гу` ile başlayıp `R-GU` dışında kalan **`330` lexeme** korunmaktadır (`R-GUBGHWE: 26`, `R-SHCHH: 18`, `R-GWP: 16`, `R-X: 13`, `R-IWO: 8`, `R-K: 7`, `R-GUASHCH1: 7`, `R-GWXHWE: 7`).

| Alan | Tarihsel audit | NotebookLM kanıtı | Canlı durum | Karar |
|---|---|---|---|---|
| **Root** | `R-GU` (somatik kalp) + Amaltus hipotezleri (`CART`, `FILL`, `POUND`, `GUVE`, `PREVERB-GU`) | *КЧЯ-в-двух-томах.pdf* (Bölüm 8, *Концепт «гу»*, s. 423, 581–582) somatik `гу` kökünü; *Wikipedia* `го-/гу(э)-` lokatif önekini; sözlükler `гу` (araba) homonimini ayırır | `R-GU` (`1.210` lexeme), `R-GU-LETTER` (`1`), `R-GU-DIGER` (`1`); `330` adet `гу*` kökü `R-GU` dışında | **Koru:** `гу` ile başlayan her sözcük `R-GU` sayılmamalı; mevcut ayrım korunmalı |
| **WordFamily** | `WF-GU-KALP`, `WF-GU-FILL/POUND/CART`, `WF-GUPSYS/GUSHQUE/GUBZH/GUZEV/GUF1E` (pre-679 / `PROPOSED`) | *КЧЯ-в-двух-томах.pdf* s. 423: ~40 türev ve **218 deyimsel birim (ФЕ)**; 1.039+ hacim aşırı birikim/sızıntı kanıtıdır | `WF-GU` (`707` lexeme; `WF-GU-KALP` birleştirilmiş), `WF-GUPSYS`/`GUBGHWE` vb. ayrı, `R-GU` içinde `385` `WF-BORROWING` | **Uyuşmazlık Var:** `|WF-GU \ R-GU| = 105` ve `R-GU` içindeki `385` `WF-BORROWING` bağı denetlenmeli |
| **Lexeme** | `1.129` (`faz3_4.1c-2`, `849` conceptsiz), `L-GUAVA` substring temizliği (`1.399→1.310` tarihsel) | Kalp/gönül/duygu/düşünce türevleri (`гуфӀэн`, `губжь`, `гурыӀуэн`, `гупшысэ`, `гукӀэгъу`, `гугъэ`, `губзыгъэ`) ve 218 deyimsel birim (`гум идэркъым`, `гум къинэн` vb.); sızıntı örnekleri (`гуэдз`, `гуэл`, `гуп`, `гуэныхь`, `гуэшын`, `гуэр`, `гущэ`, `гуащэ`) | `R-GU`=`1.210` (`1.568` `rootIds`), `L-GU` + `L-GU-LETTER` ayrı, `0` boş `conceptId` (`validate:data`) | **Ölçüm Güncellendi:** Tarihsel 1.071 / 534 / 1.399 sayıları arşivde bırakılır; canlı `1.210` / `707` baz alınır |
| **Concept** | `MIND`, `GRIEF`, `FEAR`, `COMPASSION`, `LOVE`, `JOY`, `HEART` dağılımı (`faz3_4.1c-2`) | *КЧЯ-в-двух-томах.pdf* s. 581–582: `гу` "tüm duygu ve algıların merkezi organı" (*орган всех чувств вообще*) — 6 katman (Kalp, Gönül/Vicdan, Duygu, Düşünce/Akıl, Hafıza/Niyet, Türev/Deyim); tek `HEART` kavramına indirgenemez | `R-GU` altında `861` farklı kavram (`WORRY`, `JOY`, `GRIEF`, `ANGRY`, `ANXIETY`, `HEART` vb.) | **Başarılı Ayrışma:** Kalp/duygu/zihin/fiil alanları tek `HEART` kavramına indirgenmemiş |
| **Homonym** | Amaltus 7 ayrımı (`гу` kalp vs araba vs doldur vs döv vs darı `хугу` vs `уэгу`) | Somatik `гу`, araç/kağnı `гу` (`гуэщ`, `гуимэ`), yüzey `-гу` (`Ӏэгу`, `уэгу`, `щӀыгу`, `бзэгу`, `лъэгу`) ve lokatif `гуэ-` öneki ayrıdır | `L-GU` (`HEART`) ↔ `L-GU-LETTER` (`LETTER`) ayrı; `гуэн` (`R-GUEN`), `губгъуэ` (`R-GUBGHWE`), `гуэл` (`R-GUEL`) ayrı köklerde | **Koru:** Homonim alt-kökler (`R-GUEN`, `R-GUBGHWE`, `R-GUEL`, `R-GU-LETTER`) korunmalı |
| **Migration** | `FAZ3_GU_AUDIT_REPORT` (`APPLIED`), alt-aile bölünmesi (`faz3_4.1c-2`: `PROPOSED`) | `ADR-LEX-004` kapsamında `R-GU` için onaylı mapping yok (`NOT AUTHORIZED`) | `WF-GU-KALP` → `WF-GU` birleştirildi; pre-679 alt-ailelerin çoğu `families.json` şemasında yeniden düzenlendi | **Kısmi Uygulama:** Kavram düzeyi (`861` kavram) olgun; `WF-GU` ↔ `R-GU` (`105` + `385`) uyuşmazlığı çözüm bekliyor |

---

## 5. NotebookLM ve Yerel Audit Kaynak Doğrulamaları

Bu bölümdeki kitap/sayfa doğrulamaları, kullanıcının sağladığı **NotebookLM (*Grammar and Transitivity of the Kabardian-Cherkess Language*)** oturum çıktısından doğrudan birleştirilmiş; ham audit JSON ve canlı depo sayılarıyla yan yana doğrulanmıştır:

| Kaynak / Belge | Tür | Sağladığı Kanıt ve Kapsam |
|---|---|---|
| **`Айдемир Ильхан. - Изучаю кабардино-черкесский язык.pdf`** | Dilbilgisi / Ders Kitabı | `шэн` (*вести, водить*) emir kipi (`-шэ!`, `умышэ!`, `фшэ!`, `фымышэ!`); `шэ` = süt (*стэчаным шэ къикӀэн*); `щӀын` (*делать*) fiili ve `щы-` zaman/yer zarf-fiil yapısı |
| **`КЧЯ-в-двух-томах.pdf`** | Akademik Sözlük & Gramer (2 Cilt) | Homonimi kuramı (s. 430); `шэ-` bileşikleri ve süt anlamı (`шэгъуантӀкӀуэ` = *шэ ткӀуэпс*, s. 658; `чэфэ` = *шэ зэщӀэкӀа*); `щӀэн` ("bilmek/muktedir olmak", *цӀыхун* maddesi); `гу` 6 katmanlı çözümleme (Bölüm 8, *Концепт «гу»*, s. 423, 581–582: ~40 türev, 218 deyimsel birim) |
| **`sukun_kabardino-Circassian-Russian-English-Turkish picture dictionary.pdf`** | Çok Dilli Resimli Sözlük | `Шэ` = *Пуля, снаряд / Bullet / Kurşun, mermi* ve `Шэпхъ` = *Дробь / Shot / Saçma* (`1ЭЩЭ / ОРУЖИЕ`, s. 183+); `Шэ` = *Молоко / Milk / Süt* (`АДЫГЭ ШХЫНХЭР`, s. 194–197); `Щ1э` = *Молодой, новый / Young, new / Genç, yeni*; `ГУКЪЭЮХЭР` (s. 284) |
| **`Circassian morphology - Wikipedia`** | Morfoloji Referansı | `чӀэ- / щӀэ-` ("bottom / under / dip" ve "içinde"); `го- / гу(э)-` ("yanında/kenarında" lokatif öneki) |
| **`Veri Göçü Öncesi Canonical Mapping Stratejisi`** | Mimari Karar & Audit Kaydı | `ADR-LEX-004` taslağı, `R-SHE` pilot iptali (280 lexeme, %94 boş concept), `WF-SHE` kirlilik analizi (`426` üye), `shchie_audit.json` `Seçenek B` (`L-SH1E`, `L-SH1E-BOTTOM`, `L-SHCH`) |
| **Yerel Git Auditleri (`149e72f5`)** | Ham Audit JSON & Raporlar | `she_audit.json` (`AIG`, `AP`, `Qarden`, `SHE-AUDIT`), `shchie_audit.json` (`ДЫГЭБЗЭ`, `Ady_AP`, `Qarden`, `Jonty`, `Korpus`), `FAZ3_GU_AUDIT_REPORT_20261028_024822.md` (`Amaltus 7 kategori`, `ДЫГЭБЗЭ`) |

---

## 6. Homonim ve Çok Anlamlılık Ayrımları

1. **`шэ` vs `щэ` (`R-SHE2` vs `R-SHE`):**
   - `шэ` (süt — `L-SHE`, `MILK`, noun), `шэ` (kurşun/mermi — ayrı anlam, `WF-SHE-BULLET`), `шэ` (`шэн` = götürmek/rehberlik etmek fiilinin emir/kök kullanımı — `L-SHEN` `LEAD`, `WF-SHE-LEAD` / `WF-SHA`).
   - `щэ` (yağ/iç yağı — `L-SHHE`, `FAT`) ve `щэ` (100 sayısı — `ADR-ROOTS-003` gereği `L-SHHE` üzerinde `HUNDRED` ile karıştırılmaması kayda geçirilmiş). Canlıda `R-SHE` etiketinin `щэ` köküne, `R-SHE2` etiketinin `шэ` köküne bağlanması tarihsel adlandırmayla ters düşmektedir.
2. **`щӀэ` (`R-SH1E` / tarihsel `R-SHCH1E`):**
   - Sıfat (`щӀэ` = yeni, taze, genç — `L-SH1E`, `NEWNESS`), isim (`щӀэ` = dip, alt — tarihsel `L-SH1E-BOTTOM`), preverb (`щӀэ-`, `щӀы-`, `щӀ-` — altında/içine/yapmak/bilmek, örn. `щӀэжын-1` `MOTION_OUT` vs `щӀэжын-2` `RECALL`), sonek (`-щӀэ`) ve deyimler (`лъы щӀэжын`, `щӀэ щӀэмытын`).
3. **`гу` (`R-GU` ve komşu kökler):**
   - Somatik/duygu/zihin alanı (`гу` = kalp, gönül, yürek; `гуфӀэ` sevinç, `гупсысэ` düşünce, `губжь` öfke, `гузэвэгъуэ` kaygı) tek `HEART` kavramına sıkıştırılmadan 861 kavrama dağıtılmıştır.
   - Homonim/ayrı kökler: `L-GU-LETTER` (alfabenin 6. harfi, `R-GU-LETTER`), `гу` (araba — tarihsel `WF-GU-CART`), `гуэн` (doldurmak / ambar — `R-GUEN`), `гун` (dövmek/öğütmek), `губгъуэ` (tarla/ova — `R-GUBGHWE`), `гуэл` (göl — `R-GUEL`), `гуэ-` (yanında öneki — `R-GUE-2`).

---

## 7. Audit ile Canlı Veri Farkları

| Konu | Tarihsel Audit (`2026-10-27/28`) | Canlı Veri (`public/data/linguistic/`, `2026-12-14`) |
|---|---|---|
| **`R-SHE` kök kimliği** | `R-SHE` = `шэ` (süt/mermi/götür) | `R-SHE` = `щэ` (`302` lexeme); `шэ` kökü **`R-SHE2`** (`446` lexeme) altında |
| **`R-SHE` aileleri** | 3 `FINAL` aile (`WF-SHE-MILK`, `WF-SHE-BULLET`, `WF-SHE-LEAD`) | 3'ü de YOK; `WF-SHE` (`317`, `word_families.json` `rootId=R-BYD`!) ve `WF-SHA` (`434`) var |
| **`L-SHE-MILK-1` / `BULLET-1`** | `she_audit.json` içinde ayrı homonim kayıtlar | Canlıda YOK; yalnızca `L-SHE` (`MILK`) ve `L-SHEN` (`LEAD`) mevcut |
| **`R-SHCH1E` kök kimliği** | `R-SHCH1E` = `щӀэ` | **`R-SHCH1E` YOK**; canlıda **`R-SH1E`** (`444` lexeme) |
| **`R-SHCH1E` 9 alt-aile** | 9 `FINAL` `WF-SHCH1E-*` ailesi (`4` dolu + `5` keşif bekleyen) | 9'u da YOK; tek düz `WF-SHCH1E` (`35` lexeme, `rootId=R-SHCHE` [`щэӀ`]!) var |
| **`shchie` 6 migrate lexeme** | 6 kayıt canlıya yazıldığı raporlandı (`MIGRATED`) | 4'ü mevcut; **`L-SH1E-BOTTOM` ve `L-SHCH1EZHYN-2` canlıda YOK** |
| **`WF-GU` alt-aileleri** | Pre-679'da `WF-GU-KALP`, `WF-GU-FILL/POUND/CART`, duygu aileleri | `WF-GU-KALP` → `WF-GU`'ya birleştirildi (`707`); `R-GU` içinde `385` `WF-BORROWING` ve `|WF-GU \ R-GU| = 105` farkı var |
| **Kök-Aile Modeli** | `ADR-LEX-003`: Semantik WordFamily zorunlu ara katman | `ADR-ROOTS-002` + `ADR-GOV-018`: Kök-bazlı (`families.json` ≤10 kök / umbrella) + `lexemes.json` SSOT |

---

## 8. Eksik Kanonik Eşlemeler

1. **Kök ID ↔ Tarihsel Audit Eşleme Tablosu:**
   - Tarihsel `R-SHE` (`шэ`) ↔ Canlı `R-SHE2` (`шэ`) ve Canlı `R-SHE` (`щэ`) ayrımı resmî alias/mapping tablosuna yazılmamış.
   - Tarihsel `R-SHCH1E` (`щӀэ`) ↔ Canlı `R-SH1E` (`щӀэ`) eşlemesi ve `WF-SHCH1E` ↔ `R-SHCHE` (`щэӀ`) hatalı başlık bağı çözümlenmemiş.
2. **İki Farklı `WordFamily` Şeması Arasındaki Eşleme:**
   - 2026-10-27 `ADR-LEX-003` semantik alt-aileleri (`WF-SHE-MILK`, `WF-SHCH1E-BOTTOM` vb.) ile 2026-11-26 `ADR-ROOTS-002` / `families.json` / `ADR-GOV-018` SSOT şeması arasında onaylı bir mapping veya resmi supersession tablosu yok.
3. **Kayıp / Eksik Homonim Kayıtları:**
   - `L-SHE` karantinası yanında `шэ` (kurşun/mermi) ve `шэ` (`шэн` emir) homonimleri için kanonik lexeme/concept eşlemesi eksik.
   - `shchie_audit.json` içinde `MIGRATED` raporlanıp canlıda bulunmayan `L-SH1E-BOTTOM` (`щӀэ` = dip/alt) ve `L-SHCH1EZHYN-2` (`щӀэжын` = hatırlamak) kayıtlarının canlı karşılık/durum eşlemesi eksik.
4. **`R-GU` ↔ `WF-GU` Ayrıştırma Eşlemesi:**
   - `R-GU` içindeki `385` `WF-BORROWING` kaydı ile `|WF-GU \ R-GU| = 105` farklı kökten gelen üyeler (`R-SHCHH: 18`, `R-X: 13`, `R-IWO: 9`) için resmi kök-aile düzeltme eşlemesi henüz çıkarılmamıştır.

---

## 9. Açık Riskler

1. **Çift Şema Çatışması (P0):** `ADR-LEX-003/004` (`FINAL` semantik alt-aileler) ile `ADR-ROOTS-002` / `ADR-GOV-018` (kök-bazlı `families.json` SSOT) arasındaki yönetişim boşluğu çözülmeden yapılacak her migrasyon `validate:data` (29/29) ve canlı UX katmanıyla çatışır.
2. **Yanlış Kök Başlığı Riski:** `word_families.json` içinde `WF-SHE` (`317` lexeme) `rootId=R-BYD` ve `WF-SHCH1E` (`35` lexeme) `rootId=R-SHCHE` (`щэӀ`) gösteriyor; bu başlıklar üzerinden otomatik kural çalıştırılırsa `R-BYD` ve `R-SHCHE` köklerine yanlış üyeler akabilir.
3. **`R-GU` İçinde `385` `WF-BORROWING` ve `105` Yabancı Kök Çakışması:** `R-GU` yerli somatik kökünde 385 kaydın `WF-BORROWING` taşıması ve `WF-GU` içinde `R-SHCHH` (18), `R-X` (13), `R-IWO` (9) gibi 105 farklı kökten üye bulunması, kör `rootId ↔ wordFamilyId` eşitlemesi yapılırsa veri kirliliği doğurur.
4. **`L-SHE` Karantinasının Bozulma Riski:** `R-SHE` (`щэ`) ile `R-SHE2` (`шэ`) isim benzerliği yüzünden otomatik birleştirme `MILK`, `FAT`, `HUNDRED`, `BULLET` ve `LEAD` kavramlarını birbirine karıştırır.

---

## 10. Baş Mimara Önerilen Karar

1. **Migrasyon Dondurulsun (`NO-MIGRATION`):** Yukarıdaki eksik kanonik eşlemeler tamamlanmadan `R-SHE`/`R-SHE2`, `R-SHCH1E`/`R-SH1E` veya `WF-GU` üzerinde hiçbir toplu yazım yapılmasın; `L-SHE` karantinası korunsun.
2. **Mimari Şema Kararı Alınsın:** Baş Mimar, `ADR-LEX-003`'ün çoklu semantik alt-aile modelinin mi canlandırılacağını yoksa `ADR-ROOTS-002` + `ADR-GOV-018` modelinde alt-anlam ayrımının tamamen `Lexeme.conceptId` + `relatedConcepts` katmanında mı tutulacağını (eski `ADR-LEX-003/004` alt-ailelerini resmen `Superseded` ilan ederek) karara bağlasın.
3. **Hedefli Salt-Okunur Uzlaştırma Paketi Açılsın:**
   - `R-SHE` (`щэ`) vs `R-SHE2` (`шэ`) ve `R-SH1E` (`щӀэ`) kimlik haritası,
   - `WF-SHE` (`R-BYD`?) ve `WF-SHCH1E` (`R-SHCHE`?) kök başlığı anomalileri,
   - `L-SH1E-BOTTOM` ve `L-SHCH1EZHYN-2` kayıp durumları ile `R-GU` içindeki `385` `WF-BORROWING` / `105` `WF-GU \ R-GU` bağları tek uzlaştırma paketinde tamamlansın.
