# TASK-CONCEPT-SEMANTIC-CURATION-005 Raporu

**Tarih:** 2026-12-18
**Başlangıç Referansı:** `f4e7e274` (`HEAD = origin/main`)
**Kapsam:** `USELESS` (14), `HYPOCRISY` (5), `WINDING` (7), `TAME` (4) — toplam 30 Lexeme denetlendi, 15 kayıt kaynak kanıtıyla düzeltildi.

## Bağlam Notu

- `TASK-DIALECT-VARIANT-CONFLICT-RESOLUTION-004` zaten `f4e7e274` commit'iyle tamamlanmış, doğrulanmış ve GitHub'a gönderilmişti (98 kaynaklı düzeltme, 237 `REVIEW`, tüm kapılar PASS). Yeniden açılmadı.
- Baş Mimar emri doğrultusunda bir sonraki adım olan `USELESS / HYPOCRISY / WINDING / TAME` semantik kürasyonu yürütüldü.

## Uygulanan 15 Düzeltme (Önce / Sonra)

### 1. `USELESS` (14 üyeden 9 düzeltme)

| ID | Biçim | Önce | Sonra | Kaynak / Gerekçe |
|---|---|---|---|---|
| `L-MYSHCHHEPE` | мыщхьэпэ | `tr`: `FASAFISO`; `en`: yinelenmiş `worthless`; `ru`: KBD cümle sızıntısı (`/ Хъер, сэбэп...`) | `tr`: `işe yaramaz, faydasız, değersiz`; `en`: `worthless, useless`; `ru`: `негодный, бесполезный, никчёмный` | `36.Kbd-Rus-Aciklamali-LSD.json` |
| `L-PK-ENCH` | пкӀэнчъ | `ru`: `ая; ерунда; пкӀэнчъ; напрасный` | `ru`: `напрасный, ненужный, бесполезный, пустой` | `0.Ady-Ady_AIG.json`, `33.Ady-Rus-1960.json` |
| `L-PK-ENCHE` | пкӀэнчъэ | `ru`: `ая; ненужный; пкӀэнчъэ; чепуха`; `senses[0].en`: `beyhude; havaciva; fasa; haybe`; `dv.kabardian`: `пкӀэнжэ` | `ru`: `напрасный, ненужный, бесполезный, пустой`; `senses[0].en`: `useless; vain; futile; nonsense`; `dv.kabardian`: `пщӀэншэ` | `8.Ady-Tur_Huvaj.json`, `28.Tur-Ady_Huvaj.json` |
| `L-XUEMYSEBEP` | хуэмысэбэп | `dv.adyghe`: `шъомысэбэп` | Bozuk sentetik `dv.adyghe` kaldırıldı; `dv.kabardian` korundu | Geçersiz `хуэ- → шъо-` kural hatası |
| `L-XUEMYSEBEPYZH` | хуэмысэбэпыж | `dv.adyghe`: `шъомысэбэпыж` | Bozuk sentetik `dv.adyghe` kaldırıldı; `dv.kabardian` korundu | Geçersiz `хуэ- → шъо-` kural hatası |
| `L-KHERYNSHE` | хъерыншэ | `etymologyType`: `native` | `etymologyType`: `derived` | Ödünç `хъер` (`L-KHER`) + yerli `-ыншэ` |
| `L-F1YGENSHE` | фӀыгъэншэ | `senses[0].tr`: `yararsiz`, `en`/`ru` eksik | `senses[0].tr`: `yararsız`; `en`/`ru` eşitlendi | `translations` senkronu |
| `L-WIKT-KBD-28392` | мыпщхьэпэ | `senses[0].tr` eksik | `senses[0].tr`: `faydasız, işe yaramaz` | `meaning` / `translations.tr` senkronu |
| `L-WIKT-KBD-29305` | фейдэншэ | `senses[0].tr` eksik | `senses[0].tr`: `kârsız, verimsiz, faydasız` | `meaning` / `translations.tr` senkronu |

