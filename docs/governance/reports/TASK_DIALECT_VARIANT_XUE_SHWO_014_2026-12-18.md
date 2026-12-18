# TASK-DIALECT-VARIANT-XUE-SHWO-014 — `57` `хуэ-→шъо-` + `2` `эу→ао` + Tekil Alan Temizliği ve Kök Geçici Arşivleme

**Tarih:** 2026-12-18
**Başlangıç Commit'i:** `4eca6b4b5471cb895c26a39cb7cc3cbd93a6e203`
**Kapsam:** Kökteki `19` geçici/izlenmeyen dosyanın silinmeden `.gitignore` altındaki `storage/_temp_archive_2026-12-18/` dizinine taşınması ve `public/data/linguistic/lexemes.json` üzerinde **`61`** doğrulanmış kaydın güncellenmesi.

---

## 1. Kök Geçici Dosya Arşivlemesi (`19` Dosya)

Hiçbir dosya silinmeden `storage/_temp_archive_2026-12-18/` dizinine taşındı:
- `-Pattern`, `dosya_yolu.json`, `silinecekler.json`
- `16` adet `ipa_*.json` dosyası (`ipa_ce_den.json`, `ipa_diger_25.json`, `ipa_diger_25_ce.json`, `ipa_gishev_sayisal_1.json`, `ipa_ilk10.json`, `ipa_sonraki10.json`, `ipa_supheli.json`, `ipa_temiz.json`, `ipa_trden.json`, `ipa_trden_50.json`, `ipa_trden_50_2.json`, `ipa_trden_50_3.json`, `ipa_trden_50_4.json`, `ipa_trden_50_5.json`, `ipa_tumu.json`, `ipa_wiki_kalan.json`)

---

## 2. `61` Kayıtlık Hedefli `lexemes.json` Güncellemesi

- **Uygulama Betiği:** `storage/dialect_variant_xue_shwo_014/apply_xue_shwo_014.py`
- **Yedek:** `storage/dialect_variant_xue_shwo_014/backup_4eca6b4b/lexemes.json`

| Grup | Kayıt | Yapılan İşlem | Doğrulanan Örnekler |
|---|---:|---|---|
| **Grup A (`хуэ- → шъо-`)** | **57** | KBD benefaktif ön eki `хуэ-`'yi mekanik olarak `шъо-` yapan tüm sentetik `dialectVariants.adyghe` değerleri kaldırıldı (`kabardian` ve `adygheAlt` korundu) | `L-XUE-KBD`, `L-XUE-UXUESHCH-E`, `L-XUEXUEBEN`, `L-VERIFIED-00248`, `L-KBD-04679` |
| **Grup B (`эу → ао`)** | **2** | Sentetik `эу → ао` kalıntısı `dialectVariants.adyghe` değerleri temizlendi | `L-EUELHAUE` (`Ӏаолъау` silindi; `adygheAlt: ["куохьау", "фэжъу"]` korundu), `L-ZYGEKHEULEIN` (`зыгъэхьаолыен` silindi) |
| **Grup C (Tekil Alanlar)** | **2** | Kaynak/şema uyumu sağlandı | `L-KEEGHESEBEPYN` (`tr` ve `senses[0].tr`: `"sömürmek"` → `"kullanmak, yararlanmak"`); `L-TEME` (tanıksız `dialectVariants.adyghe: "-тэмэ"` silindi) |
| **Toplam** | **61** | `42.169` Lexeme · `4.674` Root · `7.952` Family/WF · `371` Morfem korundu | `L-WIKT-KBD-31079` (*Акъ. З.*) zaten temiz olduğu için dokunulmadı |

---

## 3. Doğrulama Kapıları (Tümü PASS)

| Kapı | Sonuç |
|---|---|
| `npm run validate:data` | **49/49 PASS** (`42169 lexeme, 4674 root`, `Bos wordFamilyId: 290 <= 3246`, `Bos rootId ham: 290 <= 7070`, `Bos rootId native: 260 <= 5061`) |
| `npx tsc --noEmit` | **0 hata** |
| Hedefli Vitest (`6` dosya) | **6/6 dosya · 62/62 PASS** (`KavramlarDialectLeak` 11/11 — Test #11 dahil) |
| `npm run test:cert` | **23/23 dosya · 103/103 PASS** |
| `npm run build` | **63/63 PASS** |
