# Baş Mimar Karar Tutanağı: TASK-GRAPH-001F Faz 1 & QA Kapanışı / Faz 2A Onayı

- **Tarih:** 2026-12-13
- **Karar Makamı:** Baş Mimar
- **Referans Commit (Faz 1 Veri Uygulaması):** `13d6e2f1` (`fix(graph): remove 805 invalid semantic relations`)

## 1. Nihai Yönetişim Hükmü

| Aşama / Görev | Karar | Durum |
| :--- | :---: | :--- |
| `TASK-GRAPH-001F Faz 0` | **CLOSED** | Kapandı (3.628/3.628 kaynak eşleşmesi ve SHA-256 kilidi doğrulandı) |
| `TASK-GRAPH-001F Faz 1` | **CLOSED** | Tamamlandı (`13d6e2f1` — `3.628 -> 2.823`, `805` geçersiz ilişki kaldırıldı) |
| `TASK-GRAPH-001F-QA` | **ACCEPTED** | Tam Vitest paketi **201/201 dosya (`1.132/1.132` test) PASS** |
| `TASK-GRAPH-001F Faz 2A` | **APPROVED FOR READ-ONLY AUDIT** | Salt-okunur morfolojik/tematik ayrım denetimi açıldı |
| `TASK-GRAPH-001F Faz 2–5` (Veri Yazımı) | **LOCKED** | Canlı veri dosyalarına yazım yasak |

## 2. Faz 1 & QA Kabul Matrisi

| Kontrol | Sonuç | Kanıt |
| :--- | :---: | :--- |
| Faz 1 Veri Uygulaması | **PASS** | `main 13d6e2f1` (219 lexeme güncellendi) |
| Geçersiz Semantik İlişki Temizliği | **PASS** | `805` `INVALID_SEMANTIC` kenar kaldırıldı |
| Kalan İlişki Bütünlüğü | **PASS** | `2.823` kenar (`272 SEMANTIC_CONFIRMED` + `2.172 THEMATIC_ONLY` + `379 REVIEW_REQUIRED`) |
| `CanonicalIdentityGuard.test.ts` | **PASS** | `5/5` (1 MB parça okuma ile 30 sn timeout giderildi) |
| `conceptRegistryCoverage.test.ts` | **PASS** | `3/3` (sabit sayaç kaldırıldı, `concept-whitelist.json` senkronize edildi) |
| `npx tsc --noEmit` | **PASS** | Tip hatası yok |
| `npm run build` | **PASS** | `63/63` statik sayfa |
| `npm run validate:data` | **PASS** | `29/29` kontrol (`41.753 lexeme`, `4.674 root`) |
| `npm run test:cert` | **PASS** | `92/92` sertifikasyon testi |
| Tam Vitest Paketi | **PASS** | `201/201` dosya, `1.132/1.132` test |

## 3. Etnonim Koruma Koşulu (`ABDZAKH / ABZ` vs. `ABADZEKH / ABAZIN`)

- `a80a46b1` commit'i ile dizgi hatası olarak kaldırılan `ABZ` ve `ABDZAKH` kavram kimliklerinin `concept-whitelist.json` dosyasından çıkarılması teknik senkronizasyon olarak kabul edilmiştir.
- **Veri Kalitesi Koşulu:** Eski/hatalı kimliklerin kaldırılması, **Abaza** ve **Abadzeh** etnonimlerinin sözlükten silinmesi anlamına gelmez; bu etnonimlerin kanonik `ABAZIN` ve `ABADZEKH` kayıtları üzerinden korunması zorunludur.

## 4. TASK-GRAPH-001F Faz 2A Görev Emri (Salt-Okunur Denetim)

- **Teslimat:** `docs/governance/reports/TASK_GRAPH_001F_FAZ2_MORPHOLOGY_AUDIT.md`
- **Zorunlu Kontroller (Canlı Veriye Yazım Yok):**
  1. `1.302` morfolojik/anatomik ilişkinin her birinin `rootId`, `rootIds` veya `wordFamilyId` üzerinden gerçekten yeniden erişilebilirliğinin doğrulanması.
  2. Anatomik `part_of` niteliğindeki ilişkilerin ayrı sınıflandırılması ve raporlanması.
  3. Çıkarılacak `1.302` kenar için geri dönüş arşivi ve dry-run matrisinin hazırlanması; yeniden erişilemeyen adayların açıkça işaretlenmesi.
