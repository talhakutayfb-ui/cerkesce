# TASK-KESHOKOV-HOMONYM-CURATION-003 — Rapor

**Tarih:** 2026-12-18

**Görev ID:** `TASK-KESHOKOV-HOMONYM-CURATION-003`

**Sorumlu:** Gravity

**Başlangıç Referansı:** `cf1b44667230e5be93b347e77b1ad088f1a4639b` (G18–G20 kapalı)

**Durum:** TAMAMLANDI

---

## 1. İncelenen Kayıt Sayısı

- `366` aday ([g19_decision.csv](file:///d:/projeler/Cerkesce/storage/curation_final_002/g19_decision.csv) içindeki tüm `REVIEW` kayıtları: `277` Romen `I/II`, `41` çoklu katalog, `22` aynı-POS eşyazımlı, `26` diğer belirsizler).
- Çıktı dosyaları: `storage/curation_keshokov_003/keshokov_003_decision.csv` (`366` satır) ve `storage/curation_keshokov_003/keshokov_003_apply_preview.tsv` (`138` önizleme).
- Betik: [curate-keshokov-homonym-003.py](file:///d:/projeler/Cerkesce/scripts/curate-keshokov-homonym-003.py).

## 2. Kaynakla Doğrulanan Düzeltmeler (`138` Lexeme, `+146` yeni `ALMATUS_KESHOKOV` tanımı)

- `6.389 → 6.535` (`182` alt-anlam planlandı, `36` mükerrer alt-anlam atlandı).
- **Alt Dağılım:**
  - `APPLY_ROMAN_KBD_OVERLAP` (`126`): Romen `I/II` bölümlerinden yalnızca birinde mevcut Kabardeyce `explanations` ile `>= 2` içerik kök-gövde örtüşmesi ve POS uyumu bulunup diğer tüm bölümlerde örtüşme = `0` olan kayıtlar.
  - `APPLY_MULTI_ENTRY_KBD_OVERLAP` (`7`): Çoklu katalog maddeleri arasında yalnızca tek maddede `>= 2` Kabardeyce kök-gövde örtüşmesi bulunan kayıtlar (`L-KBD-01068`, `L-EGHEZYXYGHUE`, `L-KBD-01192`, `L-PSEUN`, `L-TOK`, `L-THEMSHCH-YGHUNYBE`, `L-COLOR-BLACK`).
  - `APPLY_SIBLING_UNIQUE_OVERLAP` (`5`): Aynı yazılışlı eşyazım grubunda birincil anlam (`senses[0]`) üzerinden yalnızca tek kardeşle `>= 2` kök-gövde örtüşmesi sağlayanlar (`L-DAMYGHE`, `L-DUNEY`, `L-KEARU`, `L-LHABZHE`, `L-SHHYEPS`).
- **Güvenlik & Palochka:** Tüm `138` aday `--apply` öncesi önizleme tablosundan satır satır doğrulandı; eklenen tanımlarda `U+04CF = 0` (`U+04C0` uyumlu), `L-SHE` karantinası korundu, mükerrer = `0`.

## 3. Korunan Kayıtlar (`5 KEEP`, `223 REVIEW`)

- `5 KEEP` (`KEEP_REJECT_OTHER_SENSE_HOMONYM`): Eşyazımlı kardeş grubunda diğer anlamlı kardeşe (`L-DAMYGHE-2`, `L-DUNEY-2`, `L-KEARU-2`, `L-LHABZHE-2`, `L-SHHYEPS` kardeşi) tekil Keşokov tanımı aktarılmadı.
- `223 REVIEW`: Örtüşme kanıtı `< 2` veya birden fazla bölümle örtüşen `151` Romen `I/II`, `34` çoklu katalog, `12` aynı-POS eşyazımlı, `26` diğer belirsizler.
- Böylece genel kalan `REVIEW` kuyruğu `1.070 → 927` kayda indi (`223` G19/Keshokov-003 + `656` `literalMeaning` + `40` `G7` + `2` `G5` + `6` `G18`).

## 4. Doğrulamalar, Bellek ve Teslimat

- **`npm run validate:data`:** **49/49 PASS** (`0` yasaklı frekans alanı, `0` ADR-GOV-018 ihlali)
- **`npx tsc --noEmit`:** **0 hata**
- **Hedefli Vitest (`8` dosya):** **8/8 dosya, 64/64 PASS**
- **`npm run build`:** **63/63 PASS**
- **Değişmezler:** `41.722` Lexeme, `4.674` Root, `7.952` WordFamily, `6.535` Keşokov tanımı, `L-SHE` korundu, tek satır kompakt UTF-8.
- **Yedek:** `storage/curation_keshokov_003/backups/lexemes_pre_kesh003_20261218T021223Z.json` (gitignored).
- **Bellek:** Sistem `%50.1`, Antigravity `1.13 GB` (`0` uyarı/durdurma).
- **RECAP & KARAR:** `366` belirsiz Keşokov adayından kaynak/semantik örtüşmesi kesinleşen `138` kayda `+146` yeni Kabardeyce tanım sıfır false-positive ile eklendi; `TASK-KESHOKOV-HOMONYM-CURATION-003` **TAMAMLANDI / KAPATILDI**.
