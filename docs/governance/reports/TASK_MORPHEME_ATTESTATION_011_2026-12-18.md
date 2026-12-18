# TASK-MORPHEME-ATTESTATION-011 — `L-PYRY`, `L-IRE`, `L-IRI` Kaynak Tanıklığı ve Alan Temizliği

**Tarih:** 2026-12-18
**Başlangıç Commit'i:** `0565304258a755b32a38831010a2ec3d283a569f`
**Kapsam:** Yalnızca 3 KBD fiil/emir öneki kaydının (`L-PYRY`, `L-IRE`, `L-IRI`) yerel kaynak sözlüklerle tanıklanması ve alan hatalarının giderilmesi.

---

## 1. Kaynak Tanıklığı Bulguları

Yerel `public/data/*.json` sözlük envanteri tarandı:

1. **`L-PYRY` (`пыры-`, KBD, `prefix`):**
   - `5.Ady-Rus_Qarden.json` (B. M. Kardanov 1957): *«глагольная приставка, обозначает действие перемещения через предмет, находящийся на сравнительно небольшой высоте; напр.: бжыхьым пырыплъын смотреть через забор»*.
   - `17.Kbd-En_Amjad.json` (Amjad Jaimoukha 1997): *«(verbal prefix) designates action of transference over object that is of comparatively small height; ex.: бжыхьым пырыплъын: to look over the fence.»*.
   - ADY sözlüklerinde (`0`, `3`, `4`, `7`, `8`, `30`, `33`) bağımsız `пыры-` önek madde başı bulunmadı (yalnızca ortak `зэпыры-` türevleri vardır). Sentetik `"adyghe": "пыры-"` kaldırıldı.
2. **`L-IRE` (`ире-`, KBD, `prefix`):**
   - `19.Kbd-Ru-2-Jonty.json` / `20.Kbd-Ru-Jonty.json` (Jonty Yamisha): `ире-` → `пусть`.
   - `14.Kbd-En-2-Jonty.json` / `15.Kbd-En-Jonty.json` (Jonty Yamisha): `ире-` → `let`.
   - Kanonik KBD türev örneği: `L-IREKHU` (`ирехъу` — eyvallah). ADY sözlüklerinde bağımsız `ире-` madde başı yoktur (yalnızca `ирех)`/çekim artığı dışı bağımsız önek yok). Sentetik `"adyghe": "ире-"` kaldırıldı ve `senses[0].tr` üzerindeki `"let"` sızıntısı `"bırak, varsın, olsun (emir/istek öneki)"` olarak düzeltildi.
3. **`L-IRI` (`ири-`, KBD, `prefix`):**
   - `5.Ady-Rus_Qarden.json` (Kardanov 1957): *«глагольная приставка, обозначает движение по поверхности чего-л.; обычно передаётся предлогами по (чему-л.), на (чём-л.); напр.: лъагъуэм ирикӀуэн идти по тропинке»*.
   - `17.Kbd-En_Amjad.json` (Amjad Jaimoukha 1997): *«~ (verbal prefix) designates motion on, or along, surface; ex.: лъагъуэм ирикӀуэн: to follow the path.»*.
   - `15.Kbd-En-Jonty.json` / `20.Kbd-Ru-Jonty.json` (Jonty Yamisha): `ири-` → `along` / `по`.
   - `36.Kbd-Rus-Aciklamali-LSD.json`: `ирикӀуэн` (*идти по чему-л.*).
   - `en`, `translations.en`, `senses[0].en` üzerindeki `"preposition Definitions: 1. along"` HTML kazıma artığı temizlendi ve sentetik `"adyghe": "ири-"` kaldırıldı.

---

## 2. Öncesi / Sonrası Değişiklik Özeti

| Kayıt | `sources` (Öncesi → Sonrası) | Diğer Düzeltilen Alanlar | Korunan Alanlar |
|---|---|---|---|
| `L-PYRY` (`пыры-`) | `yok` → `["Kardanov (1957)", "17.Kbd-En_Amjad.json"]` | `en`/`ru` + `translations` + `senses[0]` kaynakla zenginleştirildi; `dialectVariants.adyghe` silindi; `posConflict*` kaldırıldı | `KBD`, `prefix`, `R-PYRY`, `WF-PYRY`, `VERBAL_PREFIX` |
| `L-IRE` (`ире-`) | `yok` → `["Jonty Yamisha", "19.Kbd-Ru-2-Jonty.json", "14.Kbd-En-2-Jonty.json"]` | `senses[0].tr: "let"` → `"bırak, varsın, olsun (emir/istek öneki)"`; `examples: ["ирехъу"]`; `dialectVariants.adyghe` silindi; `posConflict*` kaldırıldı | `KBD`, `prefix`, `R-IRE`, `WF-IRE`, `LET` |
| `L-IRI` (`ири-`) | `yok` → `["Kardanov (1957)", "17.Kbd-En_Amjad.json", "20.Kbd-Ru-Jonty.json"]` | `en`/`translations.en`/`senses[0].en` `"preposition Definitions: 1. along"` → `"along, on (verbal prefix designating motion along a surface)"`; `ru` zenginleştirildi; `dialectVariants.adyghe` silindi; `posConflict*` kaldırıldı | `KBD`, `prefix`, `R-IRI`, `WF-IRI`, `ALONG` |

Kanonik sayılar korundu: **`42.157` Lexeme · `4.674` Root · `7.952` Family/WordFamily · `371` Morfem**.

---

## 3. Doğrulama Kapıları (Tümü PASS)

| Kapı | Sonuç |
|---|---|
| `npm run validate:data` | **49/49 PASS** |
| `npx tsc --noEmit` | **0 hata** |
| Hedefli Vitest (`6` dosya) | **6/6 dosya · 60/60 PASS** (`MorphCacheIntegrity` 8/8 dahil) |
| `npm run test:cert` | **23/23 dosya · 103/103 PASS** |
| `npm run build` | **63/63 PASS** |