### 2. `HYPOCRISY` (5 üyeden 1 düzeltme)

| ID | Biçim | Önce | Sonra | Kaynak / Gerekçe |
|---|---|---|---|---|
| `L-AUTO-01062` | фитӀнагъэ | `ru`: `; фитӀнагъэр - хьэл мыхъумыщӀэщ` cümle sızıntısı; `senses[0].en`: `hypocricy` + örnek; `tr`: `mürailik`; `dv`: `фитӀнагъ(э)` | `ru`: `двурушничество, лицемерие`; `senses[0].en`: `double-dealing, hypocrisy`; `tr`: `mürailik, ikiyüzlülük`; `dv`: `фитӀнагъэ` | `36.Kbd-Rus-Aciklamali-LSD.json` |

### 3. `WINDING` (7 üyeden 4 düzeltme)

| ID | Biçim | Önce | Sonra | Kaynak / Gerekçe |
|---|---|---|---|---|
| `L-ZYKEEZYGHESH` | зыкъэзыгъэш | `pos` / `partOfSpeech`: `noun` | `pos` / `partOfSpeech`: `adj` | Sıfat/ortaç anlamı (`kıvrımlı, dolambaçlı`) |
| `L-WIKT-KBD-28522` | къэшэнашэ | `pos` / `partOfSpeech`: `noun`; `senses[0].tr` eksik | `pos` / `partOfSpeech`: `adj`; `senses[0].tr`: `dolambaçlı, kıvrımlı, zikzaklı` | `36.Kbd-Rus-Aciklamali-LSD.json` (`нэшэкъашэ` `adj` paraleli) |
| `L-KBDNEW-40918` | къешэкӀа | `senses[0].ru`: `""`; `senses[0].ar`: `""` | `senses[0].ru`: `петляющий`; `senses[0].ar`: `متعرّجٌ، ملتٍوٍ` | `translations` senkronu |
| `L-AUTO-00653` | зэкӀуэцӀрыт | `translations.ru`: `зэкӀуэцӀрыт: см.`; `senses[0].ru`: `см. псалъафэ зэпыщӀахэр.` | `ru`: `проходной, внутренний, смежный (о комнатах — анфилада); запутанный, сложный` | `36.Kbd-Rus-Aciklamali-LSD.json` (`пэш зэкӀуэцӀрыт`), `28.Tur-Ady_Huvaj.json` |

### 4. `TAME → DOCILE` (4 üyeden 1 düzeltme)

| ID | Biçim | Önce | Sonra | Kaynak / Gerekçe |
|---|---|---|---|---|
| `L-GHESEGHUAF-E` | гъэсэгъуафӀэ | `conceptId` / `concept` / `conceptNorm`: `TAME` | `DOCILE` (`TAME` yalnızca fiillerle kaldı) | `L-KBD-00738` (`гъэдэӀуэгъуафӀэ`, `adj`) ile aynı sıfat kavramı |

## Morfolojik Önbellek Senkronizasyonu

- `npx tsx scripts/sync-morphology-caches.ts --apply --step=all`: `families.json` (1), `word_families.json` (1), `roots.json` (1) kayıt güncellendi (`conceptIdsFixed: 1`, `forbiddenFrequencyFieldsRemaining: 0`).
- Toplam sayılar değişmedi: **42.157 Lexeme**, **4.674 Root**, **7.952 Family/WordFamily**.

## Doğrulama Kapıları

- `npm run validate:data`: **49/49 PASS** (`TUM KONTROLLER GECTI`, `0` hata)
- `npx tsc --noEmit`: **0 hata**
- Hedefli Vitest (6 dosya): **6/6 dosya, 56/56 test PASS**
- `npm run test:cert`: **23/23 dosya, 103/103 PASS**
- `npm run build`: **63/63 PASS**
