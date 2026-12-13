# TASK-GRAPH-001F Faz 2A: Morphological / Thematic Separation Audit

- **Tarih:** 2026-12-13 14:01:58
- **Mod:** `READ-ONLY AUDIT` (Canlı veri dosyalarına sıfır yazım yapılmıştır)
- **Dayanak Karar:** Baş Mimar Karar Tutanağı (`eff6bdcd` — Faz 1 `13d6e2f1` CLOSED, QA `69dc189b` ACCEPTED, Faz 2 Veri Uygulaması `LOCKED`)
- **Canlı `lexemes.json` SHA-256:** `bcb736c0a246073866d3e8c06b16735262a6b26e79b6bd42184bfff1e6e290ee` (Manifest uyumu: `PASS`)

## 1. Uygulama Öncesi ve Sonrası Sayı Matrisi

| Metrik / Katman | Faz 1 Sonrası (Canlı) | Faz 2 Adayı (Çıkarılacak) | Faz 2 Sonrası (Beklenen) | Açıklama |
| :--- | :---: | :---: | :---: | :--- |
| **Toplam `relatedConcepts` Kenarı** | **2,823** | **-1,302** | **1,521** | `%46,12` morfolojik/anatomik katman ayrımı |
| `SEMANTIC_CONFIRMED` | 272 | 0 | 272 | Faz 4'e kadar korunur |
| `THEMATIC_ONLY — morfolojik` | 1.246 | -1.246 | 0 | Morfoloji / kök-aile katmanına ayrılacak |
| `THEMATIC_ONLY — anatomik` | 56 | -56 | 0 | Anatomik / `part_of` ayrımına tabi |
| `THEMATIC_ONLY — tema` | 870 | 0 | 870 | Faz 3'te `thematic_group` olacak |
| `REVIEW_REQUIRED` | 379 | 0 | 379 | Faz 5 karantina kümesi |
| **Etkilenen Benzersiz Lexeme** | — | **519** | — | `41.753` toplam lexeme içinde |

## 2. Kontrol 1 — Kök (`rootId` / `rootIds`) ve Kelime Ailesi (`wordFamilyId`) Yeniden Erişilebilirlik Analizi

| Erişilebilirlik Sınıfı | Kenar Sayısı | Oran | Mimari Yorum |
| :--- | :---: | :---: | :--- |
| **Kök veya Kelime Ailesi Üzerinden Yeniden Erişilebilir (`ERISILEBILIR`)** | **1,232** | **%94.62** | `relatedConcepts` silinse dahi `rootId`/`rootIds`/`wordFamilyId` graflarından bilgi kaybı olmadan bulunabilir |
| **Kök veya Kelime Ailesi Üzerinden Yeniden Erişilemeyen (`ERISILEMEZ`)** | **70** | **%5.38** | Silinmeden önce kök/aile bağlantısı onarılmalı veya özel ilişki tipi atanmalıdır |

### Erişim Yolu Dağılımı

| Erişim Mekanizması | Kenar Sayısı |
| :--- | :---: |
| `LEX_ROOT_MATCH` | 1,205 |
| `LEX_WF_MATCH` | 943 |
| `CONCEPT_WF_MATCH` | 131 |
| `CONCEPT_ROOT_MATCH` | 26 |

## 3. Kontrol 2 — Anatomik `part_of` ve Nesne Parça İlişkileri Raporu

- **Doğrudan `anatomik: true` İşaretli Kayıt:** **56** kenar
- **`via` Etiketi Anatomik/Vücut Alanı Taşıyan Ek Morfolojik Kayıt:** **445** kenar
- **Toplam Anatomik / `part_of` Kümesi:** **501** kenar
- **Nesne Parçası (`DOOR_PART`, `WEAPON_PART`, `PART`) Adayları:** **8** kenar

### 3.1. Doğrudan `anatomik: true` İşaretli 56 İlişkinin `via` Dağılımı

| `via` Etiketi | Kenar Sayısı | `ERISILEBILIR` | `ERISILEMEZ` |
| :--- | :---: | :---: | :---: |
| `EYE` | 56 | 56 | 0 |

### 3.2. Anatomik / `part_of` Adaylarının Tam Listesi

