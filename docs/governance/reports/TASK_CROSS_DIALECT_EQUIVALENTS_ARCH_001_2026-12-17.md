# TASK-CROSS-DIALECT-EQUIVALENTS-ARCH-001 — `crossDialectEquivalents` Mimari Değerlendirme ve Entegrasyon Raporu

**Tarih:** 2026-12-17  
**Kapsam:** [lexemes.json](file:///d:/projeler/Cerkesce/public/data/linguistic/lexemes.json) içindeki `16` `crossDialectEquivalents` kaydı  
**Kod Dosyaları:** [dialectVariantsHelper.ts](file:///d:/projeler/Cerkesce/src/lib/linguistic/dialectVariantsHelper.ts), [lexemeIndex.ts](file:///d:/projeler/Cerkesce/src/lib/lexemeIndex.ts), [page.tsx](file:///d:/projeler/Cerkesce/app/kavramlar/page.tsx)

---

## 1. Mimari Ayrım: `dialectVariants` vs `crossDialectEquivalents`

| Alan | Dilbilimsel Rol | Örnek | Dönüştürücüyle İlişkisi |
|---|---|---|---|
| `dialectVariants` | Aynı kökten gelen sesbilgisel/biçimbirimsel eşdeğerler (*cognate*) | `махуэ ↔ мафэ`, `упщӀэ ↔ упчӀэ` | Kural motoru veya `EXACT`/`REV`/Huvaj sözlüğüyle türetilebilir |
| **`crossDialectEquivalents`** | Farklı sözcüksel gövdelere dayanan heteronim çapraz lehçe karşılıkları (*lexical equivalent*) | `уэсчэсей ↔ фыжьыбз`, `кхъухьбэлагъ ↔ къошъобэщ`, `жьэхэпкӀэн ↔ ешъутырын` | Fonetik kuralla üretilemez; sözlüksel kaynak kanıtı gerektirir |

**Mimari Karar:** `crossDialectEquivalents` alanı birinci sınıf şema alanı olarak korunur, fonetik dönüştürücü kurallarına katılmaz ve okuma önceliği katı olarak şu sıraya bağlanır:

`dialectVariants → crossDialectEquivalents → DialectConverter (Fallback)`

---

## 2. Korunan `16` Kayıt Envanteri

| ID | Biçim (Lehçe) | Kavram (`conceptId`) | `crossDialectEquivalents` |
|---|---|---|---|
| `L-ABDZHXELHHE` | абджхэлъхьэ (KBD) | `GLAZIER` | `adyghe: ["пынджырхалъхь"]` |
| `L-GISHEV-061` | пынджырхалъхь (ADY) | `GLAZIER` | `kabardian: ["абджхэлъхьэ"]` |
| `L-WIKT-KBD-29303` | уэсчэсей (KBD) | `WHITE_AS_SNOW` | `adyghe: ["фыжьыбз"]` |
| `L-WIKT-KBD-29628` | бамей (KBD) | `STINK` | `adyghe: ["шъум"]` |
| `L-WIKT-KBD-29777` | зэлъабжьэгъу (KBD) | `HAVING_SAME_ROOT` | `adyghe: ["зэлъэпсэгъу"]` |
| `L-WIKT-KBD-29792` | кхъухьбэлагъ (KBD) | `OAR` | `adyghe: ["къошъобэщ"]` |
| `L-WIKT-KBD-29915` | сэхураныщхьэ (KBD) | `SUNFLOWER_HEAD` | `adyghe: ["семчыкышъхь"]` |
| `L-WIKT-KBD-29968` | хъыданшу (KBD) | `DANDY` | `adyghe: ["шъорышӀ"]` |
| `L-WIKT-KBD-29972` | хыжькуий (KBD) | `STORM_AT_SEA` | `adyghe: ["хыуай"]` |
| `L-WIKT-KBD-30016` | цӀапӀэрылъху (KBD) | `BRAT` | `adyghe: ["цӀэпӀэхэкӀ"]` |
| `L-WIKT-KBD-30117` | шэмэджыщхьэ (KBD) | `SCYTHE_BLADE` | `adyghe: ["щэмэджыц"]` |
| `L-WIKT-KBD-30374` | гъащӀафӀэ (KBD) | `CENTENARIAN` | `adyghe: ["бэгъашӀ"]` |
| `L-WIKT-KBD-30587` | уэсэпсхэмыхьэ (KBD) | `SHIRKER` | `adyghe: ["ӀэпэпцӀый"]` |
| `L-WIKT-KBD-31674` | жьэхэпкӀэн (KBD) | `KICK` | `adyghe: ["ешъутырын"]` |
| `L-WIKT-KBD-35471` | зылъыгъэсын (KBD) | `SNATCH` | `adyghe: ["пхъотэн"]` |
| `L-WIKT-KBD-36352` | къыбгъурылъэдэн (KBD) | `RUN_UP_TO` | `adyghe: ["бгъодэлъэдэн"]` |

---

## 3. Uygulanan Entegrasyon ve Doğrulama

1. `dialectVariantsHelper.ts` içinde `CrossDialectEquivalents` tipi tanımlandı; `resolveDialectVariantDisplay` artık kayıtlı `dialectVariants` sonrası `crossDialectEquivalents` alanını dönüştürücü tahmininden önce değerlendiriyor ve ek karşılıkları `"Sözlüksel Çapraz Lehçe Karşılığı"` etiketiyle koruyor.
2. `lexemeIndex.ts` tip arayüzüne `crossDialectEquivalents` alanı eklendi (`src/domain/linguistic/Lexeme.ts` paralel oturum diff'ine dokunulmadı).
3. `app/kavramlar/page.tsx` projeksiyonunda `dialectVariants` bulunmadığında `crossDialectEquivalents` (`adyghe[0]` / `kabardian[0]`) okunarak mevcut `isVerifiedCrossDialectForm` grafem sızıntısı korumasıyla ADY/KBD sütunlarına yansıtıldı.
4. `dialectConverterAuthority.test.ts` (`16` kayıt invariants + öncelik testi) ve `KavramlarDialectLeak.test.ts` (`WHITE_AS_SNOW` sütun projeksiyon testi) ile regresyon kapsamı eklendi.
