# TASK-SOURCE-COVERAGE-PHASE9-ADY6-REMAINING-001 — Batı Adıgecesi (ADY 6/8) Kalan Çekirdek ve Kültürel Söz Varlığı Genişletmesi

- **Tarih:** 2026-12-18
- **Görev ID:** `TASK-SOURCE-COVERAGE-PHASE9-ADY6-REMAINING-001`
- **Başlangıç Referansı:** `20100910` (`42.082` Lexeme)
- **Hedef / Kapsam:** Kalan `101` eşleşmesiz `ADY 6/8` adayının elden değerlendirilmesi ve aktif kavram karşılığı kesin doğrulanan **75** Batı Adıgecesi (`ADY`) çekirdek/kültürel leksik maddesinin eklenmesi (`L-ADY-COV-278` .. `L-ADY-COV-352`).

## 1. Uygulanan Değişiklikler

- **Uygulama Betiği:** `storage/source_coverage_curation_001/apply_phase9_ady6_remaining_additions.py` (idempotent)
- **Yedek Dosya:** `storage/source_coverage_curation_001/lexemes_pre_phase9_backup.json`
- **Eklenen Kayıt Sayısı:** **+75** doğrulanmış `ADY` maddesi (`L-ADY-COV-278` .. `L-ADY-COV-352`)
- **Önceki -> Sonraki Kanonik Toplam:** `42.082 -> 42.157` Lexeme (`4.674` Root, `7.952` Family/WF korunmuştur)
- **Morfolojik Önbellek Etkisi:** Tüm 75 yeni kayıt `rootId` / `wordFamilyId` olmadan (`rootless`) eklenmiştir; `roots.json`, `families.json` ve `word_families.json` üzerinde değişiklik gerekmemiştir (`Bos rootId native: 224 <= 5061`, `Bos wordFamilyId: 245 <= 3246`).

### Kültürel ve Çekirdek Kazanımdan Örnekler

- Etnonim, folklor, mutfak ve geleneksel yaşam: `бжъэдыгъу` (`BZHEDUG`), `щыпсы` (`SAUCE`), `нэгъучӀыц` (`STEPPE_HAG`), `жьышъхьал` (`MILL`), `жъоныгъуакӀ` (`MAY`), `кӀэнкӀэжъапхъ` (`OMELETTE`), `тхъужъожьыгъ` (`YAG`), `хьалыгъугъажъ` (`BREAD_MAKER`), `чэмэщ` (`COWSHED`), `шъоущыгъулъ` (`SUGAR_BOWL`), `пщыгъо` (`PRINCIPALITY`).
- Zaman, mekân, anatomi ve doğa çekirdek söz varlığı: `тыгъоснахьып` (`DAY_BEFORE_YESTERDAY`), `гупч` (`CENTER`), `сэмэгубгъу` (`LEFT`), `блыгучӀ` (`ARMPIT`), `блэбгъу` (`SHOULDER_BLADE`), `жэкӀэпэпкъ` (`CHIN`), `чӀыбжь` (`BUMBLEBEE`), `хыбзыу` (`SEAGULL`), `хыкъу` (`DOLPHIN`), `пцэфы` (`TROUT`).

### Kapsam Dışı Korunan Adaylar (26 Kayıt — Zorlama Kavram Ataması Yapılmadı)

Aktif kavram listesinde birebir anlam karşılığı bulunmayan veya çok anlamlı/bağlam bağımlı olduğu için bilinçli olarak bekletilen `26` aday:
`бгъотэрым`, `бжыхьас`, `бжьыныфщыгъу`, `гъэшъокӀын`, `гъэшӀыкӀэен`, `зэфы`, `къощыр`, `къэбыкӀэ`, `къэпы`, `кӀадзэ`, `кӀысыжь`, `лэучэцӀ`, `мэшӀохь`, `нае`, `оял`, `псыгуӀан`, `псынэкъуау`, `пыстыкӀын`, `пэдыд`, `пӀоны`, `тхьакӀумакӀ`, `цэкъал`, `чабэ`, `чъыеуз`, `чъыӀэлӀапх`, `шхакӀо`.

## 2. Kümülatif İlerleme (Faz 3–9)

Bu teslimatla birlikte **`ADY 8/8`, `ADY 7/8` ve `ADY 6/8`** yüksek güvenilirlikli çok-kaynaklı Batı Adıgecesi dalgası tamamlanmıştır:

- **Faz 3–8 Toplam:** `+360` Lexeme (`41.722 -> 42.082`) + `22` `dialectVariants` zenginleştirmesi
- **Faz 9:** `+75` Lexeme (`42.082 -> 42.157`)
- **Genel Toplam (Faz 3–9):** **+435** doğrulanmış çekirdek/kültürel Lexeme (`41.722 -> 42.157`) + **22** `dialectVariants` zenginleştirmesi

## 3. Doğrulama Sonuçları

1. `npm run validate:data`: **49/49 PASS** (`42157 lexeme, 4674 root`, `0` önbellek sapması, `0` `ADR-GOV-018` ihlali, `0` yasaklı frekans alanı)
2. `npx tsc --noEmit`: **0 hata**
3. Hedefli Vitest (`MorphCacheIntegrity.test.ts`, `valueObjects.test.ts`, `ConceptExplorerService.test.ts`, `ConceptLetterGraphIntegrity.test.ts`, `DictionaryProvider.test.ts`): **5/5 dosya, 41/41 PASS** (`MorphCacheIntegrity.test.ts` içinde baz sayı `42082 -> 42157` güncellendi)
4. `npm run test:cert`: **23/23 dosya, 103/103 PASS**
5. `npm run build`: **63/63 PASS**
