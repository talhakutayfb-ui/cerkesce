# TASK-ADY-SOURCE-COVERAGE-013 — Açık ADY Kaynak Kapsama Adaylarının Denetimi ve Kontrollü Eklenmesi

**Tarih:** 2026-12-18
**Başlangıç Commit'i:** `80c6f4181b6e832499801be70df90b3af8434e3d`
**Kapsam:** Önceki Faz 3–9 raporlarından (`TASK_SOURCE_COVERAGE_PHASE4/6/7/8/9`) gerçekte açık kalan **`49`** ADY adayının yeniden korpus taraması yapılmadan denetlenmesi, aktif kavram ve KBD eşkökenli karşılığı doğrulanan **`12`** ADY maddenin (`L-ADY-COV-353` .. `L-ADY-COV-364`) eklenmesi ve kalan **`37`** adayın gerekçeli denetim kuyruğunda korunması.

---

## 1. Açık Kuyruk Özeti (`49` Aday)

- `storage/source_coverage_curation_001/ady_missing_ge7_queue.csv` (`128` satır) üzerinde **13** aday açık kalmıştı; bunlardan **7** tanesinin (`джэнчы`, `мыӀэрыс`, `мэлы`, `пщыкъу`, `тыгъуас`, `шыбзы`, `щыкӀагъ`) Faz 6'da zaten `dialectVariants.adygheAlt` içine eklendiği doğrulandığı için tekrar açılmadı (`128 → 6` gerçek açık `≥7/8` aday).
- Faz 8 (`17`) ve Faz 9 (`26`) raporlarında ertelenen **43** `ADY 6/8` adayıyla birlikte toplam gerçek açık havuz **`49`** aday olarak doğrulandı ve tamamı `storage/ady_coverage_013/ady_open_49_audit.csv` dosyasında sınıflandırıldı:
  - **`ADD` (`12`):** Doğrulanmış aktif kavram ve yerel sözlük tanıklığıyla eklendi (`42.157 → 42.169`).
  - **`DEFER_NEEDS_NEW_CONCEPT` (`21`):** `фытэн` (`1` Faz 4); `къэнджал`, `кӀэбзэн`, `шъоблагъ` (`3` Faz 8); `бгъотэрым`, `бжыхьас`, `бжьыныфщыгъу`, `гъэшӀыкӀэен`, `зэфы`, `къощыр`, `къэбыкӀэ`, `кӀысыжь`, `лэучэцӀ`, `мэшӀохь`, `оял`, `псыгуӀан`, `псынэкъуау`, `тхьакӀумакӀ`, `цэкъал`, `чабэ`, `чъыӀэлӀапх` (`17` Faz 9).
  - **`DEFER_POLYSEMOUS_OR_AMBIGUOUS` (`14`):** `гъэтхъын`, `шӀоӀун` (`2` Faz 4); `ашъыу`, `гъэтӀэтӀэн`, `гъэцохъон`, `гъэӀэн`, `тегъэпсыхьагъ`, `хьацэ` (`6` Faz 8); `кӀадзэ`, `нае`, `пыстыкӀын`, `пэдыд`, `пӀоны`, `шхакӀо` (`6` Faz 9).
  - **`DEFER_SINGLE_LETTER` (`2`):** `и` (`ADY 8/8`), `е` (`ADY 7/8`).

---

## 2. Eklenen `12` Doğrulanmış ADY Maddesi (`L-ADY-COV-353` .. `L-ADY-COV-364`)

| Kimlik | Biçim | Küme | POS | `conceptId` | Köken | Türkçe | Kanonik KBD / Kaynak Dayanağı |
|---|---|---|---|---|---|---|---|
| `L-ADY-COV-353` | `хьалы` | `ADY 7/8` | `noun` | `HALAL` | `native` | kama, takoz | `L-HELE` (`хьэлэ`: *Kama, takoz*), Huvaj, Adam |
| `L-ADY-COV-354` | `бэрэчэт` | `ADY 6/8` | `noun` | `ABUNDANCE` | `borrowed` (`ar`) | bereket, bolluk, uğur | `L-BERYCHET` (`берычэт`), Adam, Tharkaho |
| `L-ADY-COV-355` | `лъыкӀотэн` | `ADY 6/8` | `verb` | `ADVANCE` | `native` | ilerlemek, bir miktar öne gitmek | `ADVANCE`, Adam, Tharkaho, Huvaj |
| `L-ADY-COV-356` | `къонцӀэу` | `ADY 6/8` | `adv` | `CROOKED` | `native` | eğik, çarpık, yan yatmış olarak | `CROOKED`, Adam, Tharkaho |
| `L-ADY-COV-357` | `ерагъ` | `ADY 6/8` | `adj` | `HARDLY` | `native` | ağırkanlı, hantal; güç, zayıf | `L-ERAGHEU` / `HARDLY`, Adam, Tharkaho |
| `L-ADY-COV-358` | `итхъыгъ` | `ADY 6/8` | `noun` | `LINE` | `native` | çizik, çizgi, hat | `L-ITKHA` (`итхъа`), Tharkaho |
| `L-ADY-COV-359` | `кӀэлъэныкъу` | `ADY 6/8` | `noun` | `HALF` | `native` | yarım, bir şeyin yarısı | `HALF`, Tharkaho, 1960 |
| `L-ADY-COV-360` | `кӀэщакӀо` | `ADY 6/8` | `noun` | `INITIATOR` | `native` | öncü, başlatıcı, önayak olan; koro başı | `INITIATOR`, Adam, Tharkaho |
| `L-ADY-COV-361` | `щэбзащ` | `ADY 6/8` | `noun` | `ARROW` | `native` | ok (yay oku) | `L-VERIFIED-00087` (`шабзэшэ`), Tharkaho |
| `L-ADY-COV-362` | `къэпы` | `ADY 6/8` | `adj` | `ROTTEN` | `native` | çürük, kof, gevrek | `ROTTEN`, Adam, Tharkaho |
| `L-ADY-COV-363` | `чъыеуз` | `ADY 6/8` | `noun` | `LETHARGY` | `native` | uyku hastalığı, derin hastalık uykusu | `LETHARGY`, Tharkaho, Huvaj |
| `L-ADY-COV-364` | `гъэшъокӀын` | `ADY 6/8` | `verb` | `DRINK` | `native` | içirmek, su vermek, suya kandırmak | `DRINK`, Tharkaho, Huvaj |

Kanonik toplam **`42.157 → 42.169` Lexeme** olmuş; `4.674` Root, `7.952` Family/WordFamily, `371` Morfem ve `L-SHE` karantinası değişmemiştir.

---

## 3. Doğrulama Kapıları (Tümü PASS)

| Kapı | Sonuç |
|---|---|
| `npm run validate:data` | **49/49 PASS** (`42169 lexeme, 4674 root`, `Bos wordFamilyId: 290 <= 3246`, `Bos rootId ham: 290 <= 7070`, `Bos rootId native: 260 <= 5061`) |
| `npx tsc --noEmit` | **0 hata** |
| Hedefli Vitest (`6` dosya) | **6/6 dosya · 61/61 PASS** (`MorphCacheIntegrity` 9/9 + `KavramlarDialectLeak` 10/10 dahil) |
| `npm run test:cert` | **23/23 dosya · 103/103 PASS** |
| `npm run build` | **63/63 PASS** |