| # | Kaynak Sınıflandırma | `lexemeId` | Form | Kaynak | Hedef | `via` | `rootId` / `wordFamilyId` | Erişim | Not |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| 1 | `morfolojik` | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 2 | `morfolojik` | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` | `OVER_THROW` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 3 | `morfolojik` | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` | `OVER_PASS` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 4 | `morfolojik` | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` | `OVER_TEAR` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 5 | `morfolojik` | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` | `OVER_STAND` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 6 | `morfolojik` | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-X / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 7 | `morfolojik` | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` | `OVER_THROW` | `HEAD_OVER` | `root=R-X / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 8 | `morfolojik` | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` | `OVER_PASS` | `HEAD_OVER` | `root=R-X / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 9 | `morfolojik` | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` | `OVER_TEAR` | `HEAD_OVER` | `root=R-X / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 10 | `morfolojik` | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` | `OVER_STAND` | `HEAD_OVER` | `root=R-X / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 11 | `morfolojik` | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-DZ / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 12 | `morfolojik` | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-DZ / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 13 | `morfolojik` | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` | `OVER_PASS` | `HEAD_OVER` | `root=R-DZ / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 14 | `morfolojik` | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` | `OVER_TEAR` | `HEAD_OVER` | `root=R-DZ / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 15 | `morfolojik` | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` | `OVER_STAND` | `HEAD_OVER` | `root=R-DZ / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 16 | `morfolojik` | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-X / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 17 | `morfolojik` | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-X / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 18 | `morfolojik` | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` | `OVER_THROW` | `HEAD_OVER` | `root=R-X / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 19 | `morfolojik` | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` | `OVER_TEAR` | `HEAD_OVER` | `root=R-X / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 20 | `morfolojik` | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` | `OVER_STAND` | `HEAD_OVER` | `root=R-X / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 21 | `morfolojik` | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 22 | `morfolojik` | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 23 | `morfolojik` | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` | `OVER_THROW` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 24 | `morfolojik` | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` | `OVER_PASS` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 25 | `morfolojik` | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` | `OVER_STAND` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 26 | `morfolojik` | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 27 | `morfolojik` | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 28 | `morfolojik` | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` | `OVER_THROW` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 29 | `morfolojik` | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` | `OVER_TEAR` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 30 | `morfolojik` | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-SH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 31 | `morfolojik` | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-SH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 32 | `morfolojik` | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` | `OVER_THROW` | `HEAD_OVER` | `root=R-SH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 33 | `morfolojik` | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` | `OVER_PASS` | `HEAD_OVER` | `root=R-SH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 34 | `morfolojik` | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` | `OVER_TEAR` | `HEAD_OVER` | `root=R-SH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 35 | `morfolojik` | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-PSHCH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 36 | `morfolojik` | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-PSHCH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 37 | `morfolojik` | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` | `OVER_THROW` | `HEAD_OVER` | `root=R-PSHCH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 38 | `morfolojik` | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` | `OVER_TEAR` | `HEAD_OVER` | `root=R-PSHCH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 39 | `morfolojik` | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 40 | `morfolojik` | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 41 | `morfolojik` | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` | `OVER_THROW` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 42 | `morfolojik` | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` | `OVER_TEAR` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 43 | `morfolojik` | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 44 | `morfolojik` | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 45 | `morfolojik` | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` | `OVER_THROW` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 46 | `morfolojik` | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` | `OVER_TEAR` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 47 | `morfolojik` | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` | `OVER_STAND` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 48 | `morfolojik` | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 49 | `morfolojik` | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 50 | `morfolojik` | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` | `OVER_THROW` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 51 | `morfolojik` | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` | `OVER_TEAR` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 52 | `morfolojik` | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-GHUELHH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 53 | `morfolojik` | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-GHUELHH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 54 | `morfolojik` | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` | `OVER_THROW` | `HEAD_OVER` | `root=R-GHUELHH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 55 | `morfolojik` | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` | `OVER_PASS` | `HEAD_OVER` | `root=R-GHUELHH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 56 | `morfolojik` | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` | `OVER_TEAR` | `HEAD_OVER` | `root=R-GHUELHH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 57 | `morfolojik` | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-SH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 58 | `morfolojik` | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-SH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 59 | `morfolojik` | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` | `OVER_THROW` | `HEAD_OVER` | `root=R-SH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 60 | `morfolojik` | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` | `OVER_PASS` | `HEAD_OVER` | `root=R-SH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 61 | `morfolojik` | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` | `OVER_TEAR` | `HEAD_OVER` | `root=R-SH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 62 | `morfolojik` | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-LHET / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 63 | `morfolojik` | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-LHET / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 64 | `morfolojik` | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` | `OVER_THROW` | `HEAD_OVER` | `root=R-LHET / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 65 | `morfolojik` | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` | `OVER_TEAR` | `HEAD_OVER` | `root=R-LHET / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 66 | `morfolojik` | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-LHEF / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 67 | `morfolojik` | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-LHEF / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 68 | `morfolojik` | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` | `OVER_THROW` | `HEAD_OVER` | `root=R-LHEF / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 69 | `morfolojik` | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` | `OVER_PASS` | `HEAD_OVER` | `root=R-LHEF / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 70 | `morfolojik` | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` | `OVER_TEAR` | `HEAD_OVER` | `root=R-LHEF / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 71 | `morfolojik` | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-DZ / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 72 | `morfolojik` | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-DZ / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 73 | `morfolojik` | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` | `OVER_PASS` | `HEAD_OVER` | `root=R-DZ / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 74 | `morfolojik` | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` | `OVER_TEAR` | `HEAD_OVER` | `root=R-DZ / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 75 | `morfolojik` | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` | `OVER_STAND` | `HEAD_OVER` | `root=R-DZ / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 76 | `morfolojik` | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 77 | `morfolojik` | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 78 | `morfolojik` | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` | `OVER_THROW` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 79 | `morfolojik` | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` | `OVER_TEAR` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 80 | `morfolojik` | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-PLH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 81 | `morfolojik` | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-PLH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 82 | `morfolojik` | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` | `OVER_THROW` | `HEAD_OVER` | `root=R-PLH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 83 | `morfolojik` | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` | `OVER_PASS` | `HEAD_OVER` | `root=R-PLH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 84 | `morfolojik` | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` | `OVER_TEAR` | `HEAD_OVER` | `root=R-PLH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 85 | `morfolojik` | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 86 | `morfolojik` | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 87 | `morfolojik` | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` | `OVER_THROW` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 88 | `morfolojik` | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` | `OVER_PASS` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 89 | `morfolojik` | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` | `OVER_TEAR` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 90 | `morfolojik` | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-TKHU / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 91 | `morfolojik` | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-TKHU / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 92 | `morfolojik` | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` | `OVER_THROW` | `HEAD_OVER` | `root=R-TKHU / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 93 | `morfolojik` | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` | `OVER_TEAR` | `HEAD_OVER` | `root=R-TKHU / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 94 | `morfolojik` | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 95 | `morfolojik` | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 96 | `morfolojik` | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` | `OVER_THROW` | `HEAD_OVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 97 | `morfolojik` | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` | `OVER_PASS` | `HEAD_OVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 98 | `morfolojik` | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` | `OVER_TEAR` | `HEAD_OVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 99 | `morfolojik` | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-DZ / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 100 | `morfolojik` | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-DZ / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 101 | `morfolojik` | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` | `OVER_PASS` | `HEAD_OVER` | `root=R-DZ / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 102 | `morfolojik` | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` | `OVER_TEAR` | `HEAD_OVER` | `root=R-DZ / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 103 | `morfolojik` | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` | `OVER_STAND` | `HEAD_OVER` | `root=R-DZ / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 104 | `morfolojik` | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-PLH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 105 | `morfolojik` | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-PLH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 106 | `morfolojik` | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` | `OVER_THROW` | `HEAD_OVER` | `root=R-PLH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 107 | `morfolojik` | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` | `OVER_PASS` | `HEAD_OVER` | `root=R-PLH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 108 | `morfolojik` | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` | `OVER_TEAR` | `HEAD_OVER` | `root=R-PLH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 109 | `morfolojik` | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-U / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 110 | `morfolojik` | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-U / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 111 | `morfolojik` | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` | `OVER_THROW` | `HEAD_OVER` | `root=R-U / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 112 | `morfolojik` | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` | `OVER_PASS` | `HEAD_OVER` | `root=R-U / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 113 | `morfolojik` | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` | `OVER_TEAR` | `HEAD_OVER` | `root=R-U / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 114 | `morfolojik` | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 115 | `morfolojik` | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 116 | `morfolojik` | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` | `OVER_THROW` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 117 | `morfolojik` | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` | `OVER_TEAR` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 118 | `morfolojik` | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-GH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 119 | `morfolojik` | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-GH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 120 | `morfolojik` | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` | `OVER_THROW` | `HEAD_OVER` | `root=R-GH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 121 | `morfolojik` | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` | `OVER_PASS` | `HEAD_OVER` | `root=R-GH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 122 | `morfolojik` | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` | `OVER_TEAR` | `HEAD_OVER` | `root=R-GH / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 123 | `morfolojik` | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-LHET / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 124 | `morfolojik` | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-LHET / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 125 | `morfolojik` | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` | `OVER_THROW` | `HEAD_OVER` | `root=R-LHET / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 126 | `morfolojik` | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` | `OVER_PASS` | `HEAD_OVER` | `root=R-LHET / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 127 | `morfolojik` | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` | `OVER_TEAR` | `HEAD_OVER` | `root=R-LHET / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 128 | `morfolojik` | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-PKHUET / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 129 | `morfolojik` | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-PKHUET / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 130 | `morfolojik` | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` | `OVER_THROW` | `HEAD_OVER` | `root=R-PKHUET / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 131 | `morfolojik` | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` | `OVER_PASS` | `HEAD_OVER` | `root=R-PKHUET / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 132 | `morfolojik` | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` | `OVER_TEAR` | `HEAD_OVER` | `root=R-PKHUET / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 133 | `morfolojik` | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 134 | `morfolojik` | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 135 | `morfolojik` | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` | `OVER_THROW` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 136 | `morfolojik` | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` | `OVER_PASS` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 137 | `morfolojik` | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` | `OVER_TEAR` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 138 | `morfolojik` | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 139 | `morfolojik` | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 140 | `morfolojik` | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` | `OVER_THROW` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 141 | `morfolojik` | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` | `OVER_PASS` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 142 | `morfolojik` | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` | `OVER_TEAR` | `HEAD_OVER` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 143 | `morfolojik` | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` | `OVER_LEAVE` | `HEAD_OVER` | `root=R-UV / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 144 | `morfolojik` | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` | `OVER_REMOVE` | `HEAD_OVER` | `root=R-UV / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 145 | `morfolojik` | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` | `OVER_THROW` | `HEAD_OVER` | `root=R-UV / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 146 | `morfolojik` | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` | `OVER_PASS` | `HEAD_OVER` | `root=R-UV / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 147 | `morfolojik` | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` | `OVER_TEAR` | `HEAD_OVER` | `root=R-UV / wf=WF-SHHA` | `ERISILEBILIR` | morfolojik aile üyeliği (OVER_* türev öbeği) |
| 148 | `anatomik` | `L-NEPSEY` | нэпсей | `TEARFUL` | `EYE` | `EYE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 149 | `anatomik` | `L-NEPSEY` | нэпсей | `TEARFUL` | `TEAR` | `EYE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 150 | `anatomik` | `L-NEF1` | нэфӀ | `GOODNESS` | `TEARFUL` | `EYE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 151 | `anatomik` | `L-NEF1` | нэфӀ | `GOODNESS` | `EYE` | `EYE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 152 | `anatomik` | `L-NEF1` | нэфӀ | `GOODNESS` | `TEAR` | `EYE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 153 | `anatomik` | `L-NE` | нэ | `EYE` | `TEARFUL` | `EYE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 154 | `anatomik` | `L-NE` | нэ | `EYE` | `TEAR` | `EYE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 155 | `anatomik` | `L-NER` | нэр | `EYE` | `TEARFUL` | `EYE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 156 | `anatomik` | `L-NER` | нэр | `EYE` | `TEAR` | `EYE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 157 | `anatomik` | `L-NEPS` | нэпс | `TEAR` | `EYE` | `EYE` | `root=R-PS / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 158 | `anatomik` | `L-NERYLHEGHOU` | нэрылъэгъоу | `CLEARLY` | `TEARFUL` | `EYE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 159 | `anatomik` | `L-NERYLHEGHOU` | нэрылъэгъоу | `CLEARLY` | `EYE` | `EYE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 160 | `anatomik` | `L-NERYLHEGHOU` | нэрылъэгъоу | `CLEARLY` | `TEAR` | `EYE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 161 | `anatomik` | `L-NEDZHYSYN` | нэджысын | `REACH` | `TEARFUL` | `EYE` | `root=R-J / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 162 | `anatomik` | `L-NEDZHYSYN` | нэджысын | `REACH` | `EYE` | `EYE` | `root=R-J / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 163 | `anatomik` | `L-NEDZHYSYN` | нэджысын | `REACH` | `TEAR` | `EYE` | `root=R-J / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 164 | `anatomik` | `L-NEPSEYAGHE` | нэпсеягъэ | `GREEDY` | `TEARFUL` | `EYE` | `root=R-NE-CORE / wf=WF-NE-CORE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 165 | `anatomik` | `L-NEPSEYAGHE` | нэпсеягъэ | `GREEDY` | `EYE` | `EYE` | `root=R-NE-CORE / wf=WF-NE-CORE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 166 | `anatomik` | `L-NEPSEYAGHE` | нэпсеягъэ | `GREEDY` | `TEAR` | `EYE` | `root=R-NE-CORE / wf=WF-NE-CORE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 167 | `anatomik` | `L-VERIFIED-01582` | нэхутхьэху | `FAIR_HAIRED` | `TEARFUL` | `EYE` | `root=R-TH / wf=WF-NE-EXPRESSION` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 168 | `anatomik` | `L-VERIFIED-01582` | нэхутхьэху | `FAIR_HAIRED` | `EYE` | `EYE` | `root=R-TH / wf=WF-NE-EXPRESSION` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 169 | `anatomik` | `L-VERIFIED-01582` | нэхутхьэху | `FAIR_HAIRED` | `TEAR` | `EYE` | `root=R-TH / wf=WF-NE-EXPRESSION` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 170 | `anatomik` | `L-VERIFIED-01692` | нэхусын | `DELIVER` | `TEARFUL` | `EYE` | `root=R-S / wf=WF-S-VARMAK` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 171 | `anatomik` | `L-VERIFIED-01692` | нэхусын | `DELIVER` | `EYE` | `EYE` | `root=R-S / wf=WF-S-VARMAK` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 172 | `anatomik` | `L-VERIFIED-01692` | нэхусын | `DELIVER` | `TEAR` | `EYE` | `root=R-S / wf=WF-S-VARMAK` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 173 | `anatomik` | `L-VERIFIED-01864` | нэрыгъ | `STUBBORN` | `TEARFUL` | `EYE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 174 | `anatomik` | `L-VERIFIED-01864` | нэрыгъ | `STUBBORN` | `EYE` | `EYE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 175 | `anatomik` | `L-VERIFIED-01864` | нэрыгъ | `STUBBORN` | `TEAR` | `EYE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 176 | `anatomik` | `L-VERIFIED-02051` | нэпсеин | `BE_GREEDY` | `TEARFUL` | `EYE` | `root=R-NE-CORE / wf=WF-NE-CORE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 177 | `anatomik` | `L-VERIFIED-02051` | нэпсеин | `BE_GREEDY` | `EYE` | `EYE` | `root=R-NE-CORE / wf=WF-NE-CORE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 178 | `anatomik` | `L-VERIFIED-02051` | нэпсеин | `BE_GREEDY` | `TEAR` | `EYE` | `root=R-NE-CORE / wf=WF-NE-CORE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 179 | `anatomik` | `L-VERIFIED-02400` | нэжгъур | `ILLUSION` | `TEARFUL` | `EYE` | `root=R-NE-VISION / wf=WF-NE-VISION` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 180 | `anatomik` | `L-VERIFIED-02400` | нэжгъур | `ILLUSION` | `EYE` | `EYE` | `root=R-NE-VISION / wf=WF-NE-VISION` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 181 | `anatomik` | `L-VERIFIED-02400` | нэжгъур | `ILLUSION` | `TEAR` | `EYE` | `root=R-NE-VISION / wf=WF-NE-VISION` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 182 | `anatomik` | `L-KBD-03693` | нэжьгъ | `FACE` | `TEARFUL` | `EYE` | `root=R-NE-ANATOMY / wf=WF-NE-ANATOMY` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 183 | `anatomik` | `L-KBD-03693` | нэжьгъ | `FACE` | `EYE` | `EYE` | `root=R-NE-ANATOMY / wf=WF-NE-ANATOMY` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 184 | `anatomik` | `L-KBD-03693` | нэжьгъ | `FACE` | `TEAR` | `EYE` | `root=R-NE-ANATOMY / wf=WF-NE-ANATOMY` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 185 | `anatomik` | `L-KBD-03694` | нэжьгъуц | `TEMPLE_HAIR` | `TEARFUL` | `EYE` | `root=R-NE-ANATOMY / wf=WF-NE-ANATOMY` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 186 | `anatomik` | `L-KBD-03694` | нэжьгъуц | `TEMPLE_HAIR` | `EYE` | `EYE` | `root=R-NE-ANATOMY / wf=WF-NE-ANATOMY` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 187 | `anatomik` | `L-KBD-03694` | нэжьгъуц | `TEMPLE_HAIR` | `TEAR` | `EYE` | `root=R-NE-ANATOMY / wf=WF-NE-ANATOMY` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 188 | `anatomik` | `L-KBD-03695` | нэжьгъущӀыдзэ | `MONSTER` | `TEARFUL` | `EYE` | `root=R-N / wf=WF-NE-ANATOMY` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 189 | `anatomik` | `L-KBD-03695` | нэжьгъущӀыдзэ | `MONSTER` | `EYE` | `EYE` | `root=R-N / wf=WF-NE-ANATOMY` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 190 | `anatomik` | `L-KBD-03695` | нэжьгъущӀыдзэ | `MONSTER` | `TEAR` | `EYE` | `root=R-N / wf=WF-NE-ANATOMY` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 191 | `anatomik` | `L-KBD-03712` | нэпскъудамэ | `TEAR` | `TEARFUL` | `EYE` | `root=R-NE-CORE / wf=WF-NE-CORE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 192 | `anatomik` | `L-KBD-03712` | нэпскъудамэ | `TEAR` | `EYE` | `EYE` | `root=R-NE-CORE / wf=WF-NE-CORE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 193 | `anatomik` | `L-KBD-03713` | нэпсыкӀэ | `TEAR` | `TEARFUL` | `EYE` | `root=R-NE-CORE / wf=WF-NE-CORE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 194 | `anatomik` | `L-KBD-03713` | нэпсыкӀэ | `TEAR` | `EYE` | `EYE` | `root=R-NE-CORE / wf=WF-NE-CORE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 195 | `anatomik` | `L-KBD-03715` | нэрыбгей | `MEANIE` | `TEARFUL` | `EYE` | `root=R-N / wf=WF-NE-EXPRESSION` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 196 | `anatomik` | `L-KBD-03715` | нэрыбгей | `MEANIE` | `EYE` | `EYE` | `root=R-N / wf=WF-NE-EXPRESSION` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 197 | `anatomik` | `L-KBD-03715` | нэрыбгей | `MEANIE` | `TEAR` | `EYE` | `root=R-N / wf=WF-NE-EXPRESSION` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 198 | `anatomik` | `L-KBD-03716` | нэрынэ-нэрынэу | `GLEAMING_DROPS` | `TEARFUL` | `EYE` | `root=R-N / wf=WF-NE-CORE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 199 | `anatomik` | `L-KBD-03716` | нэрынэ-нэрынэу | `GLEAMING_DROPS` | `EYE` | `EYE` | `root=R-N / wf=WF-NE-CORE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 200 | `anatomik` | `L-KBD-03716` | нэрынэ-нэрынэу | `GLEAMING_DROPS` | `TEAR` | `EYE` | `root=R-N / wf=WF-NE-CORE` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 201 | `anatomik` | `L-KBD-03722` | нэфӀэгуфӀэу | `MANNER` | `TEARFUL` | `EYE` | `root=R-N / wf=WF-NE-EXPRESSION` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 202 | `anatomik` | `L-KBD-03722` | нэфӀэгуфӀэу | `MANNER` | `EYE` | `EYE` | `root=R-N / wf=WF-NE-EXPRESSION` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 203 | `anatomik` | `L-KBD-03722` | нэфӀэгуфӀэу | `MANNER` | `TEAR` | `EYE` | `root=R-N / wf=WF-NE-EXPRESSION` | `ERISILEBILIR` | anatomik aile üyeliği (göz öbeği) |
| 208 | `morfolojik` | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` | `EAR_GRAIN` | `HEAD_TOP` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 209 | `morfolojik` | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` | `SUMMIT` | `HEAD_TOP` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 210 | `morfolojik` | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` | `CAPE` | `HEAD_TOP` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 211 | `morfolojik` | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` | `RIBBON` | `HEAD_TOP` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 212 | `morfolojik` | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` | `CROWN_OF_HEAD` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 213 | `morfolojik` | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` | `SUMMIT` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 214 | `morfolojik` | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` | `CAPE` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 215 | `morfolojik` | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` | `RIBBON` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 216 | `morfolojik` | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` | `CROWN_OF_HEAD` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 217 | `morfolojik` | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` | `EAR_GRAIN` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 218 | `morfolojik` | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` | `CAPE` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 219 | `morfolojik` | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` | `RIBBON` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 220 | `morfolojik` | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` | `CROWN_OF_HEAD` | `HEAD_TOP` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 221 | `morfolojik` | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` | `SUMMIT` | `HEAD_TOP` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 222 | `morfolojik` | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` | `CAPE` | `HEAD_TOP` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 223 | `morfolojik` | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` | `RIBBON` | `HEAD_TOP` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 224 | `morfolojik` | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` | `CROWN_OF_HEAD` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 225 | `morfolojik` | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` | `EAR_GRAIN` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 226 | `morfolojik` | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` | `SUMMIT` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 227 | `morfolojik` | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` | `RIBBON` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 228 | `morfolojik` | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` | `CROWN_OF_HEAD` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 229 | `morfolojik` | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` | `EAR_GRAIN` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 230 | `morfolojik` | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` | `SUMMIT` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 231 | `morfolojik` | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` | `CAPE` | `HEAD_TOP` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 232 | `morfolojik` | `L-SHHYEUSYGHE` | щхьэусыгъуэ | `REASON` | `REASONLESS` | `HEAD_REASON` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 233 | `morfolojik` | `L-VERIFIED-00830` | щхьэусыгъуэншэ | `REASONLESS` | `REASON` | `HEAD_REASON` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 234 | `morfolojik` | `L-NEGU` | нэгу | `FACE` | `CHEERFUL` | `FACE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 235 | `morfolojik` | `L-NEGU` | нэгу | `FACE` | `CHEEK` | `FACE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 236 | `morfolojik` | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` | `FACE` | `FACE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 237 | `morfolojik` | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` | `CHEEK` | `FACE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 238 | `morfolojik` | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` | `SAUSAGE_DISH` | `FACE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 239 | `morfolojik` | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` | `REACH` | `FACE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 240 | `morfolojik` | `L-NEK1U` | нэкӀу | `CHEEK` | `CHEERFUL` | `FACE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 241 | `morfolojik` | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` | `FACE` | `FACE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 242 | `morfolojik` | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` | `CHEEK` | `FACE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 243 | `morfolojik` | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` | `SAUSAGE_DISH` | `FACE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 244 | `morfolojik` | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` | `REACH` | `FACE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 245 | `morfolojik` | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` | `FACE` | `FACE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 246 | `morfolojik` | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` | `CHEEK` | `FACE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 247 | `morfolojik` | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` | `SAUSAGE_DISH` | `FACE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 248 | `morfolojik` | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` | `REACH` | `FACE` | `root=R-N / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 249 | `morfolojik` | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` | `FACE` | `FACE` | `root=R-N / wf=WF-NE-EXPRESSION` | `ERISILEBILIR` | kök ailesi üyeliği |
| 250 | `morfolojik` | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` | `CHEEK` | `FACE` | `root=R-N / wf=WF-NE-EXPRESSION` | `ERISILEBILIR` | kök ailesi üyeliği |
| 251 | `morfolojik` | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` | `SAUSAGE_DISH` | `FACE` | `root=R-N / wf=WF-NE-EXPRESSION` | `ERISILEBILIR` | kök ailesi üyeliği |
| 252 | `morfolojik` | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` | `REACH` | `FACE` | `root=R-N / wf=WF-NE-EXPRESSION` | `ERISILEBILIR` | kök ailesi üyeliği |
| 253 | `morfolojik` | `L-VERIFIED-01229` | нэкулъ | `SAUSAGE_DISH` | `FACE` | `FACE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 254 | `morfolojik` | `L-VERIFIED-01229` | нэкулъ | `SAUSAGE_DISH` | `CHEERFUL` | `FACE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 255 | `morfolojik` | `L-VERIFIED-01229` | нэкулъ | `SAUSAGE_DISH` | `CHEEK` | `FACE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 256 | `morfolojik` | `L-KBD-03696` | нэкӀугъу | `FACE` | `CHEERFUL` | `FACE` | `root=R-N / wf=WF-NE-ANATOMY` | `ERISILEBILIR` | kök ailesi üyeliği |
| 257 | `morfolojik` | `L-KBD-03696` | нэкӀугъу | `FACE` | `CHEEK` | `FACE` | `root=R-N / wf=WF-NE-ANATOMY` | `ERISILEBILIR` | kök ailesi üyeliği |
| 258 | `morfolojik` | `L-KBD-03697` | нэкӀусын | `REACH` | `FACE` | `FACE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 259 | `morfolojik` | `L-KBD-03697` | нэкӀусын | `REACH` | `CHEERFUL` | `FACE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 260 | `morfolojik` | `L-KBD-03697` | нэкӀусын | `REACH` | `CHEEK` | `FACE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 261 | `morfolojik` | `L-KBD-03698` | нэкӀуху | `FACE` | `CHEERFUL` | `FACE` | `root=R-N / wf=WF-NE-ANATOMY` | `ERISILEBILIR` | kök ailesi üyeliği |
| 262 | `morfolojik` | `L-KBD-03698` | нэкӀуху | `FACE` | `CHEEK` | `FACE` | `root=R-N / wf=WF-NE-ANATOMY` | `ERISILEBILIR` | kök ailesi üyeliği |
| 263 | `morfolojik` | `L-KBD-03699` | нэкӀущхьэплъ | `RED_CHEEKED` | `FACE` | `FACE` | `root=R-SHCHH / wf=WF-NE-ANATOMY` | `ERISILEBILIR` | kök ailesi üyeliği |
| 264 | `morfolojik` | `L-KBD-03699` | нэкӀущхьэплъ | `RED_CHEEKED` | `CHEERFUL` | `FACE` | `root=R-SHCHH / wf=WF-NE-ANATOMY` | `ERISILEBILIR` | kök ailesi üyeliği |
| 265 | `morfolojik` | `L-KBD-03700` | нэкӀуэпакӀуэу | `STRAIGHT` | `FACE` | `FACE` | `root=R-P / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 266 | `morfolojik` | `L-KBD-03700` | нэкӀуэпакӀуэу | `STRAIGHT` | `CHEERFUL` | `FACE` | `root=R-P / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 267 | `morfolojik` | `L-KBD-03700` | нэкӀуэпакӀуэу | `STRAIGHT` | `CHEEK` | `FACE` | `root=R-P / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 268 | `morfolojik` | `L-KBD-03702` | нэку | `EYEBALL` | `FACE` | `FACE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 269 | `morfolojik` | `L-KBD-03702` | нэку | `EYEBALL` | `CHEERFUL` | `FACE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 270 | `morfolojik` | `L-KBD-03702` | нэку | `EYEBALL` | `CHEEK` | `FACE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 309 | `morfolojik` | `L-SHHYETS` | щхьэц | `HAIR` | `TOUCHY` | `HEAD_HAIR` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 310 | `morfolojik` | `L-VERIFIED-02072` | щхьэцпэщтэ | `TOUCHY` | `HAIR` | `HEAD_HAIR` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 311 | `morfolojik` | `L-VERIFIED-02072` | щхьэцпэщтэ | `TOUCHY` | `HAIR_TIP` | `HEAD_HAIR` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 312 | `morfolojik` | `L-KBD-05465` | щхьэфэц | `HAIR` | `TOUCHY` | `HEAD_HAIR` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 313 | `morfolojik` | `L-KBD-05471` | щхьэцыпэ | `HAIR_TIP` | `TOUCHY` | `HEAD_HAIR` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 314 | `morfolojik` | `L-NEBZHYTS` | нэбжьыц | `EYELASH` | `HEALTHY` | `EYELASH` | `root=R-TS / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 315 | `morfolojik` | `L-KBD-03684` | нэбдзыфӀэ | `HEALTHY` | `EYELASH` | `EYELASH` | `root=R-BDZ / wf=WF-NE-EXPRESSION` | `ERISILEBILIR` | kök ailesi üyeliği |
| 316 | `morfolojik` | `L-SHHYEGHUSE` | щхьэгъусэ | `SPOUSE` | `BACHELOR` | `HEAD_COMPANION` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 317 | `morfolojik` | `L-SHHYEGHUSENSHE` | щхьэгъусэншэ | `BACHELOR` | `SPOUSE` | `HEAD_COMPANION` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 320 | `morfolojik` | `L-SHHYEKHUIT` | щхьэхуитыныгъэ | `FREEDOM` | `FREE` | `HEAD_FREE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 321 | `morfolojik` | `L-SHHYEKHUIT` | щхьэхуитыныгъэ | `FREEDOM` | `FREELY` | `HEAD_FREE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 322 | `morfolojik` | `L-SHCHHEXUITU` | щхьэхуиту | `FREELY` | `FREEDOM` | `HEAD_FREE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 323 | `morfolojik` | `L-SHCHHEXUITU` | щхьэхуиту | `FREELY` | `FREE` | `HEAD_FREE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 324 | `morfolojik` | `L-VERIFIED-01131` | щхьэщэхуж | `INDEPENDENT` | `FREEDOM` | `HEAD_FREE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 325 | `morfolojik` | `L-VERIFIED-01131` | щхьэщэхуж | `INDEPENDENT` | `FREE` | `HEAD_FREE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 326 | `morfolojik` | `L-VERIFIED-01131` | щхьэщэхуж | `INDEPENDENT` | `FREELY` | `HEAD_FREE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 327 | `morfolojik` | `L-PEKUKU` | пэкукъу | `NASAL_SEPTUM` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root=R-P / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 328 | `morfolojik` | `L-PEKUKU` | пэкукъу | `NASAL_SEPTUM` | `BODY_PART` | `NOSE_PART` | `root=R-P / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 329 | `morfolojik` | `L-KBD-04057` | пэбг | `NOSE_BRIDGE` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root=R-P / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 330 | `morfolojik` | `L-KBD-04057` | пэбг | `NOSE_BRIDGE` | `BODY_PART` | `NOSE_PART` | `root=R-P / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 331 | `morfolojik` | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` | `NASAL_SEPTUM` | `NOSE_PART` | `root=R-P / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 332 | `morfolojik` | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` | `NOSE_BRIDGE` | `NOSE_PART` | `root=R-P / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 333 | `morfolojik` | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` | `NOSTRIL` | `NOSE_PART` | `root=R-P / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 334 | `morfolojik` | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` | `BODY_PART` | `NOSE_PART` | `root=R-P / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 335 | `morfolojik` | `L-KBD-04061` | пэбзий | `NOSTRIL` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root=R-BZIY / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 336 | `morfolojik` | `L-KBD-04061` | пэбзий | `NOSTRIL` | `BODY_PART` | `NOSE_PART` | `root=R-BZIY / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 337 | `morfolojik` | `L-PEGHUANE` | пэгъуанэ | `NOSTRIL` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 338 | `morfolojik` | `L-PEGHUANE` | пэгъуанэ | `NOSTRIL` | `BODY_PART` | `NOSE_PART` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 339 | `morfolojik` | `L-AUTO-00971` | пэлынцӀ | `BODY_PART` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root=R-LYNTS / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 340 | `morfolojik` | `L-PEGUANEKHER` | пэгъуанэхэр | `NOSTRIL` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 341 | `morfolojik` | `L-PEGUANEKHER` | пэгъуанэхэр | `NOSTRIL` | `BODY_PART` | `NOSE_PART` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 342 | `morfolojik` | `L-PEKURSH` | пэкъурш | `HAWK_NOSED` | `QUARRELSOME` | `NOSE_SHAPE` | `root=R-QHURSH / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 343 | `morfolojik` | `L-PEKURSH` | пэкъурш | `HAWK_NOSED` | `ABYSS` | `NOSE_SHAPE` | `root=R-QHURSH / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 344 | `morfolojik` | `L-PETINE` | пэтӀинэ | `TURNED_UP_NOSE` | `QUARRELSOME` | `NOSE_SHAPE` | `root=R-P / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 345 | `morfolojik` | `L-PETINE` | пэтӀинэ | `TURNED_UP_NOSE` | `ABYSS` | `NOSE_SHAPE` | `root=R-P / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 346 | `morfolojik` | `L-PETS-URE` | пэцӀурэ | `NOSE` | `QUARRELSOME` | `NOSE_SHAPE` | `root=R-P / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 347 | `morfolojik` | `L-PETS-URE` | пэцӀурэ | `NOSE` | `ABYSS` | `NOSE_SHAPE` | `root=R-P / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 348 | `morfolojik` | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` | `HAWK_NOSED` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 349 | `morfolojik` | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` | `TURNED_UP_NOSE` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 350 | `morfolojik` | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` | `NOSE` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 351 | `morfolojik` | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` | `ABYSS` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 352 | `morfolojik` | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` | `TIP_OF_NOSE` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 353 | `morfolojik` | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `HAWK_NOSED` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 354 | `morfolojik` | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `TURNED_UP_NOSE` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 355 | `morfolojik` | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `NOSE` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 356 | `morfolojik` | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `QUARRELSOME` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 357 | `morfolojik` | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `TIP_OF_NOSE` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 358 | `morfolojik` | `L-KBD-04090` | пэнцӀыв | `TIP_OF_NOSE` | `QUARRELSOME` | `NOSE_SHAPE` | `root=R-TSYV / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 359 | `morfolojik` | `L-KBD-04090` | пэнцӀыв | `TIP_OF_NOSE` | `ABYSS` | `NOSE_SHAPE` | `root=R-TSYV / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 360 | `morfolojik` | `L-PE-USHE` | пэӀушэ | `CROOKED` | `QUARRELSOME` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 361 | `morfolojik` | `L-PE-USHE` | пэӀушэ | `CROOKED` | `ABYSS` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 362 | `morfolojik` | `L-PEGHUM` | пэгъум | `NOSE` | `QUARRELSOME` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 363 | `morfolojik` | `L-PEGHUM` | пэгъум | `NOSE` | `ABYSS` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 364 | `morfolojik` | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` | `HAWK_NOSED` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 365 | `morfolojik` | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` | `TURNED_UP_NOSE` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 366 | `morfolojik` | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` | `NOSE` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 367 | `morfolojik` | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` | `QUARRELSOME` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 368 | `morfolojik` | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` | `ABYSS` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 369 | `morfolojik` | `L-PET-EY` | пэтӀей | `SNUB_NOSE` | `QUARRELSOME` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 370 | `morfolojik` | `L-PET-EY` | пэтӀей | `SNUB_NOSE` | `ABYSS` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 371 | `morfolojik` | `L-PEK-YH` | пэкӀыхь | `LONG` | `QUARRELSOME` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 372 | `morfolojik` | `L-PEK-YH` | пэкӀыхь | `LONG` | `ABYSS` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 373 | `morfolojik` | `L-PENSHE` | пэншэ | `NOSELESS` | `HAWK_NOSED` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 374 | `morfolojik` | `L-PENSHE` | пэншэ | `NOSELESS` | `TURNED_UP_NOSE` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 375 | `morfolojik` | `L-PENSHE` | пэншэ | `NOSELESS` | `NOSE` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 376 | `morfolojik` | `L-PENSHE` | пэншэ | `NOSELESS` | `QUARRELSOME` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 377 | `morfolojik` | `L-PENSHE` | пэншэ | `NOSELESS` | `ABYSS` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 378 | `morfolojik` | `L-PEPLH` | пэплъ | `RED` | `QUARRELSOME` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 379 | `morfolojik` | `L-PEPLH` | пэплъ | `RED` | `ABYSS` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 380 | `morfolojik` | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `HAWK_NOSED` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 381 | `morfolojik` | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `TURNED_UP_NOSE` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 382 | `morfolojik` | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `NOSE` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 383 | `morfolojik` | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `QUARRELSOME` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 384 | `morfolojik` | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `ABYSS` | `NOSE_SHAPE` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 440 | `morfolojik` | `L-PEFYQ` | пэфыкъ | `FLAT_NOSE` | `NAUGHTY` | `BODY_PART` | `root=R-P / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 441 | `morfolojik` | `L-PEFYQ` | пэфыкъ | `FLAT_NOSE` | `LIPSTICK` | `BODY_PART` | `root=R-P / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 442 | `morfolojik` | `L-PEFYQ` | пэфыкъ | `FLAT_NOSE` | `MOUND` | `BODY_PART` | `root=R-P / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 443 | `morfolojik` | `L-PESHCHXQYN` | пэщхъын | `NOSE` | `NAUGHTY` | `BODY_PART` | `root=R-SHCHKH / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 444 | `morfolojik` | `L-PESHCHXQYN` | пэщхъын | `NOSE` | `LIPSTICK` | `BODY_PART` | `root=R-SHCHKH / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 445 | `morfolojik` | `L-PESHCHXQYN` | пэщхъын | `NOSE` | `MOUND` | `BODY_PART` | `root=R-SHCHKH / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 446 | `morfolojik` | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` | `FLAT_NOSE` | `BODY_PART` | `root=R-UMP / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 447 | `morfolojik` | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` | `NOSE` | `BODY_PART` | `root=R-UMP / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 448 | `morfolojik` | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` | `LIPSTICK` | `BODY_PART` | `root=R-UMP / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 449 | `morfolojik` | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` | `MOUND` | `BODY_PART` | `root=R-UMP / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 450 | `morfolojik` | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` | `FLAT_NOSE` | `BODY_PART` | `root=R-IWO / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 451 | `morfolojik` | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` | `NOSE` | `BODY_PART` | `root=R-IWO / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 452 | `morfolojik` | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` | `NAUGHTY` | `BODY_PART` | `root=R-IWO / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 453 | `morfolojik` | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` | `MOUND` | `BODY_PART` | `root=R-IWO / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 454 | `morfolojik` | `L-KBD-04089` | пэнтх | `MOUND` | `FLAT_NOSE` | `BODY_PART` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 455 | `morfolojik` | `L-KBD-04089` | пэнтх | `MOUND` | `NOSE` | `BODY_PART` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 456 | `morfolojik` | `L-KBD-04089` | пэнтх | `MOUND` | `NAUGHTY` | `BODY_PART` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 457 | `morfolojik` | `L-KBD-04089` | пэнтх | `MOUND` | `LIPSTICK` | `BODY_PART` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 605 | `morfolojik` | `L-SHHXHEL` | щхьэл | `MILL` | `SHALUSHKA` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 606 | `morfolojik` | `L-SHHXHEL` | щхьэл | `MILL` | `MILL_BASE` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 607 | `morfolojik` | `L-SHHXHEL` | щхьэл | `MILL` | `PLANT_SMUT` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 608 | `morfolojik` | `L-SHCHHELYKUEE` | щхьэлыкъуэ | `SHALUSHKA` | `MILL` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 609 | `morfolojik` | `L-SHCHHELYKUEE` | щхьэлыкъуэ | `SHALUSHKA` | `MILL_BASE` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 610 | `morfolojik` | `L-SHCHHELYKUEE` | щхьэлыкъуэ | `SHALUSHKA` | `PLANT_SMUT` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 611 | `morfolojik` | `L-SHCHHELYKUEE` | щхьэлыкъуэ | `SHALUSHKA` | `MILL_WATER` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 612 | `morfolojik` | `L-KBD-05432` | щхьэлъащӀэ | `MILL_BASE` | `MILL` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 613 | `morfolojik` | `L-KBD-05432` | щхьэлъащӀэ | `MILL_BASE` | `SHALUSHKA` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 614 | `morfolojik` | `L-KBD-05432` | щхьэлъащӀэ | `MILL_BASE` | `PLANT_SMUT` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 615 | `morfolojik` | `L-KBD-05432` | щхьэлъащӀэ | `MILL_BASE` | `MILL_WATER` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 616 | `morfolojik` | `L-KBD-05433` | щхьэлъэфӀей | `PLANT_SMUT` | `MILL` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 617 | `morfolojik` | `L-KBD-05433` | щхьэлъэфӀей | `PLANT_SMUT` | `SHALUSHKA` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 618 | `morfolojik` | `L-KBD-05433` | щхьэлъэфӀей | `PLANT_SMUT` | `MILL_BASE` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 619 | `morfolojik` | `L-KBD-05433` | щхьэлъэфӀей | `PLANT_SMUT` | `MILL_WATER` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 620 | `morfolojik` | `L-KBD-05434` | щхьэлыпс | `MILL_WATER` | `SHALUSHKA` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 621 | `morfolojik` | `L-KBD-05434` | щхьэлыпс | `MILL_WATER` | `MILL_BASE` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 622 | `morfolojik` | `L-KBD-05434` | щхьэлыпс | `MILL_WATER` | `PLANT_SMUT` | `HEAD_MILL` | `root=R-SHHXHEL / wf=WF-SHHXHEL` | `ERISILEBILIR` | kök ailesi üyeliği |
| 753 | `morfolojik` | `L-SHCHHEUZ` | щхьэуз | `HEADACHE` | `ANNOYING` | `HEAD_PAIN` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 879 | `morfolojik` | `L-SHCHHEZH` | щхьэж | `EVERY` | `SEPARATE` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 880 | `morfolojik` | `L-SHCHHEZH` | щхьэж | `EVERY` | `SEPARATELY` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 881 | `morfolojik` | `L-SHCHHEZH` | щхьэж | `EVERY` | `HARD` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 882 | `morfolojik` | `L-SHCHHEZH` | щхьэж | `EVERY` | `ISOLATION` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 883 | `morfolojik` | `L-SHCHHEXUE` | щхьэхуэ | `SEPARATE` | `EVERY` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 884 | `morfolojik` | `L-SHCHHEXUE` | щхьэхуэ | `SEPARATE` | `HARD` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 885 | `morfolojik` | `L-SHCHHEXUE` | щхьэхуэ | `SEPARATE` | `ISOLATION` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 886 | `morfolojik` | `L-SHCHHEXUEU` | щхьэхуэу | `SEPARATELY` | `EVERY` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 887 | `morfolojik` | `L-SHCHHEXUEU` | щхьэхуэу | `SEPARATELY` | `HARD` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 888 | `morfolojik` | `L-SHCHHEXUEU` | щхьэхуэу | `SEPARATELY` | `ISOLATION` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 889 | `morfolojik` | `L-SHCHHEXUEU` | щхьэхуэу | `SEPARATELY` | `FREELANCER` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 890 | `morfolojik` | `L-SHCHHEXUESHCHE` | щхьэхуещэ | `HARD` | `EVERY` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 891 | `morfolojik` | `L-SHCHHEXUESHCHE` | щхьэхуещэ | `HARD` | `SEPARATE` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 892 | `morfolojik` | `L-SHCHHEXUESHCHE` | щхьэхуещэ | `HARD` | `SEPARATELY` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 893 | `morfolojik` | `L-SHCHHEXUESHCHE` | щхьэхуещэ | `HARD` | `ISOLATION` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 894 | `morfolojik` | `L-SHCHHEXUE-SHCHHEXUEU` | щхьэхуэ-щхьэхуэу | `SEPARATELY` | `EVERY` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 895 | `morfolojik` | `L-SHCHHEXUE-SHCHHEXUEU` | щхьэхуэ-щхьэхуэу | `SEPARATELY` | `HARD` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 896 | `morfolojik` | `L-SHCHHEXUE-SHCHHEXUEU` | щхьэхуэ-щхьэхуэу | `SEPARATELY` | `ISOLATION` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 897 | `morfolojik` | `L-SHCHHEXUE-SHCHHEXUEU` | щхьэхуэ-щхьэхуэу | `SEPARATELY` | `FREELANCER` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 898 | `morfolojik` | `L-VERIFIED-01690` | щхьэхуэныгъэ | `ISOLATION` | `EVERY` | `HEAD_SELF` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 899 | `morfolojik` | `L-VERIFIED-01690` | щхьэхуэныгъэ | `ISOLATION` | `SEPARATE` | `HEAD_SELF` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 900 | `morfolojik` | `L-VERIFIED-01690` | щхьэхуэныгъэ | `ISOLATION` | `HARD` | `HEAD_SELF` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 901 | `morfolojik` | `L-VERIFIED-01848` | щхьэхуэлажьэ | `FREELANCER` | `EVERY` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 902 | `morfolojik` | `L-VERIFIED-01848` | щхьэхуэлажьэ | `FREELANCER` | `SEPARATE` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 903 | `morfolojik` | `L-VERIFIED-01848` | щхьэхуэлажьэ | `FREELANCER` | `SEPARATELY` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 904 | `morfolojik` | `L-VERIFIED-01848` | щхьэхуэлажьэ | `FREELANCER` | `HARD` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 905 | `morfolojik` | `L-KBD-05468` | щхьэхуэпӀу | `INDEPENDENTLY` | `EVERY` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 906 | `morfolojik` | `L-KBD-05468` | щхьэхуэпӀу | `INDEPENDENTLY` | `SEPARATE` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 907 | `morfolojik` | `L-KBD-05468` | щхьэхуэпӀу | `INDEPENDENTLY` | `SEPARATELY` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 908 | `morfolojik` | `L-KBD-05468` | щхьэхуэпӀу | `INDEPENDENTLY` | `HARD` | `HEAD_SELF` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 997 | `morfolojik` | `L-HEDE` | хьэдэ | `DEAD` | `GRAVE` | `DEAD_BODY` | `root=R-LHE / wf=WF-LHE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 998 | `morfolojik` | `L-VERIFIED-01976` | хьэдащхьэ | `GRAVE` | `DEAD` | `DEAD_BODY` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1011 | `morfolojik` | `L-SHCHHEPE` | щхьэпэ | `USEFUL` | `CONTRADICTION` | `HEAD_BENEFIT` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1012 | `morfolojik` | `L-KBD-05448` | щхьэпэджэн | `CONTRADICTION` | `USEFUL` | `HEAD_BENEFIT` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1013 | `morfolojik` | `L-KBD-05449` | щхьэпэжын | `USEFUL` | `CONTRADICTION` | `HEAD_BENEFIT` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1014 | `morfolojik` | `L-SHCHHENTE` | щхьэнтэ | `PILLOW` | `SHAVEN` | `HEAD_REST` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1015 | `morfolojik` | `L-KBD-05411` | щхьэбалыджэ | `SHAVEN` | `PILLOW` | `HEAD_REST` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1025 | `morfolojik` | `L-NEBAL` | нэбал | `WITH_BULGING_EYES` | `FALCON` | `BULGING_EYE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1026 | `morfolojik` | `L-KBD-03679` | нэбажэ | `FALCON` | `WITH_BULGING_EYES` | `BULGING_EYE` | `root=R-NE / wf=WF-NE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1048 | `morfolojik` | `L-SHCHHEZAKUEE` | щхьэзакъуэ | `ALONE` | `DIZZINESS` | `HEAD_SOLO` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1049 | `morfolojik` | `L-SHCHHEZE` | щхьэзэ | `DIZZINESS` | `ALONE` | `HEAD_SOLO` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1050 | `morfolojik` | `L-SHCHHEZE` | щхьэзэ | `DIZZINESS` | `SELF_WORKER` | `HEAD_SOLO` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1051 | `morfolojik` | `L-VERIFIED-01962` | щхьэзакъуэрылажьэ | `SELF_WORKER` | `ALONE` | `HEAD_SOLO` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1052 | `morfolojik` | `L-VERIFIED-01962` | щхьэзакъуэрылажьэ | `SELF_WORKER` | `DIZZINESS` | `HEAD_SOLO` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1055 | `morfolojik` | `L-VERIFIED-01897` | тхьэбзэгъуджэ | `UNMARKED` | `MARK` | `EAR_MARK` | `root=R-TH / wf=WF-TKHEBZE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1059 | `morfolojik` | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` | `LAMPSHADE` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1060 | `morfolojik` | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` | `VEIL` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1061 | `morfolojik` | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` | `PUT_ON_HEAD` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1062 | `morfolojik` | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` | `HEADWEAR` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1063 | `morfolojik` | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` | `HEADBAND` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1064 | `morfolojik` | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` | `EXECUTION` | `HEAD_COVER` | `root=R-LHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1065 | `morfolojik` | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` | `VEIL` | `HEAD_COVER` | `root=R-LHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1066 | `morfolojik` | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` | `PUT_ON_HEAD` | `HEAD_COVER` | `root=R-LHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1067 | `morfolojik` | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` | `HEADWEAR` | `HEAD_COVER` | `root=R-LHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1068 | `morfolojik` | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` | `HEADBAND` | `HEAD_COVER` | `root=R-LHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1069 | `morfolojik` | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` | `EXECUTION` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1070 | `morfolojik` | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` | `LAMPSHADE` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1071 | `morfolojik` | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` | `PUT_ON_HEAD` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1072 | `morfolojik` | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` | `HEADWEAR` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1073 | `morfolojik` | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` | `EXECUTION` | `HEAD_COVER` | `root=R-QHU / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1074 | `morfolojik` | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` | `LAMPSHADE` | `HEAD_COVER` | `root=R-QHU / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1075 | `morfolojik` | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` | `VEIL` | `HEAD_COVER` | `root=R-QHU / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1076 | `morfolojik` | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` | `HEADWEAR` | `HEAD_COVER` | `root=R-QHU / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1077 | `morfolojik` | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` | `HEADBAND` | `HEAD_COVER` | `root=R-QHU / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1078 | `morfolojik` | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` | `EXECUTION` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1079 | `morfolojik` | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` | `LAMPSHADE` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1080 | `morfolojik` | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` | `VEIL` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1081 | `morfolojik` | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` | `PUT_ON_HEAD` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1082 | `morfolojik` | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` | `HEADBAND` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1083 | `morfolojik` | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` | `EXECUTION` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1084 | `morfolojik` | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` | `LAMPSHADE` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1085 | `morfolojik` | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` | `PUT_ON_HEAD` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1086 | `morfolojik` | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` | `HEADWEAR` | `HEAD_COVER` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1105 | `morfolojik` | `L-SHCHHESHCHYTKHU` | щхьэщытхъу | `BOASTFUL` | `BOASTING` | `HEAD_BOAST` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1106 | `morfolojik` | `L-VERIFIED-00489` | щхьэщытхъугъэ | `BOASTING` | `BOASTFUL` | `HEAD_BOAST` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1110 | `morfolojik` | `L-SHCHHERYUEN` | щхьэрыуэн | `STUMBLE` | `BIG_HEAD` | `HEAD_ERROR` | `root=R-U / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1111 | `morfolojik` | `L-KBD-05463` | щхьэумэ | `BIG_HEAD` | `STUMBLE` | `HEAD_ERROR` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1114 | `morfolojik` | `L-SHCHHEH-PSEHU` | щхьэхь-псэхьу | `FAST` | `PANIC` | `HEAD_PANIC` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1115 | `morfolojik` | `L-VERIFIED-01614` | щхьэхь-псэхь | `PANIC` | `FAST` | `HEAD_PANIC` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1116 | `morfolojik` | `L-VERIFIED-01614` | щхьэхь-псэхь | `PANIC` | `QUICKLY` | `HEAD_PANIC` | `root=R-SHHYE / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1117 | `morfolojik` | `L-VERIFIED-02292` | щхьэхьу | `QUICKLY` | `FAST` | `HEAD_PANIC` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1118 | `morfolojik` | `L-VERIFIED-02292` | щхьэхьу | `QUICKLY` | `PANIC` | `HEAD_PANIC` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1156 | `morfolojik` | `L-EZAGHE` | Ӏэзагъэ | `MASTERY` | `SIGN_LANGUAGE` | `HAND_SKILL` | `root=R-EZ / wf=WF-1E` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1157 | `morfolojik` | `L-KBD-00195` | Ӏэпэтэрмэш | `SIGN_LANGUAGE` | `MASTERY` | `HAND_SKILL` | `root=R-P / wf=WF-1E` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1159 | `morfolojik` | `L-VERIFIED-00176` | лъабэдий | `TEACH_CHILD_WALK` | `SHIN` | `LEG_LENGTH` | `root=R-LHE / wf=WF-LHE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1160 | `morfolojik` | `L-KBD-03337` | лъакъуэдий | `SHIN` | `TEACH_CHILD_WALK` | `LEG_LENGTH` | `root=R-LHE / wf=WF-LHE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1161 | `morfolojik` | `L-VERIFIED-00302` | щхьэгуэ | `HORNLESS` | `BALD` | `HEAD_BARE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1162 | `morfolojik` | `L-VERIFIED-00302` | щхьэгуэ | `HORNLESS` | `UNCOVERED` | `HEAD_BARE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1163 | `morfolojik` | `L-VERIFIED-00302` | щхьэгуэ | `HORNLESS` | `CLEARLY_PLAIN` | `HEAD_BARE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1164 | `morfolojik` | `L-VERIFIED-01065` | щхьэфэкъу | `BALD` | `HORNLESS` | `HEAD_BARE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1165 | `morfolojik` | `L-VERIFIED-01065` | щхьэфэкъу | `BALD` | `UNCOVERED` | `HEAD_BARE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1166 | `morfolojik` | `L-VERIFIED-01065` | щхьэфэкъу | `BALD` | `CLEARLY_PLAIN` | `HEAD_BARE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1167 | `morfolojik` | `L-VERIFIED-01245` | щхьэфэху | `BALD` | `HORNLESS` | `HEAD_BARE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1168 | `morfolojik` | `L-VERIFIED-01245` | щхьэфэху | `BALD` | `UNCOVERED` | `HEAD_BARE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1169 | `morfolojik` | `L-VERIFIED-01245` | щхьэфэху | `BALD` | `CLEARLY_PLAIN` | `HEAD_BARE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1170 | `morfolojik` | `L-KBD-05460` | щхьэтепӀэншэ | `UNCOVERED` | `HORNLESS` | `HEAD_BARE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1171 | `morfolojik` | `L-KBD-05460` | щхьэтепӀэншэ | `UNCOVERED` | `BALD` | `HEAD_BARE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1172 | `morfolojik` | `L-KBD-05460` | щхьэтепӀэншэ | `UNCOVERED` | `CLEARLY_PLAIN` | `HEAD_BARE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1173 | `morfolojik` | `L-KBD-05462` | щхьэтечу | `CLEARLY_PLAIN` | `HORNLESS` | `HEAD_BARE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1174 | `morfolojik` | `L-KBD-05462` | щхьэтечу | `CLEARLY_PLAIN` | `BALD` | `HEAD_BARE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1175 | `morfolojik` | `L-KBD-05462` | щхьэтечу | `CLEARLY_PLAIN` | `UNCOVERED` | `HEAD_BARE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1182 | `morfolojik` | `L-VERIFIED-01205` | щхьэуэ | `SMOKE_POISONING` | `HEAD_HIT` | `HEAD_HIT` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1183 | `morfolojik` | `L-KBD-05451` | щхьэрыӀун | `HEAD_HIT` | `SMOKE_POISONING` | `HEAD_HIT` | `root=R-IWO / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1187 | `morfolojik` | `L-KBD-00140` | Ӏэгуэ | `HANDFUL` | `RELATIVES` | `HAND_GESTURE` | `root=R-1E / wf=WF-1E` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1188 | `morfolojik` | `L-KBD-00201` | Ӏэулэд | `RELATIVES` | `HANDFUL` | `HAND_GESTURE` | `root=R-1E / wf=WF-1E` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1261 | `morfolojik` | `L-KBD-05408` | щхьэӀуо | `THRESH` | `PERMANENTLY` | `HEAD_OPEN` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1262 | `morfolojik` | `L-KBD-05408` | щхьэӀуо | `THRESH` | `FULL` | `HEAD_OPEN` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1263 | `morfolojik` | `L-KBD-05409` | щхьэӀуу | `PERMANENTLY` | `THRESH` | `HEAD_OPEN` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1264 | `morfolojik` | `L-KBD-05409` | щхьэӀуу | `PERMANENTLY` | `FULL` | `HEAD_OPEN` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1265 | `morfolojik` | `L-KBD-05410` | щхьэӀууду | `FULL` | `THRESH` | `HEAD_OPEN` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1266 | `morfolojik` | `L-KBD-05410` | щхьэӀууду | `FULL` | `PERMANENTLY` | `HEAD_OPEN` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1267 | `morfolojik` | `L-KBD-05428` | щхьэкӀуае | `GRIEF` | `TOUCHY` | `HEAD_DISEASE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1268 | `morfolojik` | `L-KBD-05429` | щхьэкӀуэ | `MESSENGER` | `GRIEF` | `HEAD_DISEASE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1269 | `morfolojik` | `L-KBD-05429` | щхьэкӀуэ | `MESSENGER` | `TOUCHY` | `HEAD_DISEASE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1270 | `morfolojik` | `L-KBD-05430` | щхьэкӀуэн | `SADDEN` | `GRIEF` | `HEAD_DISEASE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1271 | `morfolojik` | `L-KBD-05430` | щхьэкӀуэн | `SADDEN` | `MESSENGER` | `HEAD_DISEASE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1272 | `morfolojik` | `L-KBD-05430` | щхьэкӀуэн | `SADDEN` | `TOUCHY` | `HEAD_DISEASE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1273 | `morfolojik` | `L-KBD-05431` | щхьэкӀуэх | `TOUCHY` | `GRIEF` | `HEAD_DISEASE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1274 | `morfolojik` | `L-KBD-05431` | щхьэкӀуэх | `TOUCHY` | `MESSENGER` | `HEAD_DISEASE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1275 | `morfolojik` | `L-KBD-05431` | щхьэкӀуэх | `TOUCHY` | `SADDEN` | `HEAD_DISEASE` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1276 | `morfolojik` | `L-KBD-05450` | щхьэпэлъахъшэ | `LOW_SHORT` | `INDOLENCE` | `HEAD_LOW` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1277 | `morfolojik` | `L-KBD-05467` | щхьэх | `INDOLENCE` | `LOW_SHORT` | `HEAD_LOW` | `root=R-SHCHH / wf=WF-SHHA` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1292 | `morfolojik` | `L-PEZELHAFE` | пэзелъафэ | `RUNNY_NOSE` | `SYPHILIS` | `NOSE_AILMENT` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |
| 1293 | `morfolojik` | `L-PEIUE` | пэиуэ | `SYPHILIS` | `RUNNY_NOSE` | `NOSE_AILMENT` | `root=R-PE / wf=WF-PE` | `ERISILEBILIR` | kök ailesi üyeliği |

## 4. Kontrol 3 — Yeniden Erişilemeyen İlişkiler (`ERISILEMEZ`)

Toplam **70** ilişki, mevcut `lexemes.json` / `roots.json` / `word_families.json` bağlantıları üzerinden kaynak ile hedef kavram arasında ortak `rootId`, `rootIds` veya `wordFamilyId` eşleşmesi üretmemektedir:

| # | Alt-Tip | `lexemeId` | Form | Kaynak | Hedef | `via` | Kaynak `rootId` / `wfId` | Eksik Halka |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 570 | `morfolojik` | `L-KHEZYR1UPE` | хьэзырӀупэ | `CARTRIDGE_CAP` | `ANTIQUE_BARREL_LOADING_SHOTGUNS` | `WEAPON_PART` | `root=R-PE / wf=WF-PE` | farklı kök/aile kümeleri |
| 575 | `morfolojik` | `L-KBD-00086` | ӀурыуфӀыцӀыкӀын | `CRY` | `GRAY` | `COLOR` | `root=R-FIY / wf=WF-FIY` | farklı kök/aile kümeleri |
| 576 | `morfolojik` | `L-KBD-00087` | ӀурыущхъуэнтӀыкӀын | `NUMB_LIPS` | `GRAY` | `COLOR` | `root=R-BZE / wf=WF-BZA` | farklı kök/aile kümeleri |
| 577 | `morfolojik` | `L-KBD-00087` | ӀурыущхъуэнтӀыкӀын | `NUMB_LIPS` | `CRY` | `COLOR` | `root=R-BZE / wf=WF-BZA` | farklı kök/aile kümeleri |
| 578 | `morfolojik` | `L-SHYQHUANE` | щыкъуанэ | `WIFE_MOTHER` | `WIFE_SISTER` | `KINSHIP` | `root=R-ANA / wf=WF-ANA` | farklı kök/aile kümeleri |
| 579 | `morfolojik` | `L-SHYQHUANE` | щыкъуанэ | `WIFE_MOTHER` | `IN_LAWS` | `KINSHIP` | `root=R-ANA / wf=WF-ANA` | farklı kök/aile kümeleri |
| 580 | `morfolojik` | `L-SHYQHUANE` | щыкъуанэ | `WIFE_MOTHER` | `WIFE_BROTHER` | `KINSHIP` | `root=R-ANA / wf=WF-ANA` | farklı kök/aile kümeleri |
| 581 | `morfolojik` | `L-SHYQHUANE` | щыкъуанэ | `WIFE_MOTHER` | `WIFE_FATHER` | `KINSHIP` | `root=R-ANA / wf=WF-ANA` | farklı kök/aile kümeleri |
| 582 | `morfolojik` | `L-SHYQHUANE` | щыкъуанэ | `WIFE_MOTHER` | `FIRSTBORN` | `KINSHIP` | `root=R-ANA / wf=WF-ANA` | farklı kök/aile kümeleri |
| 583 | `morfolojik` | `L-SHYQHUKH` | щыкъухъыджэбз | `WIFE_SISTER` | `WIFE_MOTHER` | `KINSHIP` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 586 | `morfolojik` | `L-SHYQHUKH` | щыкъухъыджэбз | `WIFE_SISTER` | `WIFE_FATHER` | `KINSHIP` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 588 | `morfolojik` | `L-SHYQHU` | щыкъу | `IN_LAWS` | `WIFE_MOTHER` | `KINSHIP` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 591 | `morfolojik` | `L-SHYQHU` | щыкъу | `IN_LAWS` | `WIFE_FATHER` | `KINSHIP` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 593 | `morfolojik` | `L-SHYQHUSHCHALE` | щыкъу щӀалэ | `WIFE_BROTHER` | `WIFE_MOTHER` | `KINSHIP` | `root=R-SHCH / wf=WF-SCHALA` | farklı kök/aile kümeleri |
| 598 | `morfolojik` | `L-SHYQHUADE` | щыкъу адэ | `WIFE_FATHER` | `IN_LAWS` | `KINSHIP` | `root=R-ADA / wf=WF-ADA` | farklı kök/aile kümeleri |
| 599 | `morfolojik` | `L-SHYQHUADE` | щыкъу адэ | `WIFE_FATHER` | `FIRSTBORN` | `KINSHIP` | `root=R-ADA / wf=WF-ADA` | farklı kök/aile kümeleri |
| 600 | `morfolojik` | `L-SHCHYPELHXU` | щыпэлъху | `FIRSTBORN` | `WIFE_MOTHER` | `KINSHIP` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 604 | `morfolojik` | `L-SHCHYPELHXU` | щыпэлъху | `FIRSTBORN` | `WIFE_FATHER` | `KINSHIP` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 623 | `morfolojik` | `L-SHCHYGHUE` | щыгъуэ | `MOURNING` | `PLANTING_TIME` | `TIME` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 625 | `morfolojik` | `L-SHCHYGHUE` | щыгъуэ | `MOURNING` | `BREATHING_SPACE` | `TIME` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 626 | `morfolojik` | `L-VERIFIED-01561` | щылэ | `SILK` | `PLANTING_TIME` | `TIME` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 628 | `morfolojik` | `L-VERIFIED-01561` | щылэ | `SILK` | `BREATHING_SPACE` | `TIME` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 629 | `morfolojik` | `L-VERIFIED-01804` | щыгъуэн | `MOURNING` | `PLANTING_TIME` | `TIME` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 631 | `morfolojik` | `L-VERIFIED-01804` | щыгъуэн | `MOURNING` | `BREATHING_SPACE` | `TIME` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 633 | `morfolojik` | `L-SHCHYNE` | щынэ | `LAMB` | `WORM` | `ANIMAL` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 636 | `morfolojik` | `L-SHCHYNE` | щынэ | `LAMB` | `CRAYFISH` | `ANIMAL` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 638 | `morfolojik` | `L-SHCHYR` | щыр | `CUB` | `WORM` | `ANIMAL` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 641 | `morfolojik` | `L-SHCHYR` | щыр | `CUB` | `CRAYFISH` | `ANIMAL` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 644 | `morfolojik` | `L-VERIFIED-00044` | щыды | `DONKEY` | `WORM` | `ANIMAL` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 645 | `morfolojik` | `L-VERIFIED-00044` | щыды | `DONKEY` | `CRAYFISH` | `ANIMAL` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 648 | `morfolojik` | `L-VERIFIED-01535` | щыдыбз | `SHEASS` | `WORM` | `ANIMAL` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 649 | `morfolojik` | `L-VERIFIED-01535` | щыдыбз | `SHEASS` | `CRAYFISH` | `ANIMAL` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 652 | `morfolojik` | `L-VERIFIED-02481` | щыхьагъу | `PICKED_ON` | `WORM` | `ANIMAL` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 736 | `morfolojik` | `L-GUBGHUE` | губгъуэ | `STEPPE` | `FALLOW_LAND` | `FIELD` | `root=R-GUBGHWE / wf=WF-GUBGHWE` | farklı kök/aile kümeleri |
| 864 | `morfolojik` | `L-SHCHYMYSHCH` | щымыщ | `STRANGER` | `ENEMY` | `RELATION` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 868 | `morfolojik` | `L-SHCHYGHYNYZH` | щыгъыныжь | `OLD_CLOTHES` | `THROW` | `CLOTHES` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 876 | `morfolojik` | `L-PEZHYGHE` | пэжыгъэ | `TRUTH` | `GENTLENESS` | `HONESTY` | `root=R-PE / wf=WF-PE` | farklı kök/aile kümeleri |
| 878 | `morfolojik` | `L-WIKT-KBD-29416` | пэжырыщӀэ | `TRUTHFUL` | `GENTLENESS` | `HONESTY` | `root=R-PEZH / wf=WF-PEZH` | farklı kök/aile kümeleri |
| 985 | `morfolojik` | `L-LHAKHSHE` | лъахъшэ | `LOW_HEIGHT` | `HEARTH_CHAIN` | `HEIGHT_LOW` | `root=R-SHE2 / wf=WF-SHA` | farklı kök/aile kümeleri |
| 986 | `morfolojik` | `L-KBD-03355` | лъахъш | `HEARTH_CHAIN` | `LOW_HEIGHT` | `HEIGHT_LOW` | `root=R-LHE / wf=WF-LHE` | farklı kök/aile kümeleri |
| 988 | `morfolojik` | `L-SHCHYM` | щым | `QUIET` | `DOG_BARK_VERB` | `SOUND` | `root=R-SHCH / wf=WF-SHCH` | farklı kök/aile kümeleri |
| 993 | `morfolojik` | `L-KBD-00060` | Ӏуплъэгъуэ | `VIEW` | `SEEM` | `PERCEPTION` | `root=R-PLHE / wf=WF-PLHE` | farklı kök/aile kümeleri |
| 995 | `morfolojik` | `L-KBD-00061` | Ӏуплъэжын | `LOOK_AGAIN` | `SEEM` | `PERCEPTION` | `root=R-PLHE / wf=WF-PLHE` | farklı kök/aile kümeleri |
| 999 | `morfolojik` | `L-PEGUN` | пэгун | `BUCKET` | `TOY_BOX` | `CONTAINER` | `root=R-PE / wf=WF-PE` | farklı kök/aile kümeleri |
| 1003 | `morfolojik` | `L-KBD-04837` | хьэӀусыпэ | `AUTHORITATIVE` | `TOY_BOX` | `CONTAINER` | `root=R-P / wf=WF-PE` | farklı kök/aile kümeleri |
| 1006 | `morfolojik` | `L-PEGUNYKUE` | пэгуныкъу | `BUCKET_HANDLE` | `TOY_BOX` | `CONTAINER` | `root=R-PE / wf=WF-PE` | farklı kök/aile kümeleri |
| 1042 | `morfolojik` | `L-HELU` | хьэлу | `FLATBREAD` | `BAGEL` | `BREAD` | `root=R-LHE / wf=WF-LHE` | farklı kök/aile kümeleri |
| 1109 | `morfolojik` | `L-VERIFIED-02613` | нэщхы-гущх | `FACE` | `TERRIBLE` | `CHEERFUL` | `root=R-NE / wf=WF-NE-EXPRESSION` | farklı kök/aile kümeleri |
| 1126 | `morfolojik` | `L-PEDZHEZHYN` | пэджэжын | `RESPOND` | `REPLY` | `ANSWER_CALL` | `root=R-J / wf=WF-PE` | farklı kök/aile kümeleri |
| 1130 | `morfolojik` | `L-UNK-YBZE` | ӀункӀыбзэ | `KEY` | `CAULDRON` | `TOOL` | `root=R-UN / wf=WF-BZA` | farklı kök/aile kümeleri |
| 1132 | `morfolojik` | `L-UNE` | Ӏунэ | `NAIL` | `CAULDRON` | `TOOL` | `root=R-1E / wf=WF-WNA` | farklı kök/aile kümeleri |
| 1139 | `morfolojik` | `L-KBD-00906` | джэгупӀэ | `PLAYGROUND` | `LIP_CORNER` | `LOCATION` | `root=R-DZHE_1 / wf=WF-DZHE_1` | farklı kök/aile kümeleri |
| 1145 | `morfolojik` | `L-VERIFIED-01933` | шхэпс | `GLUE_ADHESIVE` | `BARLEY_SOUP` | `SOUP_FOOD` | `root=R-PS / wf=WF-SHKHA` | farklı kök/aile kümeleri |
| 1176 | `morfolojik` | `L-VERIFIED-00645` | нэхай | `SULLEN` | `SINLESS` | `INNOCENT` | `root=R-NE / wf=WF-NE-EXPRESSION` | farklı kök/aile kümeleri |
| 1179 | `morfolojik` | `L-KBD-03723` | нэхей | `REVENGE` | `SINLESS` | `INNOCENT` | `root=R-NE / wf=WF-NE` | farklı kök/aile kümeleri |
| 1219 | `morfolojik` | `L-KBD-04080` | пэкӀуэтэн | `ADVANCE` | `WALK_FORWARD` | `MOVE_FORWARD` | `root=R-KUET / wf=WF-PE` | farklı kök/aile kümeleri |
| 1222 | `morfolojik` | `L-WIKT-KBD-33795` | пэрыкӀуэтэн | `APPROACH_FRONT` | `WALK_FORWARD` | `MOVE_FORWARD` | `root=R-KUET / wf=WF-KUET` | farklı kök/aile kümeleri |
| 1224 | `morfolojik` | `L-WIKT-KBD-33830` | пэщӀэкӀуэтэн | `APPROACH_FRONT` | `WALK_FORWARD` | `MOVE_FORWARD` | `root=R-KUET / wf=WF-KUET` | farklı kök/aile kümeleri |
| 1225 | `morfolojik` | `L-KBD-04101` | пэрыгъэтӀысхьэн | `SEAT_IN_FRONT` | `AMBUSH` | `CAUSATIVE_SIT` | `root=R-S / wf=WF-S` | farklı kök/aile kümeleri |
| 1228 | `morfolojik` | `L-WIKT-KBD-33821` | пэщӀэгъэтӀысхьэн | `SEAT_UNDER_FRONT` | `AMBUSH` | `CAUSATIVE_SIT` | `root=R-S / wf=WF-S` | farklı kök/aile kümeleri |
| 1234 | `morfolojik` | `L-WIKT-KBD-33791` | пэрыгъэщэтэн | `SLOW` | `ROLL_FORWARD_CAUS` | `CAUSATIVE_ROLL` | `root=R-SHCHET / wf=WF-SHCHET` | farklı kök/aile kümeleri |
| 1253 | `morfolojik` | `L-KBD-04878` | хьэлӀамэцӀыртӀ | `PASTRY_SWEET` | `CORN_BREAD_PASTRY` | `TRADITIONAL_FOOD` | `root=R-LHE / wf=WF-LHE` | farklı kök/aile kümeleri |
| 1255 | `morfolojik` | `L-KBD-04881` | хьэлывэдэлъхьэ | `STUFFED_PASTRY` | `CORN_BREAD_PASTRY` | `TRADITIONAL_FOOD` | `root=R-LHE / wf=WF-LHE` | farklı kök/aile kümeleri |
| 1256 | `morfolojik` | `L-KBD-04882` | хьэлэжьей | `CORN_BREAD_PASTRY` | `PASTRY_SWEET` | `TRADITIONAL_FOOD` | `root=R-LEZH / wf=WF-LEZH` | farklı kök/aile kümeleri |
| 1257 | `morfolojik` | `L-KBD-04882` | хьэлэжьей | `CORN_BREAD_PASTRY` | `STUFFED_PASTRY` | `TRADITIONAL_FOOD` | `root=R-LEZH / wf=WF-LEZH` | farklı kök/aile kümeleri |
| 1279 | `morfolojik` | `L-PEKUEU` | пэкъуу | `RESIN` | `CROSSBILL` | `BIRD_SPECIES` | `root=R-PE / wf=WF-PE` | farklı kök/aile kümeleri |
| 1280 | `morfolojik` | `L-KMOKSY-BIRD-021` | пэкъыу | `CROSSBILL` | `RESIN` | `BIRD_SPECIES` | `root=R-SHHYE / wf=WF-SHHA` | farklı kök/aile kümeleri |
| 1281 | `morfolojik` | `L-PELHAUE` | пэлъауэ | `STRAIGHT_CINQUEFOIL` | `TOMATO` | `PLANT_SPECIES` | `root=R-P / wf=WF-PE` | farklı kök/aile kümeleri |
| 1282 | `morfolojik` | `L-HAKUNOV-PLANT-043` | пэлъыркъиху | `BUTTERCUP` | `TOMATO` | `PLANT_SPECIES` | `root=R-PE / wf=WF-PE` | farklı kök/aile kümeleri |
| 1283 | `morfolojik` | `L-HAKUNOV-PLANT-081` | пэлъкъауэ | `BUTTERCUP` | `TOMATO` | `PLANT_SPECIES` | `root=R-PE / wf=WF-PE` | farklı kök/aile kümeleri |

## 5. Dry-Run ve Geri Dönüş (Rollback) Hazırlık Matrisi

| Kontrol Kalemi | Değer / Durum | Doğrulama |
| :--- | :--- | :---: |
| Dry-Run Komutu | `python scripts/task_graph_001f_apply.py --faz 2` | **PASS** (`hata: 0`, `zatenUygulanmis: 0`) |
| Canlı `lexemes.json` İçinde Mevcut Kenar | `1302 / 1302` | **PASS** (`%100` eşleşme) |
| Faz 2 Yedek Hedefi (Kilitli) | `storage/_backups/lexemes_001f_faz2_<TIMESTAMP>.json` | Faz 2B/2C onayı ile oluşacak |
| Faz 2 Arşiv Hedefi (Kilitli) | `storage/_archive/graph_001f_faz2_uygulanan_<TIMESTAMP>.json` | Çıkarılan kenarların tam arşivi |
| Faz 2 İşlem Günlüğü (Kilitli) | `storage/_txn/graph_001f_txn_<TIMESTAMP>_faz2.json` | İki aşamalı atomik yazım (`PREPARED -> COMMITTED`) |
| Rollback Protokolü | `storage/_backups/` tam geri yükleme + SHA-256 doğrulama + `npm run validate:data` | Faz 1 ile aynı atomik güvenlik modeli |

## 6. `1.302` Morfolojik / Anatomik İlişkinin Tam Listesi

| # | Alt-Tip | `lexemeId` | Form | Kaynak | Hedef | `via` | Kök / Aile Bağlantısı | Erişim |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| 1 | `morfolojik` | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 2 | `morfolojik` | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 3 | `morfolojik` | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 4 | `morfolojik` | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 5 | `morfolojik` | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 6 | `morfolojik` | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 7 | `morfolojik` | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 8 | `morfolojik` | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE,R-X` | `ERISILEBILIR` |
| 9 | `morfolojik` | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 10 | `morfolojik` | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 11 | `morfolojik` | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 12 | `morfolojik` | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 13 | `morfolojik` | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 14 | `morfolojik` | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 15 | `morfolojik` | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 16 | `morfolojik` | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 17 | `morfolojik` | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE,R-X` | `ERISILEBILIR` |
| 18 | `morfolojik` | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 19 | `morfolojik` | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 20 | `morfolojik` | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 21 | `morfolojik` | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 22 | `morfolojik` | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 23 | `morfolojik` | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 24 | `morfolojik` | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 25 | `morfolojik` | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 26 | `morfolojik` | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 27 | `morfolojik` | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 28 | `morfolojik` | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 29 | `morfolojik` | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 30 | `morfolojik` | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 31 | `morfolojik` | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 32 | `morfolojik` | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 33 | `morfolojik` | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 34 | `morfolojik` | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 35 | `morfolojik` | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 36 | `morfolojik` | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 37 | `morfolojik` | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 38 | `morfolojik` | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 39 | `morfolojik` | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 40 | `morfolojik` | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 41 | `morfolojik` | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 42 | `morfolojik` | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 43 | `morfolojik` | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 44 | `morfolojik` | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 45 | `morfolojik` | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 46 | `morfolojik` | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 47 | `morfolojik` | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 48 | `morfolojik` | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE,R-ZHE` | `ERISILEBILIR` |
| 49 | `morfolojik` | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 50 | `morfolojik` | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 51 | `morfolojik` | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 52 | `morfolojik` | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 53 | `morfolojik` | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 54 | `morfolojik` | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 55 | `morfolojik` | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 56 | `morfolojik` | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 57 | `morfolojik` | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 58 | `morfolojik` | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 59 | `morfolojik` | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 60 | `morfolojik` | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 61 | `morfolojik` | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 62 | `morfolojik` | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 63 | `morfolojik` | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 64 | `morfolojik` | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 65 | `morfolojik` | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 66 | `morfolojik` | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 67 | `morfolojik` | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 68 | `morfolojik` | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 69 | `morfolojik` | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 70 | `morfolojik` | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 71 | `morfolojik` | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 72 | `morfolojik` | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 73 | `morfolojik` | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 74 | `morfolojik` | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 75 | `morfolojik` | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 76 | `morfolojik` | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 77 | `morfolojik` | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 78 | `morfolojik` | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 79 | `morfolojik` | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 80 | `morfolojik` | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 81 | `morfolojik` | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 82 | `morfolojik` | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 83 | `morfolojik` | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 84 | `morfolojik` | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 85 | `morfolojik` | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 86 | `morfolojik` | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 87 | `morfolojik` | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 88 | `morfolojik` | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 89 | `morfolojik` | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 90 | `morfolojik` | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 91 | `morfolojik` | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 92 | `morfolojik` | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 93 | `morfolojik` | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 94 | `morfolojik` | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 95 | `morfolojik` | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 96 | `morfolojik` | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 97 | `morfolojik` | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 98 | `morfolojik` | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 99 | `morfolojik` | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 100 | `morfolojik` | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 101 | `morfolojik` | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 102 | `morfolojik` | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 103 | `morfolojik` | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 104 | `morfolojik` | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 105 | `morfolojik` | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 106 | `morfolojik` | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 107 | `morfolojik` | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 108 | `morfolojik` | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 109 | `morfolojik` | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 110 | `morfolojik` | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 111 | `morfolojik` | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 112 | `morfolojik` | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 113 | `morfolojik` | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 114 | `morfolojik` | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 115 | `morfolojik` | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 116 | `morfolojik` | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 117 | `morfolojik` | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 118 | `morfolojik` | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 119 | `morfolojik` | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 120 | `morfolojik` | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 121 | `morfolojik` | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 122 | `morfolojik` | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 123 | `morfolojik` | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 124 | `morfolojik` | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 125 | `morfolojik` | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 126 | `morfolojik` | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 127 | `morfolojik` | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 128 | `morfolojik` | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 129 | `morfolojik` | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 130 | `morfolojik` | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 131 | `morfolojik` | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 132 | `morfolojik` | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 133 | `morfolojik` | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 134 | `morfolojik` | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 135 | `morfolojik` | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 136 | `morfolojik` | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE,R-XHW` | `ERISILEBILIR` |
| 137 | `morfolojik` | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 138 | `morfolojik` | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 139 | `morfolojik` | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 140 | `morfolojik` | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 141 | `morfolojik` | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 142 | `morfolojik` | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 143 | `morfolojik` | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 144 | `morfolojik` | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 145 | `morfolojik` | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 146 | `morfolojik` | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 147 | `morfolojik` | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 148 | `anatomik` | `L-NEPSEY` | нэпсей | `TEARFUL` | `EYE` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 149 | `anatomik` | `L-NEPSEY` | нэпсей | `TEARFUL` | `TEAR` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 150 | `anatomik` | `L-NEF1` | нэфӀ | `GOODNESS` | `TEARFUL` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 151 | `anatomik` | `L-NEF1` | нэфӀ | `GOODNESS` | `EYE` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 152 | `anatomik` | `L-NEF1` | нэфӀ | `GOODNESS` | `TEAR` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 153 | `anatomik` | `L-NE` | нэ | `EYE` | `TEARFUL` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 154 | `anatomik` | `L-NE` | нэ | `EYE` | `TEAR` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 155 | `anatomik` | `L-NER` | нэр | `EYE` | `TEARFUL` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 156 | `anatomik` | `L-NER` | нэр | `EYE` | `TEAR` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 157 | `anatomik` | `L-NEPS` | нэпс | `TEAR` | `EYE` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 158 | `anatomik` | `L-NERYLHEGHOU` | нэрылъэгъоу | `CLEARLY` | `TEARFUL` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 159 | `anatomik` | `L-NERYLHEGHOU` | нэрылъэгъоу | `CLEARLY` | `EYE` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 160 | `anatomik` | `L-NERYLHEGHOU` | нэрылъэгъоу | `CLEARLY` | `TEAR` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 161 | `anatomik` | `L-NEDZHYSYN` | нэджысын | `REACH` | `TEARFUL` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 162 | `anatomik` | `L-NEDZHYSYN` | нэджысын | `REACH` | `EYE` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 163 | `anatomik` | `L-NEDZHYSYN` | нэджысын | `REACH` | `TEAR` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 164 | `anatomik` | `L-NEPSEYAGHE` | нэпсеягъэ | `GREEDY` | `TEARFUL` | `EYE` | `root:R-NE,R-NEPSEY` | `ERISILEBILIR` |
| 165 | `anatomik` | `L-NEPSEYAGHE` | нэпсеягъэ | `GREEDY` | `EYE` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 166 | `anatomik` | `L-NEPSEYAGHE` | нэпсеягъэ | `GREEDY` | `TEAR` | `EYE` | `root:R-NE,R-NE-CORE` | `ERISILEBILIR` |
| 167 | `anatomik` | `L-VERIFIED-01582` | нэхутхьэху | `FAIR_HAIRED` | `TEARFUL` | `EYE` | `root:R-NE,R-TH` | `ERISILEBILIR` |
| 168 | `anatomik` | `L-VERIFIED-01582` | нэхутхьэху | `FAIR_HAIRED` | `EYE` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 169 | `anatomik` | `L-VERIFIED-01582` | нэхутхьэху | `FAIR_HAIRED` | `TEAR` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 170 | `anatomik` | `L-VERIFIED-01692` | нэхусын | `DELIVER` | `TEARFUL` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 171 | `anatomik` | `L-VERIFIED-01692` | нэхусын | `DELIVER` | `EYE` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 172 | `anatomik` | `L-VERIFIED-01692` | нэхусын | `DELIVER` | `TEAR` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 173 | `anatomik` | `L-VERIFIED-01864` | нэрыгъ | `STUBBORN` | `TEARFUL` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 174 | `anatomik` | `L-VERIFIED-01864` | нэрыгъ | `STUBBORN` | `EYE` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 175 | `anatomik` | `L-VERIFIED-01864` | нэрыгъ | `STUBBORN` | `TEAR` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 176 | `anatomik` | `L-VERIFIED-02051` | нэпсеин | `BE_GREEDY` | `TEARFUL` | `EYE` | `root:R-NE,R-NEPSEY` | `ERISILEBILIR` |
| 177 | `anatomik` | `L-VERIFIED-02051` | нэпсеин | `BE_GREEDY` | `EYE` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 178 | `anatomik` | `L-VERIFIED-02051` | нэпсеин | `BE_GREEDY` | `TEAR` | `EYE` | `root:R-NE,R-NE-CORE` | `ERISILEBILIR` |
| 179 | `anatomik` | `L-VERIFIED-02400` | нэжгъур | `ILLUSION` | `TEARFUL` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 180 | `anatomik` | `L-VERIFIED-02400` | нэжгъур | `ILLUSION` | `EYE` | `EYE` | `root:R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 181 | `anatomik` | `L-VERIFIED-02400` | нэжгъур | `ILLUSION` | `TEAR` | `EYE` | `root:R-NE` | `ERISILEBILIR` |
| 182 | `anatomik` | `L-KBD-03693` | нэжьгъ | `FACE` | `TEARFUL` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 183 | `anatomik` | `L-KBD-03693` | нэжьгъ | `FACE` | `EYE` | `EYE` | `root:R-N,R-NE,R-NE-ANATOMY` | `ERISILEBILIR` |
| 184 | `anatomik` | `L-KBD-03693` | нэжьгъ | `FACE` | `TEAR` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 185 | `anatomik` | `L-KBD-03694` | нэжьгъуц | `TEMPLE_HAIR` | `TEARFUL` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 186 | `anatomik` | `L-KBD-03694` | нэжьгъуц | `TEMPLE_HAIR` | `EYE` | `EYE` | `root:R-N,R-NE,R-NE-ANATOMY` | `ERISILEBILIR` |
| 187 | `anatomik` | `L-KBD-03694` | нэжьгъуц | `TEMPLE_HAIR` | `TEAR` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 188 | `anatomik` | `L-KBD-03695` | нэжьгъущӀыдзэ | `MONSTER` | `TEARFUL` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 189 | `anatomik` | `L-KBD-03695` | нэжьгъущӀыдзэ | `MONSTER` | `EYE` | `EYE` | `root:R-N,R-NE,R-NE-ANATOMY` | `ERISILEBILIR` |
| 190 | `anatomik` | `L-KBD-03695` | нэжьгъущӀыдзэ | `MONSTER` | `TEAR` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 191 | `anatomik` | `L-KBD-03712` | нэпскъудамэ | `TEAR` | `TEARFUL` | `EYE` | `root:R-N,R-NE,R-PS` | `ERISILEBILIR` |
| 192 | `anatomik` | `L-KBD-03712` | нэпскъудамэ | `TEAR` | `EYE` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 193 | `anatomik` | `L-KBD-03713` | нэпсыкӀэ | `TEAR` | `TEARFUL` | `EYE` | `root:R-K,R-N,R-NE,R-PS` | `ERISILEBILIR` |
| 194 | `anatomik` | `L-KBD-03713` | нэпсыкӀэ | `TEAR` | `EYE` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 195 | `anatomik` | `L-KBD-03715` | нэрыбгей | `MEANIE` | `TEARFUL` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 196 | `anatomik` | `L-KBD-03715` | нэрыбгей | `MEANIE` | `EYE` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 197 | `anatomik` | `L-KBD-03715` | нэрыбгей | `MEANIE` | `TEAR` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 198 | `anatomik` | `L-KBD-03716` | нэрынэ-нэрынэу | `GLEAMING_DROPS` | `TEARFUL` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 199 | `anatomik` | `L-KBD-03716` | нэрынэ-нэрынэу | `GLEAMING_DROPS` | `EYE` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 200 | `anatomik` | `L-KBD-03716` | нэрынэ-нэрынэу | `GLEAMING_DROPS` | `TEAR` | `EYE` | `root:R-N,R-NE,R-NE-CORE` | `ERISILEBILIR` |
| 201 | `anatomik` | `L-KBD-03722` | нэфӀэгуфӀэу | `MANNER` | `TEARFUL` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 202 | `anatomik` | `L-KBD-03722` | нэфӀэгуфӀэу | `MANNER` | `EYE` | `EYE` | `root:R-GU,R-N,R-NE` | `ERISILEBILIR` |
| 203 | `anatomik` | `L-KBD-03722` | нэфӀэгуфӀэу | `MANNER` | `TEAR` | `EYE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 204 | `morfolojik` | `L-GUBZHYGE` | губзыгъэ | `CLEVER` | `MIND` | `INTELLIGENCE` | `root:R-BZ,R-GU` | `ERISILEBILIR` |
| 205 | `morfolojik` | `L-GUBZYGHEU` | губзыгъэу | `MIND` | `CLEVER` | `INTELLIGENCE` | `root:R-BZ,R-GU` | `ERISILEBILIR` |
| 206 | `morfolojik` | `L-GUBZYGHEU` | губзыгъэу | `MIND` | `SMART` | `INTELLIGENCE` | `root:R-GU` | `ERISILEBILIR` |
| 207 | `morfolojik` | `L-GUBZYGH` | губзыгъ | `SMART` | `MIND` | `INTELLIGENCE` | `root:R-GU` | `ERISILEBILIR` |
| 208 | `morfolojik` | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` | `EAR_GRAIN` | `HEAD_TOP` | `root:R-SHHYE` | `ERISILEBILIR` |
| 209 | `morfolojik` | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` | `SUMMIT` | `HEAD_TOP` | `root:R-SHHYE` | `ERISILEBILIR` |
| 210 | `morfolojik` | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` | `CAPE` | `HEAD_TOP` | `root:R-SHHYE` | `ERISILEBILIR` |
| 211 | `morfolojik` | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` | `RIBBON` | `HEAD_TOP` | `root:R-SHHYE` | `ERISILEBILIR` |
| 212 | `morfolojik` | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` | `CROWN_OF_HEAD` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 213 | `morfolojik` | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` | `SUMMIT` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 214 | `morfolojik` | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` | `CAPE` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 215 | `morfolojik` | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` | `RIBBON` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 216 | `morfolojik` | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` | `CROWN_OF_HEAD` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 217 | `morfolojik` | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` | `EAR_GRAIN` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 218 | `morfolojik` | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` | `CAPE` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 219 | `morfolojik` | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` | `RIBBON` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 220 | `morfolojik` | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` | `CROWN_OF_HEAD` | `HEAD_TOP` | `root:R-SHHYE` | `ERISILEBILIR` |
| 221 | `morfolojik` | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` | `SUMMIT` | `HEAD_TOP` | `root:R-SHHYE` | `ERISILEBILIR` |
| 222 | `morfolojik` | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` | `CAPE` | `HEAD_TOP` | `root:R-SHHYE` | `ERISILEBILIR` |
| 223 | `morfolojik` | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` | `RIBBON` | `HEAD_TOP` | `root:R-SHHYE` | `ERISILEBILIR` |
| 224 | `morfolojik` | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` | `CROWN_OF_HEAD` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 225 | `morfolojik` | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` | `EAR_GRAIN` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 226 | `morfolojik` | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` | `SUMMIT` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 227 | `morfolojik` | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` | `RIBBON` | `HEAD_TOP` | `root:R-PX,R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 228 | `morfolojik` | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` | `CROWN_OF_HEAD` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 229 | `morfolojik` | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` | `EAR_GRAIN` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 230 | `morfolojik` | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` | `SUMMIT` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 231 | `morfolojik` | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` | `CAPE` | `HEAD_TOP` | `root:R-SH1Y,R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 232 | `morfolojik` | `L-SHHYEUSYGHE` | щхьэусыгъуэ | `REASON` | `REASONLESS` | `HEAD_REASON` | `root:R-SHCHH,R-SHHYE,R-USE` | `ERISILEBILIR` |
| 233 | `morfolojik` | `L-VERIFIED-00830` | щхьэусыгъуэншэ | `REASONLESS` | `REASON` | `HEAD_REASON` | `root:R-SHCHH,R-SHHYE,R-USE` | `ERISILEBILIR` |
| 234 | `morfolojik` | `L-NEGU` | нэгу | `FACE` | `CHEERFUL` | `FACE` | `root:R-GU,R-N,R-NE` | `ERISILEBILIR` |
| 235 | `morfolojik` | `L-NEGU` | нэгу | `FACE` | `CHEEK` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 236 | `morfolojik` | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` | `FACE` | `FACE` | `root:R-GU,R-N,R-NE` | `ERISILEBILIR` |
| 237 | `morfolojik` | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` | `CHEEK` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 238 | `morfolojik` | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` | `SAUSAGE_DISH` | `FACE` | `root:R-NE` | `ERISILEBILIR` |
| 239 | `morfolojik` | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` | `REACH` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 240 | `morfolojik` | `L-NEK1U` | нэкӀу | `CHEEK` | `CHEERFUL` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 241 | `morfolojik` | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` | `FACE` | `FACE` | `root:R-GU,R-N,R-NE` | `ERISILEBILIR` |
| 242 | `morfolojik` | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` | `CHEEK` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 243 | `morfolojik` | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` | `SAUSAGE_DISH` | `FACE` | `root:R-NE` | `ERISILEBILIR` |
| 244 | `morfolojik` | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` | `REACH` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 245 | `morfolojik` | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` | `FACE` | `FACE` | `root:R-GU,R-N,R-NE` | `ERISILEBILIR` |
| 246 | `morfolojik` | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` | `CHEEK` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 247 | `morfolojik` | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` | `SAUSAGE_DISH` | `FACE` | `root:R-NE` | `ERISILEBILIR` |
| 248 | `morfolojik` | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` | `REACH` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 249 | `morfolojik` | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` | `FACE` | `FACE` | `root:R-GU,R-N,R-NE` | `ERISILEBILIR` |
| 250 | `morfolojik` | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` | `CHEEK` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 251 | `morfolojik` | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` | `SAUSAGE_DISH` | `FACE` | `root:R-NE` | `ERISILEBILIR` |
| 252 | `morfolojik` | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` | `REACH` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 253 | `morfolojik` | `L-VERIFIED-01229` | нэкулъ | `SAUSAGE_DISH` | `FACE` | `FACE` | `root:R-NE` | `ERISILEBILIR` |
| 254 | `morfolojik` | `L-VERIFIED-01229` | нэкулъ | `SAUSAGE_DISH` | `CHEERFUL` | `FACE` | `root:R-NE` | `ERISILEBILIR` |
| 255 | `morfolojik` | `L-VERIFIED-01229` | нэкулъ | `SAUSAGE_DISH` | `CHEEK` | `FACE` | `root:R-NE` | `ERISILEBILIR` |
| 256 | `morfolojik` | `L-KBD-03696` | нэкӀугъу | `FACE` | `CHEERFUL` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 257 | `morfolojik` | `L-KBD-03696` | нэкӀугъу | `FACE` | `CHEEK` | `FACE` | `root:R-KWA,R-N,R-NE` | `ERISILEBILIR` |
| 258 | `morfolojik` | `L-KBD-03697` | нэкӀусын | `REACH` | `FACE` | `FACE` | `root:R-KWA,R-NE` | `ERISILEBILIR` |
| 259 | `morfolojik` | `L-KBD-03697` | нэкӀусын | `REACH` | `CHEERFUL` | `FACE` | `root:R-NE` | `ERISILEBILIR` |
| 260 | `morfolojik` | `L-KBD-03697` | нэкӀусын | `REACH` | `CHEEK` | `FACE` | `root:R-KWA,R-NE` | `ERISILEBILIR` |
| 261 | `morfolojik` | `L-KBD-03698` | нэкӀуху | `FACE` | `CHEERFUL` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 262 | `morfolojik` | `L-KBD-03698` | нэкӀуху | `FACE` | `CHEEK` | `FACE` | `root:R-KWA,R-N,R-NE` | `ERISILEBILIR` |
| 263 | `morfolojik` | `L-KBD-03699` | нэкӀущхьэплъ | `RED_CHEEKED` | `FACE` | `FACE` | `root:R-KWA,R-N,R-NE,R-NE-ANATOMY` | `ERISILEBILIR` |
| 264 | `morfolojik` | `L-KBD-03699` | нэкӀущхьэплъ | `RED_CHEEKED` | `CHEERFUL` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 265 | `morfolojik` | `L-KBD-03700` | нэкӀуэпакӀуэу | `STRAIGHT` | `FACE` | `FACE` | `root:R-KWA,R-N,R-NE,R-P` | `ERISILEBILIR` |
| 266 | `morfolojik` | `L-KBD-03700` | нэкӀуэпакӀуэу | `STRAIGHT` | `CHEERFUL` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 267 | `morfolojik` | `L-KBD-03700` | нэкӀуэпакӀуэу | `STRAIGHT` | `CHEEK` | `FACE` | `root:R-KWA,R-N,R-NE` | `ERISILEBILIR` |
| 268 | `morfolojik` | `L-KBD-03702` | нэку | `EYEBALL` | `FACE` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 269 | `morfolojik` | `L-KBD-03702` | нэку | `EYEBALL` | `CHEERFUL` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 270 | `morfolojik` | `L-KBD-03702` | нэку | `EYEBALL` | `CHEEK` | `FACE` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 271 | `morfolojik` | `L-GURYYUEN` | гурыӀуэн | `AGREE` | `THINK` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 272 | `morfolojik` | `L-GURYYUEN` | гурыӀуэн | `AGREE` | `COURAGE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 273 | `morfolojik` | `L-GURYYUEN` | гурыӀуэн | `AGREE` | `JOIN` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 274 | `morfolojik` | `L-GURYYUEN` | гурыӀуэн | `AGREE` | `LATE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 275 | `morfolojik` | `L-GURYYUEZHYN` | гурыӀуэжын | `REALIZE` | `THINK` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 276 | `morfolojik` | `L-GURYYUEZHYN` | гурыӀуэжын | `REALIZE` | `COURAGE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 277 | `morfolojik` | `L-GURYYUEZHYN` | гурыӀуэжын | `REALIZE` | `JOIN` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 278 | `morfolojik` | `L-GURYYUEZHYN` | гурыӀуэжын | `REALIZE` | `LATE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 279 | `morfolojik` | `L-GUPSYSEN` | гупсысэн | `THINK` | `AGREE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 280 | `morfolojik` | `L-GUPSYSEN` | гупсысэн | `THINK` | `REALIZE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 281 | `morfolojik` | `L-GUPSYSEN` | гупсысэн | `THINK` | `COURAGE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 282 | `morfolojik` | `L-GUPSYSEN` | гупсысэн | `THINK` | `JOIN` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 283 | `morfolojik` | `L-GUPSYSEN` | гупсысэн | `THINK` | `LATE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 284 | `morfolojik` | `L-GUSHXUEN` | гушхуэн | `COURAGE` | `AGREE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 285 | `morfolojik` | `L-GUSHXUEN` | гушхуэн | `COURAGE` | `REALIZE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 286 | `morfolojik` | `L-GUSHXUEN` | гушхуэн | `COURAGE` | `THINK` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 287 | `morfolojik` | `L-GUSHXUEN` | гушхуэн | `COURAGE` | `JOIN` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 288 | `morfolojik` | `L-GUSHXUEN` | гушхуэн | `COURAGE` | `LATE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 289 | `morfolojik` | `L-VERIFIED-01002` | гуэувэн | `JOIN` | `AGREE` | `GU_VERB` | `root:R-GU,R-UV` | `ERISILEBILIR` |
| 290 | `morfolojik` | `L-VERIFIED-01002` | гуэувэн | `JOIN` | `REALIZE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 291 | `morfolojik` | `L-VERIFIED-01002` | гуэувэн | `JOIN` | `THINK` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 292 | `morfolojik` | `L-VERIFIED-01002` | гуэувэн | `JOIN` | `COURAGE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 293 | `morfolojik` | `L-VERIFIED-01002` | гуэувэн | `JOIN` | `LATE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 294 | `morfolojik` | `L-VERIFIED-01117` | гувэн | `LATE` | `AGREE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 295 | `morfolojik` | `L-VERIFIED-01117` | гувэн | `LATE` | `REALIZE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 296 | `morfolojik` | `L-VERIFIED-01117` | гувэн | `LATE` | `THINK` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 297 | `morfolojik` | `L-VERIFIED-01117` | гувэн | `LATE` | `COURAGE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 298 | `morfolojik` | `L-VERIFIED-01117` | гувэн | `LATE` | `JOIN` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 299 | `morfolojik` | `L-VERIFIED-01259` | гуоун | `SHOUT` | `AGREE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 300 | `morfolojik` | `L-VERIFIED-01259` | гуоун | `SHOUT` | `REALIZE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 301 | `morfolojik` | `L-VERIFIED-01259` | гуоун | `SHOUT` | `THINK` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 302 | `morfolojik` | `L-VERIFIED-01259` | гуоун | `SHOUT` | `COURAGE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 303 | `morfolojik` | `L-VERIFIED-01259` | гуоун | `SHOUT` | `JOIN` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 304 | `morfolojik` | `L-VERIFIED-02158` | гуэгъэжын | `CUT_SIDE` | `AGREE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 305 | `morfolojik` | `L-VERIFIED-02158` | гуэгъэжын | `CUT_SIDE` | `REALIZE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 306 | `morfolojik` | `L-VERIFIED-02158` | гуэгъэжын | `CUT_SIDE` | `THINK` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 307 | `morfolojik` | `L-VERIFIED-02158` | гуэгъэжын | `CUT_SIDE` | `COURAGE` | `GU_VERB` | `root:R-GU` | `ERISILEBILIR` |
| 308 | `morfolojik` | `L-VERIFIED-02158` | гуэгъэжын | `CUT_SIDE` | `JOIN` | `GU_VERB` | `root:R-GU,R-GUE-2` | `ERISILEBILIR` |
| 309 | `morfolojik` | `L-SHHYETS` | щхьэц | `HAIR` | `TOUCHY` | `HEAD_HAIR` | `root:R-SHCHH,R-SHHYE,R-TS` | `ERISILEBILIR` |
| 310 | `morfolojik` | `L-VERIFIED-02072` | щхьэцпэщтэ | `TOUCHY` | `HAIR` | `HEAD_HAIR` | `root:R-SHCHH,R-SHHYE,R-TS` | `ERISILEBILIR` |
| 311 | `morfolojik` | `L-VERIFIED-02072` | щхьэцпэщтэ | `TOUCHY` | `HAIR_TIP` | `HEAD_HAIR` | `root:R-SHCHH,R-SHHYE,R-TS` | `ERISILEBILIR` |
| 312 | `morfolojik` | `L-KBD-05465` | щхьэфэц | `HAIR` | `TOUCHY` | `HEAD_HAIR` | `root:R-SHCHH,R-SHHYE,R-TS` | `ERISILEBILIR` |
| 313 | `morfolojik` | `L-KBD-05471` | щхьэцыпэ | `HAIR_TIP` | `TOUCHY` | `HEAD_HAIR` | `root:R-SHCHH,R-SHHYE,R-TS` | `ERISILEBILIR` |
| 314 | `morfolojik` | `L-NEBZHYTS` | нэбжьыц | `EYELASH` | `HEALTHY` | `EYELASH` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 315 | `morfolojik` | `L-KBD-03684` | нэбдзыфӀэ | `HEALTHY` | `EYELASH` | `EYELASH` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 316 | `morfolojik` | `L-SHHYEGHUSE` | щхьэгъусэ | `SPOUSE` | `BACHELOR` | `HEAD_COMPANION` | `root:R-SHCHH` | `ERISILEBILIR` |
| 317 | `morfolojik` | `L-SHHYEGHUSENSHE` | щхьэгъусэншэ | `BACHELOR` | `SPOUSE` | `HEAD_COMPANION` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 318 | `morfolojik` | `L-GUASHE` | гуащэ | `PRINCESS` | `DUCHESS` | `LADY` | `root:R-GUASHCH` | `ERISILEBILIR` |
| 319 | `morfolojik` | `L-GUASHCH` | гуащ | `DUCHESS` | `PRINCESS` | `LADY` | `root:R-GUASHCH` | `ERISILEBILIR` |
| 320 | `morfolojik` | `L-SHHYEKHUIT` | щхьэхуитыныгъэ | `FREEDOM` | `FREE` | `HEAD_FREE` | `root:R-SHCHH,R-SHHYE,R-T` | `ERISILEBILIR` |
| 321 | `morfolojik` | `L-SHHYEKHUIT` | щхьэхуитыныгъэ | `FREEDOM` | `FREELY` | `HEAD_FREE` | `root:R-SHCHH,R-SHHYE,R-T` | `ERISILEBILIR` |
| 322 | `morfolojik` | `L-SHCHHEXUITU` | щхьэхуиту | `FREELY` | `FREEDOM` | `HEAD_FREE` | `root:R-SHCHH,R-SHHYE,R-T` | `ERISILEBILIR` |
| 323 | `morfolojik` | `L-SHCHHEXUITU` | щхьэхуиту | `FREELY` | `FREE` | `HEAD_FREE` | `root:R-SHCHH,R-SHHYE,R-T` | `ERISILEBILIR` |
| 324 | `morfolojik` | `L-VERIFIED-01131` | щхьэщэхуж | `INDEPENDENT` | `FREEDOM` | `HEAD_FREE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 325 | `morfolojik` | `L-VERIFIED-01131` | щхьэщэхуж | `INDEPENDENT` | `FREE` | `HEAD_FREE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 326 | `morfolojik` | `L-VERIFIED-01131` | щхьэщэхуж | `INDEPENDENT` | `FREELY` | `HEAD_FREE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 327 | `morfolojik` | `L-PEKUKU` | пэкукъу | `NASAL_SEPTUM` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root:R-P,R-PE` | `ERISILEBILIR` |
| 328 | `morfolojik` | `L-PEKUKU` | пэкукъу | `NASAL_SEPTUM` | `BODY_PART` | `NOSE_PART` | `root:R-P,R-PE` | `ERISILEBILIR` |
| 329 | `morfolojik` | `L-KBD-04057` | пэбг | `NOSE_BRIDGE` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root:R-P,R-PE` | `ERISILEBILIR` |
| 330 | `morfolojik` | `L-KBD-04057` | пэбг | `NOSE_BRIDGE` | `BODY_PART` | `NOSE_PART` | `root:R-P,R-PE` | `ERISILEBILIR` |
| 331 | `morfolojik` | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` | `NASAL_SEPTUM` | `NOSE_PART` | `root:R-P,R-PE` | `ERISILEBILIR` |
| 332 | `morfolojik` | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` | `NOSE_BRIDGE` | `NOSE_PART` | `root:R-P,R-PE` | `ERISILEBILIR` |
| 333 | `morfolojik` | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` | `NOSTRIL` | `NOSE_PART` | `root:R-P,R-PE` | `ERISILEBILIR` |
| 334 | `morfolojik` | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` | `BODY_PART` | `NOSE_PART` | `root:R-P,R-PE` | `ERISILEBILIR` |
| 335 | `morfolojik` | `L-KBD-04061` | пэбзий | `NOSTRIL` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root:R-P,R-PE` | `ERISILEBILIR` |
| 336 | `morfolojik` | `L-KBD-04061` | пэбзий | `NOSTRIL` | `BODY_PART` | `NOSE_PART` | `root:R-P,R-PE` | `ERISILEBILIR` |
| 337 | `morfolojik` | `L-PEGHUANE` | пэгъуанэ | `NOSTRIL` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root:R-PE` | `ERISILEBILIR` |
| 338 | `morfolojik` | `L-PEGHUANE` | пэгъуанэ | `NOSTRIL` | `BODY_PART` | `NOSE_PART` | `root:R-PE` | `ERISILEBILIR` |
| 339 | `morfolojik` | `L-AUTO-00971` | пэлынцӀ | `BODY_PART` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root:R-P,R-PE` | `ERISILEBILIR` |
| 340 | `morfolojik` | `L-PEGUANEKHER` | пэгъуанэхэр | `NOSTRIL` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root:R-PE` | `ERISILEBILIR` |
| 341 | `morfolojik` | `L-PEGUANEKHER` | пэгъуанэхэр | `NOSTRIL` | `BODY_PART` | `NOSE_PART` | `root:R-PE` | `ERISILEBILIR` |
| 342 | `morfolojik` | `L-PEKURSH` | пэкъурш | `HAWK_NOSED` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 343 | `morfolojik` | `L-PEKURSH` | пэкъурш | `HAWK_NOSED` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 344 | `morfolojik` | `L-PETINE` | пэтӀинэ | `TURNED_UP_NOSE` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 345 | `morfolojik` | `L-PETINE` | пэтӀинэ | `TURNED_UP_NOSE` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 346 | `morfolojik` | `L-PETS-URE` | пэцӀурэ | `NOSE` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 347 | `morfolojik` | `L-PETS-URE` | пэцӀурэ | `NOSE` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 348 | `morfolojik` | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` | `HAWK_NOSED` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 349 | `morfolojik` | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` | `TURNED_UP_NOSE` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 350 | `morfolojik` | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` | `NOSE` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 351 | `morfolojik` | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 352 | `morfolojik` | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` | `TIP_OF_NOSE` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 353 | `morfolojik` | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `HAWK_NOSED` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 354 | `morfolojik` | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `TURNED_UP_NOSE` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 355 | `morfolojik` | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `NOSE` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 356 | `morfolojik` | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 357 | `morfolojik` | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `TIP_OF_NOSE` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 358 | `morfolojik` | `L-KBD-04090` | пэнцӀыв | `TIP_OF_NOSE` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 359 | `morfolojik` | `L-KBD-04090` | пэнцӀыв | `TIP_OF_NOSE` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 360 | `morfolojik` | `L-PE-USHE` | пэӀушэ | `CROOKED` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 361 | `morfolojik` | `L-PE-USHE` | пэӀушэ | `CROOKED` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 362 | `morfolojik` | `L-PEGHUM` | пэгъум | `NOSE` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 363 | `morfolojik` | `L-PEGHUM` | пэгъум | `NOSE` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 364 | `morfolojik` | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` | `HAWK_NOSED` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 365 | `morfolojik` | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` | `TURNED_UP_NOSE` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 366 | `morfolojik` | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` | `NOSE` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 367 | `morfolojik` | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 368 | `morfolojik` | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 369 | `morfolojik` | `L-PET-EY` | пэтӀей | `SNUB_NOSE` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 370 | `morfolojik` | `L-PET-EY` | пэтӀей | `SNUB_NOSE` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 371 | `morfolojik` | `L-PEK-YH` | пэкӀыхь | `LONG` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 372 | `morfolojik` | `L-PEK-YH` | пэкӀыхь | `LONG` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 373 | `morfolojik` | `L-PENSHE` | пэншэ | `NOSELESS` | `HAWK_NOSED` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 374 | `morfolojik` | `L-PENSHE` | пэншэ | `NOSELESS` | `TURNED_UP_NOSE` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 375 | `morfolojik` | `L-PENSHE` | пэншэ | `NOSELESS` | `NOSE` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 376 | `morfolojik` | `L-PENSHE` | пэншэ | `NOSELESS` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 377 | `morfolojik` | `L-PENSHE` | пэншэ | `NOSELESS` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 378 | `morfolojik` | `L-PEPLH` | пэплъ | `RED` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 379 | `morfolojik` | `L-PEPLH` | пэплъ | `RED` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 380 | `morfolojik` | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `HAWK_NOSED` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 381 | `morfolojik` | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `TURNED_UP_NOSE` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 382 | `morfolojik` | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `NOSE` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 383 | `morfolojik` | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 384 | `morfolojik` | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE` | `ERISILEBILIR` |
| 385 | `morfolojik` | `L-NE-BLIND` | нэф | `BLIND` | `LIGHT` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 386 | `morfolojik` | `L-NE-BLIND` | нэф | `BLIND` | `DAWN` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 387 | `morfolojik` | `L-NE-BLIND` | нэф | `BLIND` | `CLEAR` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 388 | `morfolojik` | `L-NE-BRIGHTNESS` | нэфынэ | `LIGHT` | `BLIND` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 389 | `morfolojik` | `L-NE-BRIGHTNESS` | нэфынэ | `LIGHT` | `DAWN` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 390 | `morfolojik` | `L-NE-BRIGHTNESS` | нэфынэ | `LIGHT` | `CLEAR` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 391 | `morfolojik` | `L-NE-BRIGHTNESS` | нэфынэ | `LIGHT` | `BELOVED` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 392 | `morfolojik` | `L-NE-DAWN` | нэхущ | `DAWN` | `BLIND` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 393 | `morfolojik` | `L-NE-DAWN` | нэхущ | `DAWN` | `LIGHT` | `LIGHT` | `root:R-NE,R-NEXU,R-SHCH` | `ERISILEBILIR` |
| 394 | `morfolojik` | `L-NE-DAWN` | нэхущ | `DAWN` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU` | `ERISILEBILIR` |
| 395 | `morfolojik` | `L-NEKHUE` | нэху | `LIGHT` | `BLIND` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 396 | `morfolojik` | `L-NEKHUE` | нэху | `LIGHT` | `DAWN` | `LIGHT` | `root:R-NE,R-NEXU` | `ERISILEBILIR` |
| 397 | `morfolojik` | `L-NEKHUE` | нэху | `LIGHT` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU` | `ERISILEBILIR` |
| 398 | `morfolojik` | `L-NEKHUE` | нэху | `LIGHT` | `BELOVED` | `LIGHT` | `root:R-NE,R-NEXU` | `ERISILEBILIR` |
| 399 | `morfolojik` | `L-NEFYNEU` | нэфынэу | `CLEAR` | `BLIND` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 400 | `morfolojik` | `L-NEFYNEU` | нэфынэу | `CLEAR` | `LIGHT` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 401 | `morfolojik` | `L-NEFYNEU` | нэфынэу | `CLEAR` | `DAWN` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 402 | `morfolojik` | `L-NEXUGHE` | нэхугъэ | `LIGHT` | `BLIND` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 403 | `morfolojik` | `L-NEXUGHE` | нэхугъэ | `LIGHT` | `DAWN` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 404 | `morfolojik` | `L-NEXUGHE` | нэхугъэ | `LIGHT` | `CLEAR` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 405 | `morfolojik` | `L-NEXUGHE` | нэхугъэ | `LIGHT` | `BELOVED` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 406 | `morfolojik` | `L-NEXUNE` | нэхунэ | `BELOVED` | `BLIND` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 407 | `morfolojik` | `L-NEXUNE` | нэхунэ | `BELOVED` | `LIGHT` | `LIGHT` | `root:R-N,R-NE,R-NEXU` | `ERISILEBILIR` |
| 408 | `morfolojik` | `L-NEXUNE` | нэхунэ | `BELOVED` | `DAWN` | `LIGHT` | `root:R-NE,R-NEXU` | `ERISILEBILIR` |
| 409 | `morfolojik` | `L-NEXUNE` | нэхунэ | `BELOVED` | `CLEAR` | `LIGHT` | `root:R-N,R-NE,R-NEXU` | `ERISILEBILIR` |
| 410 | `morfolojik` | `L-NEXULHE` | нэхулъэ | `LIGHT` | `BLIND` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 411 | `morfolojik` | `L-NEXULHE` | нэхулъэ | `LIGHT` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU` | `ERISILEBILIR` |
| 412 | `morfolojik` | `L-NEXULHE` | нэхулъэ | `LIGHT` | `BELOVED` | `LIGHT` | `root:R-NE,R-NEXU` | `ERISILEBILIR` |
| 413 | `morfolojik` | `L-NEFYN` | нэфын | `LIGHT` | `BLIND` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 414 | `morfolojik` | `L-NEFYN` | нэфын | `LIGHT` | `DAWN` | `LIGHT` | `root:R-NE,R-NE-LIGHT` | `ERISILEBILIR` |
| 415 | `morfolojik` | `L-NEFYN` | нэфын | `LIGHT` | `CLEAR` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 416 | `morfolojik` | `L-NEFYN` | нэфын | `LIGHT` | `BELOVED` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 417 | `morfolojik` | `L-VERIFIED-02449` | нэфылъ | `DAWN` | `BLIND` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 418 | `morfolojik` | `L-VERIFIED-02449` | нэфылъ | `DAWN` | `LIGHT` | `LIGHT` | `root:R-NE,R-NE-LIGHT` | `ERISILEBILIR` |
| 419 | `morfolojik` | `L-VERIFIED-02449` | нэфылъ | `DAWN` | `CLEAR` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 420 | `morfolojik` | `L-KBD-03724` | нэхуапӀэ | `REALITY` | `BLIND` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 421 | `morfolojik` | `L-KBD-03724` | нэхуапӀэ | `REALITY` | `LIGHT` | `LIGHT` | `root:R-NE,R-NE-LIGHT,R-NEXU` | `ERISILEBILIR` |
| 422 | `morfolojik` | `L-KBD-03724` | нэхуапӀэ | `REALITY` | `DAWN` | `LIGHT` | `root:R-NE,R-NE-LIGHT,R-NEXU` | `ERISILEBILIR` |
| 423 | `morfolojik` | `L-KBD-03724` | нэхуапӀэ | `REALITY` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU` | `ERISILEBILIR` |
| 424 | `morfolojik` | `L-KBD-03725` | нэхукӀэ | `LIGHT` | `BLIND` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 425 | `morfolojik` | `L-KBD-03725` | нэхукӀэ | `LIGHT` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU` | `ERISILEBILIR` |
| 426 | `morfolojik` | `L-KBD-03725` | нэхукӀэ | `LIGHT` | `BELOVED` | `LIGHT` | `root:R-NE,R-NEXU` | `ERISILEBILIR` |
| 427 | `morfolojik` | `L-KBD-03726` | нэхулъэфӀ | `DAWN` | `BLIND` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 428 | `morfolojik` | `L-KBD-03726` | нэхулъэфӀ | `DAWN` | `LIGHT` | `LIGHT` | `root:R-NE,R-NE-LIGHT,R-NEXU` | `ERISILEBILIR` |
| 429 | `morfolojik` | `L-KBD-03726` | нэхулъэфӀ | `DAWN` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU` | `ERISILEBILIR` |
| 430 | `morfolojik` | `L-KBD-03727` | нэхумыщу | `LIGHT` | `BLIND` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 431 | `morfolojik` | `L-KBD-03727` | нэхумыщу | `LIGHT` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU` | `ERISILEBILIR` |
| 432 | `morfolojik` | `L-KBD-03727` | нэхумыщу | `LIGHT` | `BELOVED` | `LIGHT` | `root:R-NE,R-NEXU` | `ERISILEBILIR` |
| 433 | `morfolojik` | `L-KBD-03728` | нэхущхьэху | `DAWN` | `BLIND` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 434 | `morfolojik` | `L-KBD-03728` | нэхущхьэху | `DAWN` | `LIGHT` | `LIGHT` | `root:R-NE,R-NE-LIGHT,R-NEXU` | `ERISILEBILIR` |
| 435 | `morfolojik` | `L-KBD-03728` | нэхущхьэху | `DAWN` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU` | `ERISILEBILIR` |
| 436 | `morfolojik` | `L-KBD-03731` | нэхъу-нэхъуу | `STARE` | `BLIND` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 437 | `morfolojik` | `L-KBD-03731` | нэхъу-нэхъуу | `STARE` | `LIGHT` | `LIGHT` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 438 | `morfolojik` | `L-KBD-03731` | нэхъу-нэхъуу | `STARE` | `DAWN` | `LIGHT` | `root:R-NE` | `ERISILEBILIR` |
| 439 | `morfolojik` | `L-KBD-03731` | нэхъу-нэхъуу | `STARE` | `CLEAR` | `LIGHT` | `root:R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 440 | `morfolojik` | `L-PEFYQ` | пэфыкъ | `FLAT_NOSE` | `NAUGHTY` | `BODY_PART` | `root:R-PE` | `ERISILEBILIR` |
| 441 | `morfolojik` | `L-PEFYQ` | пэфыкъ | `FLAT_NOSE` | `LIPSTICK` | `BODY_PART` | `root:R-P,R-PE` | `ERISILEBILIR` |
| 442 | `morfolojik` | `L-PEFYQ` | пэфыкъ | `FLAT_NOSE` | `MOUND` | `BODY_PART` | `root:R-PE` | `ERISILEBILIR` |
| 443 | `morfolojik` | `L-PESHCHXQYN` | пэщхъын | `NOSE` | `NAUGHTY` | `BODY_PART` | `root:R-PE` | `ERISILEBILIR` |
| 444 | `morfolojik` | `L-PESHCHXQYN` | пэщхъын | `NOSE` | `LIPSTICK` | `BODY_PART` | `root:R-P,R-PE` | `ERISILEBILIR` |
| 445 | `morfolojik` | `L-PESHCHXQYN` | пэщхъын | `NOSE` | `MOUND` | `BODY_PART` | `root:R-PE` | `ERISILEBILIR` |
| 446 | `morfolojik` | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` | `FLAT_NOSE` | `BODY_PART` | `root:R-PE` | `ERISILEBILIR` |
| 447 | `morfolojik` | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` | `NOSE` | `BODY_PART` | `root:R-PE` | `ERISILEBILIR` |
| 448 | `morfolojik` | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` | `LIPSTICK` | `BODY_PART` | `root:R-PE` | `ERISILEBILIR` |
| 449 | `morfolojik` | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` | `MOUND` | `BODY_PART` | `root:R-PE` | `ERISILEBILIR` |
| 450 | `morfolojik` | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` | `FLAT_NOSE` | `BODY_PART` | `root:R-P,R-PE` | `ERISILEBILIR` |
| 451 | `morfolojik` | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` | `NOSE` | `BODY_PART` | `root:R-P,R-PE` | `ERISILEBILIR` |
| 452 | `morfolojik` | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` | `NAUGHTY` | `BODY_PART` | `root:R-PE` | `ERISILEBILIR` |
| 453 | `morfolojik` | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` | `MOUND` | `BODY_PART` | `root:R-PE` | `ERISILEBILIR` |
| 454 | `morfolojik` | `L-KBD-04089` | пэнтх | `MOUND` | `FLAT_NOSE` | `BODY_PART` | `root:R-PE` | `ERISILEBILIR` |
| 455 | `morfolojik` | `L-KBD-04089` | пэнтх | `MOUND` | `NOSE` | `BODY_PART` | `root:R-PE` | `ERISILEBILIR` |
| 456 | `morfolojik` | `L-KBD-04089` | пэнтх | `MOUND` | `NAUGHTY` | `BODY_PART` | `root:R-PE` | `ERISILEBILIR` |
| 457 | `morfolojik` | `L-KBD-04089` | пэнтх | `MOUND` | `LIPSTICK` | `BODY_PART` | `root:R-PE` | `ERISILEBILIR` |
| 458 | `morfolojik` | `L-NEPC1Y` | нэпцӀ | `LIE_FALSEHOOD` | `ETHICS` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 459 | `morfolojik` | `L-NEPC1Y` | нэпцӀ | `LIE_FALSEHOOD` | `RUDENESS` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 460 | `morfolojik` | `L-NEMYS` | нэмыс | `ETHICS` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 461 | `morfolojik` | `L-NEMYS` | нэмыс | `ETHICS` | `RUDENESS` | `ETHICS` | `root:R-NE,R-NEMYS` | `ERISILEBILIR` |
| 462 | `morfolojik` | `L-NEMYS` | нэмыс | `ETHICS` | `RIVAL` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 463 | `morfolojik` | `L-NEMYS` | нэмыс | `ETHICS` | `FALSIFICATION` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 464 | `morfolojik` | `L-NEMYSYNSHE` | нэмысыншэ | `RUDENESS` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 465 | `morfolojik` | `L-NEMYSYNSHE` | нэмысыншэ | `RUDENESS` | `ETHICS` | `ETHICS` | `root:R-NE,R-NEMYS` | `ERISILEBILIR` |
| 466 | `morfolojik` | `L-NEMYSYNSHAGHE` | нэмысыншагъэ | `ETHICS` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 467 | `morfolojik` | `L-NEMYSYNSHAGHE` | нэмысыншагъэ | `ETHICS` | `RUDENESS` | `ETHICS` | `root:R-NE,R-NEMYS` | `ERISILEBILIR` |
| 468 | `morfolojik` | `L-NEMYSYNSHAGHE` | нэмысыншагъэ | `ETHICS` | `RIVAL` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 469 | `morfolojik` | `L-NEMYSYNSHAGHE` | нэмысыншагъэ | `ETHICS` | `FALSIFICATION` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 470 | `morfolojik` | `L-NESHCHANE` | нэщанэ | `ETHICS` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 471 | `morfolojik` | `L-NESHCHANE` | нэщанэ | `ETHICS` | `RUDENESS` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 472 | `morfolojik` | `L-NESHCHANE` | нэщанэ | `ETHICS` | `RIVAL` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 473 | `morfolojik` | `L-NESHCHANE` | нэщанэ | `ETHICS` | `FALSIFICATION` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 474 | `morfolojik` | `L-NEMYSYNSHEU` | нэмысыншэу | `ETHICS` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 475 | `morfolojik` | `L-NEMYSYNSHEU` | нэмысыншэу | `ETHICS` | `RIVAL` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 476 | `morfolojik` | `L-NEMYSYNSHEU` | нэмысыншэу | `ETHICS` | `FALSIFICATION` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 477 | `morfolojik` | `L-NEKEOKEOGHU` | нэкъокъогъу | `RIVAL` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 478 | `morfolojik` | `L-NEKEOKEOGHU` | нэкъокъогъу | `RIVAL` | `ETHICS` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 479 | `morfolojik` | `L-NEKEOKEOGHU` | нэкъокъогъу | `RIVAL` | `RUDENESS` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 480 | `morfolojik` | `L-NEPTS-Y` | нэпцӀы | `LIE_FALSEHOOD` | `ETHICS` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 481 | `morfolojik` | `L-NEPTS-Y` | нэпцӀы | `LIE_FALSEHOOD` | `RUDENESS` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 482 | `morfolojik` | `L-NEPTS-EU` | нэпцӀэу | `FALSIFICATION` | `ETHICS` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 483 | `morfolojik` | `L-NEPTS-EU` | нэпцӀэу | `FALSIFICATION` | `RUDENESS` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 484 | `morfolojik` | `L-VERIFIED-01133` | нэмыса | `INFERIORITY` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 485 | `morfolojik` | `L-VERIFIED-01133` | нэмыса | `INFERIORITY` | `ETHICS` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 486 | `morfolojik` | `L-VERIFIED-01133` | нэмыса | `INFERIORITY` | `RUDENESS` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 487 | `morfolojik` | `L-VERIFIED-01526` | нэкъокъон | `COMPETE` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 488 | `morfolojik` | `L-VERIFIED-01526` | нэкъокъон | `COMPETE` | `ETHICS` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 489 | `morfolojik` | `L-VERIFIED-01526` | нэкъокъон | `COMPETE` | `RUDENESS` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 490 | `morfolojik` | `L-KBD-03704` | нэмысыфӀагъэ | `ETHICS` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 491 | `morfolojik` | `L-KBD-03704` | нэмысыфӀагъэ | `ETHICS` | `RUDENESS` | `ETHICS` | `root:R-NE,R-NEMYS` | `ERISILEBILIR` |
| 492 | `morfolojik` | `L-KBD-03704` | нэмысыфӀагъэ | `ETHICS` | `RIVAL` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 493 | `morfolojik` | `L-KBD-03704` | нэмысыфӀагъэ | `ETHICS` | `FALSIFICATION` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 494 | `morfolojik` | `L-KBD-03746` | нэщанэуапӀэ | `SHOOTING_RANGE` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 495 | `morfolojik` | `L-KBD-03746` | нэщанэуапӀэ | `SHOOTING_RANGE` | `ETHICS` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 496 | `morfolojik` | `L-KBD-03746` | нэщанэуапӀэ | `SHOOTING_RANGE` | `RUDENESS` | `ETHICS` | `root:R-NE` | `ERISILEBILIR` |
| 497 | `morfolojik` | `L-PSEXUN` | псэхун | `REST` | `FREELY` | `REST` | `root:R-PS,R-PSE` | `ERISILEBILIR` |
| 498 | `morfolojik` | `L-PSEKHUZHYN` | псэхужын | `FREELY` | `REST` | `REST` | `root:R-PS,R-PSE` | `ERISILEBILIR` |
| 499 | `morfolojik` | `L-PSEKHUNYGHE` | псэхуныгъэ | `REST` | `FREELY` | `REST` | `root:R-PS,R-PSE` | `ERISILEBILIR` |
| 500 | `morfolojik` | `L-SHCHYPSEUN` | щыпсэун | `LIVE` | `SOULMATE` | `LIFE` | `root:R-PSEU` | `ERISILEBILIR` |
| 501 | `morfolojik` | `L-NESHXH` | нэщхъ | `GLOOMY` | `SADNESS` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 502 | `morfolojik` | `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `GLOOMY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 503 | `morfolojik` | `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 504 | `morfolojik` | `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 505 | `morfolojik` | `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 506 | `morfolojik` | `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 507 | `morfolojik` | `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `GLOOMY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 508 | `morfolojik` | `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 509 | `morfolojik` | `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 510 | `morfolojik` | `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 511 | `morfolojik` | `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 512 | `morfolojik` | `L-NESHKHEY` | нэшхъэй | `SADNESS` | `GLOOMY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 513 | `morfolojik` | `L-NESHKHEY` | нэшхъэй | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 514 | `morfolojik` | `L-NESHKHEY` | нэшхъэй | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 515 | `morfolojik` | `L-NESHKHEY` | нэшхъэй | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 516 | `morfolojik` | `L-NESHKHEY` | нэшхъэй | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 517 | `morfolojik` | `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 518 | `morfolojik` | `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 519 | `morfolojik` | `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 520 | `morfolojik` | `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 521 | `morfolojik` | `L-NESHKHEIN` | нэшхъэин | `SADNESS` | `GLOOMY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 522 | `morfolojik` | `L-NESHKHEIN` | нэшхъэин | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 523 | `morfolojik` | `L-NESHKHEIN` | нэшхъэин | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 524 | `morfolojik` | `L-NESHKHEIN` | нэшхъэин | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 525 | `morfolojik` | `L-NESHKHEIN` | нэшхъэин | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 526 | `morfolojik` | `L-NESHCHKHYTSEU` | нэщхъыцэу | `ANGRY` | `GLOOMY` | `SADNESS` | `root:R-NE,R-NESHCHKH` | `ERISILEBILIR` |
| 527 | `morfolojik` | `L-NESHCHKHYTSEU` | нэщхъыцэу | `ANGRY` | `SADNESS` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 528 | `morfolojik` | `L-VERIFIED-00499` | нэщхъеигъэ | `SADNESS` | `GLOOMY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 529 | `morfolojik` | `L-VERIFIED-00499` | нэщхъеигъэ | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 530 | `morfolojik` | `L-VERIFIED-00499` | нэщхъеигъэ | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 531 | `morfolojik` | `L-VERIFIED-00499` | нэщхъеигъэ | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 532 | `morfolojik` | `L-VERIFIED-00499` | нэщхъеигъэ | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 533 | `morfolojik` | `L-VERIFIED-01189` | нэщхъыцэ | `SULLEN` | `GLOOMY` | `SADNESS` | `root:R-NE,R-NESHCHKH` | `ERISILEBILIR` |
| 534 | `morfolojik` | `L-VERIFIED-01189` | нэщхъыцэ | `SULLEN` | `SADNESS` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 535 | `morfolojik` | `L-VERIFIED-01359` | нэшхъэигъ | `SADNESS` | `GLOOMY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 536 | `morfolojik` | `L-VERIFIED-01359` | нэшхъэигъ | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 537 | `morfolojik` | `L-VERIFIED-01359` | нэшхъэигъ | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 538 | `morfolojik` | `L-VERIFIED-01359` | нэшхъэигъ | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 539 | `morfolojik` | `L-VERIFIED-01359` | нэшхъэигъ | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 540 | `morfolojik` | `L-KBD-03747` | нэщхъеялэ | `SADNESS` | `GLOOMY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 541 | `morfolojik` | `L-KBD-03747` | нэщхъеялэ | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 542 | `morfolojik` | `L-KBD-03747` | нэщхъеялэ | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 543 | `morfolojik` | `L-KBD-03747` | нэщхъеялэ | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 544 | `morfolojik` | `L-KBD-03747` | нэщхъеялэ | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 545 | `morfolojik` | `L-KBD-03749` | нэщхъпэщхъыу | `FROWNINGLY` | `GLOOMY` | `SADNESS` | `root:R-NE,R-NESHCHKH` | `ERISILEBILIR` |
| 546 | `morfolojik` | `L-KBD-03749` | нэщхъпэщхъыу | `FROWNINGLY` | `SADNESS` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 547 | `morfolojik` | `L-KBD-03751` | нэщхъыджэу | `SULLENLY` | `GLOOMY` | `SADNESS` | `root:R-J,R-NE,R-NESHCHKH` | `ERISILEBILIR` |
| 548 | `morfolojik` | `L-KBD-03751` | нэщхъыджэу | `SULLENLY` | `SADNESS` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 549 | `morfolojik` | `L-KBD-03752` | нэщхъыфӀагъуэ | `CELEBRATION` | `GLOOMY` | `SADNESS` | `root:R-FIY,R-NE,R-NESHCHKH` | `ERISILEBILIR` |
| 550 | `morfolojik` | `L-KBD-03752` | нэщхъыфӀагъуэ | `CELEBRATION` | `SADNESS` | `SADNESS` | `root:R-NE` | `ERISILEBILIR` |
| 551 | `morfolojik` | `L-1UEKHUASHHUE` | Ӏуэхушхуэ | `BIG_WORK` | `AFFAIR` | `ACTIVITY` | `root:R-1UEKHU` | `ERISILEBILIR` |
| 552 | `morfolojik` | `L-1UEKHUASHHUE` | Ӏуэхушхуэ | `BIG_WORK` | `WORK_STYLE` | `ACTIVITY` | `root:R-1UEKHU` | `ERISILEBILIR` |
| 553 | `morfolojik` | `L-1UEKHUASHHUE` | Ӏуэхушхуэ | `BIG_WORK` | `INFORM` | `ACTIVITY` | `root:R-1UEKHU` | `ERISILEBILIR` |
| 554 | `morfolojik` | `L-1UEKHUASHHUE` | Ӏуэхушхуэ | `BIG_WORK` | `DO_WORK` | `ACTIVITY` | `root:R-1UEKHU` | `ERISILEBILIR` |
| 555 | `morfolojik` | `L-1UEXU` | Ӏуэху | `AFFAIR` | `INFORM` | `ACTIVITY` | `root:R-1UEKHU` | `ERISILEBILIR` |
| 556 | `morfolojik` | `L-UEXUSHCH-AFE` | ӀуэхущӀафэ | `WORK_STYLE` | `INFORM` | `ACTIVITY` | `root:R-1UEKHU` | `ERISILEBILIR` |
| 557 | `morfolojik` | `L-KBD-00115` | Ӏуэхун | `INFORM` | `BIG_WORK` | `ACTIVITY` | `root:R-1UEKHU` | `ERISILEBILIR` |
| 558 | `morfolojik` | `L-KBD-00115` | Ӏуэхун | `INFORM` | `AFFAIR` | `ACTIVITY` | `root:R-1UEKHU` | `ERISILEBILIR` |
| 559 | `morfolojik` | `L-KBD-00115` | Ӏуэхун | `INFORM` | `WORK_STYLE` | `ACTIVITY` | `root:R-1UEKHU` | `ERISILEBILIR` |
| 560 | `morfolojik` | `L-KBD-00115` | Ӏуэхун | `INFORM` | `DO_WORK` | `ACTIVITY` | `root:R-1UEKHU` | `ERISILEBILIR` |
| 561 | `morfolojik` | `L-KBD-00119` | ӀуэхущӀэн | `DO_WORK` | `INFORM` | `ACTIVITY` | `root:R-1UEKHU` | `ERISILEBILIR` |
| 562 | `morfolojik` | `L-ADEKUESHH` | адэ къуэш | `PATERNAL_UNCLE` | `RELATIVES` | `UNCLE_PATERNAL` | `root:R-ADE,R-K1UASH` | `ERISILEBILIR` |
| 563 | `morfolojik` | `L-KBD-00261` | адэш | `RELATIVES` | `PATERNAL_UNCLE` | `UNCLE_PATERNAL` | `root:R-ADE` | `ERISILEBILIR` |
| 564 | `morfolojik` | `L-GUGHU` | гугъу | `DIFFICULT` | `DIFFICULTY` | `DIFFICULTY` | `root:R-GUGU` | `ERISILEBILIR` |
| 565 | `morfolojik` | `L-GUGHUU` | гугъуу | `DIFFICULTY` | `DIFFICULT` | `DIFFICULTY` | `root:R-GU` | `ERISILEBILIR` |
| 566 | `morfolojik` | `L-GUGHUEGHE` | гугъуехь | `HARDSHIP` | `DIFFICULT` | `HARDSHIP` | `root:R-GUGU` | `ERISILEBILIR` |
| 567 | `morfolojik` | `L-GUGHUEGHE` | гугъуехь | `HARDSHIP` | `POWERLESS` | `HARDSHIP` | `c-root:R-LHE` | `ERISILEBILIR` |
| 568 | `morfolojik` | `L-GUGHUSYGHU` | гугъусыгъу | `DIFFICULT` | `POWERLESS` | `HARDSHIP` | `root:R-GU` | `ERISILEBILIR` |
| 569 | `morfolojik` | `L-KHEZYR1UPE` | хьэзырӀупэ | `CARTRIDGE_CAP` | `HARQUEBUS` | `WEAPON_PART` | `root:R-PE` | `ERISILEBILIR` |
| 570 | `morfolojik` | `L-KHEZYR1UPE` | хьэзырӀупэ | `CARTRIDGE_CAP` | `ANTIQUE_BARREL_LOADING_SHOTGUNS` | `WEAPON_PART` | `YOK (src_r=R-PE, src_wf=WF-PE)` | `ERISILEMEZ` |
| 571 | `morfolojik` | `L-AUTO-00974` | пэрыузэд | `HARQUEBUS` | `CARTRIDGE_CAP` | `WEAPON_PART` | `root:R-PE` | `ERISILEBILIR` |
| 572 | `morfolojik` | `L-AUTO-00974` | пэрыузэд | `HARQUEBUS` | `ANTIQUE_BARREL_LOADING_SHOTGUNS` | `WEAPON_PART` | `root:R-UZED` | `ERISILEBILIR` |
| 573 | `morfolojik` | `L-PSEKHUP1E` | псэхупӀэ | `RESTING_PLACE` | `PHARYNX` | `RESTING_PLACE` | `root:R-PSE` | `ERISILEBILIR` |
| 574 | `morfolojik` | `L-KBD-03912` | псэфылъэ | `PHARYNX` | `RESTING_PLACE` | `RESTING_PLACE` | `root:R-PSE` | `ERISILEBILIR` |
| 575 | `morfolojik` | `L-KBD-00086` | ӀурыуфӀыцӀыкӀын | `CRY` | `GRAY` | `COLOR` | `YOK (src_r=R-FIY, src_wf=WF-FIY)` | `ERISILEMEZ` |
| 576 | `morfolojik` | `L-KBD-00087` | ӀурыущхъуэнтӀыкӀын | `NUMB_LIPS` | `GRAY` | `COLOR` | `YOK (src_r=R-BZE, src_wf=WF-BZA)` | `ERISILEMEZ` |
| 577 | `morfolojik` | `L-KBD-00087` | ӀурыущхъуэнтӀыкӀын | `NUMB_LIPS` | `CRY` | `COLOR` | `YOK (src_r=R-BZE, src_wf=WF-BZA)` | `ERISILEMEZ` |
| 578 | `morfolojik` | `L-SHYQHUANE` | щыкъуанэ | `WIFE_MOTHER` | `WIFE_SISTER` | `KINSHIP` | `YOK (src_r=R-ANA, src_wf=WF-ANA)` | `ERISILEMEZ` |
| 579 | `morfolojik` | `L-SHYQHUANE` | щыкъуанэ | `WIFE_MOTHER` | `IN_LAWS` | `KINSHIP` | `YOK (src_r=R-ANA, src_wf=WF-ANA)` | `ERISILEMEZ` |
| 580 | `morfolojik` | `L-SHYQHUANE` | щыкъуанэ | `WIFE_MOTHER` | `WIFE_BROTHER` | `KINSHIP` | `YOK (src_r=R-ANA, src_wf=WF-ANA)` | `ERISILEMEZ` |
| 581 | `morfolojik` | `L-SHYQHUANE` | щыкъуанэ | `WIFE_MOTHER` | `WIFE_FATHER` | `KINSHIP` | `YOK (src_r=R-ANA, src_wf=WF-ANA)` | `ERISILEMEZ` |
| 582 | `morfolojik` | `L-SHYQHUANE` | щыкъуанэ | `WIFE_MOTHER` | `FIRSTBORN` | `KINSHIP` | `YOK (src_r=R-ANA, src_wf=WF-ANA)` | `ERISILEMEZ` |
| 583 | `morfolojik` | `L-SHYQHUKH` | щыкъухъыджэбз | `WIFE_SISTER` | `WIFE_MOTHER` | `KINSHIP` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 584 | `morfolojik` | `L-SHYQHUKH` | щыкъухъыджэбз | `WIFE_SISTER` | `IN_LAWS` | `KINSHIP` | `root:R-SHCH` | `ERISILEBILIR` |
| 585 | `morfolojik` | `L-SHYQHUKH` | щыкъухъыджэбз | `WIFE_SISTER` | `WIFE_BROTHER` | `KINSHIP` | `root:R-SHCH` | `ERISILEBILIR` |
| 586 | `morfolojik` | `L-SHYQHUKH` | щыкъухъыджэбз | `WIFE_SISTER` | `WIFE_FATHER` | `KINSHIP` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 587 | `morfolojik` | `L-SHYQHUKH` | щыкъухъыджэбз | `WIFE_SISTER` | `FIRSTBORN` | `KINSHIP` | `root:R-SHCH` | `ERISILEBILIR` |
| 588 | `morfolojik` | `L-SHYQHU` | щыкъу | `IN_LAWS` | `WIFE_MOTHER` | `KINSHIP` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 589 | `morfolojik` | `L-SHYQHU` | щыкъу | `IN_LAWS` | `WIFE_SISTER` | `KINSHIP` | `root:R-SHCH` | `ERISILEBILIR` |
| 590 | `morfolojik` | `L-SHYQHU` | щыкъу | `IN_LAWS` | `WIFE_BROTHER` | `KINSHIP` | `root:R-SHCH` | `ERISILEBILIR` |
| 591 | `morfolojik` | `L-SHYQHU` | щыкъу | `IN_LAWS` | `WIFE_FATHER` | `KINSHIP` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 592 | `morfolojik` | `L-SHYQHU` | щыкъу | `IN_LAWS` | `FIRSTBORN` | `KINSHIP` | `root:R-SHCH` | `ERISILEBILIR` |
| 593 | `morfolojik` | `L-SHYQHUSHCHALE` | щыкъу щӀалэ | `WIFE_BROTHER` | `WIFE_MOTHER` | `KINSHIP` | `YOK (src_r=R-SHCH, src_wf=WF-SCHALA)` | `ERISILEMEZ` |
| 594 | `morfolojik` | `L-SHYQHUSHCHALE` | щыкъу щӀалэ | `WIFE_BROTHER` | `WIFE_SISTER` | `KINSHIP` | `root:R-SHCH` | `ERISILEBILIR` |
| 595 | `morfolojik` | `L-SHYQHUSHCHALE` | щыкъу щӀалэ | `WIFE_BROTHER` | `IN_LAWS` | `KINSHIP` | `root:R-SHCH` | `ERISILEBILIR` |
| 596 | `morfolojik` | `L-SHYQHUSHCHALE` | щыкъу щӀалэ | `WIFE_BROTHER` | `WIFE_FATHER` | `KINSHIP` | `c-root:R-GU` | `ERISILEBILIR` |
| 597 | `morfolojik` | `L-SHYQHUSHCHALE` | щыкъу щӀалэ | `WIFE_BROTHER` | `FIRSTBORN` | `KINSHIP` | `root:R-SHCH` | `ERISILEBILIR` |
| 598 | `morfolojik` | `L-SHYQHUADE` | щыкъу адэ | `WIFE_FATHER` | `IN_LAWS` | `KINSHIP` | `YOK (src_r=R-ADA, src_wf=WF-ADA)` | `ERISILEMEZ` |
| 599 | `morfolojik` | `L-SHYQHUADE` | щыкъу адэ | `WIFE_FATHER` | `FIRSTBORN` | `KINSHIP` | `YOK (src_r=R-ADA, src_wf=WF-ADA)` | `ERISILEMEZ` |
| 600 | `morfolojik` | `L-SHCHYPELHXU` | щыпэлъху | `FIRSTBORN` | `WIFE_MOTHER` | `KINSHIP` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 601 | `morfolojik` | `L-SHCHYPELHXU` | щыпэлъху | `FIRSTBORN` | `WIFE_SISTER` | `KINSHIP` | `root:R-SHCH` | `ERISILEBILIR` |
| 602 | `morfolojik` | `L-SHCHYPELHXU` | щыпэлъху | `FIRSTBORN` | `IN_LAWS` | `KINSHIP` | `root:R-SHCH` | `ERISILEBILIR` |
| 603 | `morfolojik` | `L-SHCHYPELHXU` | щыпэлъху | `FIRSTBORN` | `WIFE_BROTHER` | `KINSHIP` | `root:R-SHCH` | `ERISILEBILIR` |
| 604 | `morfolojik` | `L-SHCHYPELHXU` | щыпэлъху | `FIRSTBORN` | `WIFE_FATHER` | `KINSHIP` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 605 | `morfolojik` | `L-SHHXHEL` | щхьэл | `MILL` | `SHALUSHKA` | `HEAD_MILL` | `root:R-SHHXHEL` | `ERISILEBILIR` |
| 606 | `morfolojik` | `L-SHHXHEL` | щхьэл | `MILL` | `MILL_BASE` | `HEAD_MILL` | `root:R-SHHXHEL` | `ERISILEBILIR` |
| 607 | `morfolojik` | `L-SHHXHEL` | щхьэл | `MILL` | `PLANT_SMUT` | `HEAD_MILL` | `root:R-SHHXHEL` | `ERISILEBILIR` |
| 608 | `morfolojik` | `L-SHCHHELYKUEE` | щхьэлыкъуэ | `SHALUSHKA` | `MILL` | `HEAD_MILL` | `root:R-SHHXHEL` | `ERISILEBILIR` |
| 609 | `morfolojik` | `L-SHCHHELYKUEE` | щхьэлыкъуэ | `SHALUSHKA` | `MILL_BASE` | `HEAD_MILL` | `root:R-SHHXHEL` | `ERISILEBILIR` |
| 610 | `morfolojik` | `L-SHCHHELYKUEE` | щхьэлыкъуэ | `SHALUSHKA` | `PLANT_SMUT` | `HEAD_MILL` | `root:R-SHHXHEL` | `ERISILEBILIR` |
| 611 | `morfolojik` | `L-SHCHHELYKUEE` | щхьэлыкъуэ | `SHALUSHKA` | `MILL_WATER` | `HEAD_MILL` | `root:R-SHHXHEL` | `ERISILEBILIR` |
| 612 | `morfolojik` | `L-KBD-05432` | щхьэлъащӀэ | `MILL_BASE` | `MILL` | `HEAD_MILL` | `root:R-SHHXHEL` | `ERISILEBILIR` |
| 613 | `morfolojik` | `L-KBD-05432` | щхьэлъащӀэ | `MILL_BASE` | `SHALUSHKA` | `HEAD_MILL` | `root:R-SHHXHEL` | `ERISILEBILIR` |
| 614 | `morfolojik` | `L-KBD-05432` | щхьэлъащӀэ | `MILL_BASE` | `PLANT_SMUT` | `HEAD_MILL` | `root:R-LHE,R-SHCHH,R-SHHXHEL` | `ERISILEBILIR` |
| 615 | `morfolojik` | `L-KBD-05432` | щхьэлъащӀэ | `MILL_BASE` | `MILL_WATER` | `HEAD_MILL` | `root:R-LHE,R-SHHXHEL` | `ERISILEBILIR` |
| 616 | `morfolojik` | `L-KBD-05433` | щхьэлъэфӀей | `PLANT_SMUT` | `MILL` | `HEAD_MILL` | `root:R-SHHXHEL` | `ERISILEBILIR` |
| 617 | `morfolojik` | `L-KBD-05433` | щхьэлъэфӀей | `PLANT_SMUT` | `SHALUSHKA` | `HEAD_MILL` | `root:R-SHHXHEL` | `ERISILEBILIR` |
| 618 | `morfolojik` | `L-KBD-05433` | щхьэлъэфӀей | `PLANT_SMUT` | `MILL_BASE` | `HEAD_MILL` | `root:R-LHE,R-SHCHH,R-SHHXHEL` | `ERISILEBILIR` |
| 619 | `morfolojik` | `L-KBD-05433` | щхьэлъэфӀей | `PLANT_SMUT` | `MILL_WATER` | `HEAD_MILL` | `root:R-LHE,R-SHHXHEL` | `ERISILEBILIR` |
| 620 | `morfolojik` | `L-KBD-05434` | щхьэлыпс | `MILL_WATER` | `SHALUSHKA` | `HEAD_MILL` | `root:R-SHHXHEL` | `ERISILEBILIR` |
| 621 | `morfolojik` | `L-KBD-05434` | щхьэлыпс | `MILL_WATER` | `MILL_BASE` | `HEAD_MILL` | `root:R-SHHXHEL` | `ERISILEBILIR` |
| 622 | `morfolojik` | `L-KBD-05434` | щхьэлыпс | `MILL_WATER` | `PLANT_SMUT` | `HEAD_MILL` | `root:R-SHHXHEL` | `ERISILEBILIR` |
| 623 | `morfolojik` | `L-SHCHYGHUE` | щыгъуэ | `MOURNING` | `PLANTING_TIME` | `TIME` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 624 | `morfolojik` | `L-SHCHYGHUE` | щыгъуэ | `MOURNING` | `SILK` | `TIME` | `root:R-SHCH` | `ERISILEBILIR` |
| 625 | `morfolojik` | `L-SHCHYGHUE` | щыгъуэ | `MOURNING` | `BREATHING_SPACE` | `TIME` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 626 | `morfolojik` | `L-VERIFIED-01561` | щылэ | `SILK` | `PLANTING_TIME` | `TIME` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 627 | `morfolojik` | `L-VERIFIED-01561` | щылэ | `SILK` | `MOURNING` | `TIME` | `root:R-SHCH` | `ERISILEBILIR` |
| 628 | `morfolojik` | `L-VERIFIED-01561` | щылэ | `SILK` | `BREATHING_SPACE` | `TIME` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 629 | `morfolojik` | `L-VERIFIED-01804` | щыгъуэн | `MOURNING` | `PLANTING_TIME` | `TIME` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 630 | `morfolojik` | `L-VERIFIED-01804` | щыгъуэн | `MOURNING` | `SILK` | `TIME` | `root:R-SHCH` | `ERISILEBILIR` |
| 631 | `morfolojik` | `L-VERIFIED-01804` | щыгъуэн | `MOURNING` | `BREATHING_SPACE` | `TIME` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 632 | `morfolojik` | `L-SHCHYNE` | щынэ | `LAMB` | `CUB` | `ANIMAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 633 | `morfolojik` | `L-SHCHYNE` | щынэ | `LAMB` | `WORM` | `ANIMAL` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 634 | `morfolojik` | `L-SHCHYNE` | щынэ | `LAMB` | `DONKEY` | `ANIMAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 635 | `morfolojik` | `L-SHCHYNE` | щынэ | `LAMB` | `SHEASS` | `ANIMAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 636 | `morfolojik` | `L-SHCHYNE` | щынэ | `LAMB` | `CRAYFISH` | `ANIMAL` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 637 | `morfolojik` | `L-SHCHYR` | щыр | `CUB` | `LAMB` | `ANIMAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 638 | `morfolojik` | `L-SHCHYR` | щыр | `CUB` | `WORM` | `ANIMAL` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 639 | `morfolojik` | `L-SHCHYR` | щыр | `CUB` | `DONKEY` | `ANIMAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 640 | `morfolojik` | `L-SHCHYR` | щыр | `CUB` | `SHEASS` | `ANIMAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 641 | `morfolojik` | `L-SHCHYR` | щыр | `CUB` | `CRAYFISH` | `ANIMAL` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 642 | `morfolojik` | `L-VERIFIED-00044` | щыды | `DONKEY` | `LAMB` | `ANIMAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 643 | `morfolojik` | `L-VERIFIED-00044` | щыды | `DONKEY` | `CUB` | `ANIMAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 644 | `morfolojik` | `L-VERIFIED-00044` | щыды | `DONKEY` | `WORM` | `ANIMAL` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 645 | `morfolojik` | `L-VERIFIED-00044` | щыды | `DONKEY` | `CRAYFISH` | `ANIMAL` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 646 | `morfolojik` | `L-VERIFIED-01535` | щыдыбз | `SHEASS` | `LAMB` | `ANIMAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 647 | `morfolojik` | `L-VERIFIED-01535` | щыдыбз | `SHEASS` | `CUB` | `ANIMAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 648 | `morfolojik` | `L-VERIFIED-01535` | щыдыбз | `SHEASS` | `WORM` | `ANIMAL` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 649 | `morfolojik` | `L-VERIFIED-01535` | щыдыбз | `SHEASS` | `CRAYFISH` | `ANIMAL` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 650 | `morfolojik` | `L-VERIFIED-02481` | щыхьагъу | `PICKED_ON` | `LAMB` | `ANIMAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 651 | `morfolojik` | `L-VERIFIED-02481` | щыхьагъу | `PICKED_ON` | `CUB` | `ANIMAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 652 | `morfolojik` | `L-VERIFIED-02481` | щыхьагъу | `PICKED_ON` | `WORM` | `ANIMAL` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 653 | `morfolojik` | `L-VERIFIED-02481` | щыхьагъу | `PICKED_ON` | `DONKEY` | `ANIMAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 654 | `morfolojik` | `L-VERIFIED-02481` | щыхьагъу | `PICKED_ON` | `SHEASS` | `ANIMAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 655 | `morfolojik` | `L-NESYN2` | нэсын | `ARRIVE_AT` | `UNTIL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 656 | `morfolojik` | `L-NESYN2` | нэсын | `ARRIVE_AT` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 657 | `morfolojik` | `L-NESYN2` | нэсын | `ARRIVE_AT` | `REAL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 658 | `morfolojik` | `L-NES` | нэс | `UNTIL` | `ARRIVE_AT` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 659 | `morfolojik` | `L-NES` | нэс | `UNTIL` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 660 | `morfolojik` | `L-NES` | нэс | `UNTIL` | `REAL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 661 | `morfolojik` | `L-NES` | нэс | `UNTIL` | `TO_LIMIT` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 662 | `morfolojik` | `L-NES` | нэс | `UNTIL` | `EDGE` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 663 | `morfolojik` | `L-NESU` | нэсу | `PROPERLY` | `ARRIVE_AT` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 664 | `morfolojik` | `L-NESU` | нэсу | `PROPERLY` | `UNTIL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 665 | `morfolojik` | `L-NESU` | нэсу | `PROPERLY` | `REAL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 666 | `morfolojik` | `L-NESU` | нэсу | `PROPERLY` | `TO_LIMIT` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 667 | `morfolojik` | `L-NESYXU` | нэсыху | `UNTIL` | `ARRIVE_AT` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 668 | `morfolojik` | `L-NESYXU` | нэсыху | `UNTIL` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 669 | `morfolojik` | `L-NESYXU` | нэсыху | `UNTIL` | `REAL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 670 | `morfolojik` | `L-NESYXU` | нэсыху | `UNTIL` | `EDGE` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 671 | `morfolojik` | `L-NESAUE` | нэсауэ | `REAL` | `ARRIVE_AT` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 672 | `morfolojik` | `L-NESAUE` | нэсауэ | `REAL` | `UNTIL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 673 | `morfolojik` | `L-NESAUE` | нэсауэ | `REAL` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 674 | `morfolojik` | `L-NESAUE` | нэсауэ | `REAL` | `TO_LIMIT` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 675 | `morfolojik` | `L-NESYGH` | нэсыгъ | `TO_LIMIT` | `UNTIL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 676 | `morfolojik` | `L-NESYGH` | нэсыгъ | `TO_LIMIT` | `PROPERLY` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 677 | `morfolojik` | `L-NESYGH` | нэсыгъ | `TO_LIMIT` | `REAL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 678 | `morfolojik` | `L-NEZ` | нэз | `EDGE` | `ARRIVE_AT` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 679 | `morfolojik` | `L-NEZ` | нэз | `EDGE` | `UNTIL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 680 | `morfolojik` | `L-NEZ` | нэз | `EDGE` | `PROPERLY` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 681 | `morfolojik` | `L-NEZ` | нэз | `EDGE` | `REAL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 682 | `morfolojik` | `L-NEMYK` | нэмыкӀ | `OTHER` | `ARRIVE_AT` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 683 | `morfolojik` | `L-NEMYK` | нэмыкӀ | `OTHER` | `UNTIL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 684 | `morfolojik` | `L-NEMYK` | нэмыкӀ | `OTHER` | `PROPERLY` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 685 | `morfolojik` | `L-NEMYK` | нэмыкӀ | `OTHER` | `REAL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 686 | `morfolojik` | `L-NEMYK-EU` | нэмыкӀэу | `DIFFERENTLY` | `ARRIVE_AT` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 687 | `morfolojik` | `L-NEMYK-EU` | нэмыкӀэу | `DIFFERENTLY` | `UNTIL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 688 | `morfolojik` | `L-NEMYK-EU` | нэмыкӀэу | `DIFFERENTLY` | `PROPERLY` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 689 | `morfolojik` | `L-NEMYK-EU` | нэмыкӀэу | `DIFFERENTLY` | `REAL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 690 | `morfolojik` | `L-NEMYSHCH` | нэмыщӀ | `EXCEPT` | `ARRIVE_AT` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 691 | `morfolojik` | `L-NEMYSHCH` | нэмыщӀ | `EXCEPT` | `UNTIL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 692 | `morfolojik` | `L-NEMYSHCH` | нэмыщӀ | `EXCEPT` | `PROPERLY` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 693 | `morfolojik` | `L-NEMYSHCH` | нэмыщӀ | `EXCEPT` | `REAL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 694 | `morfolojik` | `L-NEMYK-XERI` | нэмыкӀхэри | `AND_OTHERS` | `ARRIVE_AT` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 695 | `morfolojik` | `L-NEMYK-XERI` | нэмыкӀхэри | `AND_OTHERS` | `UNTIL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 696 | `morfolojik` | `L-NEMYK-XERI` | нэмыкӀхэри | `AND_OTHERS` | `PROPERLY` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 697 | `morfolojik` | `L-NEMYK-XERI` | нэмыкӀхэри | `AND_OTHERS` | `REAL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 698 | `morfolojik` | `L-NESYXUK-E` | нэсыхукӀэ | `UNTIL` | `ARRIVE_AT` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 699 | `morfolojik` | `L-NESYXUK-E` | нэсыхукӀэ | `UNTIL` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 700 | `morfolojik` | `L-NESYXUK-E` | нэсыхукӀэ | `UNTIL` | `REAL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 701 | `morfolojik` | `L-NESYXUK-E` | нэсыхукӀэ | `UNTIL` | `TO_LIMIT` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 702 | `morfolojik` | `L-NESYXUK-E` | нэсыхукӀэ | `UNTIL` | `EDGE` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 703 | `morfolojik` | `L-VERIFIED-00552` | нэсы | `UNTIL` | `ARRIVE_AT` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 704 | `morfolojik` | `L-VERIFIED-00552` | нэсы | `UNTIL` | `PROPERLY` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 705 | `morfolojik` | `L-VERIFIED-00552` | нэсы | `UNTIL` | `REAL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 706 | `morfolojik` | `L-VERIFIED-00552` | нэсы | `UNTIL` | `TO_LIMIT` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 707 | `morfolojik` | `L-VERIFIED-00552` | нэсы | `UNTIL` | `EDGE` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 708 | `morfolojik` | `L-KBD-03676` | нэӀусын | `REACH` | `UNTIL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 709 | `morfolojik` | `L-KBD-03676` | нэӀусын | `REACH` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 710 | `morfolojik` | `L-KBD-03676` | нэӀусын | `REACH` | `REAL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 711 | `morfolojik` | `L-KBD-03677` | нэӀэбэсын | `REACH` | `UNTIL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 712 | `morfolojik` | `L-KBD-03677` | нэӀэбэсын | `REACH` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 713 | `morfolojik` | `L-KBD-03677` | нэӀэбэсын | `REACH` | `REAL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 714 | `morfolojik` | `L-KBD-03706` | нэмыщӀ-ӀэмыщӀу | `UNEXPECTEDLY` | `ARRIVE_AT` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 715 | `morfolojik` | `L-KBD-03706` | нэмыщӀ-ӀэмыщӀу | `UNEXPECTEDLY` | `UNTIL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 716 | `morfolojik` | `L-KBD-03706` | нэмыщӀ-ӀэмыщӀу | `UNEXPECTEDLY` | `PROPERLY` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 717 | `morfolojik` | `L-KBD-03706` | нэмыщӀ-ӀэмыщӀу | `UNEXPECTEDLY` | `REAL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 718 | `morfolojik` | `L-KBD-03707` | нэмыщӀауэ | `EXCEPT` | `ARRIVE_AT` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 719 | `morfolojik` | `L-KBD-03707` | нэмыщӀауэ | `EXCEPT` | `UNTIL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 720 | `morfolojik` | `L-KBD-03707` | нэмыщӀауэ | `EXCEPT` | `PROPERLY` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 721 | `morfolojik` | `L-KBD-03707` | нэмыщӀауэ | `EXCEPT` | `REAL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 722 | `morfolojik` | `L-KBD-03708` | нэмыщӀыжкӀэ | `EXCEPT` | `ARRIVE_AT` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 723 | `morfolojik` | `L-KBD-03708` | нэмыщӀыжкӀэ | `EXCEPT` | `UNTIL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 724 | `morfolojik` | `L-KBD-03708` | нэмыщӀыжкӀэ | `EXCEPT` | `PROPERLY` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 725 | `morfolojik` | `L-KBD-03708` | нэмыщӀыжкӀэ | `EXCEPT` | `REAL` | `LIMIT` | `root:R-NE` | `ERISILEBILIR` |
| 726 | `morfolojik` | `L-KBD-03717` | нэскӀэ | `APPROXIMATELY` | `ARRIVE_AT` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 727 | `morfolojik` | `L-KBD-03717` | нэскӀэ | `APPROXIMATELY` | `UNTIL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 728 | `morfolojik` | `L-KBD-03717` | нэскӀэ | `APPROXIMATELY` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 729 | `morfolojik` | `L-KBD-03717` | нэскӀэ | `APPROXIMATELY` | `REAL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 730 | `morfolojik` | `L-KBD-03718` | нэсыжын | `REACH` | `UNTIL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 731 | `morfolojik` | `L-KBD-03718` | нэсыжын | `REACH` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 732 | `morfolojik` | `L-KBD-03718` | нэсыжын | `REACH` | `REAL` | `LIMIT` | `root:R-NE,R-S` | `ERISILEBILIR` |
| 733 | `morfolojik` | `L-NEKHYZH` | нэхъыжь | `AGE` | `HONORARY_GLASS` | `AGE` | `root:R-NEX,R-ZH` | `ERISILEBILIR` |
| 734 | `morfolojik` | `L-NEKHYZHXER` | нэхъыжьхэр | `AGE` | `HONORARY_GLASS` | `AGE` | `c-root:R-NEX,R-ZH` | `ERISILEBILIR` |
| 735 | `morfolojik` | `L-KBD-03735` | нэхъыжьыбжьэ | `HONORARY_GLASS` | `AGE` | `AGE` | `root:R-NEX,R-ZH` | `ERISILEBILIR` |
| 736 | `morfolojik` | `L-GUBGHUE` | губгъуэ | `STEPPE` | `FALLOW_LAND` | `FIELD` | `YOK (src_r=R-GUBGHWE, src_wf=WF-GUBGHWE)` | `ERISILEMEZ` |
| 737 | `morfolojik` | `L-VERIFIED-02714` | губгъу | `FIELD` | `FALLOW_LAND` | `FIELD` | `c-root:R-V` | `ERISILEBILIR` |
| 738 | `morfolojik` | `L-VERIFIED-02714` | губгъу | `FIELD` | `FIELD_CENTER` | `FIELD` | `root:R-GU` | `ERISILEBILIR` |
| 739 | `morfolojik` | `L-GUBGHUE-SHKHUE` | губгъуэшхуэ | `FIELD` | `STEPPE` | `FIELD` | `root:R-GUBGHWE` | `ERISILEBILIR` |
| 740 | `morfolojik` | `L-GUBGHUE-SHKHUE` | губгъуэшхуэ | `FIELD` | `FALLOW_LAND` | `FIELD` | `c-root:R-V` | `ERISILEBILIR` |
| 741 | `morfolojik` | `L-BZHE-2` | бжэ | `DOOR` | `DOOR_FRAME` | `DOOR_PART` | `root:R-BZHE,R-SHHYE` | `ERISILEBILIR` |
| 742 | `morfolojik` | `L-BZHE-2` | бжэ | `DOOR` | `DOORSTEP` | `DOOR_PART` | `root:R-BZHE` | `ERISILEBILIR` |
| 743 | `morfolojik` | `L-BZHEGHU` | бжэгъу | `DOOR_FRAME` | `DOOR` | `DOOR_PART` | `root:R-SHHYE` | `ERISILEBILIR` |
| 744 | `morfolojik` | `L-BZHEGHU` | бжэгъу | `DOOR_FRAME` | `DOORSTEP` | `DOOR_PART` | `c-root:R-BZHE` | `ERISILEBILIR` |
| 745 | `morfolojik` | `L-SHCHYGHUPSHCHEN` | щыгъупщэн | `FORGET` | `KNOWLEDGE` | `MIND` | `root:R-SHCH` | `ERISILEBILIR` |
| 746 | `morfolojik` | `L-SHCHYGHUPSHCHEN` | щыгъупщэн | `FORGET` | `CONFUSE` | `MIND` | `root:R-SHCH` | `ERISILEBILIR` |
| 747 | `morfolojik` | `L-SHCHYGHUPSHCHEZHYN` | щыгъупщэжын | `FORGET` | `KNOWLEDGE` | `MIND` | `c-root:R-SHCH` | `ERISILEBILIR` |
| 748 | `morfolojik` | `L-SHCHYGHUPSHCHEZHYN` | щыгъупщэжын | `FORGET` | `CONFUSE` | `MIND` | `c-root:R-SHCH` | `ERISILEBILIR` |
| 749 | `morfolojik` | `L-SHCHYGHUEZEN` | щыгъуэзэн | `KNOWLEDGE` | `FORGET` | `MIND` | `root:R-SHCH` | `ERISILEBILIR` |
| 750 | `morfolojik` | `L-SHCHYGHUEZEN` | щыгъуэзэн | `KNOWLEDGE` | `CONFUSE` | `MIND` | `root:R-SHCH` | `ERISILEBILIR` |
| 751 | `morfolojik` | `L-VERIFIED-02669` | щыгъупшэжьын | `FORGET` | `KNOWLEDGE` | `MIND` | `c-root:R-SHCH` | `ERISILEBILIR` |
| 752 | `morfolojik` | `L-VERIFIED-02669` | щыгъупшэжьын | `FORGET` | `CONFUSE` | `MIND` | `c-root:R-SHCH` | `ERISILEBILIR` |
| 753 | `morfolojik` | `L-SHCHHEUZ` | щхьэуз | `HEADACHE` | `ANNOYING` | `HEAD_PAIN` | `root:R-SHHYE` | `ERISILEBILIR` |
| 754 | `morfolojik` | `L-MAXUEBG` | махуэбг | `NOON` | `THURSDAY` | `DAY_PART` | `root:R-MAKHUE` | `ERISILEBILIR` |
| 755 | `morfolojik` | `L-MAXUEKU` | махуэку | `THURSDAY` | `NOON` | `DAY_PART` | `root:R-MAKHUE` | `ERISILEBILIR` |
| 756 | `morfolojik` | `L-VERIFIED-02199` | пэжыныгъэ | `TRUTH` | `VALID` | `TRUTH_QUALITY` | `root:R-PEZH` | `ERISILEBILIR` |
| 757 | `morfolojik` | `L-AUTO-01544` | пэж дыду щыӀэ | `VALID` | `TRUTH` | `TRUTH_QUALITY` | `root:R-PEZH` | `ERISILEBILIR` |
| 758 | `morfolojik` | `L-AUTO-01544` | пэж дыду щыӀэ | `VALID` | `LOYALTY` | `TRUTH_QUALITY` | `root:R-PEZH` | `ERISILEBILIR` |
| 759 | `morfolojik` | `L-WIKT-KBD-28403` | пэжагъ | `LOYALTY` | `TRUTH` | `TRUTH_QUALITY` | `root:R-PEZH` | `ERISILEBILIR` |
| 760 | `morfolojik` | `L-WIKT-KBD-28403` | пэжагъ | `LOYALTY` | `VALID` | `TRUTH_QUALITY` | `root:R-PEZH` | `ERISILEBILIR` |
| 761 | `morfolojik` | `L-NEKH` | нэхъ | `MORE` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 762 | `morfolojik` | `L-NEKH` | нэхъ | `MORE` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 763 | `morfolojik` | `L-NEKH` | нэхъ | `MORE` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 764 | `morfolojik` | `L-NEKH` | нэхъ | `MORE` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 765 | `morfolojik` | `L-NEKHRE` | нэхърэ | `COMPARISON` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 766 | `morfolojik` | `L-NEKHRE` | нэхърэ | `COMPARISON` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 767 | `morfolojik` | `L-NEKHRE` | нэхърэ | `COMPARISON` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 768 | `morfolojik` | `L-NEKHRE` | нэхърэ | `COMPARISON` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 769 | `morfolojik` | `L-NEKHRE` | нэхърэ | `COMPARISON` | `MOSTLY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 770 | `morfolojik` | `L-NEKHYBE` | нэхъыбэ | `MAJORITY` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 771 | `morfolojik` | `L-NEKHYBE` | нэхъыбэ | `MAJORITY` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 772 | `morfolojik` | `L-NEKHYBE` | нэхъыбэ | `MAJORITY` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 773 | `morfolojik` | `L-NEUZHYM` | нэужым | `COMPARISON` | `MORE` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 774 | `morfolojik` | `L-NEUZHYM` | нэужым | `COMPARISON` | `MAJORITY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 775 | `morfolojik` | `L-NEUZHYM` | нэужым | `COMPARISON` | `MAINLY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 776 | `morfolojik` | `L-NEUZHYM` | нэужым | `COMPARISON` | `PRIMARY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 777 | `morfolojik` | `L-NEUZHYM` | нэужым | `COMPARISON` | `MOSTLY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 778 | `morfolojik` | `L-NEKHYBEU` | нэхъыбэу | `MAINLY` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 779 | `morfolojik` | `L-NEKHYBEU` | нэхъыбэу | `MAINLY` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 780 | `morfolojik` | `L-NEKHYBEU` | нэхъыбэу | `MAINLY` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 781 | `morfolojik` | `L-NEKHYSHCHHE` | нэхъыщхьэ | `PRIMARY` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 782 | `morfolojik` | `L-NEKHYSHCHHE` | нэхъыщхьэ | `PRIMARY` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 783 | `morfolojik` | `L-NEKHYSHCHHE` | нэхъыщхьэ | `PRIMARY` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 784 | `morfolojik` | `L-NEKHYSHCHHE` | нэхъыщхьэ | `PRIMARY` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 785 | `morfolojik` | `L-NEKHRI` | нэхъри | `COMPARISON` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 786 | `morfolojik` | `L-NEKHRI` | нэхъри | `COMPARISON` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 787 | `morfolojik` | `L-NEKHRI` | нэхъри | `COMPARISON` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 788 | `morfolojik` | `L-NEKHRI` | нэхъри | `COMPARISON` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 789 | `morfolojik` | `L-NEKHRI` | нэхъри | `COMPARISON` | `MOSTLY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 790 | `morfolojik` | `L-NEKHYBEM` | нэхъыбэм | `MOSTLY` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 791 | `morfolojik` | `L-NEKHYBEM` | нэхъыбэм | `MOSTLY` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 792 | `morfolojik` | `L-NEKHYSHCHHER` | нэхъыщхьэр | `PRIORITY` | `MORE` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 793 | `morfolojik` | `L-NEKHYSHCHHER` | нэхъыщхьэр | `PRIORITY` | `COMPARISON` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 794 | `morfolojik` | `L-NEKHYSHCHHER` | нэхъыщхьэр | `PRIORITY` | `MAJORITY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 795 | `morfolojik` | `L-NEKHYSHCHHER` | нэхъыщхьэр | `PRIORITY` | `MAINLY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 796 | `morfolojik` | `L-NEKHYBERE` | нэхъыбэрэ | `OFTEN` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 797 | `morfolojik` | `L-NEKHYBERE` | нэхъыбэрэ | `OFTEN` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 798 | `morfolojik` | `L-NEKHYBERE` | нэхъыбэрэ | `OFTEN` | `MAJORITY` | `COMPARISON` | `root:R-B,R-NE,R-NEX` | `ERISILEBILIR` |
| 799 | `morfolojik` | `L-NEKHYBERE` | нэхъыбэрэ | `OFTEN` | `MAINLY` | `COMPARISON` | `root:R-B,R-NE,R-NEX` | `ERISILEBILIR` |
| 800 | `morfolojik` | `L-NEKHAPEM` | нэхъапэм | `BEFORE` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 801 | `morfolojik` | `L-NEKHAPEM` | нэхъапэм | `BEFORE` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX,R-P,R-YA` | `ERISILEBILIR` |
| 802 | `morfolojik` | `L-NEKHAPEM` | нэхъапэм | `BEFORE` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 803 | `morfolojik` | `L-NEKHAPEM` | нэхъапэм | `BEFORE` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 804 | `morfolojik` | `L-NEUZH-ADY` | нэуж | `AFTER` | `MORE` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 805 | `morfolojik` | `L-NEUZH-ADY` | нэуж | `AFTER` | `COMPARISON` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 806 | `morfolojik` | `L-NEUZH-ADY` | нэуж | `AFTER` | `MAJORITY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 807 | `morfolojik` | `L-NEUZH-ADY` | нэуж | `AFTER` | `MAINLY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 808 | `morfolojik` | `L-NEKHAPE` | нэхъапэ | `COMPARISON` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 809 | `morfolojik` | `L-NEKHAPE` | нэхъапэ | `COMPARISON` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 810 | `morfolojik` | `L-NEKHAPE` | нэхъапэ | `COMPARISON` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 811 | `morfolojik` | `L-NEKHAPE` | нэхъапэ | `COMPARISON` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 812 | `morfolojik` | `L-NEKHAPE` | нэхъапэ | `COMPARISON` | `MOSTLY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 813 | `morfolojik` | `L-NEKHEY` | нэхъей | `COMPARISON` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 814 | `morfolojik` | `L-NEKHEY` | нэхъей | `COMPARISON` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 815 | `morfolojik` | `L-NEKHEY` | нэхъей | `COMPARISON` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 816 | `morfolojik` | `L-NEKHEY` | нэхъей | `COMPARISON` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 817 | `morfolojik` | `L-NEKHEY` | нэхъей | `COMPARISON` | `MOSTLY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 818 | `morfolojik` | `L-NEKHYBER` | нэхъыбэр | `MAJORITY` | `MORE` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 819 | `morfolojik` | `L-NEKHYBER` | нэхъыбэр | `MAJORITY` | `COMPARISON` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 820 | `morfolojik` | `L-NEKHYBER` | нэхъыбэр | `MAJORITY` | `MAINLY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 821 | `morfolojik` | `L-NEKHYBER` | нэхъыбэр | `MAJORITY` | `PRIMARY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 822 | `morfolojik` | `L-NEKHYSHCHHEU` | нэхъыщхьэу | `MAIN` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 823 | `morfolojik` | `L-NEKHYSHCHHEU` | нэхъыщхьэу | `MAIN` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 824 | `morfolojik` | `L-NEKHYSHCHHEU` | нэхъыщхьэу | `MAIN` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 825 | `morfolojik` | `L-NEKHUEINSHEU` | нэхъуеиншэу | `COMPARISON` | `MORE` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 826 | `morfolojik` | `L-NEKHUEINSHEU` | нэхъуеиншэу | `COMPARISON` | `MAJORITY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 827 | `morfolojik` | `L-NEKHUEINSHEU` | нэхъуеиншэу | `COMPARISON` | `MAINLY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 828 | `morfolojik` | `L-NEKHUEINSHEU` | нэхъуеиншэу | `COMPARISON` | `PRIMARY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 829 | `morfolojik` | `L-NEKHUEINSHEU` | нэхъуеиншэу | `COMPARISON` | `MOSTLY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 830 | `morfolojik` | `L-NEHESYN` | нэхьэсын | `REACH` | `MORE` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 831 | `morfolojik` | `L-NEHESYN` | нэхьэсын | `REACH` | `COMPARISON` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 832 | `morfolojik` | `L-NEHESYN` | нэхьэсын | `REACH` | `MAJORITY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 833 | `morfolojik` | `L-NEHESYN` | нэхьэсын | `REACH` | `MAINLY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 834 | `morfolojik` | `L-VERIFIED-01444` | нэхъоинчъэ | `SHAMELESS` | `MORE` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 835 | `morfolojik` | `L-VERIFIED-01444` | нэхъоинчъэ | `SHAMELESS` | `COMPARISON` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 836 | `morfolojik` | `L-VERIFIED-01444` | нэхъоинчъэ | `SHAMELESS` | `MAJORITY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 837 | `morfolojik` | `L-VERIFIED-01444` | нэхъоинчъэ | `SHAMELESS` | `MAINLY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 838 | `morfolojik` | `L-VERIFIED-02045` | нэхъыбэж | `EVEN_MORE` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 839 | `morfolojik` | `L-VERIFIED-02045` | нэхъыбэж | `EVEN_MORE` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 840 | `morfolojik` | `L-VERIFIED-02045` | нэхъыбэж | `EVEN_MORE` | `MAJORITY` | `COMPARISON` | `root:R-B,R-NE,R-NEX` | `ERISILEBILIR` |
| 841 | `morfolojik` | `L-VERIFIED-02045` | нэхъыбэж | `EVEN_MORE` | `MAINLY` | `COMPARISON` | `root:R-B,R-NE,R-NEX` | `ERISILEBILIR` |
| 842 | `morfolojik` | `L-KBD-03729` | нэхъеиж | `WORST` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 843 | `morfolojik` | `L-KBD-03729` | нэхъеиж | `WORST` | `COMPARISON` | `COMPARISON` | `root:R-EY_2,R-NE,R-NEX` | `ERISILEBILIR` |
| 844 | `morfolojik` | `L-KBD-03729` | нэхъеиж | `WORST` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 845 | `morfolojik` | `L-KBD-03729` | нэхъеиж | `WORST` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 846 | `morfolojik` | `L-KBD-03732` | нэхъуеиншагъэ | `GREEDINESS` | `MORE` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 847 | `morfolojik` | `L-KBD-03732` | нэхъуеиншагъэ | `GREEDINESS` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEXUEY` | `ERISILEBILIR` |
| 848 | `morfolojik` | `L-KBD-03732` | нэхъуеиншагъэ | `GREEDINESS` | `MAJORITY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 849 | `morfolojik` | `L-KBD-03732` | нэхъуеиншагъэ | `GREEDINESS` | `MAINLY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 850 | `morfolojik` | `L-KBD-03733` | нэхъуей | `SELF_CONTROL` | `MORE` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 851 | `morfolojik` | `L-KBD-03733` | нэхъуей | `SELF_CONTROL` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEXUEY` | `ERISILEBILIR` |
| 852 | `morfolojik` | `L-KBD-03733` | нэхъуей | `SELF_CONTROL` | `MAJORITY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 853 | `morfolojik` | `L-KBD-03733` | нэхъуей | `SELF_CONTROL` | `MAINLY` | `COMPARISON` | `root:R-NE` | `ERISILEBILIR` |
| 854 | `morfolojik` | `L-KBD-03734` | нэхъыбапӀэ | `MAJORITY` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 855 | `morfolojik` | `L-KBD-03734` | нэхъыбапӀэ | `MAJORITY` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 856 | `morfolojik` | `L-KBD-03734` | нэхъыбапӀэ | `MAJORITY` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX` | `ERISILEBILIR` |
| 857 | `morfolojik` | `L-SHKHEN` | шхэн | `EAT` | `FUSSY_FOOD` | `EAT_ACTION` | `root:R-SHKH` | `ERISILEBILIR` |
| 858 | `morfolojik` | `L-SHXE` | шхэ | `FUSSY_FOOD` | `EAT` | `EAT_ACTION` | `root:R-SHKH` | `ERISILEBILIR` |
| 859 | `morfolojik` | `L-GUER` | гуэр | `SOMEBODY` | `SOME_CERTAIN` | `INDEFINITE` | `c-root:R-GU` | `ERISILEBILIR` |
| 860 | `morfolojik` | `L-GUERXER` | гуэрхэр | `SOME_CERTAIN` | `SOMEBODY` | `INDEFINITE` | `root:R-GU` | `ERISILEBILIR` |
| 861 | `morfolojik` | `L-SHCHYSHCH` | щыщ | `PART` | `STRANGER` | `RELATION` | `root:R-SHCH` | `ERISILEBILIR` |
| 862 | `morfolojik` | `L-SHCHYSHCH` | щыщ | `PART` | `ENEMY` | `RELATION` | `c-root:R-GU,R-ZH` | `ERISILEBILIR` |
| 863 | `morfolojik` | `L-SHCHYMYSHCH` | щымыщ | `STRANGER` | `PART` | `RELATION` | `root:R-SHCH` | `ERISILEBILIR` |
| 864 | `morfolojik` | `L-SHCHYMYSHCH` | щымыщ | `STRANGER` | `ENEMY` | `RELATION` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 865 | `morfolojik` | `L-SHCHYGHYN` | щыгъын | `CLOTHING` | `THROW` | `CLOTHES` | `c-wf:WF-FIY,WF-LHH` | `ERISILEBILIR` |
| 866 | `morfolojik` | `L-SHCHYGHYN` | щыгъын | `CLOTHING` | `WEAR_CLOTHES` | `CLOTHES` | `root:R-SHCH` | `ERISILEBILIR` |
| 867 | `morfolojik` | `L-SHCHYGHYNYZH` | щыгъыныжь | `OLD_CLOTHES` | `CLOTHING` | `CLOTHES` | `root:R-GH,R-SHCH` | `ERISILEBILIR` |
| 868 | `morfolojik` | `L-SHCHYGHYNYZH` | щыгъыныжь | `OLD_CLOTHES` | `THROW` | `CLOTHES` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 869 | `morfolojik` | `L-SHCHYGHYNYZH` | щыгъыныжь | `OLD_CLOTHES` | `WEAR_CLOTHES` | `CLOTHES` | `root:R-SHCH` | `ERISILEBILIR` |
| 870 | `morfolojik` | `L-VERIFIED-00039` | щылъэн | `WEAR_CLOTHES` | `CLOTHING` | `CLOTHES` | `root:R-SHCH` | `ERISILEBILIR` |
| 871 | `morfolojik` | `L-VERIFIED-00039` | щылъэн | `WEAR_CLOTHES` | `OLD_CLOTHES` | `CLOTHES` | `root:R-SHCH` | `ERISILEBILIR` |
| 872 | `morfolojik` | `L-VERIFIED-00039` | щылъэн | `WEAR_CLOTHES` | `THROW` | `CLOTHES` | `c-root:R-LHH` | `ERISILEBILIR` |
| 873 | `morfolojik` | `L-PEZHU` | пэжу | `TRULY` | `CLEARLY_PLAIN` | `TRUTH_ADV` | `root:R-PEZH` | `ERISILEBILIR` |
| 874 | `morfolojik` | `L-AUTO-01547` | пэжым ухуейм | `ACTUALLY` | `TRULY` | `TRUTH_ADV` | `root:R-PEZH` | `ERISILEBILIR` |
| 875 | `morfolojik` | `L-AUTO-01547` | пэжым ухуейм | `ACTUALLY` | `CLEARLY_PLAIN` | `TRUTH_ADV` | `root:R-PEZH` | `ERISILEBILIR` |
| 876 | `morfolojik` | `L-PEZHYGHE` | пэжыгъэ | `TRUTH` | `GENTLENESS` | `HONESTY` | `YOK (src_r=R-PE, src_wf=WF-PE)` | `ERISILEMEZ` |
| 877 | `morfolojik` | `L-PEZHYGHE` | пэжыгъэ | `TRUTH` | `TRUTHFUL` | `HONESTY` | `root:R-PEZH` | `ERISILEBILIR` |
| 878 | `morfolojik` | `L-WIKT-KBD-29416` | пэжырыщӀэ | `TRUTHFUL` | `GENTLENESS` | `HONESTY` | `YOK (src_r=R-PEZH, src_wf=WF-PEZH)` | `ERISILEMEZ` |
| 879 | `morfolojik` | `L-SHCHHEZH` | щхьэж | `EVERY` | `SEPARATE` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 880 | `morfolojik` | `L-SHCHHEZH` | щхьэж | `EVERY` | `SEPARATELY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 881 | `morfolojik` | `L-SHCHHEZH` | щхьэж | `EVERY` | `HARD` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 882 | `morfolojik` | `L-SHCHHEZH` | щхьэж | `EVERY` | `ISOLATION` | `HEAD_SELF` | `root:R-SHHYE` | `ERISILEBILIR` |
| 883 | `morfolojik` | `L-SHCHHEXUE` | щхьэхуэ | `SEPARATE` | `EVERY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 884 | `morfolojik` | `L-SHCHHEXUE` | щхьэхуэ | `SEPARATE` | `HARD` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 885 | `morfolojik` | `L-SHCHHEXUE` | щхьэхуэ | `SEPARATE` | `ISOLATION` | `HEAD_SELF` | `root:R-SHHYE` | `ERISILEBILIR` |
| 886 | `morfolojik` | `L-SHCHHEXUEU` | щхьэхуэу | `SEPARATELY` | `EVERY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 887 | `morfolojik` | `L-SHCHHEXUEU` | щхьэхуэу | `SEPARATELY` | `HARD` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 888 | `morfolojik` | `L-SHCHHEXUEU` | щхьэхуэу | `SEPARATELY` | `ISOLATION` | `HEAD_SELF` | `root:R-SHHYE` | `ERISILEBILIR` |
| 889 | `morfolojik` | `L-SHCHHEXUEU` | щхьэхуэу | `SEPARATELY` | `FREELANCER` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 890 | `morfolojik` | `L-SHCHHEXUESHCHE` | щхьэхуещэ | `HARD` | `EVERY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 891 | `morfolojik` | `L-SHCHHEXUESHCHE` | щхьэхуещэ | `HARD` | `SEPARATE` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 892 | `morfolojik` | `L-SHCHHEXUESHCHE` | щхьэхуещэ | `HARD` | `SEPARATELY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 893 | `morfolojik` | `L-SHCHHEXUESHCHE` | щхьэхуещэ | `HARD` | `ISOLATION` | `HEAD_SELF` | `root:R-SHHYE` | `ERISILEBILIR` |
| 894 | `morfolojik` | `L-SHCHHEXUE-SHCHHEXUEU` | щхьэхуэ-щхьэхуэу | `SEPARATELY` | `EVERY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 895 | `morfolojik` | `L-SHCHHEXUE-SHCHHEXUEU` | щхьэхуэ-щхьэхуэу | `SEPARATELY` | `HARD` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 896 | `morfolojik` | `L-SHCHHEXUE-SHCHHEXUEU` | щхьэхуэ-щхьэхуэу | `SEPARATELY` | `ISOLATION` | `HEAD_SELF` | `root:R-SHHYE` | `ERISILEBILIR` |
| 897 | `morfolojik` | `L-SHCHHEXUE-SHCHHEXUEU` | щхьэхуэ-щхьэхуэу | `SEPARATELY` | `FREELANCER` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 898 | `morfolojik` | `L-VERIFIED-01690` | щхьэхуэныгъэ | `ISOLATION` | `EVERY` | `HEAD_SELF` | `root:R-SHHYE` | `ERISILEBILIR` |
| 899 | `morfolojik` | `L-VERIFIED-01690` | щхьэхуэныгъэ | `ISOLATION` | `SEPARATE` | `HEAD_SELF` | `root:R-SHHYE` | `ERISILEBILIR` |
| 900 | `morfolojik` | `L-VERIFIED-01690` | щхьэхуэныгъэ | `ISOLATION` | `HARD` | `HEAD_SELF` | `root:R-SHHYE` | `ERISILEBILIR` |
| 901 | `morfolojik` | `L-VERIFIED-01848` | щхьэхуэлажьэ | `FREELANCER` | `EVERY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 902 | `morfolojik` | `L-VERIFIED-01848` | щхьэхуэлажьэ | `FREELANCER` | `SEPARATE` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 903 | `morfolojik` | `L-VERIFIED-01848` | щхьэхуэлажьэ | `FREELANCER` | `SEPARATELY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 904 | `morfolojik` | `L-VERIFIED-01848` | щхьэхуэлажьэ | `FREELANCER` | `HARD` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 905 | `morfolojik` | `L-KBD-05468` | щхьэхуэпӀу | `INDEPENDENTLY` | `EVERY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 906 | `morfolojik` | `L-KBD-05468` | щхьэхуэпӀу | `INDEPENDENTLY` | `SEPARATE` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 907 | `morfolojik` | `L-KBD-05468` | щхьэхуэпӀу | `INDEPENDENTLY` | `SEPARATELY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 908 | `morfolojik` | `L-KBD-05468` | щхьэхуэпӀу | `INDEPENDENTLY` | `HARD` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 909 | `morfolojik` | `L-SHCHYSE` | щысэ | `EXAMPLE` | `EXPERIENCED` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 910 | `morfolojik` | `L-SHCHYSE` | щысэ | `EXAMPLE` | `FAMILIAR` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 911 | `morfolojik` | `L-SHCHYSE` | щысэ | `EXAMPLE` | `UNINFORMED` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 912 | `morfolojik` | `L-SHCHYSE` | щысэ | `EXAMPLE` | `MAKE` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 913 | `morfolojik` | `L-SHCHYGHUAZE` | щыгъуазэ | `EXPERIENCED` | `EXAMPLE` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 914 | `morfolojik` | `L-SHCHYGHUAZE` | щыгъуазэ | `EXPERIENCED` | `FAMILIAR` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 915 | `morfolojik` | `L-SHCHYGHUAZE` | щыгъуазэ | `EXPERIENCED` | `UNINFORMED` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 916 | `morfolojik` | `L-SHCHYGHUAZE` | щыгъуазэ | `EXPERIENCED` | `MAKE` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 917 | `morfolojik` | `L-SHCHYGHUAZ` | щыгъуаз | `FAMILIAR` | `EXAMPLE` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 918 | `morfolojik` | `L-SHCHYGHUAZ` | щыгъуаз | `FAMILIAR` | `EXPERIENCED` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 919 | `morfolojik` | `L-SHCHYGHUAZ` | щыгъуаз | `FAMILIAR` | `UNINFORMED` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 920 | `morfolojik` | `L-SHCHYGHUAZ` | щыгъуаз | `FAMILIAR` | `MAKE` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 921 | `morfolojik` | `L-SHCHYMYGHUAZE` | щымыгъуазэ | `UNINFORMED` | `EXAMPLE` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 922 | `morfolojik` | `L-SHCHYMYGHUAZE` | щымыгъуазэ | `UNINFORMED` | `EXPERIENCED` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 923 | `morfolojik` | `L-SHCHYMYGHUAZE` | щымыгъуазэ | `UNINFORMED` | `FAMILIAR` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 924 | `morfolojik` | `L-SHCHYMYGHUAZE` | щымыгъуазэ | `UNINFORMED` | `MAKE` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 925 | `morfolojik` | `L-KBD-05497` | щыгъэщӀэн | `MAKE` | `EXAMPLE` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 926 | `morfolojik` | `L-KBD-05497` | щыгъэщӀэн | `MAKE` | `EXPERIENCED` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 927 | `morfolojik` | `L-KBD-05497` | щыгъэщӀэн | `MAKE` | `FAMILIAR` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 928 | `morfolojik` | `L-KBD-05497` | щыгъэщӀэн | `MAKE` | `UNINFORMED` | `KNOWLEDGE` | `root:R-SHCH` | `ERISILEBILIR` |
| 929 | `morfolojik` | `L-NEMAZ` | нэмаз | `PRAYER` | `CURSE` | `RELIGION` | `root:R-NE` | `ERISILEBILIR` |
| 930 | `morfolojik` | `L-NEMAZ` | нэмаз | `PRAYER` | `MARRIAGE` | `RELIGION` | `root:R-NE` | `ERISILEBILIR` |
| 931 | `morfolojik` | `L-NEMAZ` | нэмаз | `PRAYER` | `NAMAZ_WORSHIPER` | `RELIGION` | `root:R-NE` | `ERISILEBILIR` |
| 932 | `morfolojik` | `L-NELAT` | нэлат | `CURSE` | `PRAYER` | `RELIGION` | `root:R-NE` | `ERISILEBILIR` |
| 933 | `morfolojik` | `L-NELAT` | нэлат | `CURSE` | `MARRIAGE` | `RELIGION` | `root:R-NE` | `ERISILEBILIR` |
| 934 | `morfolojik` | `L-NELAT` | нэлат | `CURSE` | `NAMAZ_WORSHIPER` | `RELIGION` | `root:R-NE` | `ERISILEBILIR` |
| 935 | `morfolojik` | `L-NEMEZ` | нэмэз | `PRAYER` | `CURSE` | `RELIGION` | `root:R-NE` | `ERISILEBILIR` |
| 936 | `morfolojik` | `L-NEMEZ` | нэмэз | `PRAYER` | `MARRIAGE` | `RELIGION` | `root:R-NE` | `ERISILEBILIR` |
| 937 | `morfolojik` | `L-NECHYH` | нэчыхь | `MARRIAGE` | `PRAYER` | `RELIGION` | `root:R-NE` | `ERISILEBILIR` |
| 938 | `morfolojik` | `L-NECHYH` | нэчыхь | `MARRIAGE` | `CURSE` | `RELIGION` | `root:R-NE` | `ERISILEBILIR` |
| 939 | `morfolojik` | `L-NECHYH` | нэчыхь | `MARRIAGE` | `NAMAZ_WORSHIPER` | `RELIGION` | `root:R-NE` | `ERISILEBILIR` |
| 940 | `morfolojik` | `L-KBD-03709` | нэмэзыбзэ | `PRAYER` | `CURSE` | `RELIGION` | `root:R-NE` | `ERISILEBILIR` |
| 941 | `morfolojik` | `L-KBD-03709` | нэмэзыбзэ | `PRAYER` | `MARRIAGE` | `RELIGION` | `root:R-NE` | `ERISILEBILIR` |
| 942 | `morfolojik` | `L-KBD-03710` | нэмэзыщӀ | `NAMAZ_WORSHIPER` | `CURSE` | `RELIGION` | `root:R-NE,R-SH1Y` | `ERISILEBILIR` |
| 943 | `morfolojik` | `L-KBD-03710` | нэмэзыщӀ | `NAMAZ_WORSHIPER` | `MARRIAGE` | `RELIGION` | `root:R-NE` | `ERISILEBILIR` |
| 944 | `morfolojik` | `L-THEMPE` | тхьэмпэ | `LEAF` | `CLOVER` | `LEAF_PLANT` | `root:R-TKHEMPE` | `ERISILEBILIR` |
| 945 | `morfolojik` | `L-THEMPEXER` | тхьэмпэхэр | `LEAF` | `CLOVER` | `LEAF_PLANT` | `root:R-TKHEMPE` | `ERISILEBILIR` |
| 946 | `morfolojik` | `L-VERIFIED-00615` | тхьэпэ | `LEAF` | `CLOVER` | `LEAF_PLANT` | `c-root:R-TKHEMPE` | `ERISILEBILIR` |
| 947 | `morfolojik` | `L-NERYLHAGHU` | нэрылъагъу | `CLEAR` | `VISIBILITY` | `VISIBILITY` | `root:R-LA_1,R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 948 | `morfolojik` | `L-NERYLHAGHU` | нэрылъагъу | `CLEAR` | `GLANCE` | `VISIBILITY` | `root:R-NE` | `ERISILEBILIR` |
| 949 | `morfolojik` | `L-NERYLHAGHUU` | нэрылъагъуу | `VISIBILITY` | `CLEAR` | `VISIBILITY` | `root:R-LA_1,R-N,R-NE` | `ERISILEBILIR` |
| 950 | `morfolojik` | `L-NERYLHAGHUU` | нэрылъагъуу | `VISIBILITY` | `GLANCE` | `VISIBILITY` | `root:R-NE` | `ERISILEBILIR` |
| 951 | `morfolojik` | `L-NERYLHAGHUU` | нэрылъагъуу | `VISIBILITY` | `INVISIBLE` | `VISIBILITY` | `root:R-LA_1,R-N,R-NE` | `ERISILEBILIR` |
| 952 | `morfolojik` | `L-NERYLHAGHUU` | нэрылъагъуу | `VISIBILITY` | `MOMENT` | `VISIBILITY` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 953 | `morfolojik` | `L-NERYLHAGHUU` | нэрылъагъуу | `VISIBILITY` | `BINOCULARS` | `VISIBILITY` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 954 | `morfolojik` | `L-NERYLHAGHUSHCH` | нэрылъагъущ | `VISIBILITY` | `GLANCE` | `VISIBILITY` | `root:R-NE` | `ERISILEBILIR` |
| 955 | `morfolojik` | `L-NERYLHAGHUSHCH` | нэрылъагъущ | `VISIBILITY` | `INVISIBLE` | `VISIBILITY` | `root:R-NE` | `ERISILEBILIR` |
| 956 | `morfolojik` | `L-NERYLHAGHUSHCH` | нэрылъагъущ | `VISIBILITY` | `MOMENT` | `VISIBILITY` | `root:R-NE` | `ERISILEBILIR` |
| 957 | `morfolojik` | `L-NERYLHAGHUSHCH` | нэрылъагъущ | `VISIBILITY` | `BINOCULARS` | `VISIBILITY` | `root:R-NE` | `ERISILEBILIR` |
| 958 | `morfolojik` | `L-NEPLHEGHU` | нэплъэгъу | `GLANCE` | `CLEAR` | `VISIBILITY` | `root:R-NE` | `ERISILEBILIR` |
| 959 | `morfolojik` | `L-NEPLHEGHU` | нэплъэгъу | `GLANCE` | `VISIBILITY` | `VISIBILITY` | `root:R-NE` | `ERISILEBILIR` |
| 960 | `morfolojik` | `L-NERYMYLHAGHUU` | нэрымылъагъуу | `VISIBILITY` | `CLEAR` | `VISIBILITY` | `root:R-LA_1,R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 961 | `morfolojik` | `L-NERYMYLHAGHUU` | нэрымылъагъуу | `VISIBILITY` | `GLANCE` | `VISIBILITY` | `root:R-NE` | `ERISILEBILIR` |
| 962 | `morfolojik` | `L-NERYMYLHAGHUU` | нэрымылъагъуу | `VISIBILITY` | `INVISIBLE` | `VISIBILITY` | `root:R-LA_1,R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 963 | `morfolojik` | `L-NERYMYLHAGHUU` | нэрымылъагъуу | `VISIBILITY` | `MOMENT` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 964 | `morfolojik` | `L-NERYMYLHAGHUU` | нэрымылъагъуу | `VISIBILITY` | `BINOCULARS` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 965 | `morfolojik` | `L-NERLHEGHU` | нэрлъэгъу | `VISIBILITY` | `CLEAR` | `VISIBILITY` | `root:R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 966 | `morfolojik` | `L-NERLHEGHU` | нэрлъэгъу | `VISIBILITY` | `GLANCE` | `VISIBILITY` | `root:R-NE` | `ERISILEBILIR` |
| 967 | `morfolojik` | `L-NERLHEGHU` | нэрлъэгъу | `VISIBILITY` | `INVISIBLE` | `VISIBILITY` | `root:R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 968 | `morfolojik` | `L-NERLHEGHU` | нэрлъэгъу | `VISIBILITY` | `MOMENT` | `VISIBILITY` | `root:R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 969 | `morfolojik` | `L-NERLHEGHU` | нэрлъэгъу | `VISIBILITY` | `BINOCULARS` | `VISIBILITY` | `root:R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 970 | `morfolojik` | `L-NERYMYLHAGHU` | нэрымылъагъу | `INVISIBLE` | `CLEAR` | `VISIBILITY` | `root:R-LA_1,R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 971 | `morfolojik` | `L-NERYMYLHAGHU` | нэрымылъагъу | `INVISIBLE` | `VISIBILITY` | `VISIBILITY` | `root:R-LA_1,R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 972 | `morfolojik` | `L-NERYMYLHAGHU` | нэрымылъагъу | `INVISIBLE` | `GLANCE` | `VISIBILITY` | `root:R-NE` | `ERISILEBILIR` |
| 973 | `morfolojik` | `L-VERIFIED-00086` | нэплъэгъуэ | `MOMENT` | `CLEAR` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 974 | `morfolojik` | `L-VERIFIED-00086` | нэплъэгъуэ | `MOMENT` | `VISIBILITY` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 975 | `morfolojik` | `L-VERIFIED-00086` | нэплъэгъуэ | `MOMENT` | `GLANCE` | `VISIBILITY` | `root:R-NE,R-PLH` | `ERISILEBILIR` |
| 976 | `morfolojik` | `L-VERIFIED-01254` | нэрыплъэ | `BINOCULARS` | `CLEAR` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 977 | `morfolojik` | `L-VERIFIED-01254` | нэрыплъэ | `BINOCULARS` | `VISIBILITY` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 978 | `morfolojik` | `L-VERIFIED-01254` | нэрыплъэ | `BINOCULARS` | `GLANCE` | `VISIBILITY` | `root:R-NE,R-PLH` | `ERISILEBILIR` |
| 979 | `morfolojik` | `L-VERIFIED-01646` | нэплъэжыгъуэ | `BREATHING_SPACE` | `CLEAR` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 980 | `morfolojik` | `L-VERIFIED-01646` | нэплъэжыгъуэ | `BREATHING_SPACE` | `VISIBILITY` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 981 | `morfolojik` | `L-VERIFIED-01646` | нэплъэжыгъуэ | `BREATHING_SPACE` | `GLANCE` | `VISIBILITY` | `root:R-NE,R-PLH` | `ERISILEBILIR` |
| 982 | `morfolojik` | `L-KBD-03711` | нэплъапӀэ | `AMUSEMENT` | `CLEAR` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 983 | `morfolojik` | `L-KBD-03711` | нэплъапӀэ | `AMUSEMENT` | `VISIBILITY` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION` | `ERISILEBILIR` |
| 984 | `morfolojik` | `L-KBD-03711` | нэплъапӀэ | `AMUSEMENT` | `GLANCE` | `VISIBILITY` | `root:R-NE,R-PLH` | `ERISILEBILIR` |
| 985 | `morfolojik` | `L-LHAKHSHE` | лъахъшэ | `LOW_HEIGHT` | `HEARTH_CHAIN` | `HEIGHT_LOW` | `YOK (src_r=R-SHE2, src_wf=WF-SHA)` | `ERISILEMEZ` |
| 986 | `morfolojik` | `L-KBD-03355` | лъахъш | `HEARTH_CHAIN` | `LOW_HEIGHT` | `HEIGHT_LOW` | `YOK (src_r=R-LHE, src_wf=WF-LHE)` | `ERISILEMEZ` |
| 987 | `morfolojik` | `L-SHCHYM` | щым | `QUIET` | `NEIGH` | `SOUND` | `root:R-SHCH` | `ERISILEBILIR` |
| 988 | `morfolojik` | `L-SHCHYM` | щым | `QUIET` | `DOG_BARK_VERB` | `SOUND` | `YOK (src_r=R-SHCH, src_wf=WF-SHCH)` | `ERISILEMEZ` |
| 989 | `morfolojik` | `L-SHCHYSHCHYN` | щыщын | `NEIGH` | `QUIET` | `SOUND` | `root:R-SHCH` | `ERISILEBILIR` |
| 990 | `morfolojik` | `L-SHCHYSHCHYN` | щыщын | `NEIGH` | `DOG_BARK_VERB` | `SOUND` | `c-root:R-SHY` | `ERISILEBILIR` |
| 991 | `morfolojik` | `L-KUEBZHE` | куэбжэ | `COURTYARD_DOOR` | `SICKLE` | `DOOR_TYPE` | `root:R-SHHYE` | `ERISILEBILIR` |
| 992 | `morfolojik` | `L-GHUBZHE` | гъубжэ | `SICKLE` | `COURTYARD_DOOR` | `DOOR_TYPE` | `root:R-SHHYE` | `ERISILEBILIR` |
| 993 | `morfolojik` | `L-KBD-00060` | Ӏуплъэгъуэ | `VIEW` | `SEEM` | `PERCEPTION` | `YOK (src_r=R-PLHE, src_wf=WF-PLHE)` | `ERISILEMEZ` |
| 994 | `morfolojik` | `L-KBD-00060` | Ӏуплъэгъуэ | `VIEW` | `LOOK_AGAIN` | `PERCEPTION` | `root:R-PLH,R-PLHE` | `ERISILEBILIR` |
| 995 | `morfolojik` | `L-KBD-00061` | Ӏуплъэжын | `LOOK_AGAIN` | `SEEM` | `PERCEPTION` | `YOK (src_r=R-PLHE, src_wf=WF-PLHE)` | `ERISILEMEZ` |
| 996 | `morfolojik` | `L-KBD-00061` | Ӏуплъэжын | `LOOK_AGAIN` | `VIEW` | `PERCEPTION` | `root:R-PLH,R-PLHE` | `ERISILEBILIR` |
| 997 | `morfolojik` | `L-HEDE` | хьэдэ | `DEAD` | `GRAVE` | `DEAD_BODY` | `root:R-HED` | `ERISILEBILIR` |
| 998 | `morfolojik` | `L-VERIFIED-01976` | хьэдащхьэ | `GRAVE` | `DEAD` | `DEAD_BODY` | `root:R-HED` | `ERISILEBILIR` |
| 999 | `morfolojik` | `L-PEGUN` | пэгун | `BUCKET` | `TOY_BOX` | `CONTAINER` | `YOK (src_r=R-PE, src_wf=WF-PE)` | `ERISILEMEZ` |
| 1000 | `morfolojik` | `L-PEGUN` | пэгун | `BUCKET` | `AUTHORITATIVE` | `CONTAINER` | `root:R-PE` | `ERISILEBILIR` |
| 1001 | `morfolojik` | `L-PEGUN` | пэгун | `BUCKET` | `ABYSS` | `CONTAINER` | `root:R-PE` | `ERISILEBILIR` |
| 1002 | `morfolojik` | `L-KBD-04837` | хьэӀусыпэ | `AUTHORITATIVE` | `BUCKET` | `CONTAINER` | `root:R-PE` | `ERISILEBILIR` |
| 1003 | `morfolojik` | `L-KBD-04837` | хьэӀусыпэ | `AUTHORITATIVE` | `TOY_BOX` | `CONTAINER` | `YOK (src_r=R-P, src_wf=WF-PE)` | `ERISILEMEZ` |
| 1004 | `morfolojik` | `L-KBD-04837` | хьэӀусыпэ | `AUTHORITATIVE` | `ABYSS` | `CONTAINER` | `root:R-PE` | `ERISILEBILIR` |
| 1005 | `morfolojik` | `L-KBD-04837` | хьэӀусыпэ | `AUTHORITATIVE` | `BUCKET_HANDLE` | `CONTAINER` | `root:R-PE` | `ERISILEBILIR` |
| 1006 | `morfolojik` | `L-PEGUNYKUE` | пэгуныкъу | `BUCKET_HANDLE` | `TOY_BOX` | `CONTAINER` | `YOK (src_r=R-PE, src_wf=WF-PE)` | `ERISILEMEZ` |
| 1007 | `morfolojik` | `L-PEGUNYKUE` | пэгуныкъу | `BUCKET_HANDLE` | `AUTHORITATIVE` | `CONTAINER` | `root:R-PE` | `ERISILEBILIR` |
| 1008 | `morfolojik` | `L-PEGUNYKUE` | пэгуныкъу | `BUCKET_HANDLE` | `ABYSS` | `CONTAINER` | `root:R-PE` | `ERISILEBILIR` |
| 1009 | `morfolojik` | `L-PEGHUNEGHU` | пэгъунэгъу | `NEAR` | `NEARBY` | `PROXIMITY` | `root:R-GHUN,R-P,R-PE` | `ERISILEBILIR` |
| 1010 | `morfolojik` | `L-PEBLAGHE` | пэблагъэ | `NEARBY` | `NEAR` | `PROXIMITY` | `root:R-BLAGH,R-P,R-PE` | `ERISILEBILIR` |
| 1011 | `morfolojik` | `L-SHCHHEPE` | щхьэпэ | `USEFUL` | `CONTRADICTION` | `HEAD_BENEFIT` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1012 | `morfolojik` | `L-KBD-05448` | щхьэпэджэн | `CONTRADICTION` | `USEFUL` | `HEAD_BENEFIT` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1013 | `morfolojik` | `L-KBD-05449` | щхьэпэжын | `USEFUL` | `CONTRADICTION` | `HEAD_BENEFIT` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1014 | `morfolojik` | `L-SHCHHENTE` | щхьэнтэ | `PILLOW` | `SHAVEN` | `HEAD_REST` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1015 | `morfolojik` | `L-KBD-05411` | щхьэбалыджэ | `SHAVEN` | `PILLOW` | `HEAD_REST` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1016 | `morfolojik` | `L-GULHYTENSHEU` | гулъытэншэу | `INDIFFERENTLY` | `MIND` | `INATTENTIVE` | `root:R-GU` | `ERISILEBILIR` |
| 1017 | `morfolojik` | `L-HELHEZESHE` | хьэлъэзешэ | `TRANSPORT` | `CARRIAGE` | `VEHICLE` | `root:R-SH` | `ERISILEBILIR` |
| 1018 | `morfolojik` | `L-KBD-04891` | хьэмкӀэшыгу | `CARRIAGE` | `TRANSPORT` | `VEHICLE` | `root:R-SH` | `ERISILEBILIR` |
| 1019 | `morfolojik` | `L-PEBLAGHEU` | пэблагъэу | `NEARBY_ADV` | `NEARBY` | `PROXIMITY_ADV` | `root:R-PE` | `ERISILEBILIR` |
| 1020 | `morfolojik` | `L-PEMYZHYZHEU` | пэмыжыжьэу | `NEARBY` | `NEARBY_ADV` | `PROXIMITY_ADV` | `root:R-PE` | `ERISILEBILIR` |
| 1021 | `morfolojik` | `L-PEGHUNEGHUU` | пэгъунэгъуу | `NEAR` | `NEARBY_ADV` | `PROXIMITY_ADV` | `root:R-PE` | `ERISILEBILIR` |
| 1022 | `morfolojik` | `L-PEGHUNEGHUU` | пэгъунэгъуу | `NEAR` | `NEARBY` | `PROXIMITY_ADV` | `root:R-GHUN,R-P,R-PE` | `ERISILEBILIR` |
| 1023 | `morfolojik` | `L-PEGHUENEGHUU` | пэгъуэнэгъуу | `NEAR` | `NEARBY_ADV` | `PROXIMITY_ADV` | `root:R-PE` | `ERISILEBILIR` |
| 1024 | `morfolojik` | `L-PEGHUENEGHUU` | пэгъуэнэгъуу | `NEAR` | `NEARBY` | `PROXIMITY_ADV` | `root:R-PE` | `ERISILEBILIR` |
| 1025 | `morfolojik` | `L-NEBAL` | нэбал | `WITH_BULGING_EYES` | `FALCON` | `BULGING_EYE` | `root:R-NE` | `ERISILEBILIR` |
| 1026 | `morfolojik` | `L-KBD-03679` | нэбажэ | `FALCON` | `WITH_BULGING_EYES` | `BULGING_EYE` | `root:R-NE` | `ERISILEBILIR` |
| 1027 | `morfolojik` | `L-NEPENCHE` | нэпэнчъэ | `SHAME` | `PERSECUTE` | `SHAME` | `root:R-NE` | `ERISILEBILIR` |
| 1028 | `morfolojik` | `L-NEPENCHE` | нэпэнчъэ | `SHAME` | `FACIAL_FEATURES` | `SHAME` | `root:R-NE` | `ERISILEBILIR` |
| 1029 | `morfolojik` | `L-VERIFIED-02555` | нэпч | `PERSECUTE` | `SHAME` | `SHAME` | `root:R-NE` | `ERISILEBILIR` |
| 1030 | `morfolojik` | `L-VERIFIED-02555` | нэпч | `PERSECUTE` | `FACIAL_FEATURES` | `SHAME` | `root:R-NE` | `ERISILEBILIR` |
| 1031 | `morfolojik` | `L-KBD-03714` | нэпэпкъ | `FACIAL_FEATURES` | `SHAME` | `SHAME` | `root:R-N,R-NE,R-P` | `ERISILEBILIR` |
| 1032 | `morfolojik` | `L-KBD-03714` | нэпэпкъ | `FACIAL_FEATURES` | `PERSECUTE` | `SHAME` | `root:R-NE` | `ERISILEBILIR` |
| 1033 | `morfolojik` | `L-KBD-03720` | нэукӀытэ | `SHAME` | `PERSECUTE` | `SHAME` | `root:R-NE` | `ERISILEBILIR` |
| 1034 | `morfolojik` | `L-KBD-03720` | нэукӀытэ | `SHAME` | `FACIAL_FEATURES` | `SHAME` | `root:R-N,R-NE` | `ERISILEBILIR` |
| 1035 | `morfolojik` | `L-HELEBELYKE` | хьэлэбэлыкъ | `CHAOS` | `HOOPOE` | `CHAOS_NOISE` | `root:R-LHE` | `ERISILEBILIR` |
| 1036 | `morfolojik` | `L-VERIFIED-01894` | хьэрхьуп | `HOOPOE` | `CHAOS` | `CHAOS_NOISE` | `root:R-LHE` | `ERISILEBILIR` |
| 1037 | `morfolojik` | `L-SHCHYLYCH` | щылыч | `STEEL` | `CLOTH` | `MATERIAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 1038 | `morfolojik` | `L-SHCHYLYCH` | щылыч | `STEEL` | `FEED_GRAIN` | `MATERIAL` | `c-root:R-1E` | `ERISILEBILIR` |
| 1039 | `morfolojik` | `L-VERIFIED-00709` | щыухьэ | `CLOTH` | `STEEL` | `MATERIAL` | `root:R-SHCH` | `ERISILEBILIR` |
| 1040 | `morfolojik` | `L-VERIFIED-00709` | щыухьэ | `CLOTH` | `FEED_GRAIN` | `MATERIAL` | `c-root:R-PKH` | `ERISILEBILIR` |
| 1041 | `morfolojik` | `L-THEGHU` | тхьэгъу | `RING` | `BELL` | `OBJECT_RING` | `root:R-TH` | `ERISILEBILIR` |
| 1042 | `morfolojik` | `L-HELU` | хьэлу | `FLATBREAD` | `BAGEL` | `BREAD` | `YOK (src_r=R-LHE, src_wf=WF-LHE)` | `ERISILEMEZ` |
| 1043 | `morfolojik` | `L-HELU` | хьэлу | `FLATBREAD` | `FOOD` | `BREAD` | `root:R-LHE` | `ERISILEBILIR` |
| 1044 | `morfolojik` | `L-HELYGHUANE` | хьэлыгъуанэ | `BAGEL` | `FOOD` | `BREAD` | `root:R-HELE` | `ERISILEBILIR` |
| 1045 | `morfolojik` | `L-PROMPT-00055` | хьэлыгъу | `FOOD` | `FLATBREAD` | `BREAD` | `root:R-LHE` | `ERISILEBILIR` |
| 1046 | `morfolojik` | `L-THEUSYXEN` | тхьэусыхэн | `COMPLAINT` | `COMPLAIN` | `COMPLAINT_GRIEF` | `root:R-TH,R-TKH,R-USYX` | `ERISILEBILIR` |
| 1047 | `morfolojik` | `L-KBD-04412` | тхьэусыхалэ | `COMPLAIN` | `COMPLAINT` | `COMPLAINT_GRIEF` | `root:R-TH,R-TKH,R-USYX` | `ERISILEBILIR` |
| 1048 | `morfolojik` | `L-SHCHHEZAKUEE` | щхьэзакъуэ | `ALONE` | `DIZZINESS` | `HEAD_SOLO` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1049 | `morfolojik` | `L-SHCHHEZE` | щхьэзэ | `DIZZINESS` | `ALONE` | `HEAD_SOLO` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1050 | `morfolojik` | `L-SHCHHEZE` | щхьэзэ | `DIZZINESS` | `SELF_WORKER` | `HEAD_SOLO` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1051 | `morfolojik` | `L-VERIFIED-01962` | щхьэзакъуэрылажьэ | `SELF_WORKER` | `ALONE` | `HEAD_SOLO` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1052 | `morfolojik` | `L-VERIFIED-01962` | щхьэзакъуэрылажьэ | `SELF_WORKER` | `DIZZINESS` | `HEAD_SOLO` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1053 | `morfolojik` | `L-MEZAXE` | мэзахэ | `DARKNESS` | `NIGHT` | `DARKNESS` | `root:R-MEZ` | `ERISILEBILIR` |
| 1054 | `morfolojik` | `L-VERIFIED-00580` | мэзах | `DARKNESS` | `NIGHT` | `DARKNESS` | `root:R-MEZ` | `ERISILEBILIR` |
| 1055 | `morfolojik` | `L-VERIFIED-01897` | тхьэбзэгъуджэ | `UNMARKED` | `MARK` | `EAR_MARK` | `root:R-BZ,R-TH,R-TKHEBZE` | `ERISILEBILIR` |
| 1056 | `morfolojik` | `L-GUEN` | гуэн | `BARN` | `SHED` | `BARN` | `root:R-GU` | `ERISILEBILIR` |
| 1057 | `morfolojik` | `L-PEGHEUVYN` | пэгъэувын | `PLACE_FORWARD` | `BURN` | `CAUSATIVE_PLACE` | `root:R-PE` | `ERISILEBILIR` |
| 1058 | `morfolojik` | `L-KBD-04100` | пэрыгъэсхьэн | `BURN` | `PLACE_FORWARD` | `CAUSATIVE_PLACE` | `root:R-PE` | `ERISILEBILIR` |
| 1059 | `morfolojik` | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` | `LAMPSHADE` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1060 | `morfolojik` | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` | `VEIL` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1061 | `morfolojik` | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` | `PUT_ON_HEAD` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1062 | `morfolojik` | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` | `HEADWEAR` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1063 | `morfolojik` | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` | `HEADBAND` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1064 | `morfolojik` | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` | `EXECUTION` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1065 | `morfolojik` | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` | `VEIL` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1066 | `morfolojik` | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` | `PUT_ON_HEAD` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1067 | `morfolojik` | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` | `HEADWEAR` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1068 | `morfolojik` | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` | `HEADBAND` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1069 | `morfolojik` | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` | `EXECUTION` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1070 | `morfolojik` | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` | `LAMPSHADE` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1071 | `morfolojik` | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` | `PUT_ON_HEAD` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1072 | `morfolojik` | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` | `HEADWEAR` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1073 | `morfolojik` | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` | `EXECUTION` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1074 | `morfolojik` | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` | `LAMPSHADE` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1075 | `morfolojik` | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` | `VEIL` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1076 | `morfolojik` | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` | `HEADWEAR` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1077 | `morfolojik` | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` | `HEADBAND` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1078 | `morfolojik` | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` | `EXECUTION` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1079 | `morfolojik` | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` | `LAMPSHADE` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1080 | `morfolojik` | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` | `VEIL` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1081 | `morfolojik` | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` | `PUT_ON_HEAD` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1082 | `morfolojik` | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` | `HEADBAND` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1083 | `morfolojik` | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` | `EXECUTION` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1084 | `morfolojik` | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` | `LAMPSHADE` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1085 | `morfolojik` | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` | `PUT_ON_HEAD` | `HEAD_COVER` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1086 | `morfolojik` | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` | `HEADWEAR` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1087 | `morfolojik` | `L-SHCHYXUN` | щыхун | `FALL` | `PATCH` | `MOTION` | `root:R-SHCH` | `ERISILEBILIR` |
| 1088 | `morfolojik` | `L-SHCHYXUN` | щыхун | `FALL` | `DIP` | `MOTION` | `root:R-SHCH` | `ERISILEBILIR` |
| 1089 | `morfolojik` | `L-SHCHYXUN` | щыхун | `FALL` | `TIGHTEN` | `MOTION` | `root:R-SHCH` | `ERISILEBILIR` |
| 1090 | `morfolojik` | `L-SHCHYDEZHYN` | щыдэжын | `PATCH` | `FALL` | `MOTION` | `root:R-SHCH` | `ERISILEBILIR` |
| 1091 | `morfolojik` | `L-SHCHYDEZHYN` | щыдэжын | `PATCH` | `DIP` | `MOTION` | `root:R-SHCH` | `ERISILEBILIR` |
| 1092 | `morfolojik` | `L-SHCHYDEZHYN` | щыдэжын | `PATCH` | `TIGHTEN` | `MOTION` | `root:R-SHCH` | `ERISILEBILIR` |
| 1093 | `morfolojik` | `L-VERIFIED-02025` | щыгъэхун | `DIP` | `FALL` | `MOTION` | `root:R-SHCH` | `ERISILEBILIR` |
| 1094 | `morfolojik` | `L-VERIFIED-02025` | щыгъэхун | `DIP` | `PATCH` | `MOTION` | `root:R-SHCH` | `ERISILEBILIR` |
| 1095 | `morfolojik` | `L-VERIFIED-02025` | щыгъэхун | `DIP` | `TIGHTEN` | `MOTION` | `root:R-SHCH` | `ERISILEBILIR` |
| 1096 | `morfolojik` | `L-KBD-05494` | щыгъэлъэдэн | `TIGHTEN` | `FALL` | `MOTION` | `root:R-SHCH` | `ERISILEBILIR` |
| 1097 | `morfolojik` | `L-KBD-05494` | щыгъэлъэдэн | `TIGHTEN` | `PATCH` | `MOTION` | `root:R-SHCH` | `ERISILEBILIR` |
| 1098 | `morfolojik` | `L-KBD-05494` | щыгъэлъэдэн | `TIGHTEN` | `DIP` | `MOTION` | `root:R-SHCH` | `ERISILEBILIR` |
| 1099 | `morfolojik` | `L-HEZHY` | хьэжы | `PILGRIM` | `DAGGER` | `PILGRIM_RELIGION` | `root:R-LHE` | `ERISILEBILIR` |
| 1100 | `morfolojik` | `L-HEZHY` | хьэжы | `PILGRIM` | `PILGRIMAGE` | `PILGRIM_RELIGION` | `root:R-LHE` | `ERISILEBILIR` |
| 1101 | `morfolojik` | `L-KBD-04847` | хьэджэсэ | `DAGGER` | `PILGRIM` | `PILGRIM_RELIGION` | `root:R-LHE` | `ERISILEBILIR` |
| 1102 | `morfolojik` | `L-KBD-04847` | хьэджэсэ | `DAGGER` | `PILGRIMAGE` | `PILGRIM_RELIGION` | `root:R-LHE` | `ERISILEBILIR` |
| 1103 | `morfolojik` | `L-KBD-04848` | хьэджэш | `PILGRIMAGE` | `PILGRIM` | `PILGRIM_RELIGION` | `root:R-LHE` | `ERISILEBILIR` |
| 1104 | `morfolojik` | `L-KBD-04848` | хьэджэш | `PILGRIMAGE` | `DAGGER` | `PILGRIM_RELIGION` | `root:R-LHE` | `ERISILEBILIR` |
| 1105 | `morfolojik` | `L-SHCHHESHCHYTKHU` | щхьэщытхъу | `BOASTFUL` | `BOASTING` | `HEAD_BOAST` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1106 | `morfolojik` | `L-VERIFIED-00489` | щхьэщытхъугъэ | `BOASTING` | `BOASTFUL` | `HEAD_BOAST` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1107 | `morfolojik` | `L-NEGUZYUZH` | нэгузыужь | `AMUSEMENT` | `FACE` | `CHEERFUL` | `root:R-GU,R-N,R-NE` | `ERISILEBILIR` |
| 1108 | `morfolojik` | `L-VERIFIED-02613` | нэщхы-гущх | `FACE` | `AMUSEMENT` | `CHEERFUL` | `root:R-NE` | `ERISILEBILIR` |
| 1109 | `morfolojik` | `L-VERIFIED-02613` | нэщхы-гущх | `FACE` | `TERRIBLE` | `CHEERFUL` | `YOK (src_r=R-NE, src_wf=WF-NE-EXPRESSION)` | `ERISILEMEZ` |
| 1110 | `morfolojik` | `L-SHCHHERYUEN` | щхьэрыуэн | `STUMBLE` | `BIG_HEAD` | `HEAD_ERROR` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1111 | `morfolojik` | `L-KBD-05463` | щхьэумэ | `BIG_HEAD` | `STUMBLE` | `HEAD_ERROR` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1112 | `morfolojik` | `L-THEGURYMAGHUE` | тхьэгурымагъуэ | `MYTHOLOGY` | `WOOLLY_BURDOCK` | `DEITY_HEARTH` | `root:R-TH,R-TKH` | `ERISILEBILIR` |
| 1113 | `morfolojik` | `L-VERIFIED-02246` | тхьэгъэгурым | `WOOLLY_BURDOCK` | `MYTHOLOGY` | `DEITY_HEARTH` | `root:R-TH,R-TKH` | `ERISILEBILIR` |
| 1114 | `morfolojik` | `L-SHCHHEH-PSEHU` | щхьэхь-псэхьу | `FAST` | `PANIC` | `HEAD_PANIC` | `root:R-H,R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1115 | `morfolojik` | `L-VERIFIED-01614` | щхьэхь-псэхь | `PANIC` | `FAST` | `HEAD_PANIC` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1116 | `morfolojik` | `L-VERIFIED-01614` | щхьэхь-псэхь | `PANIC` | `QUICKLY` | `HEAD_PANIC` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1117 | `morfolojik` | `L-VERIFIED-02292` | щхьэхьу | `QUICKLY` | `FAST` | `HEAD_PANIC` | `root:R-H,R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1118 | `morfolojik` | `L-VERIFIED-02292` | щхьэхьу | `QUICKLY` | `PANIC` | `HEAD_PANIC` | `root:R-H,R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1119 | `morfolojik` | `L-PLHEGHU` | плъэгъу | `SEE` | `LOOK` | `SIGHT_VIEW` | `root:R-PLHE` | `ERISILEBILIR` |
| 1120 | `morfolojik` | `L-KBD-03853` | плъэгъуэ | `LOOK` | `SEE` | `SIGHT_VIEW` | `root:R-PLH,R-PLHE` | `ERISILEBILIR` |
| 1121 | `morfolojik` | `L-NEUTX` | нэутх | `DILIGENT` | `CHEERFUL` | `SHARP_MIND` | `root:R-NE` | `ERISILEBILIR` |
| 1122 | `morfolojik` | `L-KBD-03721` | нэутхэ | `CHEERFUL` | `DILIGENT` | `SHARP_MIND` | `root:R-NE` | `ERISILEBILIR` |
| 1123 | `morfolojik` | `L-PERYGHEUVEN` | пэрыгъэувэн | `BLOCK_PLACE_CAUS` | `CAUSATIVE_LIE_IN_FRONT` | `CAUSATIVE_BLOCK` | `root:R-PE` | `ERISILEBILIR` |
| 1124 | `morfolojik` | `L-KBD-04067` | пэгъэгъуэлъын | `CAUSATIVE_LIE_IN_FRONT` | `BLOCK_PLACE_CAUS` | `CAUSATIVE_BLOCK` | `root:R-PE` | `ERISILEBILIR` |
| 1125 | `morfolojik` | `L-PEDZHEZHYN` | пэджэжын | `RESPOND` | `CALL` | `ANSWER_CALL` | `root:R-J,R-PE` | `ERISILEBILIR` |
| 1126 | `morfolojik` | `L-PEDZHEZHYN` | пэджэжын | `RESPOND` | `REPLY` | `ANSWER_CALL` | `YOK (src_r=R-J, src_wf=WF-PE)` | `ERISILEMEZ` |
| 1127 | `morfolojik` | `L-PEDZHEN` | пэджэн | `CALL` | `RESPOND` | `ANSWER_CALL` | `root:R-PE` | `ERISILEBILIR` |
| 1128 | `morfolojik` | `L-PEDZHEN` | пэджэн | `CALL` | `REPLY` | `ANSWER_CALL` | `c-root:R-1E` | `ERISILEBILIR` |
| 1129 | `morfolojik` | `L-UNK-YBZE` | ӀункӀыбзэ | `KEY` | `NAIL` | `TOOL` | `root:R-UN` | `ERISILEBILIR` |
| 1130 | `morfolojik` | `L-UNK-YBZE` | ӀункӀыбзэ | `KEY` | `CAULDRON` | `TOOL` | `YOK (src_r=R-UN, src_wf=WF-BZA)` | `ERISILEMEZ` |
| 1131 | `morfolojik` | `L-UNE` | Ӏунэ | `NAIL` | `KEY` | `TOOL` | `root:R-UN` | `ERISILEBILIR` |
| 1132 | `morfolojik` | `L-UNE` | Ӏунэ | `NAIL` | `CAULDRON` | `TOOL` | `YOK (src_r=R-1E, src_wf=WF-WNA)` | `ERISILEMEZ` |
| 1133 | `morfolojik` | `L-SHCHYSHCH-YN` | щыщӀын | `BUILD` | `BE_DEFICIENT_VERB` | `LACK_ACTION` | `root:R-SH1Y,R-SHCH` | `ERISILEBILIR` |
| 1134 | `morfolojik` | `L-SHCHYSHCH-EN` | щыщӀэн | `BE_DEFICIENT_VERB` | `BUILD` | `LACK_ACTION` | `root:R-SH1Y,R-SHCH` | `ERISILEBILIR` |
| 1135 | `morfolojik` | `L-SHCHYTYP-E` | щытыпӀэ | `LOCATION` | `LIP_CORNER` | `LOCATION` | `c-root:R-1E` | `ERISILEBILIR` |
| 1136 | `morfolojik` | `L-KBD-00002` | ӀуапӀэ | `THRESHING_FLOOR` | `LOCATION` | `LOCATION` | `root:R-1E,R-P1E` | `ERISILEBILIR` |
| 1137 | `morfolojik` | `L-KBD-00002` | ӀуапӀэ | `THRESHING_FLOOR` | `LIP_CORNER` | `LOCATION` | `root:R-1E,R-IWO` | `ERISILEBILIR` |
| 1138 | `morfolojik` | `L-KBD-00906` | джэгупӀэ | `PLAYGROUND` | `LOCATION` | `LOCATION` | `root:R-P1E` | `ERISILEBILIR` |
| 1139 | `morfolojik` | `L-KBD-00906` | джэгупӀэ | `PLAYGROUND` | `LIP_CORNER` | `LOCATION` | `YOK (src_r=R-DZHE_1, src_wf=WF-DZHE_1)` | `ERISILEMEZ` |
| 1140 | `morfolojik` | `L-DZHEGUAK-UE` | джэгуакӀуэ | `MINSTREL` | `ORGANIZER` | `OCCUPATION` | `root:R-DZHE_1` | `ERISILEBILIR` |
| 1141 | `morfolojik` | `L-KBD-00904` | джэгузэхэшэ | `ORGANIZER` | `MINSTREL` | `OCCUPATION` | `root:R-DZHE_1` | `ERISILEBILIR` |
| 1142 | `morfolojik` | `L-HE-UPS` | хьэӀупс | `TORMENT` | `BARLEY_SOUP` | `SOUP_FOOD` | `root:R-H` | `ERISILEBILIR` |
| 1143 | `morfolojik` | `L-HE-UPS` | хьэӀупс | `TORMENT` | `GLUE_ADHESIVE` | `SOUP_FOOD` | `root:R-PS` | `ERISILEBILIR` |
| 1144 | `morfolojik` | `L-VERIFIED-01933` | шхэпс | `GLUE_ADHESIVE` | `TORMENT` | `SOUP_FOOD` | `root:R-PS` | `ERISILEBILIR` |
| 1145 | `morfolojik` | `L-VERIFIED-01933` | шхэпс | `GLUE_ADHESIVE` | `BARLEY_SOUP` | `SOUP_FOOD` | `YOK (src_r=R-PS, src_wf=WF-SHKHA)` | `ERISILEMEZ` |
| 1146 | `morfolojik` | `L-UDE` | Ӏудэ | `STITCH` | `THREAD` | `FABRIC` | `root:R-ANA,R-D,R-IWO` | `ERISILEBILIR` |
| 1147 | `morfolojik` | `L-KBD-00037` | ӀулӀэӀуданэ | `THREAD` | `STITCH` | `FABRIC` | `root:R-D` | `ERISILEBILIR` |
| 1148 | `morfolojik` | `L-EDE` | Ӏэдэ | `PLIERS` | `LED_HORSE` | `HAND_TOOL` | `c-root:R-1E` | `ERISILEBILIR` |
| 1149 | `morfolojik` | `L-EDE` | Ӏэдэ | `PLIERS` | `MANY` | `HAND_TOOL` | `c-root:R-1E` | `ERISILEBILIR` |
| 1150 | `morfolojik` | `L-KBD-00153` | Ӏэдэж | `LED_HORSE` | `PLIERS` | `HAND_TOOL` | `root:R-1E` | `ERISILEBILIR` |
| 1151 | `morfolojik` | `L-KBD-00153` | Ӏэдэж | `LED_HORSE` | `MANY` | `HAND_TOOL` | `root:R-1E` | `ERISILEBILIR` |
| 1152 | `morfolojik` | `L-KBD-00169` | Ӏэмэ | `MANY` | `PLIERS` | `HAND_TOOL` | `root:R-1E` | `ERISILEBILIR` |
| 1153 | `morfolojik` | `L-KBD-00169` | Ӏэмэ | `MANY` | `LED_HORSE` | `HAND_TOOL` | `root:R-1E` | `ERISILEBILIR` |
| 1154 | `morfolojik` | `L-ESHCHHE` | Ӏэщхьэ | `SLEEVE` | `HAND_BACK` | `SLEEVE_CLOTH` | `root:R-1E` | `ERISILEBILIR` |
| 1155 | `morfolojik` | `L-KBD-00216` | ӀэщӀ | `HAND_BACK` | `SLEEVE` | `SLEEVE_CLOTH` | `root:R-1E` | `ERISILEBILIR` |
| 1156 | `morfolojik` | `L-EZAGHE` | Ӏэзагъэ | `MASTERY` | `SIGN_LANGUAGE` | `HAND_SKILL` | `root:R-1E` | `ERISILEBILIR` |
| 1157 | `morfolojik` | `L-KBD-00195` | Ӏэпэтэрмэш | `SIGN_LANGUAGE` | `MASTERY` | `HAND_SKILL` | `root:R-1E` | `ERISILEBILIR` |
| 1158 | `morfolojik` | `L-VERIFIED-01349` | шхэгъу | `DINING_COMPANION` | `TIME` | `MEAL_TIME` | `root:R-SHKH` | `ERISILEBILIR` |
| 1159 | `morfolojik` | `L-VERIFIED-00176` | лъабэдий | `TEACH_CHILD_WALK` | `SHIN` | `LEG_LENGTH` | `root:R-DIY,R-LHE` | `ERISILEBILIR` |
| 1160 | `morfolojik` | `L-KBD-03337` | лъакъуэдий | `SHIN` | `TEACH_CHILD_WALK` | `LEG_LENGTH` | `root:R-DIY,R-LHE` | `ERISILEBILIR` |
| 1161 | `morfolojik` | `L-VERIFIED-00302` | щхьэгуэ | `HORNLESS` | `BALD` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1162 | `morfolojik` | `L-VERIFIED-00302` | щхьэгуэ | `HORNLESS` | `UNCOVERED` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1163 | `morfolojik` | `L-VERIFIED-00302` | щхьэгуэ | `HORNLESS` | `CLEARLY_PLAIN` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1164 | `morfolojik` | `L-VERIFIED-01065` | щхьэфэкъу | `BALD` | `HORNLESS` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1165 | `morfolojik` | `L-VERIFIED-01065` | щхьэфэкъу | `BALD` | `UNCOVERED` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1166 | `morfolojik` | `L-VERIFIED-01065` | щхьэфэкъу | `BALD` | `CLEARLY_PLAIN` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1167 | `morfolojik` | `L-VERIFIED-01245` | щхьэфэху | `BALD` | `HORNLESS` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1168 | `morfolojik` | `L-VERIFIED-01245` | щхьэфэху | `BALD` | `UNCOVERED` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1169 | `morfolojik` | `L-VERIFIED-01245` | щхьэфэху | `BALD` | `CLEARLY_PLAIN` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1170 | `morfolojik` | `L-KBD-05460` | щхьэтепӀэншэ | `UNCOVERED` | `HORNLESS` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1171 | `morfolojik` | `L-KBD-05460` | щхьэтепӀэншэ | `UNCOVERED` | `BALD` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1172 | `morfolojik` | `L-KBD-05460` | щхьэтепӀэншэ | `UNCOVERED` | `CLEARLY_PLAIN` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1173 | `morfolojik` | `L-KBD-05462` | щхьэтечу | `CLEARLY_PLAIN` | `HORNLESS` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1174 | `morfolojik` | `L-KBD-05462` | щхьэтечу | `CLEARLY_PLAIN` | `BALD` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1175 | `morfolojik` | `L-KBD-05462` | щхьэтечу | `CLEARLY_PLAIN` | `UNCOVERED` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1176 | `morfolojik` | `L-VERIFIED-00645` | нэхай | `SULLEN` | `SINLESS` | `INNOCENT` | `YOK (src_r=R-NE, src_wf=WF-NE-EXPRESSION)` | `ERISILEMEZ` |
| 1177 | `morfolojik` | `L-VERIFIED-00645` | нэхай | `SULLEN` | `REVENGE` | `INNOCENT` | `root:R-NE` | `ERISILEBILIR` |
| 1178 | `morfolojik` | `L-KBD-03723` | нэхей | `REVENGE` | `SULLEN` | `INNOCENT` | `root:R-NE` | `ERISILEBILIR` |
| 1179 | `morfolojik` | `L-KBD-03723` | нэхей | `REVENGE` | `SINLESS` | `INNOCENT` | `YOK (src_r=R-NE, src_wf=WF-NE)` | `ERISILEMEZ` |
| 1180 | `morfolojik` | `L-VERIFIED-00739` | гухэ | `SOFTHEARTED` | `SENSITIVE` | `SENTIMENTAL` | `root:R-GU,R-X` | `ERISILEBILIR` |
| 1181 | `morfolojik` | `L-KBD-00597` | гухэпсыхэ | `SENSITIVE` | `SOFTHEARTED` | `SENTIMENTAL` | `root:R-GU,R-X` | `ERISILEBILIR` |
| 1182 | `morfolojik` | `L-VERIFIED-01205` | щхьэуэ | `SMOKE_POISONING` | `HEAD_HIT` | `HEAD_HIT` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1183 | `morfolojik` | `L-KBD-05451` | щхьэрыӀун | `HEAD_HIT` | `SMOKE_POISONING` | `HEAD_HIT` | `root:R-SHHYE` | `ERISILEBILIR` |
| 1184 | `morfolojik` | `L-VERIFIED-01501` | щыхьан | `NAG_TWIST` | `QUARREL` | `CONFLICT_ACTION` | `root:R-SHCH` | `ERISILEBILIR` |
| 1185 | `morfolojik` | `L-KBD-05529` | щыхьэжын | `QUARREL` | `NAG_TWIST` | `CONFLICT_ACTION` | `root:R-SHCH` | `ERISILEBILIR` |
| 1186 | `morfolojik` | `L-VERIFIED-01622` | гузэвэх | `RESTLESS` | `ANXIOUSLY` | `RESTLESS` | `root:R-GU` | `ERISILEBILIR` |
| 1187 | `morfolojik` | `L-KBD-00140` | Ӏэгуэ | `HANDFUL` | `RELATIVES` | `HAND_GESTURE` | `root:R-1E` | `ERISILEBILIR` |
| 1188 | `morfolojik` | `L-KBD-00201` | Ӏэулэд | `RELATIVES` | `HANDFUL` | `HAND_GESTURE` | `root:R-1E` | `ERISILEBILIR` |
| 1189 | `morfolojik` | `L-KBD-00176` | ӀэплӀакӀуэ | `ARMLOAD_FULL_OF` | `MIGRATE_BACK` | `EMBRACE_ACTION` | `root:R-1E` | `ERISILEBILIR` |
| 1190 | `morfolojik` | `L-KBD-00180` | Ӏэпхъуэжын | `MIGRATE_BACK` | `ARMLOAD_FULL_OF` | `EMBRACE_ACTION` | `root:R-1E` | `ERISILEBILIR` |
| 1191 | `morfolojik` | `L-KBD-00219` | ӀэщӀэгъупщыкӀын | `ACCIDENTAL_FORGET` | `HAND_OVER` | `INVOLUNTARY_ACTION` | `root:R-1E` | `ERISILEBILIR` |
| 1192 | `morfolojik` | `L-KBD-00219` | ӀэщӀэгъупщыкӀын | `ACCIDENTAL_FORGET` | `SPIN` | `INVOLUNTARY_ACTION` | `root:R-1E` | `ERISILEBILIR` |
| 1193 | `morfolojik` | `L-KBD-00220` | ӀэщӀэгъэувэн | `HAND_OVER` | `ACCIDENTAL_FORGET` | `INVOLUNTARY_ACTION` | `root:R-1E` | `ERISILEBILIR` |
| 1194 | `morfolojik` | `L-KBD-00220` | ӀэщӀэгъэувэн | `HAND_OVER` | `ACCIDENTAL_ROLL` | `INVOLUNTARY_ACTION` | `root:R-1E` | `ERISILEBILIR` |
| 1195 | `morfolojik` | `L-KBD-00220` | ӀэщӀэгъэувэн | `HAND_OVER` | `SPIN` | `INVOLUNTARY_ACTION` | `root:R-1E` | `ERISILEBILIR` |
| 1196 | `morfolojik` | `L-KBD-00220` | ӀэщӀэгъэувэн | `HAND_OVER` | `ACCIDENTAL_SQUEEZE` | `INVOLUNTARY_ACTION` | `root:R-1E` | `ERISILEBILIR` |
| 1197 | `morfolojik` | `L-KBD-00223` | ӀэщӀэкӀэрэхъукӀын | `ACCIDENTAL_ROLL` | `HAND_OVER` | `INVOLUNTARY_ACTION` | `root:R-1E` | `ERISILEBILIR` |
| 1198 | `morfolojik` | `L-KBD-00223` | ӀэщӀэкӀэрэхъукӀын | `ACCIDENTAL_ROLL` | `SPIN` | `INVOLUNTARY_ACTION` | `root:R-1E,R-KEREKHU` | `ERISILEBILIR` |
| 1199 | `morfolojik` | `L-KBD-00224` | ӀэщӀэкӀэрэхъухьын | `SPIN` | `HAND_OVER` | `INVOLUNTARY_ACTION` | `root:R-1E` | `ERISILEBILIR` |
| 1200 | `morfolojik` | `L-KBD-00225` | ӀэщӀэкъузэн | `ACCIDENTAL_SQUEEZE` | `HAND_OVER` | `INVOLUNTARY_ACTION` | `root:R-1E` | `ERISILEBILIR` |
| 1201 | `morfolojik` | `L-KBD-00225` | ӀэщӀэкъузэн | `ACCIDENTAL_SQUEEZE` | `SPIN` | `INVOLUNTARY_ACTION` | `root:R-1E` | `ERISILEBILIR` |
| 1202 | `morfolojik` | `L-KBD-00232` | ӀэщӀэхужын | `ACCIDENTAL_REDROP` | `ACCIDENTAL_DROP` | `INVOLUNTARY_DROP` | `root:R-1E` | `ERISILEBILIR` |
| 1203 | `morfolojik` | `L-KBD-00233` | ӀэщӀэхун | `ACCIDENTAL_DROP` | `ACCIDENTAL_REDROP` | `INVOLUNTARY_DROP` | `root:R-1E` | `ERISILEBILIR` |
| 1204 | `morfolojik` | `L-KBD-00258` | адэмыгу | `OPPRESSED` | `STEPFATHER` | `STEPFATHER` | `root:R-ADE` | `ERISILEBILIR` |
| 1205 | `morfolojik` | `L-KBD-00259` | адэнэпӀэс | `STEPFATHER` | `OPPRESSED` | `STEPFATHER` | `root:R-ADE` | `ERISILEBILIR` |
| 1206 | `morfolojik` | `L-KBD-00516` | гуаным | `CART_PART` | `NIGHTSHADE` | `PLANT_TYPE` | `root:R-GU` | `ERISILEBILIR` |
| 1207 | `morfolojik` | `L-KBD-00909` | джэдгъалӀэ | `NIGHTSHADE` | `CART_PART` | `PLANT_TYPE` | `root:R-GU` | `ERISILEBILIR` |
| 1208 | `morfolojik` | `L-KBD-00539` | гузэсэжын | `DEEP_GRIEF` | `WORRY` | `EXPERIENCE_DEEP_GRIEF_OR_WOE` | `root:R-GU,R-S` | `ERISILEBILIR` |
| 1209 | `morfolojik` | `L-KBD-00910` | джэдгын | `HERB` | `BERMUDA_GRASS` | `BOTANY` | `root:R-DZHED` | `ERISILEBILIR` |
| 1210 | `morfolojik` | `L-KBD-00915` | джэдлъэбжьанэ | `BERMUDA_GRASS` | `HERB` | `BOTANY` | `root:R-DZHED` | `ERISILEBILIR` |
| 1211 | `morfolojik` | `L-KBD-03738` | нэшхуэгушхуэу | `BRAVELY` | `BRAVE` | `GENEROUS` | `root:R-GU,R-N,R-NE,R-SHKHU` | `ERISILEBILIR` |
| 1212 | `morfolojik` | `L-KBD-04068` | пэгъэжыжьэн | `KEEP_AT_DISTANCE` | `REPAY` | `CAUSATIVE_RETURN` | `root:R-PE` | `ERISILEBILIR` |
| 1213 | `morfolojik` | `L-PEGHEK-UEZHYN` | пэгъэкӀуэжын | `REPAY` | `KEEP_AT_DISTANCE` | `CAUSATIVE_RETURN` | `root:R-PE` | `ERISILEBILIR` |
| 1214 | `morfolojik` | `L-PERYDZYN` | пэрыдзын | `THROW` | `THROW_BACK` | `THROW_ACTION` | `root:R-DZ,R-PE` | `ERISILEBILIR` |
| 1215 | `morfolojik` | `L-PERYDZYN` | пэрыдзын | `THROW` | `ANSWER` | `THROW_ACTION` | `root:R-DZ,R-PE` | `ERISILEBILIR` |
| 1216 | `morfolojik` | `L-PEDZYN` | пэдзын | `ANSWER` | `THROW_BACK` | `THROW_ACTION` | `root:R-DZ,R-PE` | `ERISILEBILIR` |
| 1217 | `morfolojik` | `L-KBD-04075` | пэжыпӀэ | `TRUTH_PLACE` | `REAL` | `REALITY` | `root:R-PEZH` | `ERISILEBILIR` |
| 1218 | `morfolojik` | `L-AUTO-01545` | пэж дыдэу щыӀэ | `REAL` | `TRUTH_PLACE` | `REALITY` | `root:R-PEZH` | `ERISILEBILIR` |
| 1219 | `morfolojik` | `L-KBD-04080` | пэкӀуэтэн | `ADVANCE` | `WALK_FORWARD` | `MOVE_FORWARD` | `YOK (src_r=R-KUET, src_wf=WF-PE)` | `ERISILEMEZ` |
| 1220 | `morfolojik` | `L-KBD-04080` | пэкӀуэтэн | `ADVANCE` | `APPROACH_FRONT` | `MOVE_FORWARD` | `root:R-KUET` | `ERISILEBILIR` |
| 1221 | `morfolojik` | `L-WIKT-KBD-33795` | пэрыкӀуэтэн | `APPROACH_FRONT` | `ADVANCE` | `MOVE_FORWARD` | `root:R-KUET` | `ERISILEBILIR` |
| 1222 | `morfolojik` | `L-WIKT-KBD-33795` | пэрыкӀуэтэн | `APPROACH_FRONT` | `WALK_FORWARD` | `MOVE_FORWARD` | `YOK (src_r=R-KUET, src_wf=WF-KUET)` | `ERISILEMEZ` |
| 1223 | `morfolojik` | `L-WIKT-KBD-33830` | пэщӀэкӀуэтэн | `APPROACH_FRONT` | `ADVANCE` | `MOVE_FORWARD` | `root:R-KUET` | `ERISILEBILIR` |
| 1224 | `morfolojik` | `L-WIKT-KBD-33830` | пэщӀэкӀуэтэн | `APPROACH_FRONT` | `WALK_FORWARD` | `MOVE_FORWARD` | `YOK (src_r=R-KUET, src_wf=WF-KUET)` | `ERISILEMEZ` |
| 1225 | `morfolojik` | `L-KBD-04101` | пэрыгъэтӀысхьэн | `SEAT_IN_FRONT` | `AMBUSH` | `CAUSATIVE_SIT` | `YOK (src_r=R-S, src_wf=WF-S)` | `ERISILEMEZ` |
| 1226 | `morfolojik` | `L-KBD-04101` | пэрыгъэтӀысхьэн | `SEAT_IN_FRONT` | `SIT_BEFORE` | `CAUSATIVE_SIT` | `root:R-S` | `ERISILEBILIR` |
| 1227 | `morfolojik` | `L-WIKT-KBD-33787` | пэрыгъэсын | `SIT_BEFORE` | `AMBUSH` | `CAUSATIVE_SIT` | `c-root:R-PE` | `ERISILEBILIR` |
| 1228 | `morfolojik` | `L-WIKT-KBD-33821` | пэщӀэгъэтӀысхьэн | `SEAT_UNDER_FRONT` | `AMBUSH` | `CAUSATIVE_SIT` | `YOK (src_r=R-S, src_wf=WF-S)` | `ERISILEMEZ` |
| 1229 | `morfolojik` | `L-WIKT-KBD-33821` | пэщӀэгъэтӀысхьэн | `SEAT_UNDER_FRONT` | `SIT_BEFORE` | `CAUSATIVE_SIT` | `root:R-S` | `ERISILEBILIR` |
| 1230 | `morfolojik` | `L-KBD-04102` | пэрыгъэтын | `STAND` | `RISE` | `CAUSATIVE_STAND` | `root:R-PE,R-T` | `ERISILEBILIR` |
| 1231 | `morfolojik` | `L-KBD-04102` | пэрыгъэтын | `STAND` | `MAKE_STAND_IN_FRONT` | `CAUSATIVE_STAND` | `root:R-T` | `ERISILEBILIR` |
| 1232 | `morfolojik` | `L-WIKT-KBD-33820` | пэщӀэгъэтын | `MAKE_STAND_IN_FRONT` | `STAND` | `CAUSATIVE_STAND` | `root:R-T` | `ERISILEBILIR` |
| 1233 | `morfolojik` | `L-WIKT-KBD-33820` | пэщӀэгъэтын | `MAKE_STAND_IN_FRONT` | `RISE` | `CAUSATIVE_STAND` | `root:R-T` | `ERISILEBILIR` |
| 1234 | `morfolojik` | `L-WIKT-KBD-33791` | пэрыгъэщэтэн | `SLOW` | `ROLL_FORWARD_CAUS` | `CAUSATIVE_ROLL` | `YOK (src_r=R-SHCHET, src_wf=WF-SHCHET)` | `ERISILEMEZ` |
| 1235 | `morfolojik` | `L-KBD-04396` | тхьэгъэпсэу | `BLESSING` | `LIVER` | `PRAYER_BLESSING` | `root:R-TKH` | `ERISILEBILIR` |
| 1236 | `morfolojik` | `L-KBD-04396` | тхьэгъэпсэу | `BLESSING` | `SHAPELY` | `PRAYER_BLESSING` | `root:R-TH,R-TKH` | `ERISILEBILIR` |
| 1237 | `morfolojik` | `L-KBD-04407` | тхьэмщӀыгъу | `LIVER` | `BLESSING` | `PRAYER_BLESSING` | `root:R-TKH` | `ERISILEBILIR` |
| 1238 | `morfolojik` | `L-KBD-04407` | тхьэмщӀыгъу | `LIVER` | `SHAPELY` | `PRAYER_BLESSING` | `root:R-TKH` | `ERISILEBILIR` |
| 1239 | `morfolojik` | `L-KBD-04413` | тхьэхулъэху | `SHAPELY` | `BLESSING` | `PRAYER_BLESSING` | `root:R-TH,R-TKH` | `ERISILEBILIR` |
| 1240 | `morfolojik` | `L-KBD-04413` | тхьэхулъэху | `SHAPELY` | `LIVER` | `PRAYER_BLESSING` | `root:R-TKH` | `ERISILEBILIR` |
| 1241 | `morfolojik` | `L-KBD-04397` | тхьэгъэпцӀ | `PERJURER` | `OATH` | `OATH_FALSE` | `root:R-P1C1,R-TH,R-TKH` | `ERISILEBILIR` |
| 1242 | `morfolojik` | `L-KBD-04845` | хьэдагъэкӀэ | `OF_COURSE` | `MEMORIAL_MEAL` | `FUNERAL` | `root:R-HED` | `ERISILEBILIR` |
| 1243 | `morfolojik` | `L-KBD-04845` | хьэдагъэкӀэ | `OF_COURSE` | `OUTCAST` | `FUNERAL` | `root:R-HED` | `ERISILEBILIR` |
| 1244 | `morfolojik` | `L-KBD-04852` | хьэдэӀус | `MEMORIAL_MEAL` | `OF_COURSE` | `FUNERAL` | `root:R-HED` | `ERISILEBILIR` |
| 1245 | `morfolojik` | `L-KBD-04852` | хьэдэӀус | `MEMORIAL_MEAL` | `OUTCAST` | `FUNERAL` | `root:R-HED` | `ERISILEBILIR` |
| 1246 | `morfolojik` | `L-KBD-04854` | хьэдэтемыхьэ | `OUTCAST` | `OF_COURSE` | `FUNERAL` | `root:R-HED` | `ERISILEBILIR` |
| 1247 | `morfolojik` | `L-KBD-04854` | хьэдэтемыхьэ | `OUTCAST` | `MEMORIAL_MEAL` | `FUNERAL` | `root:R-HED,R-LHE` | `ERISILEBILIR` |
| 1248 | `morfolojik` | `L-KBD-04851` | хьэдрыхэегъу | `MORTAL_ENEMY` | `CORPSE` | `AFTERLIFE` | `root:R-LHE` | `ERISILEBILIR` |
| 1249 | `morfolojik` | `L-KBD-04853` | хьэдэлъэмыж | `CORPSE` | `MORTAL_ENEMY` | `AFTERLIFE` | `root:R-LHE` | `ERISILEBILIR` |
| 1250 | `morfolojik` | `L-KBD-04871` | хьэкӀэлъыкӀэ | `BATTLE` | `WELCOMING` | `HOSPITALITY` | `root:R-1E` | `ERISILEBILIR` |
| 1251 | `morfolojik` | `L-KBD-04933` | хьэщӀэхуэфӀ | `WELCOMING` | `BATTLE` | `HOSPITALITY` | `root:R-1E` | `ERISILEBILIR` |
| 1252 | `morfolojik` | `L-KBD-04878` | хьэлӀамэцӀыртӀ | `PASTRY_SWEET` | `STUFFED_PASTRY` | `TRADITIONAL_FOOD` | `root:R-LHE` | `ERISILEBILIR` |
| 1253 | `morfolojik` | `L-KBD-04878` | хьэлӀамэцӀыртӀ | `PASTRY_SWEET` | `CORN_BREAD_PASTRY` | `TRADITIONAL_FOOD` | `YOK (src_r=R-LHE, src_wf=WF-LHE)` | `ERISILEMEZ` |
| 1254 | `morfolojik` | `L-KBD-04881` | хьэлывэдэлъхьэ | `STUFFED_PASTRY` | `PASTRY_SWEET` | `TRADITIONAL_FOOD` | `root:R-LHE` | `ERISILEBILIR` |
| 1255 | `morfolojik` | `L-KBD-04881` | хьэлывэдэлъхьэ | `STUFFED_PASTRY` | `CORN_BREAD_PASTRY` | `TRADITIONAL_FOOD` | `YOK (src_r=R-LHE, src_wf=WF-LHE)` | `ERISILEMEZ` |
| 1256 | `morfolojik` | `L-KBD-04882` | хьэлэжьей | `CORN_BREAD_PASTRY` | `PASTRY_SWEET` | `TRADITIONAL_FOOD` | `YOK (src_r=R-LEZH, src_wf=WF-LEZH)` | `ERISILEMEZ` |
| 1257 | `morfolojik` | `L-KBD-04882` | хьэлэжьей | `CORN_BREAD_PASTRY` | `STUFFED_PASTRY` | `TRADITIONAL_FOOD` | `YOK (src_r=R-LEZH, src_wf=WF-LEZH)` | `ERISILEMEZ` |
| 1258 | `morfolojik` | `L-KBD-04888` | хьэмкӀэгу | `TWO_WHEELED_CART` | `HAWTHORN` | `FARM` | `c-root:R-HAE` | `ERISILEBILIR` |
| 1259 | `morfolojik` | `L-KBD-04894` | хьэмыгъашхэ | `A_SHELF` | `INHOSPITABLE` | `GREED` | `root:R-SHKH` | `ERISILEBILIR` |
| 1260 | `morfolojik` | `L-KBD-04930` | хьэщӀэмыгъашхэ | `INHOSPITABLE` | `A_SHELF` | `GREED` | `root:R-SHKH` | `ERISILEBILIR` |
| 1261 | `morfolojik` | `L-KBD-05408` | щхьэӀуо | `THRESH` | `PERMANENTLY` | `HEAD_OPEN` | `root:R-IWO,R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1262 | `morfolojik` | `L-KBD-05408` | щхьэӀуо | `THRESH` | `FULL` | `HEAD_OPEN` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1263 | `morfolojik` | `L-KBD-05409` | щхьэӀуу | `PERMANENTLY` | `THRESH` | `HEAD_OPEN` | `root:R-IWO,R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1264 | `morfolojik` | `L-KBD-05409` | щхьэӀуу | `PERMANENTLY` | `FULL` | `HEAD_OPEN` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1265 | `morfolojik` | `L-KBD-05410` | щхьэӀууду | `FULL` | `THRESH` | `HEAD_OPEN` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1266 | `morfolojik` | `L-KBD-05410` | щхьэӀууду | `FULL` | `PERMANENTLY` | `HEAD_OPEN` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1267 | `morfolojik` | `L-KBD-05428` | щхьэкӀуае | `GRIEF` | `TOUCHY` | `HEAD_DISEASE` | `root:R-KWA,R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1268 | `morfolojik` | `L-KBD-05429` | щхьэкӀуэ | `MESSENGER` | `GRIEF` | `HEAD_DISEASE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1269 | `morfolojik` | `L-KBD-05429` | щхьэкӀуэ | `MESSENGER` | `TOUCHY` | `HEAD_DISEASE` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1270 | `morfolojik` | `L-KBD-05430` | щхьэкӀуэн | `SADDEN` | `GRIEF` | `HEAD_DISEASE` | `root:R-KWA,R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1271 | `morfolojik` | `L-KBD-05430` | щхьэкӀуэн | `SADDEN` | `MESSENGER` | `HEAD_DISEASE` | `root:R-KWA,R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1272 | `morfolojik` | `L-KBD-05430` | щхьэкӀуэн | `SADDEN` | `TOUCHY` | `HEAD_DISEASE` | `root:R-KWA,R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1273 | `morfolojik` | `L-KBD-05431` | щхьэкӀуэх | `TOUCHY` | `GRIEF` | `HEAD_DISEASE` | `root:R-KWA,R-SHCHH,R-SHHYE,R-X` | `ERISILEBILIR` |
| 1274 | `morfolojik` | `L-KBD-05431` | щхьэкӀуэх | `TOUCHY` | `MESSENGER` | `HEAD_DISEASE` | `root:R-KWA,R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1275 | `morfolojik` | `L-KBD-05431` | щхьэкӀуэх | `TOUCHY` | `SADDEN` | `HEAD_DISEASE` | `root:R-KWA,R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1276 | `morfolojik` | `L-KBD-05450` | щхьэпэлъахъшэ | `LOW_SHORT` | `INDOLENCE` | `HEAD_LOW` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1277 | `morfolojik` | `L-KBD-05467` | щхьэх | `INDOLENCE` | `LOW_SHORT` | `HEAD_LOW` | `root:R-SHCHH,R-SHHYE` | `ERISILEBILIR` |
| 1278 | `morfolojik` | `L-PESHCHYTYN` | пэщытын | `IN_FRONT_OF` | `RESIST` | `RESIST_ACTION` | `root:R-PE,R-T` | `ERISILEBILIR` |
| 1279 | `morfolojik` | `L-PEKUEU` | пэкъуу | `RESIN` | `CROSSBILL` | `BIRD_SPECIES` | `YOK (src_r=R-PE, src_wf=WF-PE)` | `ERISILEMEZ` |
| 1280 | `morfolojik` | `L-KMOKSY-BIRD-021` | пэкъыу | `CROSSBILL` | `RESIN` | `BIRD_SPECIES` | `YOK (src_r=R-SHHYE, src_wf=WF-SHHA)` | `ERISILEMEZ` |
| 1281 | `morfolojik` | `L-PELHAUE` | пэлъауэ | `STRAIGHT_CINQUEFOIL` | `TOMATO` | `PLANT_SPECIES` | `YOK (src_r=R-P, src_wf=WF-PE)` | `ERISILEMEZ` |
| 1282 | `morfolojik` | `L-HAKUNOV-PLANT-043` | пэлъыркъиху | `BUTTERCUP` | `TOMATO` | `PLANT_SPECIES` | `YOK (src_r=R-PE, src_wf=WF-PE)` | `ERISILEMEZ` |
| 1283 | `morfolojik` | `L-HAKUNOV-PLANT-081` | пэлъкъауэ | `BUTTERCUP` | `TOMATO` | `PLANT_SPECIES` | `YOK (src_r=R-PE, src_wf=WF-PE)` | `ERISILEMEZ` |
| 1284 | `morfolojik` | `L-WIKT-KBD-33796` | пэрыкӀуэтын | `STEP_AWAY` | `FRONT` | `MOVE_AWAY` | `root:R-KUET` | `ERISILEBILIR` |
| 1285 | `morfolojik` | `L-WIKT-KBD-33796` | пэрыкӀуэтын | `STEP_AWAY` | `RETREAT` | `MOVE_AWAY` | `root:R-KUET` | `ERISILEBILIR` |
| 1286 | `morfolojik` | `L-PESHCHESHCHEREY` | пэщэщэрей | `FUSSY` | `BUSTLING` | `FUSSY_QUALITY` | `root:R-PESHCHESHCH` | `ERISILEBILIR` |
| 1287 | `morfolojik` | `L-PESHCHESHCHALE` | пэщэщалэ | `FUSSY` | `BUSTLING` | `FUSSY_QUALITY` | `root:R-PESHCHESHCH` | `ERISILEBILIR` |
| 1288 | `morfolojik` | `L-PESHCHESHCHERILE` | пэщэщэрилэ | `FUSSY` | `BUSTLING` | `FUSSY_QUALITY` | `root:R-PESHCHESHCH` | `ERISILEBILIR` |
| 1289 | `morfolojik` | `L-WIKT-KBD-33853` | пэӀуджэжын | `REGRET` | `MAKE_JEALOUS` | `REGRET_ACTION` | `c-root:R-KHUEPS` | `ERISILEBILIR` |
| 1290 | `morfolojik` | `L-WIKT-KBD-33854` | пэӀужын | `REGRET` | `MAKE_JEALOUS` | `REGRET_ACTION` | `c-root:R-KHUEPS` | `ERISILEBILIR` |
| 1291 | `morfolojik` | `L-WIKT-KBD-33819` | пэщӀэгъэлъын | `MAKE_LIE_IN_FRONT` | `LEAVE_LYING` | `CAUSATIVE_LIE` | `root:R-LHE` | `ERISILEBILIR` |
| 1292 | `morfolojik` | `L-PEZELHAFE` | пэзелъафэ | `RUNNY_NOSE` | `SYPHILIS` | `NOSE_AILMENT` | `root:R-PE` | `ERISILEBILIR` |
| 1293 | `morfolojik` | `L-PEIUE` | пэиуэ | `SYPHILIS` | `RUNNY_NOSE` | `NOSE_AILMENT` | `root:R-PE` | `ERISILEBILIR` |
| 1294 | `morfolojik` | `L-WIKT-KBD-33783` | пэрыгъэкӀуэтэн | `MOVE` | `APPROACH` | `CAUSATIVE_APPROACH` | `root:R-KUET` | `ERISILEBILIR` |
| 1295 | `morfolojik` | `L-WIKT-KBD-33815` | пэщӀэгъэкӀуэтэн | `APPROACH` | `MOVE` | `CAUSATIVE_APPROACH` | `root:R-KUET` | `ERISILEBILIR` |
| 1296 | `morfolojik` | `L-WIKT-KBD-33784` | пэрыгъэкӀуэтын | `MOVE_AWAY` | `CAUSATIVE_FOR` | `CAUSATIVE_MOVE` | `root:R-KUET` | `ERISILEBILIR` |
| 1297 | `morfolojik` | `L-WIKT-KBD-33816` | пэщӀэгъэкӀуэтын | `CAUSATIVE_FOR` | `MOVE_AWAY` | `CAUSATIVE_MOVE` | `root:R-KUET` | `ERISILEBILIR` |
| 1298 | `morfolojik` | `L-WIKT-KBD-33818` | пэщӀэгъэлъэдэн | `MAKE_RUN_UP_FRONT` | `RUN_TOWARD` | `CAUSATIVE_RUN` | `root:R-LHED` | `ERISILEBILIR` |
| 1299 | `morfolojik` | `L-WIKT-KBD-33822` | пэщӀэгъэукӀуриен | `MAKE_FALL_UNDER_FRONT` | `FALL` | `CAUSATIVE_FALL` | `root:R-UKURIY` | `ERISILEBILIR` |
| 1300 | `morfolojik` | `L-WIKT-KBD-33843` | пэщӀэфэхъуэн | `FALL_UNDER` | `OVERTURN` | `FALL_UNDER` | `wf:WF-FEKHU` | `ERISILEBILIR` |
| 1301 | `morfolojik` | `L-PERYTEDZHAP1E` | пэрытеджапӀэ | `PRIMARY_SCHOOL` | `SHARPENER` | `EDUCATION_PLACE` | `root:R-PE` | `ERISILEBILIR` |
| 1302 | `morfolojik` | `L-PERYTKHUPS` | пэрытхупс | `SHARPENER` | `PRIMARY_SCHOOL` | `EDUCATION_PLACE` | `root:R-PE` | `ERISILEBILIR` |
