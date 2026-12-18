# TASK-SOURCE-COVERAGE-PHASE8-ADY6-EN-001 — Batı Adıgecesi (ADY 6/8) EN-Kavram Eşleşmeli Kök Söz Varlığı Genişletmesi

- **Tarih:** 2026-12-18
- **Görev ID:** `TASK-SOURCE-COVERAGE-PHASE8-ADY6-EN-001`
- **Başlangıç Referansı:** `aa9fe678` (`41.999` Lexeme)
- **Hedef / Kapsam:** Kalan `201` `ADY 6/8` adayının `en_cid_match` dilimindeki `100` adayın elden doğrulanması ve onaylanan **83** yeni Batı Adıgecesi (`ADY`) çekirdek leksik maddesinin eklenmesi (`L-ADY-COV-195` .. `L-ADY-COV-277`).

## 1. Uygulanan Değişiklikler

- **Uygulama Betiği:** `storage/source_coverage_curation_001/apply_phase8_ady6_en_additions.py` (idempotent)
- **Yedek Dosya:** `storage/source_coverage_curation_001/lexemes_pre_phase8_backup.json`
- **Eklenen Kayıt Sayısı:** **+83** doğrulanmış `ADY` maddesi (`L-ADY-COV-195` .. `L-ADY-COV-277`)
- **Önceki -> Sonraki Kanonik Toplam:** `41.999 -> 42.082` Lexeme (`4.674` Root, `7.952` Family/WF korunmuştur)
- **Morfolojik Önbellek Etkisi:** Tüm 83 yeni kayıt temiz biçimde `rootId` / `wordFamilyId` olmadan (`rootless`) eklenmiştir; `roots.json`, `families.json` ve `word_families.json` üzerinde değişiklik gerekmemiştir (`Bos rootId native: 151 <= 5061`, `Bos wordFamilyId: 170 <= 3246`).

### Kavram Yeniden Atamaları (Eski/Yanıltıcı TR Etiketlerinden Arındırma)

`en_cid_match` adayı olup eski Türkçe kavram etiketleri veya homonim anlamları nedeniyle doğrulanmış aktif kavramlara yönlendirilen 12 kayıt:

- `анай` -> `PLANT_TREE` (`MAPLE` TR etiketi hatası nedeniyle)
- `гъучӀахъу` -> `RASP` (`FILE` "dosya" yerine "törpü, eğe")
- `гъэлэнлэн` -> `LOOSEN` (`FREE` "ücretsiz" yerine "gevşetmek")
- `етӀагъо` -> `CLAY` (`BROWN` yerine "kil, balçık")
- `купэгъу` -> `DRAWBAR` (`POLE` yerine "araba oku")
- `пхъэӀаш` -> `PLOUGH` (`PLOW` yerine kanonik "saban" kavramı)
- `пщэрыхьан` -> `COOK_FOR_SB` (`COOK` "aşçı" yerine fiil)
- `фышъхьэ` -> `GRAIN_EAR` (`EAR` "Kulak" yerine "tahıl başağı")
- `хъэрен` -> `SWING_SEAT` (`SWING` yerine "salıncak")
- `хынакӀу` -> `REAPER` (`HARVESTER` "biçerdöver" yerine "orakçı")
- `хьарыпӀ` -> `FLATBREAD` (`CAKE` yerine "mısır/sac ekmeği")
- `шъхьэтехъу` -> `HEADSCARF` (`NECK` yerine "başörtüsü")

### Kapsam Dışı Bırakılan Adaylar (17 Kayıt — Manuel İnceleme İçin Korundu)

Anlam/POS belirsizliği, kavram uyuşmazlığı veya homonimi nedeniyle bu fazda eklenmeyen `17` aday:
`ашъыу`, `бэрэчэт`, `гъэтӀэтӀэн`, `гъэцохъон`, `гъэӀэн`, `ерагъ`, `итхъыгъ`, `къонцӀэу`, `къэнджал`, `кӀэбзэн`, `кӀэлъэныкъу`, `кӀэщакӀо`, `лъыкӀотэн`, `тегъэпсыхьагъ`, `хьацэ`, `шъоблагъ`, `щэбзащ`.

## 2. Kümülatif İlerleme (Faz 3–8)

- **Faz 3–7 Toplam:** `+277` Lexeme (`41.722 -> 41.999`) + `22` `dialectVariants` zenginleştirmesi
- **Faz 8:** `+83` Lexeme (`41.999 -> 42.082`)
- **Genel Toplam (Faz 3–8):** **+360** doğrulanmış çekirdek Lexeme (`41.722 -> 42.082`) + **22** `dialectVariants` zenginleştirmesi

## 3. Doğrulama Sonuçları

1. `npm run validate:data`: **49/49 PASS** (`42082 lexeme, 4674 root`, `0` önbellek sapması, `0` `ADR-GOV-018` ihlali, `0` yasaklı frekans alanı)
2. `npx tsc --noEmit`: **0 hata**
3. Hedefli Vitest (`MorphCacheIntegrity.test.ts`, `valueObjects.test.ts`, `ConceptExplorerService.test.ts`, `ConceptLetterGraphIntegrity.test.ts`, `DictionaryProvider.test.ts`): **5/5 dosya, 41/41 PASS** (`MorphCacheIntegrity.test.ts` içinde baz sayı `41999 -> 42082` güncellendi)
4. `npm run test:cert`: **23/23 dosya, 103/103 PASS**
5. `npm run build`: **63/63 PASS**
