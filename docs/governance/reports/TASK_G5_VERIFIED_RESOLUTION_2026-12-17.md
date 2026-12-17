# TASK-G5 — 32 Kaynaklı Düzeltme Önerisi Karar Raporu

- **Tarih:** 2026-12-17
- **Görev:** `TASK-G5` (`g2_verified_fix_proposals.csv` çözümlemesi)
- **Mod:** `STRICT READ-ONLY` (Kanonik `public/data/linguistic/*` dosyalarına sıfır yazım)
- **Girdi:** [g2_verified_fix_proposals.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g2_verified_fix_proposals.csv) (`32` alan / `27` lexeme)
- **Çıktı CSV:** [g5_verified_resolution.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g5_verified_resolution.csv)

## 1. Karar Özeti

| Karar | Alan Önerisi | Kapsam |
|---|---:|---|
| **`APPLY`** | **`30`** | `translations.tr` (`7`), `translations.en` (`11`), `translations.ru` (`4`), `pos` (`6`), `conceptId` (`1`), `form` (`1`) — tümü yerel sözlük veya mekanik OCR kanıtlı |
| **`REVIEW`** | **`2`** | `L-WIKT-KBD-31988.translations.ru` (`0` yerel KBD-RU tanığı), `L-AUTO-00265.pos` (`0.Ady-Ady_AIG` yalnızca `Дэгупсэфагъ` içeriyor; doğrudan `дэгупсэ` POS/anlam tanığı doğrulanmalı) |
| **`REJECT`** | **`0`** | Çelişen öneri yok |
| **Toplam** | **`32`** | **`27` benzersiz lexeme** |

## 2. Öne Çıkan Kaynak Doğrulamaları ve Senkron Notları

- `L-SHCH-EGHEXUN` (`ЩӀэгъэхун`, `translations.ru`): `"каузатив к ii"` artığı, [1.Ady-Ady_AP.json](file:///d:/projeler/Cerkesce/public/data/1.Ady-Ady_AP.json) ve [36.Kbd-Rus-Aciklamali-LSD.json](file:///d:/projeler/Cerkesce/public/data/36.Kbd-Rus-Aciklamali-LSD.json) ile birebir doğrulanarak `"1. каузатив к щӀэхун II; 2. косить, срезая у основания; 3. распрягать"` önerisine rafine edildi (`APPLY`).
- `L-ZELEPAG` (`зэлъэпагъ`, `translations.en`): [6.Ady-Rus_Sherdjes.json](file:///d:/projeler/Cerkesce/public/data/6.Ady-Rus_Sherdjes.json) kaydına (`"шор. «валет» – вид орнамента (штамп)."`) dayanarak `"«valet» — type of ornament (leatherwork stamp)"` önerildi (`APPLY`); ayrıca `VALET_VIDEO_DESCRIPTION → ORNAMENT` kavram düzeltmesi eklendi.
- `L-KHEKHYGUE-37817` (`form`): [Cerkes-Aliy-Entries.json](file:///d:/projeler/Cerkesce/public/data/Cerkes-Aliy-Entries.json) s. 99 tanığı (`двенадцатиперстная кишка.`) ile `Ӏ2 → 12` OCR onarımı doğrulandı (`APPLY`).
- `L-AFE1ELE`, `L-BAPSHCHE`, `L-LEUEINE`, `L-AUTO-00813`, `L-IZHYRABGHUMK-E`, `L-IZHRABGHUMK-E` (`pos`): Uygulama sırasında `partOfSpeech` alanının da eşlenik güncellenmesi zorunludur (`APPLY`, `6` alan).
- `L-KKHUKHTS1YK1U` (`кхъухьцӀыкӀу`): `translations.en` (`"boat, launch, small motorboat"`) ve `conceptId` (`TO_THE_ONE_WHO_CATCHES → BOAT`, aktif registry) `APPLY` onaylandı.
- **Ek Yönetişim Notları:** `L-EGIPET` için `concepts.json` içine `EGYPT` kavramı eklenmeli; `L-AUTO-00813` (`BED_COVER → ROOF`) ve `L-IMYGUEU` (`FINAL → EXCESSIVE/IMMODERATE`) kavram incelemesi ayrı izlenmelidir.

## 3. Uygulama ve Güvenlik

Kanonik `public/data/linguistic/*` dosyalarına dokunulmamıştır (`0` değişiklik). `APPLY` olarak işaretlenen `30` alan, Baş Mimar yazma izni ve Claude'un `TASK-KESHOKOV-DEFINITION-001` çalışması tamamlandıktan sonra uygulanmaya hazırdır.
