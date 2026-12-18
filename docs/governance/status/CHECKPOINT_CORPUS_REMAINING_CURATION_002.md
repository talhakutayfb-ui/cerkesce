# CHECKPOINT — TASK-CORPUS-REMAINING-CURATION-002

**Tarih:** 2026-12-18

**Görev:** `TASK-CORPUS-REMAINING-CURATION-002` (`G18 → G19 → G20`)

**Başlangıç Commit'i:** `8bd82d954769c76919e8aa9274c7fd764389c054`

## Güncel Durum

| Paket | Durum | İncelenen | Uygulanan | Korunan | Commit SHA |
|---|---|---:|---:|---:|---|
| **G18** | **TAMAMLANDI** | `10` | `3` | `7` (`1 KEEP`, `6 REVIEW`) | `b4022b30e67ff64e21f760822006362cbefc2f3a` |
| **G19** | **TAMAMLANDI** | `607` | `117` (`+104` tanım) | `490` (`124 KEEP`, `366 REVIEW`) | *(G19 teslimatı)* |
| **G20** | `SIRADA` | `3.248` | `-` | `-` | `-` |

## G18 Kapanış Özeti (`b4022b30`)

- **Uygulanan 3 Kaynaklı Düzeltme (`scripts/curate-g18-p3auto-tez.ts`):** `L-VERIFIED-01435` (`tr`/`en`/`meaning`/`conceptId` → `CROWD_PILE_ON_ATTACK`), `L-KBD-04291` (`tr`/`meaning`/`senses[0].tr`), `L-TEZYR` (`meaning`/`tr`/`senses[0].tr` `"cezali"` → `"ceza, para cezası"`).
- **Morfolojik Önbellekler:** `families.json`, `word_families.json` (ADR-GOV-018), `roots.json` eşitlendi (`1` kayıt).
- **Doğrulamalar:** `validate:data` **49/49 PASS**, `tsc` **0 hata**, `8/8` Vitest (**64/64 PASS**), `npm run build` **63/63 PASS**.

## G19 Kapanış Özeti (`2026-12-18T04:50+03:00`)

- **Bellek:** Sistem RAM `%48.1` (`47.96 GB` toplam), Antigravity `1.09 GB` (`0` uyarı/durdurma).
- **İncelenen Aday:** `607` (`storage/curation_final_001/g15_keshokov_resolution.csv` kalan tüm satırlar).
- **Uygulanan (`scripts/curate-g19-keshokov-remaining.py`):**
  - `117` doğrulanmış Lexeme'e `104` yeni `ALMATUS_KESHOKOV` tanımı eklendi (`6.285 → 6.389`; mükerrer `35` alt-anlam atlandı).
  - Alt dağılım: `46` doğrulanmış ortak isim, `43` gevşek HTML başlık POS eşleşmesi (`лъэӀ .` vb.), `13` etiketsiz isim-dışı (`adj`/`num`/`pron`), `7` katalog küçük-harf ortak homonim ayrımı, `3` Romen `I/II` POS ayrımı, `3` çoklu-lexeme tekil POS eşleşmesi (`кӀэщӀ`, `тын`, `уей`), `2` yanlış özel-ad bayrağı düzeltmesi (`L-ZEGHETXYN`, `L-UNEK1UESHCH`).
  - Palochka kontrolü: eklemelerde `U+04CF = 0` (`U+04C0` uyumlu), `L-SHE` karantinası korundu, `0` sahte özel ad veya yönlendirme taslağı eklendi.
- **Korunan `490` Kayıt:** `124 KEEP` (`66` Rusça yönlendirme taslağı, `42` özel ad belirteci, `16` diğer POS/anlam uyumsuzluğu) + `366 REVIEW` (`277` Romen homonim, `41` çoklu katalog, `22` aynı POS homonim, `26` diğer belirsizler).
- **Karar CSV:** `storage/curation_final_002/g19_decision.csv` (`607` satır).
- **Doğrulamalar:** `validate:data` **49/49 PASS**, `tsc --noEmit` **0 hata**, `8/8` hedefli Vitest (**64/64 PASS**), `npm run build` **63/63 PASS**.
- **Sonraki Adım:** G20 (`3.248` kalan G5–G8 inceleme kuyruğu) kurasyonu ve kapanış raporu.
