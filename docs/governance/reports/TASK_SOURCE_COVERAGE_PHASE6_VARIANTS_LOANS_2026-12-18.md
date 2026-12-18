# TASK-SOURCE-COVERAGE-PHASE6-001 — Faz 6 (`Varyantlar + Rusça Alıntılar`) ve Seri Kapanış Raporu

- **Tarih:** 2026-12-18
- **Başlangıç Referansı:** `bae83801`
- **Amaç:** `KBD ≥ 3` aile + `ADY ≥ 7/8` sözlük kapsama kürasyon kuyruğundaki son güvenli kalemleri (ortografik `-ы/-э` varyantları ve aktif kavram karşılığı bulunan Rusça alıntı terimleri) kanonik `lexemes.json` dosyasına işlemek ve Faz 3–6 serisini kapatmak.

---

## 1. Faz 6 Kapsamı (`+15` Lexeme: `41.904 → 41.919` + `9` Ortografik Varyant)

- **Uygulama Betiği:** `storage/source_coverage_curation_001/apply_phase6_variants_and_loans.py`
- **Güvenlik Yedeği:** `storage/source_coverage_curation_001/lexemes_pre_phase6_backup.json`

### A. Ortografik `-ы/-э` Varyant Zenginleştirmesi (`9` Kayıt)

| Hedef Lexeme | Kanonik Biçim | Eklenen Varyant | Alan | Not |
|---|---|---|---|---|
| `L-DZHENCH` | `джэнч` | `джэнчы` | `adygheAlt` | ADY `7/8` |
| `L-MY-ERYSE` | `мыӀэрысэ` | `мыӀэрыс` | `adygheAlt` | ADY `7/8` |
| `L-MEL` | `мэл` | `мэлы` | `adygheAlt` | ADY `7/8` (`мэлыхъун` korundu) |
| `L-PSHCHYQHUE` | `пщыкъуэ` | `пщыкъу` | `adygheAlt` | ADY `7/8` |
| `L-TYGHUASE` | `тыгъуасэ` | `тыгъуас` | `adygheAlt` | ADY `7/8` |
| `L-SHYBZ` | `шыбз` | `шыбзы` | `adygheAlt` | ADY `7/8` |
| `L-SHCHYK-AGHE` | `щыкӀагъэ` | `щыкӀагъ` | `adygheAlt` | ADY `7/8` |
| `L-AUTO-00900` | `нэхъыбагъэ` | `нэхъыбагъ` | `kabardianAlt` | KBD `≥ 3` aile |
| `L-WIKT-KBD-28984` | `ижэ` | `иж` | `kabardianAlt` | KBD `≥ 3` aile |

- `ыхьы` ↔ `L-AUTO-01237` (`ыхь`) anlam ayrımı nedeniyle **bilinçli olarak atlandı**.

### B. Kavram Doğrulamalı Rusça Alıntı KBD Lemmaları (`+15` Kayıt)

- `L-KBD-COV-069` .. `L-KBD-COV-083`: `аппетит` (`APPETITE`), `хлор` (`CHLORINE`), `телеграфист` (`TELEGRAPH`), `эксперимент` (`EXPERIMENT`), `эксперт` (`EXPERTISE`), `телевидение` (`TELEVISION`), `отчётность` (`REPORT`), `амнистие` (`FORGIVENESS`), `большевик` (`COMMUNIST`), `капиталистическэ` (`CAPITALIST`), `снайпер` (`MARKSMAN`), `факел` (`TORCH`), `чертёж` (`DRAFT`), `штукатуркэ` (`PLASTER`), `страхование` (`INSURANCE`).
- **ADR-GOV-017 Uyumu:** Tüm `15` kayıt `etymologyType: "loanword"`, `donorLanguage: "russian"` ve köksüz/ailesiz (`Bos rootId native: 35` değişmedi); önbellek dosyalarında (`roots.json`, `families.json`, `word_families.json`) değişiklik gerekmedi.
- Kalan `17` Rusça alıntı terim, birebir aktif kavram eksikliği nedeniyle kapsam dışı bırakıldı.

---

## 2. Faz 3–6 Toplam Seri Özeti (`41.722 → 41.919`, `+197` Net Lexeme)

| Faz | Commit | Eklenen Lexeme | Öne Çıkan Kapsam |
|---|---|---:|---|
| Faz 3 | `908c12d5` | +48 | `28` ADY (`8/8`) + `20` KBD (`≥ 4` aile) |
| Faz 4 | `d1d4aee4` | +86 | `86` ADY (`7/8`) çekirdek lemma |
| Faz 5 | `bae83801` | +48 | `48` KBD (`3` bağımsız aile) çekirdek lemma |
| **Faz 6** | **Bu teslimat** | **+15** | **`9` ortografik varyant + `15` KBD Rusça alıntı** |
| **Toplam** | | **+197** | **`41.722 → 41.919` Lexeme (`4.674` Root, `7.952` Family/WF)** |

---

## 3. Doğrulama Kapıları

| Kontrol | Sonuç |
|---|---|
| `npm run validate:data` (`41.919` lexeme, `4.674` root) | **49/49 PASS** |
| `npx tsc --noEmit` | **0 hata** |
| Hedefli Vitest (`MorphCacheIntegrity`, `valueObjects`, `ConceptExplorerService`, `ConceptLetterGraphIntegrity`, `DictionaryProvider`) | **5/5 dosya, 41/41 test PASS** |
| `npm run test:cert` | **23/23 dosya, 103/103 test PASS** |
| `npm run build` | **63/63 sayfa PASS** |
