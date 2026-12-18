# TASK-SOURCE-METADATA-AND-DOC-LINKS-012 — Kaynak Metadata ve 6 Kırık Dokümantasyon Bağlantısı

**Tarih:** 2026-12-18
**Başlangıç Commit'i:** `15f17932d1f50b083d8b17791e1fec3d9ee9d5e9`
**Kapsam:** Kanonik sözlük verilerine (`public/data/linguistic/*.json`) dokunmadan sözlük kaynak metadata dosyalarının hizalanması ve `docs/` altındaki `6` kırık `quarantine/` bağlantısının giderilmesi.

---

## 1. Kaynak Metadata Düzeltmeleri

1. **`public/data/dictionaries.json`:**
   - `17.Kbd-En_Amjad.json`: `"Camuha) (1997)"` → `shortLabel: "Amcad Camuha (1997)"`, `shortLabelKiril: "Jaimoukha (1997)"`.
   - Aynı parantez-bölme hatasına sahip diğer `5` kayıt düzeltildi (`0.Ady-Ady_AIG.json` → `AIG (2006)`, `4.Ady-En_Adam.json` → `Shagash (2020)`, `6.Ady-Rus_Sherdjes.json` → `Çerkes (1994)`, `7.Ady-Rus_Tharkaho.json` → `Tharkaho (1991)`, `33.Ady-Rus-1960.json` → `Şıgaje (1960)`).
   - `1.Ady-Ady_AP.json` (`DOGU / kbd → ru`): tarihsel dosya adına rağmen Kabardeyce–Rusça (Apaşev 2008) kaynak olduğunu ve ADY kanıtı olarak kullanılmayacağını açıklayan `note` alanı eklendi.
2. **`src/data/dictionaries.json`:**
   - `1.Ady-Ady_AP.json`: aynı açık `note` alanı eklendi.
   - `30.Ady-Rus_ThreeVolumes.json`: `"Tharkaho, (2011)"` → `"Tharkaho (2011)"`.
3. **`src/constants/dictionarySources.ts`:**
   - `1.Ady-Ady_AP.json`: `title: "Adıgece-Rusça Sözlük", dialect: "western", sourceLanguage: "ady"` → `title: "Kabardeyce-Rusça Sözlük (Apaşev, 2008)", dialect: "KBD", sourceLanguage: "kbd"`.

---

## 2. Giderilen `6` Kırık `quarantine/` Bağlantısı

Altı hedef dosya `.gitignore` (`quarantine/`) altındaki 2026-12-04 tarihli geçici yerel önizleme artefaktları olduğu için diskte ve Git geçmişinde bulunmamaktaydı; kalıcı sayısal özetler ve kapanış raporları bağlandı:

| Dosya | Kırık Bağlantı Sayısı | Çözüm |
|---|---:|---|
| `docs/architecture/adr/ADR-GOV-017-HISTORICAL_BORROWING_STRATIFICATION.md` | 2 (`integration-period-audit.csv`, `integration_period_audit_summary.md`) | Geçici yerel yol satır içi kod olarak işaretlendi ve `MIMAR_DURUM_RAPORU_2026-12-04.md` göreli bağlantısına yönlendirildi |
| `docs/governance/reports/MIMAR_DURUM_RAPORU_2026-12-04.md` | 4 (`faz2_p0_p1_drift_onizleme.md`, `faz2_p2_borrowed_onizleme.md`, `faz2_p3_gray_zone_onizleme.md`, `faz2_adim70_grup4_6_onizleme.md`) | Tarihsel yerel önizleme yolları satır içi kod olarak işaretlendi, kalıcı `MIMAR_DURUM_RAPORU_2026-12-05_P4_P6_KAPANIS.md` göreli bağlantısına yönlendirildi ve `1.Ady-Ady_AP.json` metadata hizalama notu güncellendi |

---

## 3. Doğrulama Kapıları (Tümü PASS)

| Kapı | Sonuç |
|---|---|
| `npx tsc --noEmit` | **0 hata** |
| Hedefli Vitest (`3` dosya: `SourceMetadataAndDocLinks`, `CorpusExplorerService`, `MorphCacheIntegrity`) | **3/3 dosya · 16/16 PASS** |
| `npm run validate:data` | **49/49 PASS** |
| `npm run build` | **63/63 PASS** |
