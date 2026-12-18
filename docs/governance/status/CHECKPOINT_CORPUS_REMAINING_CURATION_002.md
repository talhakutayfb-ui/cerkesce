# CHECKPOINT — TASK-CORPUS-REMAINING-CURATION-002

**Tarih:** 2026-12-18

**Görev:** `TASK-CORPUS-REMAINING-CURATION-002` (`G18 → G19 → G20`)

**Başlangıç Commit'i:** `8bd82d954769c76919e8aa9274c7fd764389c054`

## Güncel Durum

| Paket | Durum | İncelenen | Uygulanan | Korunan | Commit SHA |
|---|---|---:|---:|---:|---|
| **G18** | **TAMAMLANDI** | `10` | `3` | `7` (`1 KEEP`, `6 REVIEW`) | *(G18 teslimatı)* |
| **G19** | `SIRADA` | `607` | `-` | `-` | `-` |
| **G20** | `BEKLIYOR` | `3.248` | `-` | `-` | `-` |

## G18 Kapanış Özeti (`2026-12-18T04:40+03:00`)

- **Bellek:** Sistem RAM `%50.1` (`47.96 GB` toplam), Antigravity `1.08 GB` (`0` uyarı/durdurma).
- **Uygulanan 3 Kaynaklı Düzeltme (`scripts/curate-g18-p3auto-tez.ts`):**
  1. `L-VERIFIED-01435` (`тезэрэгон`, ADY verb): bozuk `"istilâi"`/`"table"`/`TABLE` -> `"topluca saldırmak, üşüşmek, üzerine çullanmak"` / `"rush upon, pounce on, crowd onto (of many)"` / `CROWD_PILE_ON_ATTACK` (`30.Ady-Rus_ThreeVolumes`, `7.Ady-Rus_Tharkaho`, `2.Ady-Ara`).
  2. `L-KBD-04291` (`тезын`, KBD verb): bozuk `"rengi"` -> `"bir yüzeyde topluca bulunmak, yer almak"` (`36.Kbd-Rus-Aciklamali-LSD`, `18.Kbd-Ru&En`).
  3. `L-TEZYR` (`тезыр`, COMMON noun): yazım hatası `meaning`/`senses[0].tr` `"cezali"` -> `"ceza, para cezası"`.
- **Morfolojik Önbellek Senkronizasyonu:** `sync-morphology-caches.ts --apply --step=all` çalıştırıldı (`families`: 1, `word_families`: 1, `roots`: 1 kayıt `TABLE → CROWD_PILE_ON_ATTACK` eşitlendi; ADR-GOV-018 ihlali = `0`).
- **Korunan 7 Kayıt:** `5` kaynaksız P3_AUTO (`L-FOSH`, `L-DEL`, `L-KHUERE`, `L-IUZH`, `L-NOS`) + `L-TEZ` (`false-cognate REVIEW`) + `L-KBD-04293` (`SOURCE_VERIFIED_KEEP`). Silme = `0`.
- **Doğrulamalar:** `validate:data` **49/49 PASS**, `tsc --noEmit` **0 hata**, `8/8` hedefli Vitest (**64/64 PASS**), `npm run build` **63/63 PASS**.
- **Karar CSV:** `storage/curation_final_002/g18_decision.csv` (`10` satır).
- **Sonraki Adım:** G19 (`607` Keşokov belirsiz eşleşme adayı) kurasyonu.
