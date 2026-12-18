# TASK-SEBEP-CURATION-015 — `сэбэп` Ailesi Kaynaklı Kürasyonu

**Tarih:** 2026-12-18
**Başlangıç Commit'i:** `b4972e873da7aab47ce93cc46996af101a474fec`
**Kapsam:** Baş Mimar tarafından onaylanan SEBEP kürasyonu (`6` kayıt). *(Not: `57 хуэ-→шъо-` + `2 эу→ао` + `L-KEEGHESEBEPYN` `tr` temizliği önceki `b4972e87` commit'inde zaten kapatıldığı için yeniden açılmamıştır.)*

---

## 1. Kaynaklı Değişiklikler (`6` Kayıt)

- **Uygulama Betiği:** `storage/sebep_curation_015/apply_sebep_curation_015.py`
- **Yedek:** `storage/sebep_curation_015/backup_b4972e87/lexemes.json`
- **Apaşev / LSD Tek-Kaynak Kuralı:** `1.Ady-Ady_AP.json` ve `36.Kbd-Rus-Aciklamali-LSD.json` aynı metin tabanını paylaştığından yalnızca tek kanonik kaynak (`"Apaşev (2008)"`) eklendi.
- **`COMMON` Koruması:** `R-SEB` altındaki tüm `7` `COMMON` kaydın (`L-SEBEP`, `L-KEEGHESEBEPYN`, `L-KEEGHESEBEPYNYGHE`, `L-VERIFIED-02040`, `L-VERIFIED-02083`, `L-VERIFIED-02178`, `L-AUTO-01566`) lehçesi korundu.

| Kayıt | Biçim | Yapılan Güncelleme | Dayanak |
|---|---|---|---|
| `L-SEBEP` | `сэбэп` | Sıfat/niteleyici kullanım için Sense 2 eklendi (`useful, helpful, beneficial (attributive)`); `sources` (`Apaşev (2008)`, `Kardanov (1957)`, `17.Kbd-En_Amjad.json`) ve sıfat kullanım örneği (`"Фи чэнджэщыр сэбэп хъуащ."`) eklendi | Kardanov (1957), Jaimoukha (1997) *"2. attr useful, helpful"*, Jonty |
| `L-WIKT-KBD-31079` | `гъэсэбэпын` | `sources` listesine `"Apaşev (2008)"` eklendi; eksik `senses[0].tr` (`"faydalı işle uğraştırmak"`) tamamlandı (Apaşev *Акъ. З.* örneği mevcut) | `1.Ady-Ady_AP.json` / LSD |
| `L-WIKT-KBD-28173` | `сэбэпагъ` | `sources` (`Apaşev (2008)`, `Kardanov (1957)`, `17.Kbd-En_Amjad.json`) ve kaynak yönlendirme notu (`см. сэбэпыныгъэ` / `см. сэбэпыгъэ`) eklendi | Apaşev, Kardanov, Amjad |
| `L-WIKT-KBD-28174` | `сэбэпыгъэ` | `sources` (`Apaşev (2008)`, `Kardanov (1957)`, `17.Kbd-En_Amjad.json`) ve yönlendirme notu (`см. сэбэпыныгъэ` / `see сэбэпагъ`) eklendi | Apaşev, Kardanov, Amjad |
| `L-KEEGHESEBEPYN` | `къэгъэсэбэпын` | `tr` / `senses[0].tr` (`"kullanmak, yararlanmak"`) doğrulandı; `sources` (`Apaşev (2008)`, `Kardanov (1957)`, `17.Kbd-En_Amjad.json`) eklendi | Keşokov + Apaşev + Kardanov + Amjad |
| `L-KEEGHESEBEPK-ERE` | `къэгъэсэбэпкӀэрэ` | `pos`/`partOfSpeech`: `noun → adj`; `senses[0].tr`: `"through"` → `"baştan başa, doğrudan, aracılığıyla"`; tanıksız `dialectVariants.adyghe` silindi; `sources` (`Jonty Yamisha`, `19.Kbd-Ru-2-Jonty.json`, `14.Kbd-En-2-Jonty.json`) eklendi | Yalnızca Jonty (14/15/19/20) `adjective: сквозной/through`; Apaşev/LSD madde başı yok |

Kanonik sayılar değişmedi: **`42.169` Lexeme · `4.674` Root · `7.952` Family/WordFamily · `371` Morfem**.

---

## 2. Doğrulama Kapıları (Tümü PASS)

| Kapı | Sonuç |
|---|---|
| `npm run validate:data` | **49/49 PASS** |
| `npx tsc --noEmit` | **0 hata** |
| Hedefli Vitest (`6` dosya) | **6/6 dosya · 63/63 PASS** (`MorphCacheIntegrity` 10/10 — Test #10 dahil) |
| `npm run test:cert` | **23/23 dosya · 103/103 PASS** |
| `npm run build` | **63/63 PASS** |
