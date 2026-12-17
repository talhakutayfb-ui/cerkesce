# TASK-G6 — 54 Legacy Concept Sapması Karar Raporu

- **Tarih:** 2026-12-17
- **Görev:** `TASK-G6` (`g2_legacy_concept_drift_54.csv` çözümlemesi)
- **Mod:** `STRICT READ-ONLY` (Kanonik `public/data/linguistic/*` dosyalarına sıfır yazım; otomatik eşitleme yapılmadı)
- **Girdi:** [g2_legacy_concept_drift_54.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g2_legacy_concept_drift_54.csv) (`54` kayıt)
- **Çıktı CSV:** [g6_concept_resolution.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g6_concept_resolution.csv)

## 1. Registry ve Sense Doğrulama Özeti

- **Concept Registry Kontrolü:** Tüm **`54/54`** kaydın güncel `conceptId` değeri [concepts.json](file:///d:/projeler/Cerkesce/public/data/linguistic/concepts.json) içinde **`active`** statüsündedir (`0` yetim/geçersiz kimlik).
- **Sense–Concept Uyumu:** `52` kayıtta `senses[].conceptId` yoktur, `2` kayıtta (`ALIGNED_WITH_CONCEPT_ID`) doğrudan güncel `conceptId` ile uyumludur — **`0` semantik sense çelişkisi** bulunmuştur.
- **Mimari İlke:** Biçim (`Lexeme`) ve anlam (`Concept`) katmanlarının kanonik bağlantısı yalnızca `Lexeme.conceptId` üzerinden korunur; legacy `concept` alanı önceki P0–P2 kürasyonları sırasında güncellenmeden kalan artıktır (`ONE`, `WOMAN`, `HOUSEWIFE`, `SKIN`, `YOU_PLURAL`, `EIGHT`, `COARSE_WOOL_CLOTH` vb.).

## 2. Gerekçeli Karar Dağılımı (`54` Kayıt)

| Karar | Kayıt | Açıklama |
|---|---:|---|
| **`SYNC_LEGACY_TO_CONCEPT_ID`** | **`44`** | Güncel `conceptId` anlamla (`tr`/`en`/`ru`) birebir uyumlu; legacy `concept` yalnızca eski hatalı etiket (`L-TSYDY`, `L-YATESH`, `L-FY`, `L-IY`, `L-FE`, `L-METR`, `L-SHAKEE`, `L-XETEU`, `L-XETYGH`, `L-SHYPSYRANE`, ulus adları `KAZAKH`/`TATAR`/`SWEDISH`/`KYRGYZ` vb.) |
| **`SEMANTIC_REVIEW`** | **`10`** | Legacy etiket (`ONE`/`WOMAN`) kesin yanlış, ancak mevcut `conceptId` kaba üst-kavram veya çok anlamlı geçici atama taşıyor (`concepts.json` içinde daha dar/özgül kavram bulunmadığı için): `L-PRINTSIP` (`LAW` vs `PRINCIPLE`), `L-INSTITUT` (`EDUCATION` vs `INSTITUTE`), `L-VERIFIED-00730` & `L-MINERALNE` (`ORE` vs `MINERAL`), `L-KBD-00637` (`JEALOUSY` + `DILIGENCE` çok anlamlılığı), `L-ODNOTOMNIK` (`BOOK`), `L-KARAKALPAK` / `L-WIKT-KBD-37467` (`къумыкъухэр`) / `L-WIKT-KBD-37473` (`монголхэр`) / `L-WIKT-KBD-37476` (`румынхэр`) (`NATION` kaba üst-kavramı) |
| **Toplam** | **`54`** | **`0` çelişki · `0` kanonik değişiklik** |

## 3. Uygulama Önerisi

Yazma kilidi kalktığında `44` `SYNC_LEGACY_TO_CONCEPT_ID` kaydında legacy `concept` alanı `conceptId` ile eşitlenebilir; `10` `SEMANTIC_REVIEW` kaydında ise kısa vadede `concept`=`conceptId` hizalaması yapılsa bile uzun vadeli ince kavram kimlikleri (`PRINCIPLE`, `INSTITUTE`, `MINERAL`, özgül etnonimler) ayrı yönetişim kararıyla ele alınmalıdır.
