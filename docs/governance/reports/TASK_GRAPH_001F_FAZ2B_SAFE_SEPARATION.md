# TASK-GRAPH-001F Faz 2B: Safe Separation Dry-Run Raporu

- **Tarih:** 2026-12-13 14:09:20
- **Mod:** `DRY-RUN / READ-ONLY ON LIVE DATA` (Canlı `public/data/linguistic/*.json` dosyalarına sıfır yazım yapılmıştır)
- **Dayanak Karar:** Baş Mimar Kararı (`Faz 2A CLOSED — f51cb518`, `Seçenek 1 ONAYLANDI`, `Faz 2B DRY-RUN BAŞLATILDI`, `Faz 2 Gerçek Veri Yazımı KİLİTLİ`)
- **Canlı `lexemes.json` SHA-256:** `bcb736c0a246073866d3e8c06b16735262a6b26e79b6bd42184bfff1e6e290ee` (`PRE == POST` doğrulandı)

## 1. Yönetici Özeti ve Sayı Matrisi

| Katman / Küme | Kenar Sayısı | Faz 2B Durumu | Beklenen Etki |
| :--- | :---: | :--- | :--- |
| **Faz 1 Sonrası Canlı Toplam İlişki** | **2,823** | Başlangıç tabanı | `272 SEMANTIC_CONFIRMED` + `2.172 THEMATIC_ONLY` + `379 REVIEW_REQUIRED` |
| **Faz 2A Onaylı Morfolojik Aday Havuzu** | **1,176** | 4 zorunlu koşula göre süzüldü | Toplu silme uygulanmadı |
| ├── **Kesin Çıkarılabilir (`SAFE_EXTRACT`)** | **808** | 4 koşulun tamamını (`100%`) sağladı | Onay verilirse güvenle morfoloji katmanına ayrılabilir |
| └── **Bağımsız Semantik / UI İstisnası (`KEEP_EXCEPTION`)** | **368** | Çıkarma kapsamından düşüldü | `relatedConcepts` içinde korunur |
| **Korunan Erişilemeyen Morfolojik Küme** | **70** | Koruma altında (`THEMATIC_ONLY` / `INVALID_SEMANTIC` / `PART_OF` / `REVIEW`) | Silinmez; ayrı sınıflandırma kuyruğuna alındı |
| **Korunan Doğrudan Anatomik Küme** | **56** | Otomatik `part_of` reddedildi; koruma altında | `PART_OF_CANDIDATE` vs `INVALID_SEMANTIC` ön ayrımı yapıldı |
| **Üst Sınır (1.176 Tamamı Çıkarılsaydı)** | **1.647** | Salt teorik tavan | `2.823 - 1.176 = 1.647` |
| **Dry-Run Beklenen Yeni İlişki Toplamı** | **2,015** | `2.823 - 808` | Bilgi kaybı olmadan hedeflenen yeni semantik grafik toplamı |

## 2. Baş Mimarın 4 Zorunlu Koşul Doğrulama Matrisi

| # | Baş Mimar Koşulu | Doğrulama Mekanizması | Dry-Run Sonucu |
| :---: | :--- | :--- | :--- |
| **1** | Kaynak ve hedef, aynı doğrulanmış kök veya kelime ailesi üzerinden yeniden erişilebilir olmalı | `lexeme.rootId` / `rootIds` ve `wordFamilyId` kesişimi + belirsiz/eşsesli kök notu taraması | **808** kayıtta doğrudan doğrulanmış kök/aile bağı mevcut |
| **2** | İlişki bağımsız bir `part_of`, `is_a`, `antonym` veya kanıtlı `related` anlamı taşımamalı | `via` alan filtresi (`PART_OF_VIAS`, `IS_A_VIAS`), Türkçe/İngilizce kavram gloss hiperonim/hiponim ve zıt anlamlılık (`antonym`) dedektörü | **368** istisna tespit edilip çıkarımdan düşüldü |
| **3** | Kaynak lexeme, hedef concept ve `via` bilgisi arşivde korunmalı | `storage/_archive/graph_001f_faz2_uygulanan_<TIMESTAMP>.json` + `storage/_backups/` tam anlık görüntü | Arşiv şeması ve geri dönüş kontratı doğrulandı |
| **4** | Concept Explorer'ın morfoloji bölümünde eşdeğer bağlantı gerçekten gösterilebilmeli | `src/` bileşen taraması (`17` ilgili dosya) + kaynak lexeme ile hedef kavram lexeme'leri arasında doğrudan ortak `rootId`/`wordFamilyId` zorunluluğu | Dolaylı kavram-düzeyi eşleşmeler (`UI_INDIRECT_ONLY`) çıkarımdan düşüldü |

### 2.1. Concept Explorer Morfoloji Katmanı Kaynak Kod Kontrolü (Koşul 4)

| Kaynak Dosya | `wordFamilyId` / `wordFamilies` | `rootId` / `rootIds` | `relatedConcepts` |
| :--- | :---: | :---: | :---: |
| `src\components\dictionary\KavramlarExplorer.tsx` | Evet | Evet | Hayır |
| `src\domain\concept\ConceptExplorerDTO.ts` | Hayır | Evet | Evet |
| `src\domain\concept\ConceptExplorerService.ts` | Evet | Evet | Evet |
| `src\domain\discovery\adapters\ConceptGraphAdapter.ts` | Hayır | Evet | Evet |
| `src\domain\linguistic\Lexeme.ts` | Evet | Evet | Hayır |
| `src\domain\morphology\DictionaryProvider.ts` | Evet | Evet | Hayır |
| `src\domain\morphology\MorphemeParser.ts` | Hayır | Evet | Hayır |
| `src\domain\morphology\RootExtractor.ts` | Hayır | Evet | Hayır |
| `src\infrastructure\api\graphql\resolvers.ts` | Hayır | Hayır | Evet |
| `src\infrastructure\api\graphql\schema.ts` | Hayır | Hayır | Evet |
| `src\lib\curation\lexemeStore.ts` | Evet | Evet | Hayır |
| `src\lib\lexemeIndex.ts` | Evet | Evet | Hayır |
| `src\repository\FileBasedConceptGraphRepository.ts` | Evet | Evet | Hayır |
| `src\tests\domain\discovery\FileBasedConceptGraphRepository.test.ts` | Evet | Evet | Hayır |
| `src\tests\domain\discovery\Phase5_4_NetworkExplorer.cert.test.ts` | Hayır | Hayır | Evet |
| `src\tests\domain\discovery\services\RelatedConceptResolver.test.ts` | Hayır | Hayır | Evet |
| `src\tests\domain\morphology\RootExtractor.test.ts` | Hayır | Evet | Hayır |

## 3. Bağımsız Semantik İlişki ve UI İstisnaları (`KEEP_EXCEPTION` — 368 Kenar)

Aşağıdaki istisna kategorileri, ortak kök/aile bulunmasına rağmen bağımsız semantik anlam (`part_of`, `is_a`, `antonym`, `related`) veya Concept Explorer UI doğrudan görünürlük riski taşıdığı için **çıkarma kapsamından düşülmüştür**:

| İstisna Kodu | Kenar Sayısı | Açıklama |
| :--- | :---: | :--- |
| `EVIDENCE_NOTE_SEMANTIC` | 147 | Baş Mimar Koşul 1/2/4 gereği `relatedConcepts` içinde korunur |
| `PART_OF_SEMANTIC` | 109 | Baş Mimar Koşul 1/2/4 gereği `relatedConcepts` içinde korunur |
| `IS_A_DOMAIN` | 85 | Baş Mimar Koşul 1/2/4 gereği `relatedConcepts` içinde korunur |
| `UI_INDIRECT_ONLY` | 27 | Baş Mimar Koşul 1/2/4 gereği `relatedConcepts` içinde korunur |
| `IS_A_GLOSS` | 7 | Baş Mimar Koşul 1/2/4 gereği `relatedConcepts` içinde korunur |
| `ANTONYM_SEMANTIC` | 2 | Baş Mimar Koşul 1/2/4 gereği `relatedConcepts` içinde korunur |

### 3.1. İstisna Olarak Korunan Tüm Kayıtların Detay Listesi

| # | `lexemeId` | Form | Kaynak (`tr/en`) | Hedef (`tr/en`) | `via` | Kök / Aile | İstisna Gerekçesi |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 2 | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 3 | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 4 | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 5 | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `OVER_STAND` (Ayakta durmak") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 6 | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` (defetmek") | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 7 | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` (defetmek") | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 8 | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` (defetmek") | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE,R-X / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 9 | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` (defetmek") | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 10 | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` (defetmek") | `OVER_STAND` (Ayakta durmak") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 11 | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` (devirmek) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 12 | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` (devirmek) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 13 | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` (devirmek) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 14 | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` (devirmek) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 15 | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` (devirmek) | `OVER_STAND` (Ayakta durmak") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 16 | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` (üstünden geçmek, aşmak) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 17 | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` (üstünden geçmek, aşmak) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE,R-X / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 18 | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` (üstünden geçmek, aşmak) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 19 | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` (üstünden geçmek, aşmak) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 20 | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` (üstünden geçmek, aşmak) | `OVER_STAND` (Ayakta durmak") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 21 | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 22 | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 23 | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 24 | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 25 | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `OVER_STAND` (Ayakta durmak") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 26 | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` (üzerinden taşmak, koşarak aşmak (run over, cross running, overflow the edge)) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 27 | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` (üzerinden taşmak, koşarak aşmak (run over, cross running, overflow the edge)) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 28 | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` (üzerinden taşmak, koşarak aşmak (run over, cross running, overflow the edge)) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 29 | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` (üzerinden taşmak, koşarak aşmak (run over, cross running, overflow the edge)) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 30 | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` (nakletmek) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 31 | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` (nakletmek) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 32 | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` (nakletmek) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 33 | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` (nakletmek) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 34 | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` (nakletmek) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 35 | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` (vadi) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 36 | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` (vadi) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 37 | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` (vadi) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 38 | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` (vadi) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 39 | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` (üzerinden atlamak) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 40 | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` (üzerinden atlamak) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 41 | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` (üzerinden atlamak) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 42 | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` (üzerinden atlamak) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 43 | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` (üstünden geçmek, aşmak) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 44 | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` (üstünden geçmek, aşmak) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 45 | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` (üstünden geçmek, aşmak) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 46 | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` (üstünden geçmek, aşmak) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 47 | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` (üstünden geçmek, aşmak) | `OVER_STAND` (Ayakta durmak") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 48 | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` (aşmak") | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE,R-ZHE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 49 | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` (aşmak") | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 50 | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` (aşmak") | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 51 | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` (aşmak") | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 52 | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` (baş ucuna koymak (lie down on top of sb or sth)) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | ANTONYM_SEMANTIC(antonym_pair(up<->down)); EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 53 | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` (baş ucuna koymak (lie down on top of sb or sth)) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 54 | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` (baş ucuna koymak (lie down on top of sb or sth)) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 55 | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` (baş ucuna koymak (lie down on top of sb or sth)) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 56 | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` (baş ucuna koymak (lie down on top of sb or sth)) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 57 | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` (karşıya geçirmek, taşımak (lead or carry across/over; stretch over)) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 58 | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` (karşıya geçirmek, taşımak (lead or carry across/over; stretch over)) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 59 | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` (karşıya geçirmek, taşımak (lead or carry across/over; stretch over)) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 60 | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` (karşıya geçirmek, taşımak (lead or carry across/over; stretch over)) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 61 | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` (karşıya geçirmek, taşımak (lead or carry across/over; stretch over)) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 62 | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` (üzerinden uçup geçmek) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 63 | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` (üzerinden uçup geçmek) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 64 | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` (üzerinden uçup geçmek) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 65 | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` (üzerinden uçup geçmek) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 66 | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` (yüzeysel olarak (pull or drag sb or sth through sb or sth)) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 67 | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` (yüzeysel olarak (pull or drag sb or sth through sb or sth)) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 68 | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` (yüzeysel olarak (pull or drag sb or sth through sb or sth)) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 69 | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` (yüzeysel olarak (pull or drag sb or sth through sb or sth)) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 70 | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` (yüzeysel olarak (pull or drag sb or sth through sb or sth)) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 71 | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` (devirmek) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 72 | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` (devirmek) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 73 | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` (devirmek) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 74 | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` (devirmek) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 75 | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` (devirmek) | `OVER_STAND` (Ayakta durmak") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 76 | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` (üzerinden atlamak) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 77 | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` (üzerinden atlamak) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 78 | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` (üzerinden atlamak) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 79 | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` (üzerinden atlamak) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 80 | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` (üzerinden bakmak, göz gezdirmek) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 81 | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` (üzerinden bakmak, göz gezdirmek) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 82 | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` (üzerinden bakmak, göz gezdirmek) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 83 | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` (üzerinden bakmak, göz gezdirmek) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 84 | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` (üzerinden bakmak, göz gezdirmek) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 85 | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` (üzerinden konuşmak, konu dışı konuşmak) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 86 | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` (üzerinden konuşmak, konu dışı konuşmak) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 87 | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` (üzerinden konuşmak, konu dışı konuşmak) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 88 | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` (üzerinden konuşmak, konu dışı konuşmak) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 89 | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` (üzerinden konuşmak, konu dışı konuşmak) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 90 | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` (üzerinden süpürmek, aşmak) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 91 | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` (üzerinden süpürmek, aşmak) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 92 | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` (üzerinden süpürmek, aşmak) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 93 | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` (üzerinden süpürmek, aşmak) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 94 | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` (dağ geçidi) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 95 | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` (dağ geçidi) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 96 | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` (dağ geçidi) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 97 | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` (dağ geçidi) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 98 | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` (dağ geçidi) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 99 | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` (devirmek) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 100 | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` (devirmek) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 101 | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` (devirmek) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 102 | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` (devirmek) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 103 | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` (devirmek) | `OVER_STAND` (Ayakta durmak") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 104 | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` (üzerinden bakmak, göz gezdirmek) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 105 | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` (üzerinden bakmak, göz gezdirmek) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 106 | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` (üzerinden bakmak, göz gezdirmek) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 107 | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` (üzerinden bakmak, göz gezdirmek) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 108 | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` (üzerinden bakmak, göz gezdirmek) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 109 | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` (Yıkmak) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 110 | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` (Yıkmak) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 111 | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` (Yıkmak) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 112 | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` (Yıkmak) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 113 | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` (Yıkmak) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 114 | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` (üzerinden uçup geçmek) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 115 | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` (üzerinden uçup geçmek) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 116 | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` (üzerinden uçup geçmek) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 117 | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` (üzerinden uçup geçmek) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 118 | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` (üstünde taşımak, takmak (şapka vb.) (be on sb's head, wear (about a hat))) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 119 | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` (üstünde taşımak, takmak (şapka vb.) (be on sb's head, wear (about a hat))) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 120 | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` (üstünde taşımak, takmak (şapka vb.) (be on sb's head, wear (about a hat))) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 121 | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` (üstünde taşımak, takmak (şapka vb.) (be on sb's head, wear (about a hat))) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 122 | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` (üstünde taşımak, takmak (şapka vb.) (be on sb's head, wear (about a hat))) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 123 | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` (üzerinden uçup geçmek) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 124 | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` (üzerinden uçup geçmek) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 125 | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` (üzerinden uçup geçmek) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 126 | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` (üzerinden uçup geçmek) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 127 | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` (üzerinden uçup geçmek) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 128 | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` (çekip koparmak (başından vb.)) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 129 | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` (çekip koparmak (başından vb.)) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 130 | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` (çekip koparmak (başından vb.)) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 131 | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` (çekip koparmak (başından vb.)) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 132 | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` (çekip koparmak (başından vb.)) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 133 | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` (başından kayıp düşmek (şapka, başlık)) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 134 | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` (başından kayıp düşmek (şapka, başlık)) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 135 | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` (başından kayıp düşmek (şapka, başlık)) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 136 | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` (başından kayıp düşmek (şapka, başlık)) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE,R-XHW / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 137 | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` (başından kayıp düşmek (şapka, başlık)) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 138 | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` (üzerine oturmak (sit down above or on top of someone/something)) | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | ANTONYM_SEMANTIC(antonym_pair(up<->down)); EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 139 | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` (üzerine oturmak (sit down above or on top of someone/something)) | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 140 | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` (üzerine oturmak (sit down above or on top of someone/something)) | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 141 | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` (üzerine oturmak (sit down above or on top of someone/something)) | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 142 | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` (üzerine oturmak (sit down above or on top of someone/something)) | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 143 | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` (Ayakta durmak") | `OVER_LEAVE` (bastan inmek (to stand up or intercede for sb, to protect sb)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 144 | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` (Ayakta durmak") | `OVER_REMOVE` (defetmek") | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 145 | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` (Ayakta durmak") | `OVER_THROW` (devirmek) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 146 | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` (Ayakta durmak") | `OVER_PASS` (üstünden geçmek, aşmak) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 147 | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` (Ayakta durmak") | `OVER_TEAR` (tepesinden koparmak, sökmek (tear sth off the head or top of sth)) | `HEAD_OVER` | `r=R-SHHYE / wf=WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 208 | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` (Başın tepesi) | `EAR_GRAIN` (başaklanmak) | `HEAD_TOP` | `r=R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 209 | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` (Başın tepesi) | `SUMMIT` (tepenin ortası") | `HEAD_TOP` | `r=R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 210 | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` (Başın tepesi) | `CAPE` (nape) | `HEAD_TOP` | `r=R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 211 | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` (Başın tepesi) | `RIBBON` (kurdele, şerit) | `HEAD_TOP` | `r=R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 212 | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` (başaklanmak) | `CROWN_OF_HEAD` (Başın tepesi) | `HEAD_TOP` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 213 | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` (başaklanmak) | `SUMMIT` (tepenin ortası") | `HEAD_TOP` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 214 | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` (başaklanmak) | `CAPE` (nape) | `HEAD_TOP` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 215 | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` (başaklanmak) | `RIBBON` (kurdele, şerit) | `HEAD_TOP` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 216 | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` (tepenin ortası") | `CROWN_OF_HEAD` (Başın tepesi) | `HEAD_TOP` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 217 | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` (tepenin ortası") | `EAR_GRAIN` (başaklanmak) | `HEAD_TOP` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 218 | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` (tepenin ortası") | `CAPE` (nape) | `HEAD_TOP` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 219 | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` (tepenin ortası") | `RIBBON` (kurdele, şerit) | `HEAD_TOP` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 220 | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` (başaklanmak) | `CROWN_OF_HEAD` (Başın tepesi) | `HEAD_TOP` | `r=R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 221 | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` (başaklanmak) | `SUMMIT` (tepenin ortası") | `HEAD_TOP` | `r=R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 222 | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` (başaklanmak) | `CAPE` (nape) | `HEAD_TOP` | `r=R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 223 | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` (başaklanmak) | `RIBBON` (kurdele, şerit) | `HEAD_TOP` | `r=R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 224 | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` (nape) | `CROWN_OF_HEAD` (Başın tepesi) | `HEAD_TOP` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 225 | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` (nape) | `EAR_GRAIN` (başaklanmak) | `HEAD_TOP` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 226 | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` (nape) | `SUMMIT` (tepenin ortası") | `HEAD_TOP` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 227 | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` (nape) | `RIBBON` (kurdele, şerit) | `HEAD_TOP` | `r=R-PX,R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 228 | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` (kurdele, şerit) | `CROWN_OF_HEAD` (Başın tepesi) | `HEAD_TOP` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 229 | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` (kurdele, şerit) | `EAR_GRAIN` (başaklanmak) | `HEAD_TOP` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 230 | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` (kurdele, şerit) | `SUMMIT` (tepenin ortası") | `HEAD_TOP` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 231 | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` (kurdele, şerit) | `CAPE` (nape) | `HEAD_TOP` | `r=R-SH1Y,R-SHCHH,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 234 | `L-NEGU` | нэгу | `FACE` (yüz) | `CHEERFUL` (neşeli) | `FACE` | `r=R-GU,R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 235 | `L-NEGU` | нэгу | `FACE` (yüz) | `CHEEK` (Yanak) | `FACE` | `r=R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 236 | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` (neşeli) | `FACE` (yüz) | `FACE` | `r=R-GU,R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 237 | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` (neşeli) | `CHEEK` (Yanak) | `FACE` | `r=R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 238 | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` (neşeli) | `SAUSAGE_DISH` (nekul, Çerkes sucuğu (Adyghe traditional stuffed sausage dish)) | `FACE` | `r=R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 239 | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` (neşeli) | `REACH` (uzanmak, el uzatmak (Reach / Inform)) | `FACE` | `r=R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 240 | `L-NEK1U` | нэкӀу | `CHEEK` (Yanak) | `CHEERFUL` (neşeli) | `FACE` | `r=R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 241 | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` (neşeli) | `FACE` (yüz) | `FACE` | `r=R-GU,R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 242 | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` (neşeli) | `CHEEK` (Yanak) | `FACE` | `r=R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 243 | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` (neşeli) | `SAUSAGE_DISH` (nekul, Çerkes sucuğu (Adyghe traditional stuffed sausage dish)) | `FACE` | `r=R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 244 | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` (neşeli) | `REACH` (uzanmak, el uzatmak (Reach / Inform)) | `FACE` | `r=R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 245 | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` (neşeli) | `FACE` (yüz) | `FACE` | `r=R-GU,R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 246 | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` (neşeli) | `CHEEK` (Yanak) | `FACE` | `r=R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 247 | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` (neşeli) | `SAUSAGE_DISH` (nekul, Çerkes sucuğu (Adyghe traditional stuffed sausage dish)) | `FACE` | `r=R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 248 | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` (neşeli) | `REACH` (uzanmak, el uzatmak (Reach / Inform)) | `FACE` | `r=R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 249 | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` (neşeli) | `FACE` (yüz) | `FACE` | `r=R-GU,R-N,R-NE / wf=WF-NE-EXPRESSION` | PART_OF_SEMANTIC(via=FACE) |
| 250 | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` (neşeli) | `CHEEK` (Yanak) | `FACE` | `r=R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 251 | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` (neşeli) | `SAUSAGE_DISH` (nekul, Çerkes sucuğu (Adyghe traditional stuffed sausage dish)) | `FACE` | `r=R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 252 | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` (neşeli) | `REACH` (uzanmak, el uzatmak (Reach / Inform)) | `FACE` | `r=R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 253 | `L-VERIFIED-01229` | нэкулъ | `SAUSAGE_DISH` (nekul, Çerkes sucuğu (Adyghe traditional stuffed sausage dish)) | `FACE` (yüz) | `FACE` | `r=R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 254 | `L-VERIFIED-01229` | нэкулъ | `SAUSAGE_DISH` (nekul, Çerkes sucuğu (Adyghe traditional stuffed sausage dish)) | `CHEERFUL` (neşeli) | `FACE` | `r=R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 255 | `L-VERIFIED-01229` | нэкулъ | `SAUSAGE_DISH` (nekul, Çerkes sucuğu (Adyghe traditional stuffed sausage dish)) | `CHEEK` (Yanak) | `FACE` | `r=R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 256 | `L-KBD-03696` | нэкӀугъу | `FACE` (yüz) | `CHEERFUL` (neşeli) | `FACE` | `r=R-N,R-NE / wf=WF-NE,WF-NE-EXPRESSION` | PART_OF_SEMANTIC(via=FACE) |
| 257 | `L-KBD-03696` | нэкӀугъу | `FACE` (yüz) | `CHEEK` (Yanak) | `FACE` | `r=R-KWA,R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 258 | `L-KBD-03697` | нэкӀусын | `REACH` (uzanmak, el uzatmak (Reach / Inform)) | `FACE` (yüz) | `FACE` | `r=R-KWA,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 259 | `L-KBD-03697` | нэкӀусын | `REACH` (uzanmak, el uzatmak (Reach / Inform)) | `CHEERFUL` (neşeli) | `FACE` | `r=R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 260 | `L-KBD-03697` | нэкӀусын | `REACH` (uzanmak, el uzatmak (Reach / Inform)) | `CHEEK` (Yanak) | `FACE` | `r=R-KWA,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 261 | `L-KBD-03698` | нэкӀуху | `FACE` (yüz) | `CHEERFUL` (neşeli) | `FACE` | `r=R-N,R-NE / wf=WF-NE,WF-NE-EXPRESSION` | PART_OF_SEMANTIC(via=FACE) |
| 262 | `L-KBD-03698` | нэкӀуху | `FACE` (yüz) | `CHEEK` (Yanak) | `FACE` | `r=R-KWA,R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 263 | `L-KBD-03699` | нэкӀущхьэплъ | `RED_CHEEKED` (al yanaklı) | `FACE` (yüz) | `FACE` | `r=R-KWA,R-N,R-NE,R-NE-ANATOMY / wf=WF-NE-ANATOMY` | PART_OF_SEMANTIC(via=FACE) |
| 264 | `L-KBD-03699` | нэкӀущхьэплъ | `RED_CHEEKED` (al yanaklı) | `CHEERFUL` (neşeli) | `FACE` | `r=R-N,R-NE / wf=-` | PART_OF_SEMANTIC(via=FACE) |
| 265 | `L-KBD-03700` | нэкӀуэпакӀуэу | `STRAIGHT` (düz, doğru) | `FACE` (yüz) | `FACE` | `r=R-KWA,R-N,R-NE,R-P / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 266 | `L-KBD-03700` | нэкӀуэпакӀуэу | `STRAIGHT` (düz, doğru) | `CHEERFUL` (neşeli) | `FACE` | `r=R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 267 | `L-KBD-03700` | нэкӀуэпакӀуэу | `STRAIGHT` (düz, doğru) | `CHEEK` (Yanak) | `FACE` | `r=R-KWA,R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 268 | `L-KBD-03702` | нэку | `EYEBALL` (göz yuvarlağı, göz küresi (eyeball)) | `FACE` (yüz) | `FACE` | `r=R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 269 | `L-KBD-03702` | нэку | `EYEBALL` (göz yuvarlağı, göz küresi (eyeball)) | `CHEERFUL` (neşeli) | `FACE` | `r=R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 270 | `L-KBD-03702` | нэку | `EYEBALL` (göz yuvarlağı, göz küresi (eyeball)) | `CHEEK` (Yanak) | `FACE` | `r=R-N,R-NE / wf=WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 309 | `L-SHHYETS` | щхьэц | `HAIR` (saç, baş kılı) | `TOUCHY` (alıngan) | `HEAD_HAIR` | `r=R-SHCHH,R-SHHYE,R-TS / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_HAIR) |
| 310 | `L-VERIFIED-02072` | щхьэцпэщтэ | `TOUCHY` (alıngan) | `HAIR` (saç, baş kılı) | `HEAD_HAIR` | `r=R-SHCHH,R-SHHYE,R-TS / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_HAIR) |
| 311 | `L-VERIFIED-02072` | щхьэцпэщтэ | `TOUCHY` (alıngan) | `HAIR_TIP` (saç ucu (a hair or fibre, end of a hair, hair tip)) | `HEAD_HAIR` | `r=R-SHCHH,R-SHHYE,R-TS / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_HAIR) |
| 312 | `L-KBD-05465` | щхьэфэц | `HAIR` (saç, baş kılı) | `TOUCHY` (alıngan) | `HEAD_HAIR` | `r=R-SHCHH,R-SHHYE,R-TS / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_HAIR) |
| 313 | `L-KBD-05471` | щхьэцыпэ | `HAIR_TIP` (saç ucu (a hair or fibre, end of a hair, hair tip)) | `TOUCHY` (alıngan) | `HEAD_HAIR` | `r=R-SHCHH,R-SHHYE,R-TS / wf=WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_HAIR) |
| 314 | `L-NEBZHYTS` | нэбжьыц | `EYELASH` (kirpik) | `HEALTHY` (sağlıklı, sıhhatli) | `EYELASH` | `r=R-N,R-NE / wf=-` | PART_OF_SEMANTIC(via=EYELASH) |
| 315 | `L-KBD-03684` | нэбдзыфӀэ | `HEALTHY` (sağlıklı, sıhhatli) | `EYELASH` (kirpik) | `EYELASH` | `r=R-N,R-NE / wf=-` | PART_OF_SEMANTIC(via=EYELASH) |
| 327 | `L-PEKUKU` | пэкукъу | `NASAL_SEPTUM` (Burun Bölmesi (nasal septum)) | `EQUAL_IN_NUMBER` (sayıca eşit, denk (equal in number or quantity)) | `NOSE_PART` | `r=R-P,R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 328 | `L-PEKUKU` | пэкукъу | `NASAL_SEPTUM` (Burun Bölmesi (nasal septum)) | `BODY_PART` (vücut bölümü, organ) | `NOSE_PART` | `r=R-P,R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 329 | `L-KBD-04057` | пэбг | `NOSE_BRIDGE` (burun kemeri (the bridge of the nose)) | `EQUAL_IN_NUMBER` (sayıca eşit, denk (equal in number or quantity)) | `NOSE_PART` | `r=R-P,R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 330 | `L-KBD-04057` | пэбг | `NOSE_BRIDGE` (burun kemeri (the bridge of the nose)) | `BODY_PART` (vücut bölümü, organ) | `NOSE_PART` | `r=R-P,R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 331 | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` (sayıca eşit, denk (equal in number or quantity)) | `NASAL_SEPTUM` (Burun Bölmesi (nasal septum)) | `NOSE_PART` | `r=R-P,R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 332 | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` (sayıca eşit, denk (equal in number or quantity)) | `NOSE_BRIDGE` (burun kemeri (the bridge of the nose)) | `NOSE_PART` | `r=R-P,R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 333 | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` (sayıca eşit, denk (equal in number or quantity)) | `NOSTRIL` (Burun Deliği) | `NOSE_PART` | `r=R-P,R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 334 | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` (sayıca eşit, denk (equal in number or quantity)) | `BODY_PART` (vücut bölümü, organ) | `NOSE_PART` | `r=R-P,R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 335 | `L-KBD-04061` | пэбзий | `NOSTRIL` (Burun Deliği) | `EQUAL_IN_NUMBER` (sayıca eşit, denk (equal in number or quantity)) | `NOSE_PART` | `r=R-P,R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 336 | `L-KBD-04061` | пэбзий | `NOSTRIL` (Burun Deliği) | `BODY_PART` (vücut bölümü, organ) | `NOSE_PART` | `r=R-P,R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 337 | `L-PEGHUANE` | пэгъуанэ | `NOSTRIL` (Burun Deliği) | `EQUAL_IN_NUMBER` (sayıca eşit, denk (equal in number or quantity)) | `NOSE_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 338 | `L-PEGHUANE` | пэгъуанэ | `NOSTRIL` (Burun Deliği) | `BODY_PART` (vücut bölümü, organ) | `NOSE_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 339 | `L-AUTO-00971` | пэлынцӀ | `BODY_PART` (vücut bölümü, organ) | `EQUAL_IN_NUMBER` (sayıca eşit, denk (equal in number or quantity)) | `NOSE_PART` | `r=R-P,R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 340 | `L-PEGUANEKHER` | пэгъуанэхэр | `NOSTRIL` (Burun Deliği) | `EQUAL_IN_NUMBER` (sayıca eşit, denk (equal in number or quantity)) | `NOSE_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 341 | `L-PEGUANEKHER` | пэгъуанэхэр | `NOSTRIL` (Burun Deliği) | `BODY_PART` (vücut bölümü, organ) | `NOSE_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 440 | `L-PEFYQ` | пэфыкъ | `FLAT_NOSE` (basık burunlu (flat-nosed, snub-nosed)) | `NAUGHTY` (yaramaz, haşarı) | `BODY_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 441 | `L-PEFYQ` | пэфыкъ | `FLAT_NOSE` (basık burunlu (flat-nosed, snub-nosed)) | `LIPSTICK` (ruj, dudak boyası) | `BODY_PART` | `r=R-P,R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 442 | `L-PEFYQ` | пэфыкъ | `FLAT_NOSE` (basık burunlu (flat-nosed, snub-nosed)) | `MOUND` (tepe, höyük) | `BODY_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 443 | `L-PESHCHXQYN` | пэщхъын | `NOSE` (Burun) | `NAUGHTY` (yaramaz, haşarı) | `BODY_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 444 | `L-PESHCHXQYN` | пэщхъын | `NOSE` (Burun) | `LIPSTICK` (ruj, dudak boyası) | `BODY_PART` | `r=R-P,R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 445 | `L-PESHCHXQYN` | пэщхъын | `NOSE` (Burun) | `MOUND` (tepe, höyük) | `BODY_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 446 | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` (yaramaz, haşarı) | `FLAT_NOSE` (basık burunlu (flat-nosed, snub-nosed)) | `BODY_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 447 | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` (yaramaz, haşarı) | `NOSE` (Burun) | `BODY_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 448 | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` (yaramaz, haşarı) | `LIPSTICK` (ruj, dudak boyası) | `BODY_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 449 | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` (yaramaz, haşarı) | `MOUND` (tepe, höyük) | `BODY_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 450 | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` (ruj, dudak boyası) | `FLAT_NOSE` (basık burunlu (flat-nosed, snub-nosed)) | `BODY_PART` | `r=R-P,R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 451 | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` (ruj, dudak boyası) | `NOSE` (Burun) | `BODY_PART` | `r=R-P,R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 452 | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` (ruj, dudak boyası) | `NAUGHTY` (yaramaz, haşarı) | `BODY_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 453 | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` (ruj, dudak boyası) | `MOUND` (tepe, höyük) | `BODY_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 454 | `L-KBD-04089` | пэнтх | `MOUND` (tepe, höyük) | `FLAT_NOSE` (basık burunlu (flat-nosed, snub-nosed)) | `BODY_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 455 | `L-KBD-04089` | пэнтх | `MOUND` (tepe, höyük) | `NOSE` (Burun) | `BODY_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 456 | `L-KBD-04089` | пэнтх | `MOUND` (tepe, höyük) | `NAUGHTY` (yaramaz, haşarı) | `BODY_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 457 | `L-KBD-04089` | пэнтх | `MOUND` (tepe, höyük) | `LIPSTICK` (ruj, dudak boyası) | `BODY_PART` | `r=R-PE / wf=WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 567 | `L-GUGHUEGHE` | гугъуехь | `HARDSHIP` (zor ve sıkıntılı dönem) | `POWERLESS` (güçsüz, dermansız, takatsiz) | `HARDSHIP` | `r=R-LHE / wf=-` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 569 | `L-KHEZYR1UPE` | хьэзырӀупэ | `CARTRIDGE_CAP` (Fişek Kapağı (Head of the cartridge socket)) | `HARQUEBUS` (ağızdan dolma eski tüfek, arkebüz (harquebus, hackbut (gun); a harquebus)) | `WEAPON_PART` | `r=R-PE / wf=-` | PART_OF_SEMANTIC(via=WEAPON_PART) |
| 571 | `L-AUTO-00974` | пэрыузэд | `HARQUEBUS` (ağızdan dolma eski tüfek, arkebüz (harquebus, hackbut (gun); a harquebus)) | `CARTRIDGE_CAP` (Fişek Kapağı (Head of the cartridge socket)) | `WEAPON_PART` | `r=R-PE / wf=-` | PART_OF_SEMANTIC(via=WEAPON_PART) |
| 572 | `L-AUTO-00974` | пэрыузэд | `HARQUEBUS` (ağızdan dolma eski tüfek, arkebüz (harquebus, hackbut (gun); a harquebus)) | `ANTIQUE_BARREL_LOADING_SHOTGUNS` (antika namlu doldurmalı av tüfeği (antique barrel-loading shotguns)) | `WEAPON_PART` | `r=R-UZED / wf=WF-UZED` | PART_OF_SEMANTIC(via=WEAPON_PART) |
| 573 | `L-PSEKHUP1E` | псэхупӀэ | `RESTING_PLACE` (Dinlenme Yeri (not give rest, relaxation someone)) | `PHARYNX` (geniz, yutak) | `RESTING_PLACE` | `r=R-PSE / wf=WF-PSE` | IS_A_DOMAIN(via=RESTING_PLACE) |
| 574 | `L-KBD-03912` | псэфылъэ | `PHARYNX` (geniz, yutak) | `RESTING_PLACE` (Dinlenme Yeri (not give rest, relaxation someone)) | `RESTING_PLACE` | `r=R-PSE / wf=WF-PSE` | IS_A_DOMAIN(via=RESTING_PLACE) |
| 596 | `L-SHYQHUSHCHALE` | щыкъу щӀалэ | `WIFE_BROTHER` (Karının Erkek Kardeşi) | `WIFE_FATHER` (karının babası, kayınpeder) | `KINSHIP` | `r=R-GU / wf=WF-BORROWING` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 632 | `L-SHCHYNE` | щынэ | `LAMB` (kuzu) | `CUB` (hayvan yavrusu (animal cub, young offspring)) | `ANIMAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 634 | `L-SHCHYNE` | щынэ | `LAMB` (kuzu) | `DONKEY` (Eşek) | `ANIMAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 635 | `L-SHCHYNE` | щынэ | `LAMB` (kuzu) | `SHEASS` (dişi eşek) | `ANIMAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 637 | `L-SHCHYR` | щыр | `CUB` (hayvan yavrusu (animal cub, young offspring)) | `LAMB` (kuzu) | `ANIMAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 639 | `L-SHCHYR` | щыр | `CUB` (hayvan yavrusu (animal cub, young offspring)) | `DONKEY` (Eşek) | `ANIMAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 640 | `L-SHCHYR` | щыр | `CUB` (hayvan yavrusu (animal cub, young offspring)) | `SHEASS` (dişi eşek) | `ANIMAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 642 | `L-VERIFIED-00044` | щыды | `DONKEY` (Eşek) | `LAMB` (kuzu) | `ANIMAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 643 | `L-VERIFIED-00044` | щыды | `DONKEY` (Eşek) | `CUB` (hayvan yavrusu (animal cub, young offspring)) | `ANIMAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 646 | `L-VERIFIED-01535` | щыдыбз | `SHEASS` (dişi eşek) | `LAMB` (kuzu) | `ANIMAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 647 | `L-VERIFIED-01535` | щыдыбз | `SHEASS` (dişi eşek) | `CUB` (hayvan yavrusu (animal cub, young offspring)) | `ANIMAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 650 | `L-VERIFIED-02481` | щыхьагъу | `PICKED_ON` (sataşılan, üzerine gidilen (one who is picked on or nagged at)) | `LAMB` (kuzu) | `ANIMAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 651 | `L-VERIFIED-02481` | щыхьагъу | `PICKED_ON` (sataşılan, üzerine gidilen (one who is picked on or nagged at)) | `CUB` (hayvan yavrusu (animal cub, young offspring)) | `ANIMAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 653 | `L-VERIFIED-02481` | щыхьагъу | `PICKED_ON` (sataşılan, üzerine gidilen (one who is picked on or nagged at)) | `DONKEY` (Eşek) | `ANIMAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 654 | `L-VERIFIED-02481` | щыхьагъу | `PICKED_ON` (sataşılan, üzerine gidilen (one who is picked on or nagged at)) | `SHEASS` (dişi eşek) | `ANIMAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 734 | `L-NEKHYZHXER` | нэхъыжьхэр | `AGE` (yaş (Age / Maturity)) | `HONORARY_GLASS` (onur kadehi (honorary glass presented to the elder or toastmaster)) | `AGE` | `r=R-NEX,R-ZH / wf=-` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 737 | `L-VERIFIED-02714` | губгъу | `FIELD` (tarla) | `FALLOW_LAND` (nadas toprağı) | `FIELD` | `r=R-V / wf=-` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 740 | `L-GUBGHUE-SHKHUE` | губгъуэшхуэ | `FIELD` (tarla) | `FALLOW_LAND` (nadas toprağı) | `FIELD` | `r=R-V / wf=-` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 741 | `L-BZHE-2` | бжэ | `DOOR` (kapı) | `DOOR_FRAME` (Kazık) | `DOOR_PART` | `r=R-BZHE,R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=DOOR_PART) |
| 742 | `L-BZHE-2` | бжэ | `DOOR` (kapı) | `DOORSTEP` (Ön avlu (the part of the yard located nearest the house)) | `DOOR_PART` | `r=R-BZHE / wf=-` | PART_OF_SEMANTIC(via=DOOR_PART) |
| 743 | `L-BZHEGHU` | бжэгъу | `DOOR_FRAME` (Kazık) | `DOOR` (kapı) | `DOOR_PART` | `r=R-SHHYE / wf=WF-SHHA` | PART_OF_SEMANTIC(via=DOOR_PART) |
| 744 | `L-BZHEGHU` | бжэгъу | `DOOR_FRAME` (Kazık) | `DOORSTEP` (Ön avlu (the part of the yard located nearest the house)) | `DOOR_PART` | `r=R-BZHE / wf=-` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor); PART_OF_SEMANTIC(via=DOOR_PART) |
| 747 | `L-SHCHYGHUPSHCHEZHYN` | щыгъупщэжын | `FORGET` (unutmak) | `KNOWLEDGE` (bilgi) | `MIND` | `r=R-SHCH / wf=-` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 748 | `L-SHCHYGHUPSHCHEZHYN` | щыгъупщэжын | `FORGET` (unutmak) | `CONFUSE` (karıştırmak, altüst etmek (Confuse)) | `MIND` | `r=R-SHCH / wf=-` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 751 | `L-VERIFIED-02669` | щыгъупшэжьын | `FORGET` (unutmak) | `KNOWLEDGE` (bilgi) | `MIND` | `r=R-SHCH / wf=-` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 752 | `L-VERIFIED-02669` | щыгъупшэжьын | `FORGET` (unutmak) | `CONFUSE` (karıştırmak, altüst etmek (Confuse)) | `MIND` | `r=R-SHCH / wf=-` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 759 | `L-WIKT-KBD-28403` | пэжагъ | `LOYALTY` (sadakat, bağlılık, doğruluk) | `TRUTH` (doğruluk) | `TRUTH_QUALITY` | `r=R-PEZH / wf=-` | IS_A_GLOSS(gloss_hyponym('sadakat, bağlılık, doğruluk' is_a 'doğruluk')) |
| 800 | `L-NEKHAPEM` | нэхъапэм | `BEFORE` (önceleri, daha önce) | `MORE` (daha) | `COMPARISON` | `r=R-NE,R-NEX / wf=-` | IS_A_GLOSS(gloss_hyponym('önceleri, daha önce' is_a 'daha')) |
| 801 | `L-NEKHAPEM` | нэхъапэм | `BEFORE` (önceleri, daha önce) | `COMPARISON` (daha) | `COMPARISON` | `r=R-NE,R-NEX,R-P,R-YA / wf=WF-NE-DIGER` | IS_A_GLOSS(gloss_hyponym('önceleri, daha önce' is_a 'daha')) |
| 838 | `L-VERIFIED-02045` | нэхъыбэж | `EVEN_MORE` (daha da fazla (even more)) | `MORE` (daha) | `COMPARISON` | `r=R-NE,R-NEX / wf=-` | IS_A_GLOSS(gloss_hyponym('daha da fazla' is_a 'daha')) |
| 839 | `L-VERIFIED-02045` | нэхъыбэж | `EVEN_MORE` (daha da fazla (even more)) | `COMPARISON` (daha) | `COMPARISON` | `r=R-NE,R-NEX / wf=WF-NE-DIGER` | IS_A_GLOSS(gloss_hyponym('daha da fazla' is_a 'daha')) |
| 859 | `L-GUER` | гуэр | `SOMEBODY` (biri, birisi (somebody)) | `SOME_CERTAIN` (bazıları, kimileri) | `INDEFINITE` | `r=R-GU / wf=WF-BORROWING` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 862 | `L-SHCHYSHCH` | щыщ | `PART` (parça, kısım) | `ENEMY` (düşmanca) | `RELATION` | `r=R-GU,R-ZH / wf=-` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 865 | `L-SHCHYGHYN` | щыгъын | `CLOTHING` (giysi, elbise, kıyafet) | `THROW` (atmak) | `CLOTHES` | `r=- / wf=WF-FIY,WF-LHH` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor); IS_A_DOMAIN(via=CLOTHES) |
| 866 | `L-SHCHYGHYN` | щыгъын | `CLOTHING` (giysi, elbise, kıyafet) | `WEAR_CLOTHES` (giymek, üstüne geçirmek) | `CLOTHES` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=CLOTHES) |
| 867 | `L-SHCHYGHYNYZH` | щыгъыныжь | `OLD_CLOTHES` (eski giysi (old clothes)) | `CLOTHING` (giysi, elbise, kıyafet) | `CLOTHES` | `r=R-GH,R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=CLOTHES) |
| 869 | `L-SHCHYGHYNYZH` | щыгъыныжь | `OLD_CLOTHES` (eski giysi (old clothes)) | `WEAR_CLOTHES` (giymek, üstüne geçirmek) | `CLOTHES` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=CLOTHES) |
| 870 | `L-VERIFIED-00039` | щылъэн | `WEAR_CLOTHES` (giymek, üstüne geçirmek) | `CLOTHING` (giysi, elbise, kıyafet) | `CLOTHES` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=CLOTHES) |
| 871 | `L-VERIFIED-00039` | щылъэн | `WEAR_CLOTHES` (giymek, üstüne geçirmek) | `OLD_CLOTHES` (eski giysi (old clothes)) | `CLOTHES` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=CLOTHES) |
| 872 | `L-VERIFIED-00039` | щылъэн | `WEAR_CLOTHES` (giymek, üstüne geçirmek) | `THROW` (atmak) | `CLOTHES` | `r=R-LHH / wf=WF-LHH` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor); IS_A_DOMAIN(via=CLOTHES) |
| 874 | `L-AUTO-01547` | пэжым ухуейм | `ACTUALLY` (aslında, doğrusu (actually)) | `TRULY` (doğrusu (truthfully, verily, truly, honestly, loyally, faithfully)) | `TRUTH_ADV` | `r=R-PEZH / wf=-` | IS_A_GLOSS(gloss_hyponym('aslında, doğrusu' is_a 'doğrusu')) |
| 946 | `L-VERIFIED-00615` | тхьэпэ | `LEAF` (yaprak) | `CLOVER` (yonca) | `LEAF_PLANT` | `r=R-TKHEMPE / wf=WF-TKHEMPISHCH` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 990 | `L-SHCHYSHCHYN` | щыщын | `NEIGH` (kışnemek) | `DOG_BARK_VERB` (havlamak, havlatmak) | `SOUND` | `r=R-SHY / wf=WF-SHY` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 991 | `L-KUEBZHE` | куэбжэ | `COURTYARD_DOOR` (dış kapı) | `SICKLE` (orak (sickle)) | `DOOR_TYPE` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=DOOR_TYPE) |
| 992 | `L-GHUBZHE` | гъубжэ | `SICKLE` (orak (sickle)) | `COURTYARD_DOOR` (dış kapı) | `DOOR_TYPE` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=DOOR_TYPE) |
| 1000 | `L-PEGUN` | пэгун | `BUCKET` (kova (bucket, pail)) | `AUTHORITATIVE` (saygın, itibarlı, sözü geçen) | `CONTAINER` | `r=R-PE / wf=WF-PE` | IS_A_DOMAIN(via=CONTAINER) |
| 1001 | `L-PEGUN` | пэгун | `BUCKET` (kova (bucket, pail)) | `ABYSS` (yalı) | `CONTAINER` | `r=R-PE / wf=WF-PE` | IS_A_DOMAIN(via=CONTAINER) |
| 1002 | `L-KBD-04837` | хьэӀусыпэ | `AUTHORITATIVE` (saygın, itibarlı, sözü geçen) | `BUCKET` (kova (bucket, pail)) | `CONTAINER` | `r=R-PE / wf=WF-PE` | IS_A_DOMAIN(via=CONTAINER) |
| 1004 | `L-KBD-04837` | хьэӀусыпэ | `AUTHORITATIVE` (saygın, itibarlı, sözü geçen) | `ABYSS` (yalı) | `CONTAINER` | `r=R-PE / wf=WF-PE` | IS_A_DOMAIN(via=CONTAINER) |
| 1005 | `L-KBD-04837` | хьэӀусыпэ | `AUTHORITATIVE` (saygın, itibarlı, sözü geçen) | `BUCKET_HANDLE` (kova kulpu (bucket handle, bail)) | `CONTAINER` | `r=R-PE / wf=WF-PE` | IS_A_DOMAIN(via=CONTAINER) |
| 1007 | `L-PEGUNYKUE` | пэгуныкъу | `BUCKET_HANDLE` (kova kulpu (bucket handle, bail)) | `AUTHORITATIVE` (saygın, itibarlı, sözü geçen) | `CONTAINER` | `r=R-PE / wf=WF-PE` | IS_A_DOMAIN(via=CONTAINER) |
| 1008 | `L-PEGUNYKUE` | пэгуныкъу | `BUCKET_HANDLE` (kova kulpu (bucket handle, bail)) | `ABYSS` (yalı) | `CONTAINER` | `r=R-PE / wf=WF-PE` | IS_A_DOMAIN(via=CONTAINER) |
| 1017 | `L-HELHEZESHE` | хьэлъэзешэ | `TRANSPORT` (nakliyeci) | `CARRIAGE` (eski tip atlı binek arabası) | `VEHICLE` | `r=R-SH / wf=-` | IS_A_DOMAIN(via=VEHICLE) |
| 1018 | `L-KBD-04891` | хьэмкӀэшыгу | `CARRIAGE` (eski tip atlı binek arabası) | `TRANSPORT` (nakliyeci) | `VEHICLE` | `r=R-SH / wf=-` | IS_A_DOMAIN(via=VEHICLE) |
| 1037 | `L-SHCHYLYCH` | щылыч | `STEEL` (Çelik) | `CLOTH` (kumaş, bez) | `MATERIAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=MATERIAL) |
| 1038 | `L-SHCHYLYCH` | щылыч | `STEEL` (Çelik) | `FEED_GRAIN` (yemlik tahıl, kırma yem) | `MATERIAL` | `r=R-1E / wf=-` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor); IS_A_DOMAIN(via=MATERIAL) |
| 1039 | `L-VERIFIED-00709` | щыухьэ | `CLOTH` (kumaş, bez) | `STEEL` (Çelik) | `MATERIAL` | `r=R-SHCH / wf=WF-SHCH` | IS_A_DOMAIN(via=MATERIAL) |
| 1040 | `L-VERIFIED-00709` | щыухьэ | `CLOTH` (kumaş, bez) | `FEED_GRAIN` (yemlik tahıl, kırma yem) | `MATERIAL` | `r=R-PKH / wf=-` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor); IS_A_DOMAIN(via=MATERIAL) |
| 1041 | `L-THEGHU` | тхьэгъу | `RING` (çan) | `BELL` (çan, zil) | `OBJECT_RING` | `r=R-TH / wf=WF-TKHEGUSH,WF-ZHGEY` | IS_A_GLOSS(gloss_hypernym('çan' <- 'çan, zil')) |
| 1055 | `L-VERIFIED-01897` | тхьэбзэгъуджэ | `UNMARKED` (kulağı çentiksiz, işaretsiz (unmarked on the ears (sheep/goats); obscure)) | `MARK` (işaretlemek, nişanlamak) | `EAR_MARK` | `r=R-BZ,R-TH,R-TKHEBZE / wf=WF-TKHEBZE` | PART_OF_SEMANTIC(via=EAR_MARK) |
| 1059 | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` (İdam) | `LAMPSHADE` (Abajur) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1060 | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` (İdam) | `VEIL` (peçe, duvak, başörtüsü) | `HEAD_COVER` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1061 | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` (İdam) | `PUT_ON_HEAD` (başına geçirmek (şapka vb.)) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1062 | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` (İdam) | `HEADWEAR` (leadership (supremacy, primacy, leadership)) | `HEAD_COVER` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1063 | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` (İdam) | `HEADBAND` (başörtüsü, yazma (light headscarf worn under a shawl)) | `HEAD_COVER` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1064 | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` (Abajur) | `EXECUTION` (İdam) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1065 | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` (Abajur) | `VEIL` (peçe, duvak, başörtüsü) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1066 | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` (Abajur) | `PUT_ON_HEAD` (başına geçirmek (şapka vb.)) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1067 | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` (Abajur) | `HEADWEAR` (leadership (supremacy, primacy, leadership)) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1068 | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` (Abajur) | `HEADBAND` (başörtüsü, yazma (light headscarf worn under a shawl)) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1069 | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` (peçe, duvak, başörtüsü) | `EXECUTION` (İdam) | `HEAD_COVER` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1070 | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` (peçe, duvak, başörtüsü) | `LAMPSHADE` (Abajur) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1071 | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` (peçe, duvak, başörtüsü) | `PUT_ON_HEAD` (başına geçirmek (şapka vb.)) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1072 | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` (peçe, duvak, başörtüsü) | `HEADWEAR` (leadership (supremacy, primacy, leadership)) | `HEAD_COVER` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1073 | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` (başına geçirmek (şapka vb.)) | `EXECUTION` (İdam) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1074 | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` (başına geçirmek (şapka vb.)) | `LAMPSHADE` (Abajur) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1075 | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` (başına geçirmek (şapka vb.)) | `VEIL` (peçe, duvak, başörtüsü) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1076 | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` (başına geçirmek (şapka vb.)) | `HEADWEAR` (leadership (supremacy, primacy, leadership)) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1077 | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` (başına geçirmek (şapka vb.)) | `HEADBAND` (başörtüsü, yazma (light headscarf worn under a shawl)) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1078 | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` (leadership (supremacy, primacy, leadership)) | `EXECUTION` (İdam) | `HEAD_COVER` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1079 | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` (leadership (supremacy, primacy, leadership)) | `LAMPSHADE` (Abajur) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1080 | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` (leadership (supremacy, primacy, leadership)) | `VEIL` (peçe, duvak, başörtüsü) | `HEAD_COVER` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1081 | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` (leadership (supremacy, primacy, leadership)) | `PUT_ON_HEAD` (başına geçirmek (şapka vb.)) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1082 | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` (leadership (supremacy, primacy, leadership)) | `HEADBAND` (başörtüsü, yazma (light headscarf worn under a shawl)) | `HEAD_COVER` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1083 | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` (başörtüsü, yazma (light headscarf worn under a shawl)) | `EXECUTION` (İdam) | `HEAD_COVER` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1084 | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` (başörtüsü, yazma (light headscarf worn under a shawl)) | `LAMPSHADE` (Abajur) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1085 | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` (başörtüsü, yazma (light headscarf worn under a shawl)) | `PUT_ON_HEAD` (başına geçirmek (şapka vb.)) | `HEAD_COVER` | `r=R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1086 | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` (başörtüsü, yazma (light headscarf worn under a shawl)) | `HEADWEAR` (leadership (supremacy, primacy, leadership)) | `HEAD_COVER` | `r=R-SHCHH,R-SHHYE / wf=WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1128 | `L-PEDZHEN` | пэджэн | `CALL` (çağırmak, seslenmek) | `REPLY` (karşılık vermek, cevaplamak) | `ANSWER_CALL` | `r=R-1E / wf=-` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 1135 | `L-SHCHYTYP-E` | щытыпӀэ | `LOCATION` (konum, yer (Road / Way)) | `LIP_CORNER` (dudak köşesi) | `LOCATION` | `r=R-1E / wf=-` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 1142 | `L-HE-UPS` | хьэӀупс | `TORMENT` (eziyet etmek, azap vermek) | `BARLEY_SOUP` (arpa çorbası (Barley Soup)) | `SOUP_FOOD` | `r=R-H / wf=-` | IS_A_DOMAIN(via=SOUP_FOOD) |
| 1143 | `L-HE-UPS` | хьэӀупс | `TORMENT` (eziyet etmek, azap vermek) | `GLUE_ADHESIVE` (tutkal, zamk, yapıştırıcı) | `SOUP_FOOD` | `r=R-PS / wf=-` | IS_A_DOMAIN(via=SOUP_FOOD) |
| 1144 | `L-VERIFIED-01933` | шхэпс | `GLUE_ADHESIVE` (tutkal, zamk, yapıştırıcı) | `TORMENT` (eziyet etmek, azap vermek) | `SOUP_FOOD` | `r=R-PS / wf=-` | IS_A_DOMAIN(via=SOUP_FOOD) |
| 1146 | `L-UDE` | Ӏудэ | `STITCH` (Dantel) | `THREAD` (iplik, tel, iplikçik) | `FABRIC` | `r=R-ANA,R-D,R-IWO / wf=-` | IS_A_DOMAIN(via=FABRIC) |
| 1147 | `L-KBD-00037` | ӀулӀэӀуданэ | `THREAD` (iplik, tel, iplikçik) | `STITCH` (Dantel) | `FABRIC` | `r=R-D / wf=-` | IS_A_DOMAIN(via=FABRIC) |
| 1148 | `L-EDE` | Ӏэдэ | `PLIERS` (kıskaç, maşa, kerpeten) | `LED_HORSE` (yedeğe alınan at, yularından çekilen at (lead by the halter or the reins (a horse))) | `HAND_TOOL` | `r=R-1E / wf=WF-1E` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor); IS_A_DOMAIN(via=HAND_TOOL) |
| 1149 | `L-EDE` | Ӏэдэ | `PLIERS` (kıskaç, maşa, kerpeten) | `MANY` (çok, birçok, pek çok) | `HAND_TOOL` | `r=R-1E / wf=WF-1E` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor); IS_A_DOMAIN(via=HAND_TOOL) |
| 1150 | `L-KBD-00153` | Ӏэдэж | `LED_HORSE` (yedeğe alınan at, yularından çekilen at (lead by the halter or the reins (a horse))) | `PLIERS` (kıskaç, maşa, kerpeten) | `HAND_TOOL` | `r=R-1E / wf=WF-1E` | IS_A_DOMAIN(via=HAND_TOOL) |
| 1151 | `L-KBD-00153` | Ӏэдэж | `LED_HORSE` (yedeğe alınan at, yularından çekilen at (lead by the halter or the reins (a horse))) | `MANY` (çok, birçok, pek çok) | `HAND_TOOL` | `r=R-1E / wf=WF-1E` | IS_A_DOMAIN(via=HAND_TOOL) |
| 1152 | `L-KBD-00169` | Ӏэмэ | `MANY` (çok, birçok, pek çok) | `PLIERS` (kıskaç, maşa, kerpeten) | `HAND_TOOL` | `r=R-1E / wf=WF-1E` | IS_A_DOMAIN(via=HAND_TOOL) |
| 1153 | `L-KBD-00169` | Ӏэмэ | `MANY` (çok, birçok, pek çok) | `LED_HORSE` (yedeğe alınan at, yularından çekilen at (lead by the halter or the reins (a horse))) | `HAND_TOOL` | `r=R-1E / wf=WF-1E` | IS_A_DOMAIN(via=HAND_TOOL) |
| 1154 | `L-ESHCHHE` | Ӏэщхьэ | `SLEEVE` (elbise kolu, kovan) | `HAND_BACK` (elin arkası) | `SLEEVE_CLOTH` | `r=R-1E / wf=WF-1E` | IS_A_DOMAIN(via=SLEEVE_CLOTH) |
| 1155 | `L-KBD-00216` | ӀэщӀ | `HAND_BACK` (elin arkası) | `SLEEVE` (elbise kolu, kovan) | `SLEEVE_CLOTH` | `r=R-1E / wf=WF-1E` | IS_A_DOMAIN(via=SLEEVE_CLOTH) |
| 1206 | `L-KBD-00516` | гуаным | `CART_PART` (kağnı parçası) | `NIGHTSHADE` (Yaban yasemini) | `PLANT_TYPE` | `r=R-GU / wf=-` | IS_A_DOMAIN(via=PLANT_TYPE) |
| 1207 | `L-KBD-00909` | джэдгъалӀэ | `NIGHTSHADE` (Yaban yasemini) | `CART_PART` (kağnı parçası) | `PLANT_TYPE` | `r=R-GU / wf=-` | IS_A_DOMAIN(via=PLANT_TYPE) |
| 1227 | `L-WIKT-KBD-33787` | пэрыгъэсын | `SIT_BEFORE` (refakat) | `AMBUSH` (pusu kurmak, pusu) | `CAUSATIVE_SIT` | `r=R-PE / wf=-` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 1252 | `L-KBD-04878` | хьэлӀамэцӀыртӀ | `PASTRY_SWEET` (yağlı tatlı çörek) | `STUFFED_PASTRY` (içli börek) | `TRADITIONAL_FOOD` | `r=R-LHE / wf=WF-LHE` | IS_A_DOMAIN(via=TRADITIONAL_FOOD) |
| 1254 | `L-KBD-04881` | хьэлывэдэлъхьэ | `STUFFED_PASTRY` (içli börek) | `PASTRY_SWEET` (yağlı tatlı çörek) | `TRADITIONAL_FOOD` | `r=R-LHE / wf=WF-LHE` | IS_A_DOMAIN(via=TRADITIONAL_FOOD) |
| 1258 | `L-KBD-04888` | хьэмкӀэгу | `TWO_WHEELED_CART` (iki tekerlekli hafif araba) | `HAWTHORN` (alıç ağacı (Crataegus)) | `FARM` | `r=R-HAE / wf=WF-HAE` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 1289 | `L-WIKT-KBD-33853` | пэӀуджэжын | `REGRET` (pişman olmak, esef etmek (Regret)) | `MAKE_JEALOUS` (kıskandırmak) | `REGRET_ACTION` | `r=R-KHUEPS / wf=WF-KHUEPS` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 1290 | `L-WIKT-KBD-33854` | пэӀужын | `REGRET` (pişman olmak, esef etmek (Regret)) | `MAKE_JEALOUS` (kıskandırmak) | `REGRET_ACTION` | `r=R-KHUEPS / wf=WF-KHUEPS` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 1300 | `L-WIKT-KBD-33843` | пэщӀэфэхъуэн | `FALL_UNDER` (altına düşmek, altında kalmak) | `OVERTURN` (devrilmek, devirmek) | `FALL_UNDER` | `r=R-XHW / wf=WF-FEKHU` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 1301 | `L-PERYTEDZHAP1E` | пэрытеджапӀэ | `PRIMARY_SCHOOL` (ilkokul (primary school)) | `SHARPENER` (kalemtıraş) | `EDUCATION_PLACE` | `r=R-PE / wf=WF-PE` | IS_A_DOMAIN(via=EDUCATION_PLACE) |
| 1302 | `L-PERYTKHUPS` | пэрытхупс | `SHARPENER` (kalemtıraş) | `PRIMARY_SCHOOL` (ilkokul (primary school)) | `EDUCATION_PLACE` | `r=R-PE / wf=WF-PE` | IS_A_DOMAIN(via=EDUCATION_PLACE) |

## 4. Korunan `70` Erişilemeyen Morfolojik İlişkinin Ön Ayrıştırma Tablosu

Baş Mimar emri gereği bu **70 kayıt silinmemekte** ve doğrudan Faz 3'e aktarılmamaktadır. Ön inceleme dağılımı:

| Ön Sınıf | Kenar Sayısı | Açıklama |
| :--- | :---: | :--- |
| `REVIEW_REQUIRED` | 44 | Koruma altında; Faz 2C / Faz 3 / Faz 5 karar kuyruğunda |
| `THEMATIC_ONLY` | 14 | Koruma altında; Faz 2C / Faz 3 / Faz 5 karar kuyruğunda |
| `INVALID_SEMANTIC` | 11 | Koruma altında; Faz 2C / Faz 3 / Faz 5 karar kuyruğunda |
| `PART_OF_CANDIDATE` | 1 | Koruma altında; Faz 2C / Faz 3 / Faz 5 karar kuyruğunda |

| # | `lexemeId` | Form | Kaynak (`tr/en`) | Hedef (`tr/en`) | `via` | Önerilen Ön Sınıf | Gerekçe |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| 570 | `L-KHEZYR1UPE` | хьэзырӀупэ | `CARTRIDGE_CAP` (Fişek Kapağı (Head of the cartridge socket)) | `ANTIQUE_BARREL_LOADING_SHOTGUNS` (antika namlu doldurmalı av tüfeği (antique barrel-loading shotguns)) | `WEAPON_PART` | `PART_OF_CANDIDATE` | Parça-bütün alanı (WEAPON_PART); farklı kök/aile kümeleri |
| 575 | `L-KBD-00086` | ӀурыуфӀыцӀыкӀын | `CRY` (ağlamak (Cry / Weep)) | `GRAY` (gri) | `COLOR` | `INVALID_SEMANTIC` | Bileşik gövde ikincil morfem gürültüsü (COLOR); anlamsal bağ zayıf |
| 576 | `L-KBD-00087` | ӀурыущхъуэнтӀыкӀын | `NUMB_LIPS` (dudakları soğuktan veya hastalıktan morarmak (turn blue or livid around the lips)) | `GRAY` (gri) | `COLOR` | `INVALID_SEMANTIC` | Bileşik gövde ikincil morfem gürültüsü (COLOR); anlamsal bağ zayıf |
| 577 | `L-KBD-00087` | ӀурыущхъуэнтӀыкӀын | `NUMB_LIPS` (dudakları soğuktan veya hastalıktan morarmak (turn blue or livid around the lips)) | `CRY` (ağlamak (Cry / Weep)) | `COLOR` | `INVALID_SEMANTIC` | Bileşik gövde ikincil morfem gürültüsü (COLOR); anlamsal bağ zayıf |
| 578 | `L-SHYQHUANE` | щыкъуанэ | `WIFE_MOTHER` (Karının Annesi) | `WIFE_SISTER` (Karının Kız Kardeşi (Sister-in-law)) | `KINSHIP` | `THEMATIC_ONLY` | Ortak tematik/kültürel alan (KINSHIP), eş anlamlılık değil |
| 579 | `L-SHYQHUANE` | щыкъуанэ | `WIFE_MOTHER` (Karının Annesi) | `IN_LAWS` (es tarafi (a wife’s relatives with respect to her husband)) | `KINSHIP` | `THEMATIC_ONLY` | Ortak tematik/kültürel alan (KINSHIP), eş anlamlılık değil |
| 580 | `L-SHYQHUANE` | щыкъуанэ | `WIFE_MOTHER` (Karının Annesi) | `WIFE_BROTHER` (Karının Erkek Kardeşi) | `KINSHIP` | `THEMATIC_ONLY` | Ortak tematik/kültürel alan (KINSHIP), eş anlamlılık değil |
| 581 | `L-SHYQHUANE` | щыкъуанэ | `WIFE_MOTHER` (Karının Annesi) | `WIFE_FATHER` (karının babası, kayınpeder) | `KINSHIP` | `THEMATIC_ONLY` | Ortak tematik/kültürel alan (KINSHIP), eş anlamlılık değil |
| 582 | `L-SHYQHUANE` | щыкъуанэ | `WIFE_MOTHER` (Karının Annesi) | `FIRSTBORN` (ilk doğan çocuk) | `KINSHIP` | `THEMATIC_ONLY` | Ortak tematik/kültürel alan (KINSHIP), eş anlamlılık değil |
| 583 | `L-SHYQHUKH` | щыкъухъыджэбз | `WIFE_SISTER` (Karının Kız Kardeşi (Sister-in-law)) | `WIFE_MOTHER` (Karının Annesi) | `KINSHIP` | `THEMATIC_ONLY` | Ortak tematik/kültürel alan (KINSHIP), eş anlamlılık değil |
| 586 | `L-SHYQHUKH` | щыкъухъыджэбз | `WIFE_SISTER` (Karının Kız Kardeşi (Sister-in-law)) | `WIFE_FATHER` (karının babası, kayınpeder) | `KINSHIP` | `THEMATIC_ONLY` | Ortak tematik/kültürel alan (KINSHIP), eş anlamlılık değil |
| 588 | `L-SHYQHU` | щыкъу | `IN_LAWS` (es tarafi (a wife’s relatives with respect to her husband)) | `WIFE_MOTHER` (Karının Annesi) | `KINSHIP` | `THEMATIC_ONLY` | Ortak tematik/kültürel alan (KINSHIP), eş anlamlılık değil |
| 591 | `L-SHYQHU` | щыкъу | `IN_LAWS` (es tarafi (a wife’s relatives with respect to her husband)) | `WIFE_FATHER` (karının babası, kayınpeder) | `KINSHIP` | `THEMATIC_ONLY` | Ortak tematik/kültürel alan (KINSHIP), eş anlamlılık değil |
| 593 | `L-SHYQHUSHCHALE` | щыкъу щӀалэ | `WIFE_BROTHER` (Karının Erkek Kardeşi) | `WIFE_MOTHER` (Karının Annesi) | `KINSHIP` | `THEMATIC_ONLY` | Ortak tematik/kültürel alan (KINSHIP), eş anlamlılık değil |
| 598 | `L-SHYQHUADE` | щыкъу адэ | `WIFE_FATHER` (karının babası, kayınpeder) | `IN_LAWS` (es tarafi (a wife’s relatives with respect to her husband)) | `KINSHIP` | `THEMATIC_ONLY` | Ortak tematik/kültürel alan (KINSHIP), eş anlamlılık değil |
| 599 | `L-SHYQHUADE` | щыкъу адэ | `WIFE_FATHER` (karının babası, kayınpeder) | `FIRSTBORN` (ilk doğan çocuk) | `KINSHIP` | `THEMATIC_ONLY` | Ortak tematik/kültürel alan (KINSHIP), eş anlamlılık değil |
| 600 | `L-SHCHYPELHXU` | щыпэлъху | `FIRSTBORN` (ilk doğan çocuk) | `WIFE_MOTHER` (Karının Annesi) | `KINSHIP` | `THEMATIC_ONLY` | Ortak tematik/kültürel alan (KINSHIP), eş anlamlılık değil |
| 604 | `L-SHCHYPELHXU` | щыпэлъху | `FIRSTBORN` (ilk doğan çocuk) | `WIFE_FATHER` (karının babası, kayınpeder) | `KINSHIP` | `THEMATIC_ONLY` | Ortak tematik/kültürel alan (KINSHIP), eş anlamlılık değil |
| 623 | `L-SHCHYGHUE` | щыгъуэ | `MOURNING` (yas, matem) | `PLANTING_TIME` (harman ve döven mevsimi (time for threshing cereal grains)) | `TIME` | `INVALID_SEMANTIC` | Bileşik gövde ikincil morfem gürültüsü (TIME); anlamsal bağ zayıf |
| 625 | `L-SHCHYGHUE` | щыгъуэ | `MOURNING` (yas, matem) | `BREATHING_SPACE` (nefes alma fırsatı, mola) | `TIME` | `INVALID_SEMANTIC` | Bileşik gövde ikincil morfem gürültüsü (TIME); anlamsal bağ zayıf |
| 626 | `L-VERIFIED-01561` | щылэ | `SILK` (parlak ipekli kumaş (ludan)) | `PLANTING_TIME` (harman ve döven mevsimi (time for threshing cereal grains)) | `TIME` | `INVALID_SEMANTIC` | Bileşik gövde ikincil morfem gürültüsü (TIME); anlamsal bağ zayıf |
| 628 | `L-VERIFIED-01561` | щылэ | `SILK` (parlak ipekli kumaş (ludan)) | `BREATHING_SPACE` (nefes alma fırsatı, mola) | `TIME` | `INVALID_SEMANTIC` | Bileşik gövde ikincil morfem gürültüsü (TIME); anlamsal bağ zayıf |
| 629 | `L-VERIFIED-01804` | щыгъуэн | `MOURNING` (yas, matem) | `PLANTING_TIME` (harman ve döven mevsimi (time for threshing cereal grains)) | `TIME` | `INVALID_SEMANTIC` | Bileşik gövde ikincil morfem gürültüsü (TIME); anlamsal bağ zayıf |
| 631 | `L-VERIFIED-01804` | щыгъуэн | `MOURNING` (yas, matem) | `BREATHING_SPACE` (nefes alma fırsatı, mola) | `TIME` | `INVALID_SEMANTIC` | Bileşik gövde ikincil morfem gürültüsü (TIME); anlamsal bağ zayıf |
| 633 | `L-SHCHYNE` | щынэ | `LAMB` (kuzu) | `WORM` (solucan, kurt) | `ANIMAL` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (ANIMAL); insan doğrulaması gerekir |
| 636 | `L-SHCHYNE` | щынэ | `LAMB` (kuzu) | `CRAYFISH` (kerevit, tatlısu ıstakozu) | `ANIMAL` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (ANIMAL); insan doğrulaması gerekir |
| 638 | `L-SHCHYR` | щыр | `CUB` (hayvan yavrusu (animal cub, young offspring)) | `WORM` (solucan, kurt) | `ANIMAL` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (ANIMAL); insan doğrulaması gerekir |
| 641 | `L-SHCHYR` | щыр | `CUB` (hayvan yavrusu (animal cub, young offspring)) | `CRAYFISH` (kerevit, tatlısu ıstakozu) | `ANIMAL` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (ANIMAL); insan doğrulaması gerekir |
| 644 | `L-VERIFIED-00044` | щыды | `DONKEY` (Eşek) | `WORM` (solucan, kurt) | `ANIMAL` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (ANIMAL); insan doğrulaması gerekir |
| 645 | `L-VERIFIED-00044` | щыды | `DONKEY` (Eşek) | `CRAYFISH` (kerevit, tatlısu ıstakozu) | `ANIMAL` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (ANIMAL); insan doğrulaması gerekir |
| 648 | `L-VERIFIED-01535` | щыдыбз | `SHEASS` (dişi eşek) | `WORM` (solucan, kurt) | `ANIMAL` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (ANIMAL); insan doğrulaması gerekir |
| 649 | `L-VERIFIED-01535` | щыдыбз | `SHEASS` (dişi eşek) | `CRAYFISH` (kerevit, tatlısu ıstakozu) | `ANIMAL` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (ANIMAL); insan doğrulaması gerekir |
| 652 | `L-VERIFIED-02481` | щыхьагъу | `PICKED_ON` (sataşılan, üzerine gidilen (one who is picked on or nagged at)) | `WORM` (solucan, kurt) | `ANIMAL` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (ANIMAL); insan doğrulaması gerekir |
| 736 | `L-GUBGHUE` | губгъуэ | `STEPPE` (bozkır, istep, step) | `FALLOW_LAND` (nadas toprağı) | `FIELD` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (FIELD); insan doğrulaması gerekir |
| 864 | `L-SHCHYMYSHCH` | щымыщ | `STRANGER` (katışıksız) | `ENEMY` (düşmanca) | `RELATION` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (RELATION); insan doğrulaması gerekir |
| 868 | `L-SHCHYGHYNYZH` | щыгъыныжь | `OLD_CLOTHES` (eski giysi (old clothes)) | `THROW` (atmak) | `CLOTHES` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (CLOTHES); insan doğrulaması gerekir |
| 876 | `L-PEZHYGHE` | пэжыгъэ | `TRUTH` (doğruluk) | `GENTLENESS` (yumuşak huyluluk, uysallık, safiyet (gentleness, mildness)) | `HONESTY` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (HONESTY); insan doğrulaması gerekir |
| 878 | `L-WIKT-KBD-29416` | пэжырыщӀэ | `TRUTHFUL` (doğru sözlü) | `GENTLENESS` (yumuşak huyluluk, uysallık, safiyet (gentleness, mildness)) | `HONESTY` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (HONESTY); insan doğrulaması gerekir |
| 985 | `L-LHAKHSHE` | лъахъшэ | `LOW_HEIGHT` (alçak, basık, pes) | `HEARTH_CHAIN` (ocak zinciri, kazan zinciri) | `HEIGHT_LOW` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (HEIGHT_LOW); insan doğrulaması gerekir |
| 986 | `L-KBD-03355` | лъахъш | `HEARTH_CHAIN` (ocak zinciri, kazan zinciri) | `LOW_HEIGHT` (alçak, basık, pes) | `HEIGHT_LOW` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (HEIGHT_LOW); insan doğrulaması gerekir |
| 988 | `L-SHCHYM` | щым | `QUIET` (sessiz) | `DOG_BARK_VERB` (havlamak, havlatmak) | `SOUND` | `INVALID_SEMANTIC` | Bileşik gövde ikincil morfem gürültüsü (SOUND); anlamsal bağ zayıf |
| 993 | `L-KBD-00060` | Ӏуплъэгъуэ | `VIEW` (bakış, nazar, görüş) | `SEEM` (görünmek, sanılmak) | `PERCEPTION` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (PERCEPTION); insan doğrulaması gerekir |
| 995 | `L-KBD-00061` | Ӏуплъэжын | `LOOK_AGAIN` (tekrar bakmak, son kez bakmak (take a final glance at, look at again)) | `SEEM` (görünmek, sanılmak) | `PERCEPTION` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (PERCEPTION); insan doğrulaması gerekir |
| 999 | `L-PEGUN` | пэгун | `BUCKET` (kova (bucket, pail)) | `TOY_BOX` (oyuncak (toy, plaything)) | `CONTAINER` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (CONTAINER); insan doğrulaması gerekir |
| 1003 | `L-KBD-04837` | хьэӀусыпэ | `AUTHORITATIVE` (saygın, itibarlı, sözü geçen) | `TOY_BOX` (oyuncak (toy, plaything)) | `CONTAINER` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (CONTAINER); insan doğrulaması gerekir |
| 1006 | `L-PEGUNYKUE` | пэгуныкъу | `BUCKET_HANDLE` (kova kulpu (bucket handle, bail)) | `TOY_BOX` (oyuncak (toy, plaything)) | `CONTAINER` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (CONTAINER); insan doğrulaması gerekir |
| 1042 | `L-HELU` | хьэлу | `FLATBREAD` (lavaş, yufka ekmeği, ince ekmek) | `BAGEL` (simit, halka çörek (bagel, bublik)) | `BREAD` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (BREAD); insan doğrulaması gerekir |
| 1109 | `L-VERIFIED-02613` | нэщхы-гущх | `FACE` (yüz) | `TERRIBLE` (korkunç, ürpertici, dehşet verici) | `CHEERFUL` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (CHEERFUL); insan doğrulaması gerekir |
| 1126 | `L-PEDZHEZHYN` | пэджэжын | `RESPOND` (cevaplandırmak) | `REPLY` (karşılık vermek, cevaplamak) | `ANSWER_CALL` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (ANSWER_CALL); insan doğrulaması gerekir |
| 1130 | `L-UNK-YBZE` | ӀункӀыбзэ | `KEY` (Kilit) | `CAULDRON` (kazan, tencere) | `TOOL` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (TOOL); insan doğrulaması gerekir |
| 1132 | `L-UNE` | Ӏунэ | `NAIL` (Çivi) | `CAULDRON` (kazan, tencere) | `TOOL` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (TOOL); insan doğrulaması gerekir |
| 1139 | `L-KBD-00906` | джэгупӀэ | `PLAYGROUND` (oyun alanı, eğlence yeri) | `LIP_CORNER` (dudak köşesi) | `LOCATION` | `INVALID_SEMANTIC` | Bileşik gövde ikincil morfem gürültüsü (LOCATION); anlamsal bağ zayıf |
| 1145 | `L-VERIFIED-01933` | шхэпс | `GLUE_ADHESIVE` (tutkal, zamk, yapıştırıcı) | `BARLEY_SOUP` (arpa çorbası (Barley Soup)) | `SOUP_FOOD` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (SOUP_FOOD); insan doğrulaması gerekir |
| 1176 | `L-VERIFIED-00645` | нэхай | `SULLEN` (somurtkan, öfkeli bakışlı) | `SINLESS` (kusursuz (sinless, innocent)) | `INNOCENT` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (INNOCENT); insan doğrulaması gerekir |
| 1179 | `L-KBD-03723` | нэхей | `REVENGE` (intikam, öç) | `SINLESS` (kusursuz (sinless, innocent)) | `INNOCENT` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (INNOCENT); insan doğrulaması gerekir |
| 1219 | `L-KBD-04080` | пэкӀуэтэн | `ADVANCE` (ilerlemek, önüne çıkmak) | `WALK_FORWARD` (bir şeyi (ateşe) tıkıştırmak, doldurmak (stuff or shove sth into sth (the fire))) | `MOVE_FORWARD` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (MOVE_FORWARD); insan doğrulaması gerekir |
| 1222 | `L-WIKT-KBD-33795` | пэрыкӀуэтэн | `APPROACH_FRONT` (önden yanaşmak) | `WALK_FORWARD` (bir şeyi (ateşe) tıkıştırmak, doldurmak (stuff or shove sth into sth (the fire))) | `MOVE_FORWARD` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (MOVE_FORWARD); insan doğrulaması gerekir |
| 1224 | `L-WIKT-KBD-33830` | пэщӀэкӀуэтэн | `APPROACH_FRONT` (önden yanaşmak) | `WALK_FORWARD` (bir şeyi (ateşe) tıkıştırmak, doldurmak (stuff or shove sth into sth (the fire))) | `MOVE_FORWARD` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (MOVE_FORWARD); insan doğrulaması gerekir |
| 1225 | `L-KBD-04101` | пэрыгъэтӀысхьэн | `SEAT_IN_FRONT` (önüne oturtmak (Seat In Front)) | `AMBUSH` (pusu kurmak, pusu) | `CAUSATIVE_SIT` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (CAUSATIVE_SIT); insan doğrulaması gerekir |
| 1228 | `L-WIKT-KBD-33821` | пэщӀэгъэтӀысхьэн | `SEAT_UNDER_FRONT` (altına önden oturtmak (have, make or let sb sit in front of and under sth)) | `AMBUSH` (pusu kurmak, pusu) | `CAUSATIVE_SIT` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (CAUSATIVE_SIT); insan doğrulaması gerekir |
| 1234 | `L-WIKT-KBD-33791` | пэрыгъэщэтэн | `SLOW` (yavaşça) | `ROLL_FORWARD_CAUS` (önünden içine yuvarlamak (to roll along in front cause to tumble forward)) | `CAUSATIVE_ROLL` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (CAUSATIVE_ROLL); insan doğrulaması gerekir |
| 1253 | `L-KBD-04878` | хьэлӀамэцӀыртӀ | `PASTRY_SWEET` (yağlı tatlı çörek) | `CORN_BREAD_PASTRY` (mısır çöreği) | `TRADITIONAL_FOOD` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (TRADITIONAL_FOOD); insan doğrulaması gerekir |
| 1255 | `L-KBD-04881` | хьэлывэдэлъхьэ | `STUFFED_PASTRY` (içli börek) | `CORN_BREAD_PASTRY` (mısır çöreği) | `TRADITIONAL_FOOD` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (TRADITIONAL_FOOD); insan doğrulaması gerekir |
| 1256 | `L-KBD-04882` | хьэлэжьей | `CORN_BREAD_PASTRY` (mısır çöreği) | `PASTRY_SWEET` (yağlı tatlı çörek) | `TRADITIONAL_FOOD` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (TRADITIONAL_FOOD); insan doğrulaması gerekir |
| 1257 | `L-KBD-04882` | хьэлэжьей | `CORN_BREAD_PASTRY` (mısır çöreği) | `STUFFED_PASTRY` (içli börek) | `TRADITIONAL_FOOD` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (TRADITIONAL_FOOD); insan doğrulaması gerekir |
| 1279 | `L-PEKUEU` | пэкъуу | `RESIN` (ağaç reçinesi, sakız) | `CROSSBILL` (çaprazgaga kuşu) | `BIRD_SPECIES` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (BIRD_SPECIES); insan doğrulaması gerekir |
| 1280 | `L-KMOKSY-BIRD-021` | пэкъыу | `CROSSBILL` (çaprazgaga kuşu) | `RESIN` (ağaç reçinesi, sakız) | `BIRD_SPECIES` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (BIRD_SPECIES); insan doğrulaması gerekir |
| 1281 | `L-PELHAUE` | пэлъауэ | `STRAIGHT_CINQUEFOIL` (düğün çiçeği, beşparmak otu (bot. straight cinquefoil)) | `TOMATO` (domates) | `PLANT_SPECIES` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (PLANT_SPECIES); insan doğrulaması gerekir |
| 1282 | `L-HAKUNOV-PLANT-043` | пэлъыркъиху | `BUTTERCUP` (düğün çiçeği) | `TOMATO` (domates) | `PLANT_SPECIES` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (PLANT_SPECIES); insan doğrulaması gerekir |
| 1283 | `L-HAKUNOV-PLANT-081` | пэлъкъауэ | `BUTTERCUP` (düğün çiçeği) | `TOMATO` (domates) | `PLANT_SPECIES` | `REVIEW_REQUIRED` | Farklı kök/aile kümeleri (PLANT_SPECIES); insan doğrulaması gerekir |

## 5. Korunan `56` Doğrudan Anatomik İlişkinin Ön Ayrıştırma Tablosu

Otomatik `part_of` dönüşümü reddedilmiştir. Bu **56 kayıt** koruma altında tutularak gerçek anatomik parça-bütün adayları (`PART_OF_CANDIDATE`) ile ortografik/kök gürültüsü (`INVALID_SEMANTIC`, örn. `GOODNESS -> EYE`, `CLEARLY -> TEARFUL`) ayrıştırılmıştır:

| Ön Sınıf | Kenar Sayısı | Açıklama |
| :--- | :---: | :--- |
| `INVALID_SEMANTIC` | 39 | Koruma altında; insan/dilbilim doğrulaması bekler |
| `PART_OF_CANDIDATE` | 17 | Koruma altında; insan/dilbilim doğrulaması bekler |

| # | `lexemeId` | Form | Kaynak (`tr/en`) | Hedef (`tr/en`) | `via` | Önerilen Ön Sınıf | Gerekçe |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| 148 | `L-NEPSEY` | нэпсей | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` (Göz) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 149 | `L-NEPSEY` | нэпсей | `TEARFUL` (ağlamaklı, sulugöz) | `TEAR` (gözyaşı) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 150 | `L-NEF1` | нэфӀ | `GOODNESS` (iyilik) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 151 | `L-NEF1` | нэфӀ | `GOODNESS` (iyilik) | `EYE` (Göz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 152 | `L-NEF1` | нэфӀ | `GOODNESS` (iyilik) | `TEAR` (gözyaşı) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 153 | `L-NE` | нэ | `EYE` (Göz) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 154 | `L-NE` | нэ | `EYE` (Göz) | `TEAR` (gözyaşı) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 155 | `L-NER` | нэр | `EYE` (Göz) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 156 | `L-NER` | нэр | `EYE` (Göz) | `TEAR` (gözyaşı) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 157 | `L-NEPS` | нэпс | `TEAR` (gözyaşı) | `EYE` (Göz) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 158 | `L-NERYLHEGHOU` | нэрылъэгъоу | `CLEARLY` (açıkça, belirgin biçimde) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 159 | `L-NERYLHEGHOU` | нэрылъэгъоу | `CLEARLY` (açıkça, belirgin biçimde) | `EYE` (Göz) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 160 | `L-NERYLHEGHOU` | нэрылъэгъоу | `CLEARLY` (açıkça, belirgin biçimde) | `TEAR` (gözyaşı) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 161 | `L-NEDZHYSYN` | нэджысын | `REACH` (uzanmak, el uzatmak (Reach / Inform)) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 162 | `L-NEDZHYSYN` | нэджысын | `REACH` (uzanmak, el uzatmak (Reach / Inform)) | `EYE` (Göz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 163 | `L-NEDZHYSYN` | нэджысын | `REACH` (uzanmak, el uzatmak (Reach / Inform)) | `TEAR` (gözyaşı) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 164 | `L-NEPSEYAGHE` | нэпсеягъэ | `GREEDY` (açgözlü (Greedy)) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 165 | `L-NEPSEYAGHE` | нэпсеягъэ | `GREEDY` (açgözlü (Greedy)) | `EYE` (Göz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 166 | `L-NEPSEYAGHE` | нэпсеягъэ | `GREEDY` (açgözlü (Greedy)) | `TEAR` (gözyaşı) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 167 | `L-VERIFIED-01582` | нэхутхьэху | `FAIR_HAIRED` (sarışın, açık saçlı ve güleç yüzlü) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 168 | `L-VERIFIED-01582` | нэхутхьэху | `FAIR_HAIRED` (sarışın, açık saçlı ve güleç yüzlü) | `EYE` (Göz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 169 | `L-VERIFIED-01582` | нэхутхьэху | `FAIR_HAIRED` (sarışın, açık saçlı ve güleç yüzlü) | `TEAR` (gözyaşı) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 170 | `L-VERIFIED-01692` | нэхусын | `DELIVER` (ulaştırmak, teslim etmek) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 171 | `L-VERIFIED-01692` | нэхусын | `DELIVER` (ulaştırmak, teslim etmek) | `EYE` (Göz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 172 | `L-VERIFIED-01692` | нэхусын | `DELIVER` (ulaştırmak, teslim etmek) | `TEAR` (gözyaşı) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 173 | `L-VERIFIED-01864` | нэрыгъ | `STUBBORN` (inatçı, aksi, dikbaşlı) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 174 | `L-VERIFIED-01864` | нэрыгъ | `STUBBORN` (inatçı, aksi, dikbaşlı) | `EYE` (Göz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 175 | `L-VERIFIED-01864` | нэрыгъ | `STUBBORN` (inatçı, aksi, dikbaşlı) | `TEAR` (gözyaşı) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 176 | `L-VERIFIED-02051` | нэпсеин | `BE_GREEDY` (açgözlülük etmek, gözü doymamak) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 177 | `L-VERIFIED-02051` | нэпсеин | `BE_GREEDY` (açgözlülük etmek, gözü doymamak) | `EYE` (Göz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 178 | `L-VERIFIED-02051` | нэпсеин | `BE_GREEDY` (açgözlülük etmek, gözü doymamak) | `TEAR` (gözyaşı) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 179 | `L-VERIFIED-02400` | нэжгъур | `ILLUSION` (illüzyon, yanılsama, hayal) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 180 | `L-VERIFIED-02400` | нэжгъур | `ILLUSION` (illüzyon, yanılsama, hayal) | `EYE` (Göz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 181 | `L-VERIFIED-02400` | нэжгъур | `ILLUSION` (illüzyon, yanılsama, hayal) | `TEAR` (gözyaşı) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 182 | `L-KBD-03693` | нэжьгъ | `FACE` (yüz) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 183 | `L-KBD-03693` | нэжьгъ | `FACE` (yüz) | `EYE` (Göz) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 184 | `L-KBD-03693` | нэжьгъ | `FACE` (yüz) | `TEAR` (gözyaşı) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 185 | `L-KBD-03694` | нэжьгъуц | `TEMPLE_HAIR` (şakak, favori saçları (temples, hair on the temples)) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 186 | `L-KBD-03694` | нэжьгъуц | `TEMPLE_HAIR` (şakak, favori saçları (temples, hair on the temples)) | `EYE` (Göz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 187 | `L-KBD-03694` | нэжьгъуц | `TEMPLE_HAIR` (şakak, favori saçları (temples, hair on the temples)) | `TEAR` (gözyaşı) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 188 | `L-KBD-03695` | нэжьгъущӀыдзэ | `MONSTER` (canavar) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 189 | `L-KBD-03695` | нэжьгъущӀыдзэ | `MONSTER` (canavar) | `EYE` (Göz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 190 | `L-KBD-03695` | нэжьгъущӀыдзэ | `MONSTER` (canavar) | `TEAR` (gözyaşı) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 191 | `L-KBD-03712` | нэпскъудамэ | `TEAR` (gözyaşı) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 192 | `L-KBD-03712` | нэпскъудамэ | `TEAR` (gözyaşı) | `EYE` (Göz) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 193 | `L-KBD-03713` | нэпсыкӀэ | `TEAR` (gözyaşı) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 194 | `L-KBD-03713` | нэпсыкӀэ | `TEAR` (gözyaşı) | `EYE` (Göz) | `EYE` | `PART_OF_CANDIDATE` | Her iki uç anatomik/organ alanı içinde; parça-bütün incelemesine uygun |
| 195 | `L-KBD-03715` | нэрыбгей | `MEANIE` (hırçın kadın, cadaloz, huysuz ve kavgacı) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 196 | `L-KBD-03715` | нэрыбгей | `MEANIE` (hırçın kadın, cadaloz, huysuz ve kavgacı) | `EYE` (Göz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 197 | `L-KBD-03715` | нэрыбгей | `MEANIE` (hırçın kadın, cadaloz, huysuz ve kavgacı) | `TEAR` (gözyaşı) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 198 | `L-KBD-03716` | нэрынэ-нэрынэу | `GLEAMING_DROPS` (parlak damlalar hâlinde, parlayarak) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 199 | `L-KBD-03716` | нэрынэ-нэрынэу | `GLEAMING_DROPS` (parlak damlalar hâlinde, parlayarak) | `EYE` (Göz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 200 | `L-KBD-03716` | нэрынэ-нэрынэу | `GLEAMING_DROPS` (parlak damlalar hâlinde, parlayarak) | `TEAR` (gözyaşı) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 201 | `L-KBD-03722` | нэфӀэгуфӀэу | `MANNER` (tarz, üslup, biçim) | `TEARFUL` (ağlamaklı, sulugöz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 202 | `L-KBD-03722` | нэфӀэгуфӀэу | `MANNER` (tarz, üslup, biçim) | `EYE` (Göz) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |
| 203 | `L-KBD-03722` | нэфӀэгуфӀэу | `MANNER` (tarz, üslup, biçim) | `TEAR` (gözyaşı) | `EYE` | `INVALID_SEMANTIC` | Anatomik ön-ek/kök çakışması (örn. GOODNESS->EYE, CLEARLY->TEARFUL); parça-bütün değil |

## 6. Geri Alma (Rollback) ve Doğrulama Matrisi

| Kontrol Kalemi | Değer / Hedef | Durum |
| :--- | :--- | :---: |
| Canlı `lexemes.json` SHA-256 | `bcb736c0a246073866d3e8c06b16735262a6b26e79b6bd42184bfff1e6e290ee` | **LOCKED / UNCHANGED** |
| Dry-Run Aday Artefaktı | `storage/graph_001f_faz2b_dryrun.json` (`808` güvenli + `368` istisna) | **GENERATED** |
| Gerçek Yazım Öncesi Tam Yedek | `storage/_backups/lexemes_001f_faz2b_<TIMESTAMP>.json` | Faz 2C onayı ile oluşacak |
| Çıkarılan Kenar Arşivi (Koşul 3) | `storage/_archive/graph_001f_faz2b_uygulanan_<TIMESTAMP>.json` | `lexemeId`, `kaynak`, `hedef`, `via`, `kanit` korunur |
| İki Aşamalı Atomik İşlem Günlüğü | `storage/_txn/graph_001f_txn_<TIMESTAMP>_faz2b.json` | `PREPARED -> COMMITTED` + SHA-256 doğrulama |
| Şema ve Bütünlük Doğrulaması | `npm run validate:data` + `task_graph_001f_apply.py --dogrula` | Beklenen toplam: **`{beklenen_yeni_toplam:,}`** |

## 7. `1.176` Morfolojik Adayın Tam Listesi ve Karar Tablosu (`808` `SAFE_EXTRACT` / `368` `KEEP_EXCEPTION`)

| # | Karar | `lexemeId` | Form | Kaynak | Hedef | `via` | CE Erişim Kanıtı (`root` / `wf`) | Not / İstisna |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `KEEP_EXCEPTION` | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 2 | `KEEP_EXCEPTION` | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 3 | `KEEP_EXCEPTION` | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 4 | `KEEP_EXCEPTION` | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 5 | `KEEP_EXCEPTION` | `L-SHHYESHYEZHYN` | щхьэщыжын | `OVER_LEAVE` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 6 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 7 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 8 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE,R-X / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 9 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 10 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYXYN` | щхьэщыхын | `OVER_REMOVE` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 11 | `KEEP_EXCEPTION` | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 12 | `KEEP_EXCEPTION` | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 13 | `KEEP_EXCEPTION` | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 14 | `KEEP_EXCEPTION` | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 15 | `KEEP_EXCEPTION` | `L-SHCHHEPRYDZYN` | щхьэпрыдзын | `OVER_THROW` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 16 | `KEEP_EXCEPTION` | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 17 | `KEEP_EXCEPTION` | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE,R-X / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 18 | `KEEP_EXCEPTION` | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 19 | `KEEP_EXCEPTION` | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 20 | `KEEP_EXCEPTION` | `L-SHCHHEDEXYN` | щхьэдэхын | `OVER_PASS` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 21 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 22 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 23 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 24 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 25 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYTKHYN` | щхьэщытхъын | `OVER_TEAR` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 26 | `KEEP_EXCEPTION` | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 27 | `KEEP_EXCEPTION` | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 28 | `KEEP_EXCEPTION` | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 29 | `KEEP_EXCEPTION` | `L-VERIFIED-00116` | щхьэдэжэхын | `RUN_OVER` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 30 | `KEEP_EXCEPTION` | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 31 | `KEEP_EXCEPTION` | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 32 | `KEEP_EXCEPTION` | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 33 | `KEEP_EXCEPTION` | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 34 | `KEEP_EXCEPTION` | `L-VERIFIED-00895` | щхьэщышын | `OVER_LEAD` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 35 | `KEEP_EXCEPTION` | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 36 | `KEEP_EXCEPTION` | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 37 | `KEEP_EXCEPTION` | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 38 | `KEEP_EXCEPTION` | `L-VERIFIED-01173` | щхьэпрыпщын | `OVER_CRAWL` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 39 | `KEEP_EXCEPTION` | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 40 | `KEEP_EXCEPTION` | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 41 | `KEEP_EXCEPTION` | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 42 | `KEEP_EXCEPTION` | `L-VERIFIED-01225` | щхьэпрылъын | `OVER_JUMP` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 43 | `KEEP_EXCEPTION` | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 44 | `KEEP_EXCEPTION` | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 45 | `KEEP_EXCEPTION` | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 46 | `KEEP_EXCEPTION` | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 47 | `KEEP_EXCEPTION` | `L-VERIFIED-01615` | щхьэпрыхун | `OVER_PASS` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 48 | `KEEP_EXCEPTION` | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE,R-ZHE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 49 | `KEEP_EXCEPTION` | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 50 | `KEEP_EXCEPTION` | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 51 | `KEEP_EXCEPTION` | `L-VERIFIED-01639` | щхьэпрыжын | `OVER_RUN` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 52 | `KEEP_EXCEPTION` | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | ANTONYM_SEMANTIC(antonym_pair(up<->down)); EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 53 | `KEEP_EXCEPTION` | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 54 | `KEEP_EXCEPTION` | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 55 | `KEEP_EXCEPTION` | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 56 | `KEEP_EXCEPTION` | `L-VERIFIED-01691` | щхьэщыгъуэлъхьэн | `OVER_LIE` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 57 | `KEEP_EXCEPTION` | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 58 | `KEEP_EXCEPTION` | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 59 | `KEEP_EXCEPTION` | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 60 | `KEEP_EXCEPTION` | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 61 | `KEEP_EXCEPTION` | `L-VERIFIED-01781` | щхьэпрышын | `OVER_CARRY` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 62 | `KEEP_EXCEPTION` | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 63 | `KEEP_EXCEPTION` | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 64 | `KEEP_EXCEPTION` | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 65 | `KEEP_EXCEPTION` | `L-VERIFIED-01845` | щхьэпрылъэтын | `OVER_FLY` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 66 | `KEEP_EXCEPTION` | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 67 | `KEEP_EXCEPTION` | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 68 | `KEEP_EXCEPTION` | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 69 | `KEEP_EXCEPTION` | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 70 | `KEEP_EXCEPTION` | `L-VERIFIED-02098` | щхьэщылъэфын | `OVER_DRAG` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 71 | `KEEP_EXCEPTION` | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 72 | `KEEP_EXCEPTION` | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 73 | `KEEP_EXCEPTION` | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 74 | `KEEP_EXCEPTION` | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 75 | `KEEP_EXCEPTION` | `L-KBD-05421` | щхьэдэдзыхын | `OVER_THROW` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 76 | `KEEP_EXCEPTION` | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 77 | `KEEP_EXCEPTION` | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 78 | `KEEP_EXCEPTION` | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 79 | `KEEP_EXCEPTION` | `L-KBD-05422` | щхьэдэлъыхын | `OVER_JUMP` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 80 | `KEEP_EXCEPTION` | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 81 | `KEEP_EXCEPTION` | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 82 | `KEEP_EXCEPTION` | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 83 | `KEEP_EXCEPTION` | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 84 | `KEEP_EXCEPTION` | `L-KBD-05423` | щхьэдэплъыхын | `OVER_LOOK` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 85 | `KEEP_EXCEPTION` | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 86 | `KEEP_EXCEPTION` | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 87 | `KEEP_EXCEPTION` | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 88 | `KEEP_EXCEPTION` | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 89 | `KEEP_EXCEPTION` | `L-KBD-05424` | щхьэдэпсэлъыхын | `OVER_TALK` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 90 | `KEEP_EXCEPTION` | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 91 | `KEEP_EXCEPTION` | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 92 | `KEEP_EXCEPTION` | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 93 | `KEEP_EXCEPTION` | `L-KBD-05425` | щхьэдэтхъухын | `OVER_SCRAPE` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 94 | `KEEP_EXCEPTION` | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 95 | `KEEP_EXCEPTION` | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 96 | `KEEP_EXCEPTION` | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 97 | `KEEP_EXCEPTION` | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 98 | `KEEP_EXCEPTION` | `L-KBD-05426` | щхьэдэхыпӀэ | `OVER_PASSAGE` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 99 | `KEEP_EXCEPTION` | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 100 | `KEEP_EXCEPTION` | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 101 | `KEEP_EXCEPTION` | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 102 | `KEEP_EXCEPTION` | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 103 | `KEEP_EXCEPTION` | `L-KBD-05437` | щхьэпрегъэдзын | `OVER_THROW` | `OVER_STAND` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 104 | `KEEP_EXCEPTION` | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 105 | `KEEP_EXCEPTION` | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 106 | `KEEP_EXCEPTION` | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 107 | `KEEP_EXCEPTION` | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 108 | `KEEP_EXCEPTION` | `L-KBD-05441` | щхьэпрыплъын | `OVER_LOOK` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 109 | `KEEP_EXCEPTION` | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 110 | `KEEP_EXCEPTION` | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 111 | `KEEP_EXCEPTION` | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 112 | `KEEP_EXCEPTION` | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 113 | `KEEP_EXCEPTION` | `L-KBD-05443` | щхьэпрыун | `OVER_HIT` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 114 | `KEEP_EXCEPTION` | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 115 | `KEEP_EXCEPTION` | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 116 | `KEEP_EXCEPTION` | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 117 | `KEEP_EXCEPTION` | `L-KBD-05444` | щхьэпрыфтын | `OVER_FLY` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 118 | `KEEP_EXCEPTION` | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 119 | `KEEP_EXCEPTION` | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 120 | `KEEP_EXCEPTION` | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 121 | `KEEP_EXCEPTION` | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 122 | `KEEP_EXCEPTION` | `L-KBD-05452` | щхьэрыгъын | `OVER_HOVER` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 123 | `KEEP_EXCEPTION` | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 124 | `KEEP_EXCEPTION` | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 125 | `KEEP_EXCEPTION` | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 126 | `KEEP_EXCEPTION` | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 127 | `KEEP_EXCEPTION` | `L-KBD-05453` | щхьэрылъэтын | `OVER_FLY` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 128 | `KEEP_EXCEPTION` | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 129 | `KEEP_EXCEPTION` | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 130 | `KEEP_EXCEPTION` | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 131 | `KEEP_EXCEPTION` | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 132 | `KEEP_EXCEPTION` | `L-KBD-05454` | щхьэрыпхъуэтын | `OVER_SNATCH` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 133 | `KEEP_EXCEPTION` | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 134 | `KEEP_EXCEPTION` | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 135 | `KEEP_EXCEPTION` | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 136 | `KEEP_EXCEPTION` | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE,R-XHW / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 137 | `KEEP_EXCEPTION` | `L-KBD-05458` | щхьэрыхун | `OVER_FALL` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 138 | `KEEP_EXCEPTION` | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | ANTONYM_SEMANTIC(antonym_pair(up<->down)); EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 139 | `KEEP_EXCEPTION` | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 140 | `KEEP_EXCEPTION` | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 141 | `KEEP_EXCEPTION` | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 142 | `KEEP_EXCEPTION` | `L-KBD-05481` | щхьэщытӀысхьэн | `OVER_SIT` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 143 | `KEEP_EXCEPTION` | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` | `OVER_LEAVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 144 | `KEEP_EXCEPTION` | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` | `OVER_REMOVE` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 145 | `KEEP_EXCEPTION` | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` | `OVER_THROW` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 146 | `KEEP_EXCEPTION` | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` | `OVER_PASS` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 147 | `KEEP_EXCEPTION` | `L-KBD-05482` | щхьэщыувэн | `OVER_STAND` | `OVER_TEAR` | `HEAD_OVER` | `root:R-SHHYE / wf:WF-SHHA` | EVIDENCE_NOTE_SEMANTIC(morfolojik aile üyeliği (OVER_* türev öbeği)) |
| 204 | `SAFE_EXTRACT` | `L-GUBZHYGE` | губзыгъэ | `CLEVER` | `MIND` | `INTELLIGENCE` | `root:R-BZ,R-GU / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 205 | `SAFE_EXTRACT` | `L-GUBZYGHEU` | губзыгъэу | `MIND` | `CLEVER` | `INTELLIGENCE` | `root:R-BZ,R-GU / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 206 | `SAFE_EXTRACT` | `L-GUBZYGHEU` | губзыгъэу | `MIND` | `SMART` | `INTELLIGENCE` | `root:R-GU / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 207 | `SAFE_EXTRACT` | `L-GUBZYGH` | губзыгъ | `SMART` | `MIND` | `INTELLIGENCE` | `root:R-GU / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 208 | `KEEP_EXCEPTION` | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` | `EAR_GRAIN` | `HEAD_TOP` | `root:R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 209 | `KEEP_EXCEPTION` | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` | `SUMMIT` | `HEAD_TOP` | `root:R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 210 | `KEEP_EXCEPTION` | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` | `CAPE` | `HEAD_TOP` | `root:R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 211 | `KEEP_EXCEPTION` | `L-SHHYEGU` | щхьэгу | `CROWN_OF_HEAD` | `RIBBON` | `HEAD_TOP` | `root:R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 212 | `KEEP_EXCEPTION` | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` | `CROWN_OF_HEAD` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 213 | `KEEP_EXCEPTION` | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` | `SUMMIT` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 214 | `KEEP_EXCEPTION` | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` | `CAPE` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 215 | `KEEP_EXCEPTION` | `L-SHCHHEMYZH` | щхьэмыж | `EAR_GRAIN` | `RIBBON` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 216 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` | `CROWN_OF_HEAD` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 217 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` | `EAR_GRAIN` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 218 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` | `CAPE` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 219 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYGU` | щхьэщыгу | `SUMMIT` | `RIBBON` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 220 | `KEEP_EXCEPTION` | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` | `CROWN_OF_HEAD` | `HEAD_TOP` | `root:R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 221 | `KEEP_EXCEPTION` | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` | `SUMMIT` | `HEAD_TOP` | `root:R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 222 | `KEEP_EXCEPTION` | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` | `CAPE` | `HEAD_TOP` | `root:R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 223 | `KEEP_EXCEPTION` | `L-VERIFIED-00445` | щхьэмыжыбэ | `EAR_GRAIN` | `RIBBON` | `HEAD_TOP` | `root:R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 224 | `KEEP_EXCEPTION` | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` | `CROWN_OF_HEAD` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 225 | `KEEP_EXCEPTION` | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` | `EAR_GRAIN` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 226 | `KEEP_EXCEPTION` | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` | `SUMMIT` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 227 | `KEEP_EXCEPTION` | `L-KBD-05446` | щхьэпхэтӀыгу | `CAPE` | `RIBBON` | `HEAD_TOP` | `root:R-PX,R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 228 | `KEEP_EXCEPTION` | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` | `CROWN_OF_HEAD` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 229 | `KEEP_EXCEPTION` | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` | `EAR_GRAIN` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 230 | `KEEP_EXCEPTION` | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` | `SUMMIT` | `HEAD_TOP` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 231 | `KEEP_EXCEPTION` | `L-KBD-05447` | щхьэпыщӀэ | `RIBBON` | `CAPE` | `HEAD_TOP` | `root:R-SH1Y,R-SHCHH,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_TOP) |
| 232 | `SAFE_EXTRACT` | `L-SHHYEUSYGHE` | щхьэусыгъуэ | `REASON` | `REASONLESS` | `HEAD_REASON` | `root:R-SHCHH,R-SHHYE,R-USE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 233 | `SAFE_EXTRACT` | `L-VERIFIED-00830` | щхьэусыгъуэншэ | `REASONLESS` | `REASON` | `HEAD_REASON` | `root:R-SHCHH,R-SHHYE,R-USE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 234 | `KEEP_EXCEPTION` | `L-NEGU` | нэгу | `FACE` | `CHEERFUL` | `FACE` | `root:R-GU,R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 235 | `KEEP_EXCEPTION` | `L-NEGU` | нэгу | `FACE` | `CHEEK` | `FACE` | `root:R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 236 | `KEEP_EXCEPTION` | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` | `FACE` | `FACE` | `root:R-GU,R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 237 | `KEEP_EXCEPTION` | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` | `CHEEK` | `FACE` | `root:R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 238 | `KEEP_EXCEPTION` | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` | `SAUSAGE_DISH` | `FACE` | `root:R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 239 | `KEEP_EXCEPTION` | `L-NE-JOY` | нэфӀэгуфӀэ | `CHEERFUL` | `REACH` | `FACE` | `root:R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 240 | `KEEP_EXCEPTION` | `L-NEK1U` | нэкӀу | `CHEEK` | `CHEERFUL` | `FACE` | `root:R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 241 | `KEEP_EXCEPTION` | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` | `FACE` | `FACE` | `root:R-GU,R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 242 | `KEEP_EXCEPTION` | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` | `CHEEK` | `FACE` | `root:R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 243 | `KEEP_EXCEPTION` | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` | `SAUSAGE_DISH` | `FACE` | `root:R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 244 | `KEEP_EXCEPTION` | `L-NEZHEGUZHE` | нэжэгужэ | `CHEERFUL` | `REACH` | `FACE` | `root:R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 245 | `KEEP_EXCEPTION` | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` | `FACE` | `FACE` | `root:R-GU,R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 246 | `KEEP_EXCEPTION` | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` | `CHEEK` | `FACE` | `root:R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 247 | `KEEP_EXCEPTION` | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` | `SAUSAGE_DISH` | `FACE` | `root:R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 248 | `KEEP_EXCEPTION` | `L-NEZHEGUZHEU` | нэжэгужэу | `CHEERFUL` | `REACH` | `FACE` | `root:R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 249 | `KEEP_EXCEPTION` | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` | `FACE` | `FACE` | `root:R-GU,R-N,R-NE / wf:WF-NE-EXPRESSION` | PART_OF_SEMANTIC(via=FACE) |
| 250 | `KEEP_EXCEPTION` | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` | `CHEEK` | `FACE` | `root:R-N,R-NE` | PART_OF_SEMANTIC(via=FACE) |
| 251 | `KEEP_EXCEPTION` | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` | `SAUSAGE_DISH` | `FACE` | `root:R-NE` | PART_OF_SEMANTIC(via=FACE) |
| 252 | `KEEP_EXCEPTION` | `L-NEZHEGUZHAGHE` | нэжэгужагъэ | `CHEERFUL` | `REACH` | `FACE` | `root:R-N,R-NE` | PART_OF_SEMANTIC(via=FACE) |
| 253 | `KEEP_EXCEPTION` | `L-VERIFIED-01229` | нэкулъ | `SAUSAGE_DISH` | `FACE` | `FACE` | `root:R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 254 | `KEEP_EXCEPTION` | `L-VERIFIED-01229` | нэкулъ | `SAUSAGE_DISH` | `CHEERFUL` | `FACE` | `root:R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 255 | `KEEP_EXCEPTION` | `L-VERIFIED-01229` | нэкулъ | `SAUSAGE_DISH` | `CHEEK` | `FACE` | `root:R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 256 | `KEEP_EXCEPTION` | `L-KBD-03696` | нэкӀугъу | `FACE` | `CHEERFUL` | `FACE` | `root:R-N,R-NE` | PART_OF_SEMANTIC(via=FACE) |
| 257 | `KEEP_EXCEPTION` | `L-KBD-03696` | нэкӀугъу | `FACE` | `CHEEK` | `FACE` | `root:R-KWA,R-N,R-NE` | PART_OF_SEMANTIC(via=FACE) |
| 258 | `KEEP_EXCEPTION` | `L-KBD-03697` | нэкӀусын | `REACH` | `FACE` | `FACE` | `root:R-KWA,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 259 | `KEEP_EXCEPTION` | `L-KBD-03697` | нэкӀусын | `REACH` | `CHEERFUL` | `FACE` | `root:R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 260 | `KEEP_EXCEPTION` | `L-KBD-03697` | нэкӀусын | `REACH` | `CHEEK` | `FACE` | `root:R-KWA,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 261 | `KEEP_EXCEPTION` | `L-KBD-03698` | нэкӀуху | `FACE` | `CHEERFUL` | `FACE` | `root:R-N,R-NE` | PART_OF_SEMANTIC(via=FACE) |
| 262 | `KEEP_EXCEPTION` | `L-KBD-03698` | нэкӀуху | `FACE` | `CHEEK` | `FACE` | `root:R-KWA,R-N,R-NE` | PART_OF_SEMANTIC(via=FACE) |
| 263 | `KEEP_EXCEPTION` | `L-KBD-03699` | нэкӀущхьэплъ | `RED_CHEEKED` | `FACE` | `FACE` | `root:R-KWA,R-N,R-NE,R-NE-ANATOMY / wf:WF-NE-ANATOMY` | PART_OF_SEMANTIC(via=FACE) |
| 264 | `KEEP_EXCEPTION` | `L-KBD-03699` | нэкӀущхьэплъ | `RED_CHEEKED` | `CHEERFUL` | `FACE` | `root:R-N,R-NE` | PART_OF_SEMANTIC(via=FACE) |
| 265 | `KEEP_EXCEPTION` | `L-KBD-03700` | нэкӀуэпакӀуэу | `STRAIGHT` | `FACE` | `FACE` | `root:R-KWA,R-N,R-NE,R-P / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 266 | `KEEP_EXCEPTION` | `L-KBD-03700` | нэкӀуэпакӀуэу | `STRAIGHT` | `CHEERFUL` | `FACE` | `root:R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 267 | `KEEP_EXCEPTION` | `L-KBD-03700` | нэкӀуэпакӀуэу | `STRAIGHT` | `CHEEK` | `FACE` | `root:R-KWA,R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 268 | `KEEP_EXCEPTION` | `L-KBD-03702` | нэку | `EYEBALL` | `FACE` | `FACE` | `root:R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 269 | `KEEP_EXCEPTION` | `L-KBD-03702` | нэку | `EYEBALL` | `CHEERFUL` | `FACE` | `root:R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 270 | `KEEP_EXCEPTION` | `L-KBD-03702` | нэку | `EYEBALL` | `CHEEK` | `FACE` | `root:R-N,R-NE / wf:WF-NE` | PART_OF_SEMANTIC(via=FACE) |
| 271 | `SAFE_EXTRACT` | `L-GURYYUEN` | гурыӀуэн | `AGREE` | `THINK` | `GU_VERB` | `root:R-GU / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 272 | `SAFE_EXTRACT` | `L-GURYYUEN` | гурыӀуэн | `AGREE` | `COURAGE` | `GU_VERB` | `root:R-GU / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 273 | `SAFE_EXTRACT` | `L-GURYYUEN` | гурыӀуэн | `AGREE` | `JOIN` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 274 | `SAFE_EXTRACT` | `L-GURYYUEN` | гурыӀуэн | `AGREE` | `LATE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 275 | `SAFE_EXTRACT` | `L-GURYYUEZHYN` | гурыӀуэжын | `REALIZE` | `THINK` | `GU_VERB` | `root:R-GU / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 276 | `SAFE_EXTRACT` | `L-GURYYUEZHYN` | гурыӀуэжын | `REALIZE` | `COURAGE` | `GU_VERB` | `root:R-GU / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 277 | `SAFE_EXTRACT` | `L-GURYYUEZHYN` | гурыӀуэжын | `REALIZE` | `JOIN` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 278 | `SAFE_EXTRACT` | `L-GURYYUEZHYN` | гурыӀуэжын | `REALIZE` | `LATE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 279 | `SAFE_EXTRACT` | `L-GUPSYSEN` | гупсысэн | `THINK` | `AGREE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 280 | `SAFE_EXTRACT` | `L-GUPSYSEN` | гупсысэн | `THINK` | `REALIZE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 281 | `SAFE_EXTRACT` | `L-GUPSYSEN` | гупсысэн | `THINK` | `COURAGE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 282 | `SAFE_EXTRACT` | `L-GUPSYSEN` | гупсысэн | `THINK` | `JOIN` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 283 | `SAFE_EXTRACT` | `L-GUPSYSEN` | гупсысэн | `THINK` | `LATE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 284 | `SAFE_EXTRACT` | `L-GUSHXUEN` | гушхуэн | `COURAGE` | `AGREE` | `GU_VERB` | `root:R-GU / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 285 | `SAFE_EXTRACT` | `L-GUSHXUEN` | гушхуэн | `COURAGE` | `REALIZE` | `GU_VERB` | `root:R-GU / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 286 | `SAFE_EXTRACT` | `L-GUSHXUEN` | гушхуэн | `COURAGE` | `THINK` | `GU_VERB` | `root:R-GU / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 287 | `SAFE_EXTRACT` | `L-GUSHXUEN` | гушхуэн | `COURAGE` | `JOIN` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 288 | `SAFE_EXTRACT` | `L-GUSHXUEN` | гушхуэн | `COURAGE` | `LATE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 289 | `SAFE_EXTRACT` | `L-VERIFIED-01002` | гуэувэн | `JOIN` | `AGREE` | `GU_VERB` | `root:R-GU,R-UV / wf:WF-UV` | 4 koşul sağlandı (morfolojik türev/aile) |
| 290 | `SAFE_EXTRACT` | `L-VERIFIED-01002` | гуэувэн | `JOIN` | `REALIZE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 291 | `SAFE_EXTRACT` | `L-VERIFIED-01002` | гуэувэн | `JOIN` | `THINK` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 292 | `SAFE_EXTRACT` | `L-VERIFIED-01002` | гуэувэн | `JOIN` | `COURAGE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 293 | `SAFE_EXTRACT` | `L-VERIFIED-01002` | гуэувэн | `JOIN` | `LATE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 294 | `SAFE_EXTRACT` | `L-VERIFIED-01117` | гувэн | `LATE` | `AGREE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 295 | `SAFE_EXTRACT` | `L-VERIFIED-01117` | гувэн | `LATE` | `REALIZE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 296 | `SAFE_EXTRACT` | `L-VERIFIED-01117` | гувэн | `LATE` | `THINK` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 297 | `SAFE_EXTRACT` | `L-VERIFIED-01117` | гувэн | `LATE` | `COURAGE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 298 | `SAFE_EXTRACT` | `L-VERIFIED-01117` | гувэн | `LATE` | `JOIN` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 299 | `SAFE_EXTRACT` | `L-VERIFIED-01259` | гуоун | `SHOUT` | `AGREE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 300 | `SAFE_EXTRACT` | `L-VERIFIED-01259` | гуоун | `SHOUT` | `REALIZE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 301 | `SAFE_EXTRACT` | `L-VERIFIED-01259` | гуоун | `SHOUT` | `THINK` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 302 | `SAFE_EXTRACT` | `L-VERIFIED-01259` | гуоун | `SHOUT` | `COURAGE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 303 | `SAFE_EXTRACT` | `L-VERIFIED-01259` | гуоун | `SHOUT` | `JOIN` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 304 | `SAFE_EXTRACT` | `L-VERIFIED-02158` | гуэгъэжын | `CUT_SIDE` | `AGREE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 305 | `SAFE_EXTRACT` | `L-VERIFIED-02158` | гуэгъэжын | `CUT_SIDE` | `REALIZE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 306 | `SAFE_EXTRACT` | `L-VERIFIED-02158` | гуэгъэжын | `CUT_SIDE` | `THINK` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 307 | `SAFE_EXTRACT` | `L-VERIFIED-02158` | гуэгъэжын | `CUT_SIDE` | `COURAGE` | `GU_VERB` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 308 | `SAFE_EXTRACT` | `L-VERIFIED-02158` | гуэгъэжын | `CUT_SIDE` | `JOIN` | `GU_VERB` | `root:R-GU,R-GUE-2` | 4 koşul sağlandı (morfolojik türev/aile) |
| 309 | `KEEP_EXCEPTION` | `L-SHHYETS` | щхьэц | `HAIR` | `TOUCHY` | `HEAD_HAIR` | `root:R-SHCHH,R-SHHYE,R-TS / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_HAIR) |
| 310 | `KEEP_EXCEPTION` | `L-VERIFIED-02072` | щхьэцпэщтэ | `TOUCHY` | `HAIR` | `HEAD_HAIR` | `root:R-SHCHH,R-SHHYE,R-TS / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_HAIR) |
| 311 | `KEEP_EXCEPTION` | `L-VERIFIED-02072` | щхьэцпэщтэ | `TOUCHY` | `HAIR_TIP` | `HEAD_HAIR` | `root:R-SHCHH,R-SHHYE,R-TS / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_HAIR) |
| 312 | `KEEP_EXCEPTION` | `L-KBD-05465` | щхьэфэц | `HAIR` | `TOUCHY` | `HEAD_HAIR` | `root:R-SHCHH,R-SHHYE,R-TS / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_HAIR) |
| 313 | `KEEP_EXCEPTION` | `L-KBD-05471` | щхьэцыпэ | `HAIR_TIP` | `TOUCHY` | `HEAD_HAIR` | `root:R-SHCHH,R-SHHYE,R-TS / wf:WF-SHHA` | PART_OF_SEMANTIC(via=HEAD_HAIR) |
| 314 | `KEEP_EXCEPTION` | `L-NEBZHYTS` | нэбжьыц | `EYELASH` | `HEALTHY` | `EYELASH` | `root:R-N,R-NE` | PART_OF_SEMANTIC(via=EYELASH) |
| 315 | `KEEP_EXCEPTION` | `L-KBD-03684` | нэбдзыфӀэ | `HEALTHY` | `EYELASH` | `EYELASH` | `root:R-N,R-NE` | PART_OF_SEMANTIC(via=EYELASH) |
| 316 | `SAFE_EXTRACT` | `L-SHHYEGHUSE` | щхьэгъусэ | `SPOUSE` | `BACHELOR` | `HEAD_COMPANION` | `root:R-SHCHH / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 317 | `SAFE_EXTRACT` | `L-SHHYEGHUSENSHE` | щхьэгъусэншэ | `BACHELOR` | `SPOUSE` | `HEAD_COMPANION` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 318 | `SAFE_EXTRACT` | `L-GUASHE` | гуащэ | `PRINCESS` | `DUCHESS` | `LADY` | `root:R-GUASHCH / wf:WF-GUASHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 319 | `SAFE_EXTRACT` | `L-GUASHCH` | гуащ | `DUCHESS` | `PRINCESS` | `LADY` | `root:R-GUASHCH / wf:WF-GUASHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 320 | `SAFE_EXTRACT` | `L-SHHYEKHUIT` | щхьэхуитыныгъэ | `FREEDOM` | `FREE` | `HEAD_FREE` | `root:R-SHCHH,R-SHHYE,R-T / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 321 | `SAFE_EXTRACT` | `L-SHHYEKHUIT` | щхьэхуитыныгъэ | `FREEDOM` | `FREELY` | `HEAD_FREE` | `root:R-SHCHH,R-SHHYE,R-T / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 322 | `SAFE_EXTRACT` | `L-SHCHHEXUITU` | щхьэхуиту | `FREELY` | `FREEDOM` | `HEAD_FREE` | `root:R-SHCHH,R-SHHYE,R-T / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 323 | `SAFE_EXTRACT` | `L-SHCHHEXUITU` | щхьэхуиту | `FREELY` | `FREE` | `HEAD_FREE` | `root:R-SHCHH,R-SHHYE,R-T / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 324 | `SAFE_EXTRACT` | `L-VERIFIED-01131` | щхьэщэхуж | `INDEPENDENT` | `FREEDOM` | `HEAD_FREE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 325 | `SAFE_EXTRACT` | `L-VERIFIED-01131` | щхьэщэхуж | `INDEPENDENT` | `FREE` | `HEAD_FREE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 326 | `SAFE_EXTRACT` | `L-VERIFIED-01131` | щхьэщэхуж | `INDEPENDENT` | `FREELY` | `HEAD_FREE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 327 | `KEEP_EXCEPTION` | `L-PEKUKU` | пэкукъу | `NASAL_SEPTUM` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root:R-P,R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 328 | `KEEP_EXCEPTION` | `L-PEKUKU` | пэкукъу | `NASAL_SEPTUM` | `BODY_PART` | `NOSE_PART` | `root:R-P,R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 329 | `KEEP_EXCEPTION` | `L-KBD-04057` | пэбг | `NOSE_BRIDGE` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root:R-P,R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 330 | `KEEP_EXCEPTION` | `L-KBD-04057` | пэбг | `NOSE_BRIDGE` | `BODY_PART` | `NOSE_PART` | `root:R-P,R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 331 | `KEEP_EXCEPTION` | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` | `NASAL_SEPTUM` | `NOSE_PART` | `root:R-P,R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 332 | `KEEP_EXCEPTION` | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` | `NOSE_BRIDGE` | `NOSE_PART` | `root:R-P,R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 333 | `KEEP_EXCEPTION` | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` | `NOSTRIL` | `NOSE_PART` | `root:R-P,R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 334 | `KEEP_EXCEPTION` | `L-KBD-04059` | пэбж | `EQUAL_IN_NUMBER` | `BODY_PART` | `NOSE_PART` | `root:R-P,R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 335 | `KEEP_EXCEPTION` | `L-KBD-04061` | пэбзий | `NOSTRIL` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root:R-P,R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 336 | `KEEP_EXCEPTION` | `L-KBD-04061` | пэбзий | `NOSTRIL` | `BODY_PART` | `NOSE_PART` | `root:R-P,R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 337 | `KEEP_EXCEPTION` | `L-PEGHUANE` | пэгъуанэ | `NOSTRIL` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 338 | `KEEP_EXCEPTION` | `L-PEGHUANE` | пэгъуанэ | `NOSTRIL` | `BODY_PART` | `NOSE_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 339 | `KEEP_EXCEPTION` | `L-AUTO-00971` | пэлынцӀ | `BODY_PART` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root:R-P,R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 340 | `KEEP_EXCEPTION` | `L-PEGUANEKHER` | пэгъуанэхэр | `NOSTRIL` | `EQUAL_IN_NUMBER` | `NOSE_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 341 | `KEEP_EXCEPTION` | `L-PEGUANEKHER` | пэгъуанэхэр | `NOSTRIL` | `BODY_PART` | `NOSE_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=NOSE_PART) |
| 342 | `SAFE_EXTRACT` | `L-PEKURSH` | пэкъурш | `HAWK_NOSED` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 343 | `SAFE_EXTRACT` | `L-PEKURSH` | пэкъурш | `HAWK_NOSED` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 344 | `SAFE_EXTRACT` | `L-PETINE` | пэтӀинэ | `TURNED_UP_NOSE` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 345 | `SAFE_EXTRACT` | `L-PETINE` | пэтӀинэ | `TURNED_UP_NOSE` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 346 | `SAFE_EXTRACT` | `L-PETS-URE` | пэцӀурэ | `NOSE` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 347 | `SAFE_EXTRACT` | `L-PETS-URE` | пэцӀурэ | `NOSE` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 348 | `SAFE_EXTRACT` | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` | `HAWK_NOSED` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 349 | `SAFE_EXTRACT` | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` | `TURNED_UP_NOSE` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 350 | `SAFE_EXTRACT` | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` | `NOSE` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 351 | `SAFE_EXTRACT` | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 352 | `SAFE_EXTRACT` | `L-KBD-04064` | пэгъупандэ | `QUARRELSOME` | `TIP_OF_NOSE` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 353 | `SAFE_EXTRACT` | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `HAWK_NOSED` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 354 | `SAFE_EXTRACT` | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `TURNED_UP_NOSE` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 355 | `SAFE_EXTRACT` | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `NOSE` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 356 | `SAFE_EXTRACT` | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 357 | `SAFE_EXTRACT` | `L-KBD-04088` | пэнтӀыкъ | `ABYSS` | `TIP_OF_NOSE` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 358 | `SAFE_EXTRACT` | `L-KBD-04090` | пэнцӀыв | `TIP_OF_NOSE` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 359 | `SAFE_EXTRACT` | `L-KBD-04090` | пэнцӀыв | `TIP_OF_NOSE` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 360 | `SAFE_EXTRACT` | `L-PE-USHE` | пэӀушэ | `CROOKED` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 361 | `SAFE_EXTRACT` | `L-PE-USHE` | пэӀушэ | `CROOKED` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 362 | `SAFE_EXTRACT` | `L-PEGHUM` | пэгъум | `NOSE` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 363 | `SAFE_EXTRACT` | `L-PEGHUM` | пэгъум | `NOSE` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 364 | `SAFE_EXTRACT` | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` | `HAWK_NOSED` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 365 | `SAFE_EXTRACT` | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` | `TURNED_UP_NOSE` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 366 | `SAFE_EXTRACT` | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` | `NOSE` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 367 | `SAFE_EXTRACT` | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 368 | `SAFE_EXTRACT` | `L-PEP-URE` | пэпӀурэ | `SHARP_NOSED` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 369 | `SAFE_EXTRACT` | `L-PET-EY` | пэтӀей | `SNUB_NOSE` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 370 | `SAFE_EXTRACT` | `L-PET-EY` | пэтӀей | `SNUB_NOSE` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 371 | `SAFE_EXTRACT` | `L-PEK-YH` | пэкӀыхь | `LONG` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 372 | `SAFE_EXTRACT` | `L-PEK-YH` | пэкӀыхь | `LONG` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 373 | `SAFE_EXTRACT` | `L-PENSHE` | пэншэ | `NOSELESS` | `HAWK_NOSED` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 374 | `SAFE_EXTRACT` | `L-PENSHE` | пэншэ | `NOSELESS` | `TURNED_UP_NOSE` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 375 | `SAFE_EXTRACT` | `L-PENSHE` | пэншэ | `NOSELESS` | `NOSE` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 376 | `SAFE_EXTRACT` | `L-PENSHE` | пэншэ | `NOSELESS` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 377 | `SAFE_EXTRACT` | `L-PENSHE` | пэншэ | `NOSELESS` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 378 | `SAFE_EXTRACT` | `L-PEPLH` | пэплъ | `RED` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 379 | `SAFE_EXTRACT` | `L-PEPLH` | пэплъ | `RED` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 380 | `SAFE_EXTRACT` | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `HAWK_NOSED` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 381 | `SAFE_EXTRACT` | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `TURNED_UP_NOSE` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 382 | `SAFE_EXTRACT` | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `NOSE` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 383 | `SAFE_EXTRACT` | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `QUARRELSOME` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 384 | `SAFE_EXTRACT` | `L-PEPTS1ABZE` | пэпцӀабзэ | `SHARP_POINT` | `ABYSS` | `NOSE_SHAPE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 385 | `SAFE_EXTRACT` | `L-NE-BLIND` | нэф | `BLIND` | `LIGHT` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 386 | `SAFE_EXTRACT` | `L-NE-BLIND` | нэф | `BLIND` | `DAWN` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 387 | `SAFE_EXTRACT` | `L-NE-BLIND` | нэф | `BLIND` | `CLEAR` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 388 | `SAFE_EXTRACT` | `L-NE-BRIGHTNESS` | нэфынэ | `LIGHT` | `BLIND` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 389 | `SAFE_EXTRACT` | `L-NE-BRIGHTNESS` | нэфынэ | `LIGHT` | `DAWN` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 390 | `SAFE_EXTRACT` | `L-NE-BRIGHTNESS` | нэфынэ | `LIGHT` | `CLEAR` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 391 | `SAFE_EXTRACT` | `L-NE-BRIGHTNESS` | нэфынэ | `LIGHT` | `BELOVED` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 392 | `SAFE_EXTRACT` | `L-NE-DAWN` | нэхущ | `DAWN` | `BLIND` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 393 | `SAFE_EXTRACT` | `L-NE-DAWN` | нэхущ | `DAWN` | `LIGHT` | `LIGHT` | `root:R-NE,R-NEXU,R-SHCH / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 394 | `SAFE_EXTRACT` | `L-NE-DAWN` | нэхущ | `DAWN` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 395 | `SAFE_EXTRACT` | `L-NEKHUE` | нэху | `LIGHT` | `BLIND` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 396 | `SAFE_EXTRACT` | `L-NEKHUE` | нэху | `LIGHT` | `DAWN` | `LIGHT` | `root:R-NE,R-NEXU / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 397 | `SAFE_EXTRACT` | `L-NEKHUE` | нэху | `LIGHT` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 398 | `SAFE_EXTRACT` | `L-NEKHUE` | нэху | `LIGHT` | `BELOVED` | `LIGHT` | `root:R-NE,R-NEXU / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 399 | `SAFE_EXTRACT` | `L-NEFYNEU` | нэфынэу | `CLEAR` | `BLIND` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 400 | `SAFE_EXTRACT` | `L-NEFYNEU` | нэфынэу | `CLEAR` | `LIGHT` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 401 | `SAFE_EXTRACT` | `L-NEFYNEU` | нэфынэу | `CLEAR` | `DAWN` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 402 | `SAFE_EXTRACT` | `L-NEXUGHE` | нэхугъэ | `LIGHT` | `BLIND` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 403 | `SAFE_EXTRACT` | `L-NEXUGHE` | нэхугъэ | `LIGHT` | `DAWN` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 404 | `SAFE_EXTRACT` | `L-NEXUGHE` | нэхугъэ | `LIGHT` | `CLEAR` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 405 | `SAFE_EXTRACT` | `L-NEXUGHE` | нэхугъэ | `LIGHT` | `BELOVED` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 406 | `SAFE_EXTRACT` | `L-NEXUNE` | нэхунэ | `BELOVED` | `BLIND` | `LIGHT` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 407 | `SAFE_EXTRACT` | `L-NEXUNE` | нэхунэ | `BELOVED` | `LIGHT` | `LIGHT` | `root:R-N,R-NE,R-NEXU / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 408 | `SAFE_EXTRACT` | `L-NEXUNE` | нэхунэ | `BELOVED` | `DAWN` | `LIGHT` | `root:R-NE,R-NEXU / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 409 | `SAFE_EXTRACT` | `L-NEXUNE` | нэхунэ | `BELOVED` | `CLEAR` | `LIGHT` | `root:R-N,R-NE,R-NEXU / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 410 | `SAFE_EXTRACT` | `L-NEXULHE` | нэхулъэ | `LIGHT` | `BLIND` | `LIGHT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 411 | `SAFE_EXTRACT` | `L-NEXULHE` | нэхулъэ | `LIGHT` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 412 | `SAFE_EXTRACT` | `L-NEXULHE` | нэхулъэ | `LIGHT` | `BELOVED` | `LIGHT` | `root:R-NE,R-NEXU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 413 | `SAFE_EXTRACT` | `L-NEFYN` | нэфын | `LIGHT` | `BLIND` | `LIGHT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 414 | `SAFE_EXTRACT` | `L-NEFYN` | нэфын | `LIGHT` | `DAWN` | `LIGHT` | `root:R-NE,R-NE-LIGHT / wf:WF-NE-LIGHT` | 4 koşul sağlandı (morfolojik türev/aile) |
| 415 | `SAFE_EXTRACT` | `L-NEFYN` | нэфын | `LIGHT` | `CLEAR` | `LIGHT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 416 | `SAFE_EXTRACT` | `L-NEFYN` | нэфын | `LIGHT` | `BELOVED` | `LIGHT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 417 | `SAFE_EXTRACT` | `L-VERIFIED-02449` | нэфылъ | `DAWN` | `BLIND` | `LIGHT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 418 | `SAFE_EXTRACT` | `L-VERIFIED-02449` | нэфылъ | `DAWN` | `LIGHT` | `LIGHT` | `root:R-NE,R-NE-LIGHT / wf:WF-NE-LIGHT` | 4 koşul sağlandı (morfolojik türev/aile) |
| 419 | `SAFE_EXTRACT` | `L-VERIFIED-02449` | нэфылъ | `DAWN` | `CLEAR` | `LIGHT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 420 | `SAFE_EXTRACT` | `L-KBD-03724` | нэхуапӀэ | `REALITY` | `BLIND` | `LIGHT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 421 | `SAFE_EXTRACT` | `L-KBD-03724` | нэхуапӀэ | `REALITY` | `LIGHT` | `LIGHT` | `root:R-NE,R-NE-LIGHT,R-NEXU / wf:WF-NE-LIGHT` | 4 koşul sağlandı (morfolojik türev/aile) |
| 422 | `SAFE_EXTRACT` | `L-KBD-03724` | нэхуапӀэ | `REALITY` | `DAWN` | `LIGHT` | `root:R-NE,R-NE-LIGHT,R-NEXU / wf:WF-NE-LIGHT` | 4 koşul sağlandı (morfolojik türev/aile) |
| 423 | `SAFE_EXTRACT` | `L-KBD-03724` | нэхуапӀэ | `REALITY` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 424 | `SAFE_EXTRACT` | `L-KBD-03725` | нэхукӀэ | `LIGHT` | `BLIND` | `LIGHT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 425 | `SAFE_EXTRACT` | `L-KBD-03725` | нэхукӀэ | `LIGHT` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 426 | `SAFE_EXTRACT` | `L-KBD-03725` | нэхукӀэ | `LIGHT` | `BELOVED` | `LIGHT` | `root:R-NE,R-NEXU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 427 | `SAFE_EXTRACT` | `L-KBD-03726` | нэхулъэфӀ | `DAWN` | `BLIND` | `LIGHT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 428 | `SAFE_EXTRACT` | `L-KBD-03726` | нэхулъэфӀ | `DAWN` | `LIGHT` | `LIGHT` | `root:R-NE,R-NE-LIGHT,R-NEXU / wf:WF-NE-LIGHT` | 4 koşul sağlandı (morfolojik türev/aile) |
| 429 | `SAFE_EXTRACT` | `L-KBD-03726` | нэхулъэфӀ | `DAWN` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 430 | `SAFE_EXTRACT` | `L-KBD-03727` | нэхумыщу | `LIGHT` | `BLIND` | `LIGHT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 431 | `SAFE_EXTRACT` | `L-KBD-03727` | нэхумыщу | `LIGHT` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 432 | `SAFE_EXTRACT` | `L-KBD-03727` | нэхумыщу | `LIGHT` | `BELOVED` | `LIGHT` | `root:R-NE,R-NEXU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 433 | `SAFE_EXTRACT` | `L-KBD-03728` | нэхущхьэху | `DAWN` | `BLIND` | `LIGHT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 434 | `SAFE_EXTRACT` | `L-KBD-03728` | нэхущхьэху | `DAWN` | `LIGHT` | `LIGHT` | `root:R-NE,R-NE-LIGHT,R-NEXU / wf:WF-NE-LIGHT` | 4 koşul sağlandı (morfolojik türev/aile) |
| 435 | `SAFE_EXTRACT` | `L-KBD-03728` | нэхущхьэху | `DAWN` | `CLEAR` | `LIGHT` | `root:R-NE,R-NEXU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 436 | `SAFE_EXTRACT` | `L-KBD-03731` | нэхъу-нэхъуу | `STARE` | `BLIND` | `LIGHT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 437 | `SAFE_EXTRACT` | `L-KBD-03731` | нэхъу-нэхъуу | `STARE` | `LIGHT` | `LIGHT` | `root:R-N,R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 438 | `SAFE_EXTRACT` | `L-KBD-03731` | нэхъу-нэхъуу | `STARE` | `DAWN` | `LIGHT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 439 | `SAFE_EXTRACT` | `L-KBD-03731` | нэхъу-нэхъуу | `STARE` | `CLEAR` | `LIGHT` | `root:R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 440 | `KEEP_EXCEPTION` | `L-PEFYQ` | пэфыкъ | `FLAT_NOSE` | `NAUGHTY` | `BODY_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 441 | `KEEP_EXCEPTION` | `L-PEFYQ` | пэфыкъ | `FLAT_NOSE` | `LIPSTICK` | `BODY_PART` | `root:R-P,R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 442 | `KEEP_EXCEPTION` | `L-PEFYQ` | пэфыкъ | `FLAT_NOSE` | `MOUND` | `BODY_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 443 | `KEEP_EXCEPTION` | `L-PESHCHXQYN` | пэщхъын | `NOSE` | `NAUGHTY` | `BODY_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 444 | `KEEP_EXCEPTION` | `L-PESHCHXQYN` | пэщхъын | `NOSE` | `LIPSTICK` | `BODY_PART` | `root:R-P,R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 445 | `KEEP_EXCEPTION` | `L-PESHCHXQYN` | пэщхъын | `NOSE` | `MOUND` | `BODY_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 446 | `KEEP_EXCEPTION` | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` | `FLAT_NOSE` | `BODY_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 447 | `KEEP_EXCEPTION` | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` | `NOSE` | `BODY_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 448 | `KEEP_EXCEPTION` | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` | `LIPSTICK` | `BODY_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 449 | `KEEP_EXCEPTION` | `L-KBD-00051` | ӀумпӀей | `NAUGHTY` | `MOUND` | `BODY_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 450 | `KEEP_EXCEPTION` | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` | `FLAT_NOSE` | `BODY_PART` | `root:R-P,R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 451 | `KEEP_EXCEPTION` | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` | `NOSE` | `BODY_PART` | `root:R-P,R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 452 | `KEEP_EXCEPTION` | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` | `NAUGHTY` | `BODY_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 453 | `KEEP_EXCEPTION` | `L-KBD-00069` | Ӏупэщыхуэ | `LIPSTICK` | `MOUND` | `BODY_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 454 | `KEEP_EXCEPTION` | `L-KBD-04089` | пэнтх | `MOUND` | `FLAT_NOSE` | `BODY_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 455 | `KEEP_EXCEPTION` | `L-KBD-04089` | пэнтх | `MOUND` | `NOSE` | `BODY_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 456 | `KEEP_EXCEPTION` | `L-KBD-04089` | пэнтх | `MOUND` | `NAUGHTY` | `BODY_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 457 | `KEEP_EXCEPTION` | `L-KBD-04089` | пэнтх | `MOUND` | `LIPSTICK` | `BODY_PART` | `root:R-PE / wf:WF-PE` | PART_OF_SEMANTIC(via=BODY_PART) |
| 458 | `SAFE_EXTRACT` | `L-NEPC1Y` | нэпцӀ | `LIE_FALSEHOOD` | `ETHICS` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 459 | `SAFE_EXTRACT` | `L-NEPC1Y` | нэпцӀ | `LIE_FALSEHOOD` | `RUDENESS` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 460 | `SAFE_EXTRACT` | `L-NEMYS` | нэмыс | `ETHICS` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 461 | `SAFE_EXTRACT` | `L-NEMYS` | нэмыс | `ETHICS` | `RUDENESS` | `ETHICS` | `root:R-NE,R-NEMYS / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 462 | `SAFE_EXTRACT` | `L-NEMYS` | нэмыс | `ETHICS` | `RIVAL` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 463 | `SAFE_EXTRACT` | `L-NEMYS` | нэмыс | `ETHICS` | `FALSIFICATION` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 464 | `SAFE_EXTRACT` | `L-NEMYSYNSHE` | нэмысыншэ | `RUDENESS` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 465 | `SAFE_EXTRACT` | `L-NEMYSYNSHE` | нэмысыншэ | `RUDENESS` | `ETHICS` | `ETHICS` | `root:R-NE,R-NEMYS / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 466 | `SAFE_EXTRACT` | `L-NEMYSYNSHAGHE` | нэмысыншагъэ | `ETHICS` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 467 | `SAFE_EXTRACT` | `L-NEMYSYNSHAGHE` | нэмысыншагъэ | `ETHICS` | `RUDENESS` | `ETHICS` | `root:R-NE,R-NEMYS / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 468 | `SAFE_EXTRACT` | `L-NEMYSYNSHAGHE` | нэмысыншагъэ | `ETHICS` | `RIVAL` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 469 | `SAFE_EXTRACT` | `L-NEMYSYNSHAGHE` | нэмысыншагъэ | `ETHICS` | `FALSIFICATION` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 470 | `SAFE_EXTRACT` | `L-NESHCHANE` | нэщанэ | `ETHICS` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 471 | `SAFE_EXTRACT` | `L-NESHCHANE` | нэщанэ | `ETHICS` | `RUDENESS` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 472 | `SAFE_EXTRACT` | `L-NESHCHANE` | нэщанэ | `ETHICS` | `RIVAL` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 473 | `SAFE_EXTRACT` | `L-NESHCHANE` | нэщанэ | `ETHICS` | `FALSIFICATION` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 474 | `SAFE_EXTRACT` | `L-NEMYSYNSHEU` | нэмысыншэу | `ETHICS` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 475 | `SAFE_EXTRACT` | `L-NEMYSYNSHEU` | нэмысыншэу | `ETHICS` | `RIVAL` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 476 | `SAFE_EXTRACT` | `L-NEMYSYNSHEU` | нэмысыншэу | `ETHICS` | `FALSIFICATION` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 477 | `SAFE_EXTRACT` | `L-NEKEOKEOGHU` | нэкъокъогъу | `RIVAL` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 478 | `SAFE_EXTRACT` | `L-NEKEOKEOGHU` | нэкъокъогъу | `RIVAL` | `ETHICS` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 479 | `SAFE_EXTRACT` | `L-NEKEOKEOGHU` | нэкъокъогъу | `RIVAL` | `RUDENESS` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 480 | `SAFE_EXTRACT` | `L-NEPTS-Y` | нэпцӀы | `LIE_FALSEHOOD` | `ETHICS` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 481 | `SAFE_EXTRACT` | `L-NEPTS-Y` | нэпцӀы | `LIE_FALSEHOOD` | `RUDENESS` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 482 | `SAFE_EXTRACT` | `L-NEPTS-EU` | нэпцӀэу | `FALSIFICATION` | `ETHICS` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 483 | `SAFE_EXTRACT` | `L-NEPTS-EU` | нэпцӀэу | `FALSIFICATION` | `RUDENESS` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 484 | `SAFE_EXTRACT` | `L-VERIFIED-01133` | нэмыса | `INFERIORITY` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 485 | `SAFE_EXTRACT` | `L-VERIFIED-01133` | нэмыса | `INFERIORITY` | `ETHICS` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 486 | `SAFE_EXTRACT` | `L-VERIFIED-01133` | нэмыса | `INFERIORITY` | `RUDENESS` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 487 | `SAFE_EXTRACT` | `L-VERIFIED-01526` | нэкъокъон | `COMPETE` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 488 | `SAFE_EXTRACT` | `L-VERIFIED-01526` | нэкъокъон | `COMPETE` | `ETHICS` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 489 | `SAFE_EXTRACT` | `L-VERIFIED-01526` | нэкъокъон | `COMPETE` | `RUDENESS` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 490 | `SAFE_EXTRACT` | `L-KBD-03704` | нэмысыфӀагъэ | `ETHICS` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 491 | `SAFE_EXTRACT` | `L-KBD-03704` | нэмысыфӀагъэ | `ETHICS` | `RUDENESS` | `ETHICS` | `root:R-NE,R-NEMYS / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 492 | `SAFE_EXTRACT` | `L-KBD-03704` | нэмысыфӀагъэ | `ETHICS` | `RIVAL` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 493 | `SAFE_EXTRACT` | `L-KBD-03704` | нэмысыфӀагъэ | `ETHICS` | `FALSIFICATION` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 494 | `SAFE_EXTRACT` | `L-KBD-03746` | нэщанэуапӀэ | `SHOOTING_RANGE` | `LIE_FALSEHOOD` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 495 | `SAFE_EXTRACT` | `L-KBD-03746` | нэщанэуапӀэ | `SHOOTING_RANGE` | `ETHICS` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 496 | `SAFE_EXTRACT` | `L-KBD-03746` | нэщанэуапӀэ | `SHOOTING_RANGE` | `RUDENESS` | `ETHICS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 497 | `SAFE_EXTRACT` | `L-PSEXUN` | псэхун | `REST` | `FREELY` | `REST` | `root:R-PS,R-PSE / wf:WF-PSE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 498 | `SAFE_EXTRACT` | `L-PSEKHUZHYN` | псэхужын | `FREELY` | `REST` | `REST` | `root:R-PS,R-PSE / wf:WF-PSE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 499 | `SAFE_EXTRACT` | `L-PSEKHUNYGHE` | псэхуныгъэ | `REST` | `FREELY` | `REST` | `root:R-PS,R-PSE / wf:WF-PSE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 500 | `SAFE_EXTRACT` | `L-SHCHYPSEUN` | щыпсэун | `LIVE` | `SOULMATE` | `LIFE` | `root:R-PSEU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 501 | `SAFE_EXTRACT` | `L-NESHXH` | нэщхъ | `GLOOMY` | `SADNESS` | `SADNESS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 502 | `SAFE_EXTRACT` | `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `GLOOMY` | `SADNESS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 503 | `SAFE_EXTRACT` | `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 504 | `SAFE_EXTRACT` | `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 505 | `SAFE_EXTRACT` | `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 506 | `SAFE_EXTRACT` | `L-NESHCHXQEY` | нэщхъей | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 507 | `SAFE_EXTRACT` | `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `GLOOMY` | `SADNESS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 508 | `SAFE_EXTRACT` | `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 509 | `SAFE_EXTRACT` | `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 510 | `SAFE_EXTRACT` | `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 511 | `SAFE_EXTRACT` | `L-NESHCHKHEYAGHUE` | нэщхъеягъуэ | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 512 | `SAFE_EXTRACT` | `L-NESHKHEY` | нэшхъэй | `SADNESS` | `GLOOMY` | `SADNESS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 513 | `SAFE_EXTRACT` | `L-NESHKHEY` | нэшхъэй | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 514 | `SAFE_EXTRACT` | `L-NESHKHEY` | нэшхъэй | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 515 | `SAFE_EXTRACT` | `L-NESHKHEY` | нэшхъэй | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 516 | `SAFE_EXTRACT` | `L-NESHKHEY` | нэшхъэй | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 517 | `SAFE_EXTRACT` | `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 518 | `SAFE_EXTRACT` | `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 519 | `SAFE_EXTRACT` | `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 520 | `SAFE_EXTRACT` | `L-NESHCHKHEYUE` | нэщхъейуэ | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 521 | `SAFE_EXTRACT` | `L-NESHKHEIN` | нэшхъэин | `SADNESS` | `GLOOMY` | `SADNESS` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 522 | `SAFE_EXTRACT` | `L-NESHKHEIN` | нэшхъэин | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 523 | `SAFE_EXTRACT` | `L-NESHKHEIN` | нэшхъэин | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 524 | `SAFE_EXTRACT` | `L-NESHKHEIN` | нэшхъэин | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 525 | `SAFE_EXTRACT` | `L-NESHKHEIN` | нэшхъэин | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 526 | `SAFE_EXTRACT` | `L-NESHCHKHYTSEU` | нэщхъыцэу | `ANGRY` | `GLOOMY` | `SADNESS` | `root:R-NE,R-NESHCHKH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 527 | `SAFE_EXTRACT` | `L-NESHCHKHYTSEU` | нэщхъыцэу | `ANGRY` | `SADNESS` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 528 | `SAFE_EXTRACT` | `L-VERIFIED-00499` | нэщхъеигъэ | `SADNESS` | `GLOOMY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 529 | `SAFE_EXTRACT` | `L-VERIFIED-00499` | нэщхъеигъэ | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 530 | `SAFE_EXTRACT` | `L-VERIFIED-00499` | нэщхъеигъэ | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 531 | `SAFE_EXTRACT` | `L-VERIFIED-00499` | нэщхъеигъэ | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 532 | `SAFE_EXTRACT` | `L-VERIFIED-00499` | нэщхъеигъэ | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 533 | `SAFE_EXTRACT` | `L-VERIFIED-01189` | нэщхъыцэ | `SULLEN` | `GLOOMY` | `SADNESS` | `root:R-NE,R-NESHCHKH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 534 | `SAFE_EXTRACT` | `L-VERIFIED-01189` | нэщхъыцэ | `SULLEN` | `SADNESS` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 535 | `SAFE_EXTRACT` | `L-VERIFIED-01359` | нэшхъэигъ | `SADNESS` | `GLOOMY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 536 | `SAFE_EXTRACT` | `L-VERIFIED-01359` | нэшхъэигъ | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 537 | `SAFE_EXTRACT` | `L-VERIFIED-01359` | нэшхъэигъ | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 538 | `SAFE_EXTRACT` | `L-VERIFIED-01359` | нэшхъэигъ | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 539 | `SAFE_EXTRACT` | `L-VERIFIED-01359` | нэшхъэигъ | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 540 | `SAFE_EXTRACT` | `L-KBD-03747` | нэщхъеялэ | `SADNESS` | `GLOOMY` | `SADNESS` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 541 | `SAFE_EXTRACT` | `L-KBD-03747` | нэщхъеялэ | `SADNESS` | `ANGRY` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 542 | `SAFE_EXTRACT` | `L-KBD-03747` | нэщхъеялэ | `SADNESS` | `SULLEN` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 543 | `SAFE_EXTRACT` | `L-KBD-03747` | нэщхъеялэ | `SADNESS` | `FROWNINGLY` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 544 | `SAFE_EXTRACT` | `L-KBD-03747` | нэщхъеялэ | `SADNESS` | `SULLENLY` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 545 | `SAFE_EXTRACT` | `L-KBD-03749` | нэщхъпэщхъыу | `FROWNINGLY` | `GLOOMY` | `SADNESS` | `root:R-NE,R-NESHCHKH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 546 | `SAFE_EXTRACT` | `L-KBD-03749` | нэщхъпэщхъыу | `FROWNINGLY` | `SADNESS` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 547 | `SAFE_EXTRACT` | `L-KBD-03751` | нэщхъыджэу | `SULLENLY` | `GLOOMY` | `SADNESS` | `root:R-J,R-NE,R-NESHCHKH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 548 | `SAFE_EXTRACT` | `L-KBD-03751` | нэщхъыджэу | `SULLENLY` | `SADNESS` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 549 | `SAFE_EXTRACT` | `L-KBD-03752` | нэщхъыфӀагъуэ | `CELEBRATION` | `GLOOMY` | `SADNESS` | `root:R-FIY,R-NE,R-NESHCHKH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 550 | `SAFE_EXTRACT` | `L-KBD-03752` | нэщхъыфӀагъуэ | `CELEBRATION` | `SADNESS` | `SADNESS` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 551 | `SAFE_EXTRACT` | `L-1UEKHUASHHUE` | Ӏуэхушхуэ | `BIG_WORK` | `AFFAIR` | `ACTIVITY` | `root:R-1UEKHU / wf:WF-1UEKHU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 552 | `SAFE_EXTRACT` | `L-1UEKHUASHHUE` | Ӏуэхушхуэ | `BIG_WORK` | `WORK_STYLE` | `ACTIVITY` | `root:R-1UEKHU / wf:WF-1UEKHU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 553 | `SAFE_EXTRACT` | `L-1UEKHUASHHUE` | Ӏуэхушхуэ | `BIG_WORK` | `INFORM` | `ACTIVITY` | `root:R-1UEKHU / wf:WF-1UEKHU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 554 | `SAFE_EXTRACT` | `L-1UEKHUASHHUE` | Ӏуэхушхуэ | `BIG_WORK` | `DO_WORK` | `ACTIVITY` | `root:R-1UEKHU / wf:WF-1UEKHU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 555 | `SAFE_EXTRACT` | `L-1UEXU` | Ӏуэху | `AFFAIR` | `INFORM` | `ACTIVITY` | `root:R-1UEKHU / wf:WF-1UEKHU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 556 | `SAFE_EXTRACT` | `L-UEXUSHCH-AFE` | ӀуэхущӀафэ | `WORK_STYLE` | `INFORM` | `ACTIVITY` | `root:R-1UEKHU / wf:WF-1UEKHU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 557 | `SAFE_EXTRACT` | `L-KBD-00115` | Ӏуэхун | `INFORM` | `BIG_WORK` | `ACTIVITY` | `root:R-1UEKHU / wf:WF-1UEKHU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 558 | `SAFE_EXTRACT` | `L-KBD-00115` | Ӏуэхун | `INFORM` | `AFFAIR` | `ACTIVITY` | `root:R-1UEKHU / wf:WF-1UEKHU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 559 | `SAFE_EXTRACT` | `L-KBD-00115` | Ӏуэхун | `INFORM` | `WORK_STYLE` | `ACTIVITY` | `root:R-1UEKHU / wf:WF-1UEKHU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 560 | `SAFE_EXTRACT` | `L-KBD-00115` | Ӏуэхун | `INFORM` | `DO_WORK` | `ACTIVITY` | `root:R-1UEKHU / wf:WF-1UEKHU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 561 | `SAFE_EXTRACT` | `L-KBD-00119` | ӀуэхущӀэн | `DO_WORK` | `INFORM` | `ACTIVITY` | `root:R-1UEKHU / wf:WF-1UEKHU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 562 | `SAFE_EXTRACT` | `L-ADEKUESHH` | адэ къуэш | `PATERNAL_UNCLE` | `RELATIVES` | `UNCLE_PATERNAL` | `root:R-ADE,R-K1UASH / wf:WF-ADE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 563 | `SAFE_EXTRACT` | `L-KBD-00261` | адэш | `RELATIVES` | `PATERNAL_UNCLE` | `UNCLE_PATERNAL` | `root:R-ADE / wf:WF-ADE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 564 | `SAFE_EXTRACT` | `L-GUGHU` | гугъу | `DIFFICULT` | `DIFFICULTY` | `DIFFICULTY` | `root:R-GUGU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 565 | `SAFE_EXTRACT` | `L-GUGHUU` | гугъуу | `DIFFICULTY` | `DIFFICULT` | `DIFFICULTY` | `root:R-GU / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 566 | `SAFE_EXTRACT` | `L-GUGHUEGHE` | гугъуехь | `HARDSHIP` | `DIFFICULT` | `HARDSHIP` | `root:R-GUGU / wf:WF-GUGHU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 567 | `KEEP_EXCEPTION` | `L-GUGHUEGHE` | гугъуехь | `HARDSHIP` | `POWERLESS` | `HARDSHIP` | `c-root:R-LHE` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 568 | `SAFE_EXTRACT` | `L-GUGHUSYGHU` | гугъусыгъу | `DIFFICULT` | `POWERLESS` | `HARDSHIP` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 569 | `KEEP_EXCEPTION` | `L-KHEZYR1UPE` | хьэзырӀупэ | `CARTRIDGE_CAP` | `HARQUEBUS` | `WEAPON_PART` | `root:R-PE` | PART_OF_SEMANTIC(via=WEAPON_PART) |
| 571 | `KEEP_EXCEPTION` | `L-AUTO-00974` | пэрыузэд | `HARQUEBUS` | `CARTRIDGE_CAP` | `WEAPON_PART` | `root:R-PE` | PART_OF_SEMANTIC(via=WEAPON_PART) |
| 572 | `KEEP_EXCEPTION` | `L-AUTO-00974` | пэрыузэд | `HARQUEBUS` | `ANTIQUE_BARREL_LOADING_SHOTGUNS` | `WEAPON_PART` | `root:R-UZED / wf:WF-UZED` | PART_OF_SEMANTIC(via=WEAPON_PART) |
| 573 | `KEEP_EXCEPTION` | `L-PSEKHUP1E` | псэхупӀэ | `RESTING_PLACE` | `PHARYNX` | `RESTING_PLACE` | `root:R-PSE / wf:WF-PSE` | IS_A_DOMAIN(via=RESTING_PLACE) |
| 574 | `KEEP_EXCEPTION` | `L-KBD-03912` | псэфылъэ | `PHARYNX` | `RESTING_PLACE` | `RESTING_PLACE` | `root:R-PSE / wf:WF-PSE` | IS_A_DOMAIN(via=RESTING_PLACE) |
| 584 | `SAFE_EXTRACT` | `L-SHYQHUKH` | щыкъухъыджэбз | `WIFE_SISTER` | `IN_LAWS` | `KINSHIP` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 585 | `SAFE_EXTRACT` | `L-SHYQHUKH` | щыкъухъыджэбз | `WIFE_SISTER` | `WIFE_BROTHER` | `KINSHIP` | `root:R-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 587 | `SAFE_EXTRACT` | `L-SHYQHUKH` | щыкъухъыджэбз | `WIFE_SISTER` | `FIRSTBORN` | `KINSHIP` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 589 | `SAFE_EXTRACT` | `L-SHYQHU` | щыкъу | `IN_LAWS` | `WIFE_SISTER` | `KINSHIP` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 590 | `SAFE_EXTRACT` | `L-SHYQHU` | щыкъу | `IN_LAWS` | `WIFE_BROTHER` | `KINSHIP` | `root:R-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 592 | `SAFE_EXTRACT` | `L-SHYQHU` | щыкъу | `IN_LAWS` | `FIRSTBORN` | `KINSHIP` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 594 | `SAFE_EXTRACT` | `L-SHYQHUSHCHALE` | щыкъу щӀалэ | `WIFE_BROTHER` | `WIFE_SISTER` | `KINSHIP` | `root:R-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 595 | `SAFE_EXTRACT` | `L-SHYQHUSHCHALE` | щыкъу щӀалэ | `WIFE_BROTHER` | `IN_LAWS` | `KINSHIP` | `root:R-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 596 | `KEEP_EXCEPTION` | `L-SHYQHUSHCHALE` | щыкъу щӀалэ | `WIFE_BROTHER` | `WIFE_FATHER` | `KINSHIP` | `c-root:R-GU / c-wf:WF-BORROWING` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 597 | `SAFE_EXTRACT` | `L-SHYQHUSHCHALE` | щыкъу щӀалэ | `WIFE_BROTHER` | `FIRSTBORN` | `KINSHIP` | `root:R-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 601 | `SAFE_EXTRACT` | `L-SHCHYPELHXU` | щыпэлъху | `FIRSTBORN` | `WIFE_SISTER` | `KINSHIP` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 602 | `SAFE_EXTRACT` | `L-SHCHYPELHXU` | щыпэлъху | `FIRSTBORN` | `IN_LAWS` | `KINSHIP` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 603 | `SAFE_EXTRACT` | `L-SHCHYPELHXU` | щыпэлъху | `FIRSTBORN` | `WIFE_BROTHER` | `KINSHIP` | `root:R-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 605 | `SAFE_EXTRACT` | `L-SHHXHEL` | щхьэл | `MILL` | `SHALUSHKA` | `HEAD_MILL` | `root:R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 606 | `SAFE_EXTRACT` | `L-SHHXHEL` | щхьэл | `MILL` | `MILL_BASE` | `HEAD_MILL` | `root:R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 607 | `SAFE_EXTRACT` | `L-SHHXHEL` | щхьэл | `MILL` | `PLANT_SMUT` | `HEAD_MILL` | `root:R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 608 | `SAFE_EXTRACT` | `L-SHCHHELYKUEE` | щхьэлыкъуэ | `SHALUSHKA` | `MILL` | `HEAD_MILL` | `root:R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 609 | `SAFE_EXTRACT` | `L-SHCHHELYKUEE` | щхьэлыкъуэ | `SHALUSHKA` | `MILL_BASE` | `HEAD_MILL` | `root:R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 610 | `SAFE_EXTRACT` | `L-SHCHHELYKUEE` | щхьэлыкъуэ | `SHALUSHKA` | `PLANT_SMUT` | `HEAD_MILL` | `root:R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 611 | `SAFE_EXTRACT` | `L-SHCHHELYKUEE` | щхьэлыкъуэ | `SHALUSHKA` | `MILL_WATER` | `HEAD_MILL` | `root:R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 612 | `SAFE_EXTRACT` | `L-KBD-05432` | щхьэлъащӀэ | `MILL_BASE` | `MILL` | `HEAD_MILL` | `root:R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 613 | `SAFE_EXTRACT` | `L-KBD-05432` | щхьэлъащӀэ | `MILL_BASE` | `SHALUSHKA` | `HEAD_MILL` | `root:R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 614 | `SAFE_EXTRACT` | `L-KBD-05432` | щхьэлъащӀэ | `MILL_BASE` | `PLANT_SMUT` | `HEAD_MILL` | `root:R-LHE,R-SHCHH,R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 615 | `SAFE_EXTRACT` | `L-KBD-05432` | щхьэлъащӀэ | `MILL_BASE` | `MILL_WATER` | `HEAD_MILL` | `root:R-LHE,R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 616 | `SAFE_EXTRACT` | `L-KBD-05433` | щхьэлъэфӀей | `PLANT_SMUT` | `MILL` | `HEAD_MILL` | `root:R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 617 | `SAFE_EXTRACT` | `L-KBD-05433` | щхьэлъэфӀей | `PLANT_SMUT` | `SHALUSHKA` | `HEAD_MILL` | `root:R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 618 | `SAFE_EXTRACT` | `L-KBD-05433` | щхьэлъэфӀей | `PLANT_SMUT` | `MILL_BASE` | `HEAD_MILL` | `root:R-LHE,R-SHCHH,R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 619 | `SAFE_EXTRACT` | `L-KBD-05433` | щхьэлъэфӀей | `PLANT_SMUT` | `MILL_WATER` | `HEAD_MILL` | `root:R-LHE,R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 620 | `SAFE_EXTRACT` | `L-KBD-05434` | щхьэлыпс | `MILL_WATER` | `SHALUSHKA` | `HEAD_MILL` | `root:R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 621 | `SAFE_EXTRACT` | `L-KBD-05434` | щхьэлыпс | `MILL_WATER` | `MILL_BASE` | `HEAD_MILL` | `root:R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 622 | `SAFE_EXTRACT` | `L-KBD-05434` | щхьэлыпс | `MILL_WATER` | `PLANT_SMUT` | `HEAD_MILL` | `root:R-SHHXHEL / wf:WF-SHHXHEL` | 4 koşul sağlandı (morfolojik türev/aile) |
| 624 | `SAFE_EXTRACT` | `L-SHCHYGHUE` | щыгъуэ | `MOURNING` | `SILK` | `TIME` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 627 | `SAFE_EXTRACT` | `L-VERIFIED-01561` | щылэ | `SILK` | `MOURNING` | `TIME` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 630 | `SAFE_EXTRACT` | `L-VERIFIED-01804` | щыгъуэн | `MOURNING` | `SILK` | `TIME` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 632 | `KEEP_EXCEPTION` | `L-SHCHYNE` | щынэ | `LAMB` | `CUB` | `ANIMAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 634 | `KEEP_EXCEPTION` | `L-SHCHYNE` | щынэ | `LAMB` | `DONKEY` | `ANIMAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 635 | `KEEP_EXCEPTION` | `L-SHCHYNE` | щынэ | `LAMB` | `SHEASS` | `ANIMAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 637 | `KEEP_EXCEPTION` | `L-SHCHYR` | щыр | `CUB` | `LAMB` | `ANIMAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 639 | `KEEP_EXCEPTION` | `L-SHCHYR` | щыр | `CUB` | `DONKEY` | `ANIMAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 640 | `KEEP_EXCEPTION` | `L-SHCHYR` | щыр | `CUB` | `SHEASS` | `ANIMAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 642 | `KEEP_EXCEPTION` | `L-VERIFIED-00044` | щыды | `DONKEY` | `LAMB` | `ANIMAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 643 | `KEEP_EXCEPTION` | `L-VERIFIED-00044` | щыды | `DONKEY` | `CUB` | `ANIMAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 646 | `KEEP_EXCEPTION` | `L-VERIFIED-01535` | щыдыбз | `SHEASS` | `LAMB` | `ANIMAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 647 | `KEEP_EXCEPTION` | `L-VERIFIED-01535` | щыдыбз | `SHEASS` | `CUB` | `ANIMAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 650 | `KEEP_EXCEPTION` | `L-VERIFIED-02481` | щыхьагъу | `PICKED_ON` | `LAMB` | `ANIMAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 651 | `KEEP_EXCEPTION` | `L-VERIFIED-02481` | щыхьагъу | `PICKED_ON` | `CUB` | `ANIMAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 653 | `KEEP_EXCEPTION` | `L-VERIFIED-02481` | щыхьагъу | `PICKED_ON` | `DONKEY` | `ANIMAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 654 | `KEEP_EXCEPTION` | `L-VERIFIED-02481` | щыхьагъу | `PICKED_ON` | `SHEASS` | `ANIMAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=ANIMAL) |
| 655 | `SAFE_EXTRACT` | `L-NESYN2` | нэсын | `ARRIVE_AT` | `UNTIL` | `LIMIT` | `root:R-NE,R-S / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 656 | `SAFE_EXTRACT` | `L-NESYN2` | нэсын | `ARRIVE_AT` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 657 | `SAFE_EXTRACT` | `L-NESYN2` | нэсын | `ARRIVE_AT` | `REAL` | `LIMIT` | `root:R-NE,R-S / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 658 | `SAFE_EXTRACT` | `L-NES` | нэс | `UNTIL` | `ARRIVE_AT` | `LIMIT` | `root:R-NE,R-S / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 659 | `SAFE_EXTRACT` | `L-NES` | нэс | `UNTIL` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 660 | `SAFE_EXTRACT` | `L-NES` | нэс | `UNTIL` | `REAL` | `LIMIT` | `root:R-NE,R-S / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 661 | `SAFE_EXTRACT` | `L-NES` | нэс | `UNTIL` | `TO_LIMIT` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 662 | `SAFE_EXTRACT` | `L-NES` | нэс | `UNTIL` | `EDGE` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 663 | `SAFE_EXTRACT` | `L-NESU` | нэсу | `PROPERLY` | `ARRIVE_AT` | `LIMIT` | `root:R-NE,R-S / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 664 | `SAFE_EXTRACT` | `L-NESU` | нэсу | `PROPERLY` | `UNTIL` | `LIMIT` | `root:R-NE,R-S / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 665 | `SAFE_EXTRACT` | `L-NESU` | нэсу | `PROPERLY` | `REAL` | `LIMIT` | `root:R-NE,R-S / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 666 | `SAFE_EXTRACT` | `L-NESU` | нэсу | `PROPERLY` | `TO_LIMIT` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 667 | `SAFE_EXTRACT` | `L-NESYXU` | нэсыху | `UNTIL` | `ARRIVE_AT` | `LIMIT` | `root:R-NE,R-S / wf:WF-S-VARMAK` | 4 koşul sağlandı (morfolojik türev/aile) |
| 668 | `SAFE_EXTRACT` | `L-NESYXU` | нэсыху | `UNTIL` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S` | 4 koşul sağlandı (morfolojik türev/aile) |
| 669 | `SAFE_EXTRACT` | `L-NESYXU` | нэсыху | `UNTIL` | `REAL` | `LIMIT` | `root:R-NE,R-S` | 4 koşul sağlandı (morfolojik türev/aile) |
| 670 | `SAFE_EXTRACT` | `L-NESYXU` | нэсыху | `UNTIL` | `EDGE` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 671 | `SAFE_EXTRACT` | `L-NESAUE` | нэсауэ | `REAL` | `ARRIVE_AT` | `LIMIT` | `root:R-NE,R-S / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 672 | `SAFE_EXTRACT` | `L-NESAUE` | нэсауэ | `REAL` | `UNTIL` | `LIMIT` | `root:R-NE,R-S / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 673 | `SAFE_EXTRACT` | `L-NESAUE` | нэсауэ | `REAL` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 674 | `SAFE_EXTRACT` | `L-NESAUE` | нэсауэ | `REAL` | `TO_LIMIT` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 675 | `SAFE_EXTRACT` | `L-NESYGH` | нэсыгъ | `TO_LIMIT` | `UNTIL` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 676 | `SAFE_EXTRACT` | `L-NESYGH` | нэсыгъ | `TO_LIMIT` | `PROPERLY` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 677 | `SAFE_EXTRACT` | `L-NESYGH` | нэсыгъ | `TO_LIMIT` | `REAL` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 678 | `SAFE_EXTRACT` | `L-NEZ` | нэз | `EDGE` | `ARRIVE_AT` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 679 | `SAFE_EXTRACT` | `L-NEZ` | нэз | `EDGE` | `UNTIL` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 680 | `SAFE_EXTRACT` | `L-NEZ` | нэз | `EDGE` | `PROPERLY` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 681 | `SAFE_EXTRACT` | `L-NEZ` | нэз | `EDGE` | `REAL` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 682 | `SAFE_EXTRACT` | `L-NEMYK` | нэмыкӀ | `OTHER` | `ARRIVE_AT` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 683 | `SAFE_EXTRACT` | `L-NEMYK` | нэмыкӀ | `OTHER` | `UNTIL` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 684 | `SAFE_EXTRACT` | `L-NEMYK` | нэмыкӀ | `OTHER` | `PROPERLY` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 685 | `SAFE_EXTRACT` | `L-NEMYK` | нэмыкӀ | `OTHER` | `REAL` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 686 | `SAFE_EXTRACT` | `L-NEMYK-EU` | нэмыкӀэу | `DIFFERENTLY` | `ARRIVE_AT` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 687 | `SAFE_EXTRACT` | `L-NEMYK-EU` | нэмыкӀэу | `DIFFERENTLY` | `UNTIL` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 688 | `SAFE_EXTRACT` | `L-NEMYK-EU` | нэмыкӀэу | `DIFFERENTLY` | `PROPERLY` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 689 | `SAFE_EXTRACT` | `L-NEMYK-EU` | нэмыкӀэу | `DIFFERENTLY` | `REAL` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 690 | `SAFE_EXTRACT` | `L-NEMYSHCH` | нэмыщӀ | `EXCEPT` | `ARRIVE_AT` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 691 | `SAFE_EXTRACT` | `L-NEMYSHCH` | нэмыщӀ | `EXCEPT` | `UNTIL` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 692 | `SAFE_EXTRACT` | `L-NEMYSHCH` | нэмыщӀ | `EXCEPT` | `PROPERLY` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 693 | `SAFE_EXTRACT` | `L-NEMYSHCH` | нэмыщӀ | `EXCEPT` | `REAL` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 694 | `SAFE_EXTRACT` | `L-NEMYK-XERI` | нэмыкӀхэри | `AND_OTHERS` | `ARRIVE_AT` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 695 | `SAFE_EXTRACT` | `L-NEMYK-XERI` | нэмыкӀхэри | `AND_OTHERS` | `UNTIL` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 696 | `SAFE_EXTRACT` | `L-NEMYK-XERI` | нэмыкӀхэри | `AND_OTHERS` | `PROPERLY` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 697 | `SAFE_EXTRACT` | `L-NEMYK-XERI` | нэмыкӀхэри | `AND_OTHERS` | `REAL` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 698 | `SAFE_EXTRACT` | `L-NESYXUK-E` | нэсыхукӀэ | `UNTIL` | `ARRIVE_AT` | `LIMIT` | `root:R-NE,R-S / wf:WF-S-VARMAK` | 4 koşul sağlandı (morfolojik türev/aile) |
| 699 | `SAFE_EXTRACT` | `L-NESYXUK-E` | нэсыхукӀэ | `UNTIL` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S` | 4 koşul sağlandı (morfolojik türev/aile) |
| 700 | `SAFE_EXTRACT` | `L-NESYXUK-E` | нэсыхукӀэ | `UNTIL` | `REAL` | `LIMIT` | `root:R-NE,R-S` | 4 koşul sağlandı (morfolojik türev/aile) |
| 701 | `SAFE_EXTRACT` | `L-NESYXUK-E` | нэсыхукӀэ | `UNTIL` | `TO_LIMIT` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 702 | `SAFE_EXTRACT` | `L-NESYXUK-E` | нэсыхукӀэ | `UNTIL` | `EDGE` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 703 | `SAFE_EXTRACT` | `L-VERIFIED-00552` | нэсы | `UNTIL` | `ARRIVE_AT` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 704 | `SAFE_EXTRACT` | `L-VERIFIED-00552` | нэсы | `UNTIL` | `PROPERLY` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 705 | `SAFE_EXTRACT` | `L-VERIFIED-00552` | нэсы | `UNTIL` | `REAL` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 706 | `SAFE_EXTRACT` | `L-VERIFIED-00552` | нэсы | `UNTIL` | `TO_LIMIT` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 707 | `SAFE_EXTRACT` | `L-VERIFIED-00552` | нэсы | `UNTIL` | `EDGE` | `LIMIT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 708 | `SAFE_EXTRACT` | `L-KBD-03676` | нэӀусын | `REACH` | `UNTIL` | `LIMIT` | `root:R-NE,R-S / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 709 | `SAFE_EXTRACT` | `L-KBD-03676` | нэӀусын | `REACH` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 710 | `SAFE_EXTRACT` | `L-KBD-03676` | нэӀусын | `REACH` | `REAL` | `LIMIT` | `root:R-NE,R-S / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 711 | `SAFE_EXTRACT` | `L-KBD-03677` | нэӀэбэсын | `REACH` | `UNTIL` | `LIMIT` | `root:R-NE,R-S / wf:WF-S-VARMAK` | 4 koşul sağlandı (morfolojik türev/aile) |
| 712 | `SAFE_EXTRACT` | `L-KBD-03677` | нэӀэбэсын | `REACH` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S` | 4 koşul sağlandı (morfolojik türev/aile) |
| 713 | `SAFE_EXTRACT` | `L-KBD-03677` | нэӀэбэсын | `REACH` | `REAL` | `LIMIT` | `root:R-NE,R-S` | 4 koşul sağlandı (morfolojik türev/aile) |
| 714 | `SAFE_EXTRACT` | `L-KBD-03706` | нэмыщӀ-ӀэмыщӀу | `UNEXPECTEDLY` | `ARRIVE_AT` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 715 | `SAFE_EXTRACT` | `L-KBD-03706` | нэмыщӀ-ӀэмыщӀу | `UNEXPECTEDLY` | `UNTIL` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 716 | `SAFE_EXTRACT` | `L-KBD-03706` | нэмыщӀ-ӀэмыщӀу | `UNEXPECTEDLY` | `PROPERLY` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 717 | `SAFE_EXTRACT` | `L-KBD-03706` | нэмыщӀ-ӀэмыщӀу | `UNEXPECTEDLY` | `REAL` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 718 | `SAFE_EXTRACT` | `L-KBD-03707` | нэмыщӀауэ | `EXCEPT` | `ARRIVE_AT` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 719 | `SAFE_EXTRACT` | `L-KBD-03707` | нэмыщӀауэ | `EXCEPT` | `UNTIL` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 720 | `SAFE_EXTRACT` | `L-KBD-03707` | нэмыщӀауэ | `EXCEPT` | `PROPERLY` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 721 | `SAFE_EXTRACT` | `L-KBD-03707` | нэмыщӀауэ | `EXCEPT` | `REAL` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 722 | `SAFE_EXTRACT` | `L-KBD-03708` | нэмыщӀыжкӀэ | `EXCEPT` | `ARRIVE_AT` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 723 | `SAFE_EXTRACT` | `L-KBD-03708` | нэмыщӀыжкӀэ | `EXCEPT` | `UNTIL` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 724 | `SAFE_EXTRACT` | `L-KBD-03708` | нэмыщӀыжкӀэ | `EXCEPT` | `PROPERLY` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 725 | `SAFE_EXTRACT` | `L-KBD-03708` | нэмыщӀыжкӀэ | `EXCEPT` | `REAL` | `LIMIT` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 726 | `SAFE_EXTRACT` | `L-KBD-03717` | нэскӀэ | `APPROXIMATELY` | `ARRIVE_AT` | `LIMIT` | `root:R-NE,R-S / wf:WF-S-VARMAK` | 4 koşul sağlandı (morfolojik türev/aile) |
| 727 | `SAFE_EXTRACT` | `L-KBD-03717` | нэскӀэ | `APPROXIMATELY` | `UNTIL` | `LIMIT` | `root:R-NE,R-S / wf:WF-S-VARMAK` | 4 koşul sağlandı (morfolojik türev/aile) |
| 728 | `SAFE_EXTRACT` | `L-KBD-03717` | нэскӀэ | `APPROXIMATELY` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S` | 4 koşul sağlandı (morfolojik türev/aile) |
| 729 | `SAFE_EXTRACT` | `L-KBD-03717` | нэскӀэ | `APPROXIMATELY` | `REAL` | `LIMIT` | `root:R-NE,R-S` | 4 koşul sağlandı (morfolojik türev/aile) |
| 730 | `SAFE_EXTRACT` | `L-KBD-03718` | нэсыжын | `REACH` | `UNTIL` | `LIMIT` | `root:R-NE,R-S / wf:WF-S-VARMAK` | 4 koşul sağlandı (morfolojik türev/aile) |
| 731 | `SAFE_EXTRACT` | `L-KBD-03718` | нэсыжын | `REACH` | `PROPERLY` | `LIMIT` | `root:R-NE,R-S` | 4 koşul sağlandı (morfolojik türev/aile) |
| 732 | `SAFE_EXTRACT` | `L-KBD-03718` | нэсыжын | `REACH` | `REAL` | `LIMIT` | `root:R-NE,R-S` | 4 koşul sağlandı (morfolojik türev/aile) |
| 733 | `SAFE_EXTRACT` | `L-NEKHYZH` | нэхъыжь | `AGE` | `HONORARY_GLASS` | `AGE` | `root:R-NEX,R-ZH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 734 | `KEEP_EXCEPTION` | `L-NEKHYZHXER` | нэхъыжьхэр | `AGE` | `HONORARY_GLASS` | `AGE` | `c-root:R-NEX,R-ZH` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 735 | `SAFE_EXTRACT` | `L-KBD-03735` | нэхъыжьыбжьэ | `HONORARY_GLASS` | `AGE` | `AGE` | `root:R-NEX,R-ZH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 737 | `KEEP_EXCEPTION` | `L-VERIFIED-02714` | губгъу | `FIELD` | `FALLOW_LAND` | `FIELD` | `c-root:R-V` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 738 | `SAFE_EXTRACT` | `L-VERIFIED-02714` | губгъу | `FIELD` | `FIELD_CENTER` | `FIELD` | `root:R-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 739 | `SAFE_EXTRACT` | `L-GUBGHUE-SHKHUE` | губгъуэшхуэ | `FIELD` | `STEPPE` | `FIELD` | `root:R-GUBGHWE / wf:WF-GUBGHWE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 740 | `KEEP_EXCEPTION` | `L-GUBGHUE-SHKHUE` | губгъуэшхуэ | `FIELD` | `FALLOW_LAND` | `FIELD` | `c-root:R-V` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 741 | `KEEP_EXCEPTION` | `L-BZHE-2` | бжэ | `DOOR` | `DOOR_FRAME` | `DOOR_PART` | `root:R-BZHE,R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=DOOR_PART) |
| 742 | `KEEP_EXCEPTION` | `L-BZHE-2` | бжэ | `DOOR` | `DOORSTEP` | `DOOR_PART` | `root:R-BZHE` | PART_OF_SEMANTIC(via=DOOR_PART) |
| 743 | `KEEP_EXCEPTION` | `L-BZHEGHU` | бжэгъу | `DOOR_FRAME` | `DOOR` | `DOOR_PART` | `root:R-SHHYE / wf:WF-SHHA` | PART_OF_SEMANTIC(via=DOOR_PART) |
| 744 | `KEEP_EXCEPTION` | `L-BZHEGHU` | бжэгъу | `DOOR_FRAME` | `DOORSTEP` | `DOOR_PART` | `c-root:R-BZHE` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor); PART_OF_SEMANTIC(via=DOOR_PART) |
| 745 | `SAFE_EXTRACT` | `L-SHCHYGHUPSHCHEN` | щыгъупщэн | `FORGET` | `KNOWLEDGE` | `MIND` | `root:R-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 746 | `SAFE_EXTRACT` | `L-SHCHYGHUPSHCHEN` | щыгъупщэн | `FORGET` | `CONFUSE` | `MIND` | `root:R-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 747 | `KEEP_EXCEPTION` | `L-SHCHYGHUPSHCHEZHYN` | щыгъупщэжын | `FORGET` | `KNOWLEDGE` | `MIND` | `c-root:R-SHCH` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 748 | `KEEP_EXCEPTION` | `L-SHCHYGHUPSHCHEZHYN` | щыгъупщэжын | `FORGET` | `CONFUSE` | `MIND` | `c-root:R-SHCH` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 749 | `SAFE_EXTRACT` | `L-SHCHYGHUEZEN` | щыгъуэзэн | `KNOWLEDGE` | `FORGET` | `MIND` | `root:R-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 750 | `SAFE_EXTRACT` | `L-SHCHYGHUEZEN` | щыгъуэзэн | `KNOWLEDGE` | `CONFUSE` | `MIND` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 751 | `KEEP_EXCEPTION` | `L-VERIFIED-02669` | щыгъупшэжьын | `FORGET` | `KNOWLEDGE` | `MIND` | `c-root:R-SHCH` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 752 | `KEEP_EXCEPTION` | `L-VERIFIED-02669` | щыгъупшэжьын | `FORGET` | `CONFUSE` | `MIND` | `c-root:R-SHCH` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 753 | `SAFE_EXTRACT` | `L-SHCHHEUZ` | щхьэуз | `HEADACHE` | `ANNOYING` | `HEAD_PAIN` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 754 | `SAFE_EXTRACT` | `L-MAXUEBG` | махуэбг | `NOON` | `THURSDAY` | `DAY_PART` | `root:R-MAKHUE / wf:WF-MAXWA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 755 | `SAFE_EXTRACT` | `L-MAXUEKU` | махуэку | `THURSDAY` | `NOON` | `DAY_PART` | `root:R-MAKHUE / wf:WF-MAXWA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 756 | `SAFE_EXTRACT` | `L-VERIFIED-02199` | пэжыныгъэ | `TRUTH` | `VALID` | `TRUTH_QUALITY` | `root:R-PEZH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 757 | `SAFE_EXTRACT` | `L-AUTO-01544` | пэж дыду щыӀэ | `VALID` | `TRUTH` | `TRUTH_QUALITY` | `root:R-PEZH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 758 | `SAFE_EXTRACT` | `L-AUTO-01544` | пэж дыду щыӀэ | `VALID` | `LOYALTY` | `TRUTH_QUALITY` | `root:R-PEZH / wf:WF-PEZH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 759 | `KEEP_EXCEPTION` | `L-WIKT-KBD-28403` | пэжагъ | `LOYALTY` | `TRUTH` | `TRUTH_QUALITY` | `root:R-PEZH` | IS_A_GLOSS(gloss_hyponym('sadakat, bağlılık, doğruluk' is_a 'doğruluk')) |
| 760 | `SAFE_EXTRACT` | `L-WIKT-KBD-28403` | пэжагъ | `LOYALTY` | `VALID` | `TRUTH_QUALITY` | `root:R-PEZH / wf:WF-PEZH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 761 | `SAFE_EXTRACT` | `L-NEKH` | нэхъ | `MORE` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 762 | `SAFE_EXTRACT` | `L-NEKH` | нэхъ | `MORE` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 763 | `SAFE_EXTRACT` | `L-NEKH` | нэхъ | `MORE` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 764 | `SAFE_EXTRACT` | `L-NEKH` | нэхъ | `MORE` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 765 | `SAFE_EXTRACT` | `L-NEKHRE` | нэхърэ | `COMPARISON` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 766 | `SAFE_EXTRACT` | `L-NEKHRE` | нэхърэ | `COMPARISON` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 767 | `SAFE_EXTRACT` | `L-NEKHRE` | нэхърэ | `COMPARISON` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 768 | `SAFE_EXTRACT` | `L-NEKHRE` | нэхърэ | `COMPARISON` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 769 | `SAFE_EXTRACT` | `L-NEKHRE` | нэхърэ | `COMPARISON` | `MOSTLY` | `COMPARISON` | `root:R-NE,R-NEX` | 4 koşul sağlandı (morfolojik türev/aile) |
| 770 | `SAFE_EXTRACT` | `L-NEKHYBE` | нэхъыбэ | `MAJORITY` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 771 | `SAFE_EXTRACT` | `L-NEKHYBE` | нэхъыбэ | `MAJORITY` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 772 | `SAFE_EXTRACT` | `L-NEKHYBE` | нэхъыбэ | `MAJORITY` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 773 | `SAFE_EXTRACT` | `L-NEUZHYM` | нэужым | `COMPARISON` | `MORE` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 774 | `SAFE_EXTRACT` | `L-NEUZHYM` | нэужым | `COMPARISON` | `MAJORITY` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 775 | `SAFE_EXTRACT` | `L-NEUZHYM` | нэужым | `COMPARISON` | `MAINLY` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 776 | `SAFE_EXTRACT` | `L-NEUZHYM` | нэужым | `COMPARISON` | `PRIMARY` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 777 | `SAFE_EXTRACT` | `L-NEUZHYM` | нэужым | `COMPARISON` | `MOSTLY` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 778 | `SAFE_EXTRACT` | `L-NEKHYBEU` | нэхъыбэу | `MAINLY` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 779 | `SAFE_EXTRACT` | `L-NEKHYBEU` | нэхъыбэу | `MAINLY` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 780 | `SAFE_EXTRACT` | `L-NEKHYBEU` | нэхъыбэу | `MAINLY` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 781 | `SAFE_EXTRACT` | `L-NEKHYSHCHHE` | нэхъыщхьэ | `PRIMARY` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 782 | `SAFE_EXTRACT` | `L-NEKHYSHCHHE` | нэхъыщхьэ | `PRIMARY` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 783 | `SAFE_EXTRACT` | `L-NEKHYSHCHHE` | нэхъыщхьэ | `PRIMARY` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 784 | `SAFE_EXTRACT` | `L-NEKHYSHCHHE` | нэхъыщхьэ | `PRIMARY` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 785 | `SAFE_EXTRACT` | `L-NEKHRI` | нэхъри | `COMPARISON` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | 4 koşul sağlandı (morfolojik türev/aile) |
| 786 | `SAFE_EXTRACT` | `L-NEKHRI` | нэхъри | `COMPARISON` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 787 | `SAFE_EXTRACT` | `L-NEKHRI` | нэхъри | `COMPARISON` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX` | 4 koşul sağlandı (morfolojik türev/aile) |
| 788 | `SAFE_EXTRACT` | `L-NEKHRI` | нэхъри | `COMPARISON` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX` | 4 koşul sağlandı (morfolojik türev/aile) |
| 789 | `SAFE_EXTRACT` | `L-NEKHRI` | нэхъри | `COMPARISON` | `MOSTLY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 790 | `SAFE_EXTRACT` | `L-NEKHYBEM` | нэхъыбэм | `MOSTLY` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | 4 koşul sağlandı (morfolojik türev/aile) |
| 791 | `SAFE_EXTRACT` | `L-NEKHYBEM` | нэхъыбэм | `MOSTLY` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 792 | `SAFE_EXTRACT` | `L-NEKHYSHCHHER` | нэхъыщхьэр | `PRIORITY` | `MORE` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 793 | `SAFE_EXTRACT` | `L-NEKHYSHCHHER` | нэхъыщхьэр | `PRIORITY` | `COMPARISON` | `COMPARISON` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 794 | `SAFE_EXTRACT` | `L-NEKHYSHCHHER` | нэхъыщхьэр | `PRIORITY` | `MAJORITY` | `COMPARISON` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 795 | `SAFE_EXTRACT` | `L-NEKHYSHCHHER` | нэхъыщхьэр | `PRIORITY` | `MAINLY` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 796 | `SAFE_EXTRACT` | `L-NEKHYBERE` | нэхъыбэрэ | `OFTEN` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | 4 koşul sağlandı (morfolojik türev/aile) |
| 797 | `SAFE_EXTRACT` | `L-NEKHYBERE` | нэхъыбэрэ | `OFTEN` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 798 | `SAFE_EXTRACT` | `L-NEKHYBERE` | нэхъыбэрэ | `OFTEN` | `MAJORITY` | `COMPARISON` | `root:R-B,R-NE,R-NEX / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 799 | `SAFE_EXTRACT` | `L-NEKHYBERE` | нэхъыбэрэ | `OFTEN` | `MAINLY` | `COMPARISON` | `root:R-B,R-NE,R-NEX` | 4 koşul sağlandı (morfolojik türev/aile) |
| 800 | `KEEP_EXCEPTION` | `L-NEKHAPEM` | нэхъапэм | `BEFORE` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | IS_A_GLOSS(gloss_hyponym('önceleri, daha önce' is_a 'daha')) |
| 801 | `KEEP_EXCEPTION` | `L-NEKHAPEM` | нэхъапэм | `BEFORE` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX,R-P,R-YA / wf:WF-NE-DIGER` | IS_A_GLOSS(gloss_hyponym('önceleri, daha önce' is_a 'daha')) |
| 802 | `SAFE_EXTRACT` | `L-NEKHAPEM` | нэхъапэм | `BEFORE` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 803 | `SAFE_EXTRACT` | `L-NEKHAPEM` | нэхъапэм | `BEFORE` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX` | 4 koşul sağlandı (morfolojik türev/aile) |
| 804 | `SAFE_EXTRACT` | `L-NEUZH-ADY` | нэуж | `AFTER` | `MORE` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 805 | `SAFE_EXTRACT` | `L-NEUZH-ADY` | нэуж | `AFTER` | `COMPARISON` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 806 | `SAFE_EXTRACT` | `L-NEUZH-ADY` | нэуж | `AFTER` | `MAJORITY` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 807 | `SAFE_EXTRACT` | `L-NEUZH-ADY` | нэуж | `AFTER` | `MAINLY` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 808 | `SAFE_EXTRACT` | `L-NEKHAPE` | нэхъапэ | `COMPARISON` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 809 | `SAFE_EXTRACT` | `L-NEKHAPE` | нэхъапэ | `COMPARISON` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 810 | `SAFE_EXTRACT` | `L-NEKHAPE` | нэхъапэ | `COMPARISON` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 811 | `SAFE_EXTRACT` | `L-NEKHAPE` | нэхъапэ | `COMPARISON` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 812 | `SAFE_EXTRACT` | `L-NEKHAPE` | нэхъапэ | `COMPARISON` | `MOSTLY` | `COMPARISON` | `root:R-NE,R-NEX` | 4 koşul sağlandı (morfolojik türev/aile) |
| 813 | `SAFE_EXTRACT` | `L-NEKHEY` | нэхъей | `COMPARISON` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 814 | `SAFE_EXTRACT` | `L-NEKHEY` | нэхъей | `COMPARISON` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 815 | `SAFE_EXTRACT` | `L-NEKHEY` | нэхъей | `COMPARISON` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 816 | `SAFE_EXTRACT` | `L-NEKHEY` | нэхъей | `COMPARISON` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 817 | `SAFE_EXTRACT` | `L-NEKHEY` | нэхъей | `COMPARISON` | `MOSTLY` | `COMPARISON` | `root:R-NE,R-NEX` | 4 koşul sağlandı (morfolojik türev/aile) |
| 818 | `SAFE_EXTRACT` | `L-NEKHYBER` | нэхъыбэр | `MAJORITY` | `MORE` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 819 | `SAFE_EXTRACT` | `L-NEKHYBER` | нэхъыбэр | `MAJORITY` | `COMPARISON` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 820 | `SAFE_EXTRACT` | `L-NEKHYBER` | нэхъыбэр | `MAJORITY` | `MAINLY` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 821 | `SAFE_EXTRACT` | `L-NEKHYBER` | нэхъыбэр | `MAJORITY` | `PRIMARY` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 822 | `SAFE_EXTRACT` | `L-NEKHYSHCHHEU` | нэхъыщхьэу | `MAIN` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 823 | `SAFE_EXTRACT` | `L-NEKHYSHCHHEU` | нэхъыщхьэу | `MAIN` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 824 | `SAFE_EXTRACT` | `L-NEKHYSHCHHEU` | нэхъыщхьэу | `MAIN` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 825 | `SAFE_EXTRACT` | `L-NEKHUEINSHEU` | нэхъуеиншэу | `COMPARISON` | `MORE` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 826 | `SAFE_EXTRACT` | `L-NEKHUEINSHEU` | нэхъуеиншэу | `COMPARISON` | `MAJORITY` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 827 | `SAFE_EXTRACT` | `L-NEKHUEINSHEU` | нэхъуеиншэу | `COMPARISON` | `MAINLY` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 828 | `SAFE_EXTRACT` | `L-NEKHUEINSHEU` | нэхъуеиншэу | `COMPARISON` | `PRIMARY` | `COMPARISON` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 829 | `SAFE_EXTRACT` | `L-NEKHUEINSHEU` | нэхъуеиншэу | `COMPARISON` | `MOSTLY` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 830 | `SAFE_EXTRACT` | `L-NEHESYN` | нэхьэсын | `REACH` | `MORE` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 831 | `SAFE_EXTRACT` | `L-NEHESYN` | нэхьэсын | `REACH` | `COMPARISON` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 832 | `SAFE_EXTRACT` | `L-NEHESYN` | нэхьэсын | `REACH` | `MAJORITY` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 833 | `SAFE_EXTRACT` | `L-NEHESYN` | нэхьэсын | `REACH` | `MAINLY` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 834 | `SAFE_EXTRACT` | `L-VERIFIED-01444` | нэхъоинчъэ | `SHAMELESS` | `MORE` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 835 | `SAFE_EXTRACT` | `L-VERIFIED-01444` | нэхъоинчъэ | `SHAMELESS` | `COMPARISON` | `COMPARISON` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 836 | `SAFE_EXTRACT` | `L-VERIFIED-01444` | нэхъоинчъэ | `SHAMELESS` | `MAJORITY` | `COMPARISON` | `root:R-NE / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 837 | `SAFE_EXTRACT` | `L-VERIFIED-01444` | нэхъоинчъэ | `SHAMELESS` | `MAINLY` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 838 | `KEEP_EXCEPTION` | `L-VERIFIED-02045` | нэхъыбэж | `EVEN_MORE` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | IS_A_GLOSS(gloss_hyponym('daha da fazla' is_a 'daha')) |
| 839 | `KEEP_EXCEPTION` | `L-VERIFIED-02045` | нэхъыбэж | `EVEN_MORE` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE-DIGER` | IS_A_GLOSS(gloss_hyponym('daha da fazla' is_a 'daha')) |
| 840 | `SAFE_EXTRACT` | `L-VERIFIED-02045` | нэхъыбэж | `EVEN_MORE` | `MAJORITY` | `COMPARISON` | `root:R-B,R-NE,R-NEX / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 841 | `SAFE_EXTRACT` | `L-VERIFIED-02045` | нэхъыбэж | `EVEN_MORE` | `MAINLY` | `COMPARISON` | `root:R-B,R-NE,R-NEX` | 4 koşul sağlandı (morfolojik türev/aile) |
| 842 | `SAFE_EXTRACT` | `L-KBD-03729` | нэхъеиж | `WORST` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | 4 koşul sağlandı (morfolojik türev/aile) |
| 843 | `SAFE_EXTRACT` | `L-KBD-03729` | нэхъеиж | `WORST` | `COMPARISON` | `COMPARISON` | `root:R-EY_2,R-NE,R-NEX / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 844 | `SAFE_EXTRACT` | `L-KBD-03729` | нэхъеиж | `WORST` | `MAJORITY` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 845 | `SAFE_EXTRACT` | `L-KBD-03729` | нэхъеиж | `WORST` | `MAINLY` | `COMPARISON` | `root:R-NE,R-NEX` | 4 koşul sağlandı (morfolojik türev/aile) |
| 846 | `SAFE_EXTRACT` | `L-KBD-03732` | нэхъуеиншагъэ | `GREEDINESS` | `MORE` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 847 | `SAFE_EXTRACT` | `L-KBD-03732` | нэхъуеиншагъэ | `GREEDINESS` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEXUEY` | 4 koşul sağlandı (morfolojik türev/aile) |
| 848 | `SAFE_EXTRACT` | `L-KBD-03732` | нэхъуеиншагъэ | `GREEDINESS` | `MAJORITY` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 849 | `SAFE_EXTRACT` | `L-KBD-03732` | нэхъуеиншагъэ | `GREEDINESS` | `MAINLY` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 850 | `SAFE_EXTRACT` | `L-KBD-03733` | нэхъуей | `SELF_CONTROL` | `MORE` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 851 | `SAFE_EXTRACT` | `L-KBD-03733` | нэхъуей | `SELF_CONTROL` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEXUEY` | 4 koşul sağlandı (morfolojik türev/aile) |
| 852 | `SAFE_EXTRACT` | `L-KBD-03733` | нэхъуей | `SELF_CONTROL` | `MAJORITY` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 853 | `SAFE_EXTRACT` | `L-KBD-03733` | нэхъуей | `SELF_CONTROL` | `MAINLY` | `COMPARISON` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 854 | `SAFE_EXTRACT` | `L-KBD-03734` | нэхъыбапӀэ | `MAJORITY` | `MORE` | `COMPARISON` | `root:R-NE,R-NEX` | 4 koşul sağlandı (morfolojik türev/aile) |
| 855 | `SAFE_EXTRACT` | `L-KBD-03734` | нэхъыбапӀэ | `MAJORITY` | `COMPARISON` | `COMPARISON` | `root:R-NE,R-NEX / wf:WF-NE-DIGER` | 4 koşul sağlandı (morfolojik türev/aile) |
| 856 | `SAFE_EXTRACT` | `L-KBD-03734` | нэхъыбапӀэ | `MAJORITY` | `PRIMARY` | `COMPARISON` | `root:R-NE,R-NEX` | 4 koşul sağlandı (morfolojik türev/aile) |
| 857 | `SAFE_EXTRACT` | `L-SHKHEN` | шхэн | `EAT` | `FUSSY_FOOD` | `EAT_ACTION` | `root:R-SHKH / wf:WF-SHKHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 858 | `SAFE_EXTRACT` | `L-SHXE` | шхэ | `FUSSY_FOOD` | `EAT` | `EAT_ACTION` | `root:R-SHKH / wf:WF-SHKHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 859 | `KEEP_EXCEPTION` | `L-GUER` | гуэр | `SOMEBODY` | `SOME_CERTAIN` | `INDEFINITE` | `c-root:R-GU / c-wf:WF-BORROWING` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 860 | `SAFE_EXTRACT` | `L-GUERXER` | гуэрхэр | `SOME_CERTAIN` | `SOMEBODY` | `INDEFINITE` | `root:R-GU / wf:WF-BORROWING` | 4 koşul sağlandı (morfolojik türev/aile) |
| 861 | `SAFE_EXTRACT` | `L-SHCHYSHCH` | щыщ | `PART` | `STRANGER` | `RELATION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 862 | `KEEP_EXCEPTION` | `L-SHCHYSHCH` | щыщ | `PART` | `ENEMY` | `RELATION` | `c-root:R-GU,R-ZH` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 863 | `SAFE_EXTRACT` | `L-SHCHYMYSHCH` | щымыщ | `STRANGER` | `PART` | `RELATION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 865 | `KEEP_EXCEPTION` | `L-SHCHYGHYN` | щыгъын | `CLOTHING` | `THROW` | `CLOTHES` | `c-wf:WF-FIY,WF-LHH` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor); IS_A_DOMAIN(via=CLOTHES) |
| 866 | `KEEP_EXCEPTION` | `L-SHCHYGHYN` | щыгъын | `CLOTHING` | `WEAR_CLOTHES` | `CLOTHES` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=CLOTHES) |
| 867 | `KEEP_EXCEPTION` | `L-SHCHYGHYNYZH` | щыгъыныжь | `OLD_CLOTHES` | `CLOTHING` | `CLOTHES` | `root:R-GH,R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=CLOTHES) |
| 869 | `KEEP_EXCEPTION` | `L-SHCHYGHYNYZH` | щыгъыныжь | `OLD_CLOTHES` | `WEAR_CLOTHES` | `CLOTHES` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=CLOTHES) |
| 870 | `KEEP_EXCEPTION` | `L-VERIFIED-00039` | щылъэн | `WEAR_CLOTHES` | `CLOTHING` | `CLOTHES` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=CLOTHES) |
| 871 | `KEEP_EXCEPTION` | `L-VERIFIED-00039` | щылъэн | `WEAR_CLOTHES` | `OLD_CLOTHES` | `CLOTHES` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=CLOTHES) |
| 872 | `KEEP_EXCEPTION` | `L-VERIFIED-00039` | щылъэн | `WEAR_CLOTHES` | `THROW` | `CLOTHES` | `c-root:R-LHH / c-wf:WF-LHH` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor); IS_A_DOMAIN(via=CLOTHES) |
| 873 | `SAFE_EXTRACT` | `L-PEZHU` | пэжу | `TRULY` | `CLEARLY_PLAIN` | `TRUTH_ADV` | `root:R-PEZH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 874 | `KEEP_EXCEPTION` | `L-AUTO-01547` | пэжым ухуейм | `ACTUALLY` | `TRULY` | `TRUTH_ADV` | `root:R-PEZH` | IS_A_GLOSS(gloss_hyponym('aslında, doğrusu' is_a 'doğrusu')) |
| 875 | `SAFE_EXTRACT` | `L-AUTO-01547` | пэжым ухуейм | `ACTUALLY` | `CLEARLY_PLAIN` | `TRUTH_ADV` | `root:R-PEZH / wf:WF-PEZH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 877 | `SAFE_EXTRACT` | `L-PEZHYGHE` | пэжыгъэ | `TRUTH` | `TRUTHFUL` | `HONESTY` | `root:R-PEZH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 879 | `SAFE_EXTRACT` | `L-SHCHHEZH` | щхьэж | `EVERY` | `SEPARATE` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 880 | `SAFE_EXTRACT` | `L-SHCHHEZH` | щхьэж | `EVERY` | `SEPARATELY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 881 | `SAFE_EXTRACT` | `L-SHCHHEZH` | щхьэж | `EVERY` | `HARD` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 882 | `SAFE_EXTRACT` | `L-SHCHHEZH` | щхьэж | `EVERY` | `ISOLATION` | `HEAD_SELF` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 883 | `SAFE_EXTRACT` | `L-SHCHHEXUE` | щхьэхуэ | `SEPARATE` | `EVERY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 884 | `SAFE_EXTRACT` | `L-SHCHHEXUE` | щхьэхуэ | `SEPARATE` | `HARD` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 885 | `SAFE_EXTRACT` | `L-SHCHHEXUE` | щхьэхуэ | `SEPARATE` | `ISOLATION` | `HEAD_SELF` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 886 | `SAFE_EXTRACT` | `L-SHCHHEXUEU` | щхьэхуэу | `SEPARATELY` | `EVERY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 887 | `SAFE_EXTRACT` | `L-SHCHHEXUEU` | щхьэхуэу | `SEPARATELY` | `HARD` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 888 | `SAFE_EXTRACT` | `L-SHCHHEXUEU` | щхьэхуэу | `SEPARATELY` | `ISOLATION` | `HEAD_SELF` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 889 | `SAFE_EXTRACT` | `L-SHCHHEXUEU` | щхьэхуэу | `SEPARATELY` | `FREELANCER` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 890 | `SAFE_EXTRACT` | `L-SHCHHEXUESHCHE` | щхьэхуещэ | `HARD` | `EVERY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 891 | `SAFE_EXTRACT` | `L-SHCHHEXUESHCHE` | щхьэхуещэ | `HARD` | `SEPARATE` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 892 | `SAFE_EXTRACT` | `L-SHCHHEXUESHCHE` | щхьэхуещэ | `HARD` | `SEPARATELY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 893 | `SAFE_EXTRACT` | `L-SHCHHEXUESHCHE` | щхьэхуещэ | `HARD` | `ISOLATION` | `HEAD_SELF` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 894 | `SAFE_EXTRACT` | `L-SHCHHEXUE-SHCHHEXUEU` | щхьэхуэ-щхьэхуэу | `SEPARATELY` | `EVERY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 895 | `SAFE_EXTRACT` | `L-SHCHHEXUE-SHCHHEXUEU` | щхьэхуэ-щхьэхуэу | `SEPARATELY` | `HARD` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 896 | `SAFE_EXTRACT` | `L-SHCHHEXUE-SHCHHEXUEU` | щхьэхуэ-щхьэхуэу | `SEPARATELY` | `ISOLATION` | `HEAD_SELF` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 897 | `SAFE_EXTRACT` | `L-SHCHHEXUE-SHCHHEXUEU` | щхьэхуэ-щхьэхуэу | `SEPARATELY` | `FREELANCER` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 898 | `SAFE_EXTRACT` | `L-VERIFIED-01690` | щхьэхуэныгъэ | `ISOLATION` | `EVERY` | `HEAD_SELF` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 899 | `SAFE_EXTRACT` | `L-VERIFIED-01690` | щхьэхуэныгъэ | `ISOLATION` | `SEPARATE` | `HEAD_SELF` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 900 | `SAFE_EXTRACT` | `L-VERIFIED-01690` | щхьэхуэныгъэ | `ISOLATION` | `HARD` | `HEAD_SELF` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 901 | `SAFE_EXTRACT` | `L-VERIFIED-01848` | щхьэхуэлажьэ | `FREELANCER` | `EVERY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 902 | `SAFE_EXTRACT` | `L-VERIFIED-01848` | щхьэхуэлажьэ | `FREELANCER` | `SEPARATE` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 903 | `SAFE_EXTRACT` | `L-VERIFIED-01848` | щхьэхуэлажьэ | `FREELANCER` | `SEPARATELY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 904 | `SAFE_EXTRACT` | `L-VERIFIED-01848` | щхьэхуэлажьэ | `FREELANCER` | `HARD` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 905 | `SAFE_EXTRACT` | `L-KBD-05468` | щхьэхуэпӀу | `INDEPENDENTLY` | `EVERY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 906 | `SAFE_EXTRACT` | `L-KBD-05468` | щхьэхуэпӀу | `INDEPENDENTLY` | `SEPARATE` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 907 | `SAFE_EXTRACT` | `L-KBD-05468` | щхьэхуэпӀу | `INDEPENDENTLY` | `SEPARATELY` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 908 | `SAFE_EXTRACT` | `L-KBD-05468` | щхьэхуэпӀу | `INDEPENDENTLY` | `HARD` | `HEAD_SELF` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 909 | `SAFE_EXTRACT` | `L-SHCHYSE` | щысэ | `EXAMPLE` | `EXPERIENCED` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 910 | `SAFE_EXTRACT` | `L-SHCHYSE` | щысэ | `EXAMPLE` | `FAMILIAR` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 911 | `SAFE_EXTRACT` | `L-SHCHYSE` | щысэ | `EXAMPLE` | `UNINFORMED` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 912 | `SAFE_EXTRACT` | `L-SHCHYSE` | щысэ | `EXAMPLE` | `MAKE` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 913 | `SAFE_EXTRACT` | `L-SHCHYGHUAZE` | щыгъуазэ | `EXPERIENCED` | `EXAMPLE` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 914 | `SAFE_EXTRACT` | `L-SHCHYGHUAZE` | щыгъуазэ | `EXPERIENCED` | `FAMILIAR` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 915 | `SAFE_EXTRACT` | `L-SHCHYGHUAZE` | щыгъуазэ | `EXPERIENCED` | `UNINFORMED` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 916 | `SAFE_EXTRACT` | `L-SHCHYGHUAZE` | щыгъуазэ | `EXPERIENCED` | `MAKE` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 917 | `SAFE_EXTRACT` | `L-SHCHYGHUAZ` | щыгъуаз | `FAMILIAR` | `EXAMPLE` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 918 | `SAFE_EXTRACT` | `L-SHCHYGHUAZ` | щыгъуаз | `FAMILIAR` | `EXPERIENCED` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 919 | `SAFE_EXTRACT` | `L-SHCHYGHUAZ` | щыгъуаз | `FAMILIAR` | `UNINFORMED` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 920 | `SAFE_EXTRACT` | `L-SHCHYGHUAZ` | щыгъуаз | `FAMILIAR` | `MAKE` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 921 | `SAFE_EXTRACT` | `L-SHCHYMYGHUAZE` | щымыгъуазэ | `UNINFORMED` | `EXAMPLE` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 922 | `SAFE_EXTRACT` | `L-SHCHYMYGHUAZE` | щымыгъуазэ | `UNINFORMED` | `EXPERIENCED` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 923 | `SAFE_EXTRACT` | `L-SHCHYMYGHUAZE` | щымыгъуазэ | `UNINFORMED` | `FAMILIAR` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 924 | `SAFE_EXTRACT` | `L-SHCHYMYGHUAZE` | щымыгъуазэ | `UNINFORMED` | `MAKE` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 925 | `SAFE_EXTRACT` | `L-KBD-05497` | щыгъэщӀэн | `MAKE` | `EXAMPLE` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 926 | `SAFE_EXTRACT` | `L-KBD-05497` | щыгъэщӀэн | `MAKE` | `EXPERIENCED` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 927 | `SAFE_EXTRACT` | `L-KBD-05497` | щыгъэщӀэн | `MAKE` | `FAMILIAR` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 928 | `SAFE_EXTRACT` | `L-KBD-05497` | щыгъэщӀэн | `MAKE` | `UNINFORMED` | `KNOWLEDGE` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 929 | `SAFE_EXTRACT` | `L-NEMAZ` | нэмаз | `PRAYER` | `CURSE` | `RELIGION` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 930 | `SAFE_EXTRACT` | `L-NEMAZ` | нэмаз | `PRAYER` | `MARRIAGE` | `RELIGION` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 931 | `SAFE_EXTRACT` | `L-NEMAZ` | нэмаз | `PRAYER` | `NAMAZ_WORSHIPER` | `RELIGION` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 932 | `SAFE_EXTRACT` | `L-NELAT` | нэлат | `CURSE` | `PRAYER` | `RELIGION` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 933 | `SAFE_EXTRACT` | `L-NELAT` | нэлат | `CURSE` | `MARRIAGE` | `RELIGION` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 934 | `SAFE_EXTRACT` | `L-NELAT` | нэлат | `CURSE` | `NAMAZ_WORSHIPER` | `RELIGION` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 935 | `SAFE_EXTRACT` | `L-NEMEZ` | нэмэз | `PRAYER` | `CURSE` | `RELIGION` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 936 | `SAFE_EXTRACT` | `L-NEMEZ` | нэмэз | `PRAYER` | `MARRIAGE` | `RELIGION` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 937 | `SAFE_EXTRACT` | `L-NECHYH` | нэчыхь | `MARRIAGE` | `PRAYER` | `RELIGION` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 938 | `SAFE_EXTRACT` | `L-NECHYH` | нэчыхь | `MARRIAGE` | `CURSE` | `RELIGION` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 939 | `SAFE_EXTRACT` | `L-NECHYH` | нэчыхь | `MARRIAGE` | `NAMAZ_WORSHIPER` | `RELIGION` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 940 | `SAFE_EXTRACT` | `L-KBD-03709` | нэмэзыбзэ | `PRAYER` | `CURSE` | `RELIGION` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 941 | `SAFE_EXTRACT` | `L-KBD-03709` | нэмэзыбзэ | `PRAYER` | `MARRIAGE` | `RELIGION` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 942 | `SAFE_EXTRACT` | `L-KBD-03710` | нэмэзыщӀ | `NAMAZ_WORSHIPER` | `CURSE` | `RELIGION` | `root:R-NE,R-SH1Y / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 943 | `SAFE_EXTRACT` | `L-KBD-03710` | нэмэзыщӀ | `NAMAZ_WORSHIPER` | `MARRIAGE` | `RELIGION` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 944 | `SAFE_EXTRACT` | `L-THEMPE` | тхьэмпэ | `LEAF` | `CLOVER` | `LEAF_PLANT` | `root:R-TKHEMPE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 945 | `SAFE_EXTRACT` | `L-THEMPEXER` | тхьэмпэхэр | `LEAF` | `CLOVER` | `LEAF_PLANT` | `root:R-TKHEMPE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 946 | `KEEP_EXCEPTION` | `L-VERIFIED-00615` | тхьэпэ | `LEAF` | `CLOVER` | `LEAF_PLANT` | `c-root:R-TKHEMPE / c-wf:WF-TKHEMPISHCH` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 947 | `SAFE_EXTRACT` | `L-NERYLHAGHU` | нэрылъагъу | `CLEAR` | `VISIBILITY` | `VISIBILITY` | `root:R-LA_1,R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 948 | `SAFE_EXTRACT` | `L-NERYLHAGHU` | нэрылъагъу | `CLEAR` | `GLANCE` | `VISIBILITY` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 949 | `SAFE_EXTRACT` | `L-NERYLHAGHUU` | нэрылъагъуу | `VISIBILITY` | `CLEAR` | `VISIBILITY` | `root:R-LA_1,R-N,R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 950 | `SAFE_EXTRACT` | `L-NERYLHAGHUU` | нэрылъагъуу | `VISIBILITY` | `GLANCE` | `VISIBILITY` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 951 | `SAFE_EXTRACT` | `L-NERYLHAGHUU` | нэрылъагъуу | `VISIBILITY` | `INVISIBLE` | `VISIBILITY` | `root:R-LA_1,R-N,R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 952 | `SAFE_EXTRACT` | `L-NERYLHAGHUU` | нэрылъагъуу | `VISIBILITY` | `MOMENT` | `VISIBILITY` | `root:R-N,R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 953 | `SAFE_EXTRACT` | `L-NERYLHAGHUU` | нэрылъагъуу | `VISIBILITY` | `BINOCULARS` | `VISIBILITY` | `root:R-N,R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 954 | `SAFE_EXTRACT` | `L-NERYLHAGHUSHCH` | нэрылъагъущ | `VISIBILITY` | `GLANCE` | `VISIBILITY` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 955 | `SAFE_EXTRACT` | `L-NERYLHAGHUSHCH` | нэрылъагъущ | `VISIBILITY` | `INVISIBLE` | `VISIBILITY` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 956 | `SAFE_EXTRACT` | `L-NERYLHAGHUSHCH` | нэрылъагъущ | `VISIBILITY` | `MOMENT` | `VISIBILITY` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 957 | `SAFE_EXTRACT` | `L-NERYLHAGHUSHCH` | нэрылъагъущ | `VISIBILITY` | `BINOCULARS` | `VISIBILITY` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 958 | `SAFE_EXTRACT` | `L-NEPLHEGHU` | нэплъэгъу | `GLANCE` | `CLEAR` | `VISIBILITY` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 959 | `SAFE_EXTRACT` | `L-NEPLHEGHU` | нэплъэгъу | `GLANCE` | `VISIBILITY` | `VISIBILITY` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 960 | `SAFE_EXTRACT` | `L-NERYMYLHAGHUU` | нэрымылъагъуу | `VISIBILITY` | `CLEAR` | `VISIBILITY` | `root:R-LA_1,R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 961 | `SAFE_EXTRACT` | `L-NERYMYLHAGHUU` | нэрымылъагъуу | `VISIBILITY` | `GLANCE` | `VISIBILITY` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 962 | `SAFE_EXTRACT` | `L-NERYMYLHAGHUU` | нэрымылъагъуу | `VISIBILITY` | `INVISIBLE` | `VISIBILITY` | `root:R-LA_1,R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 963 | `SAFE_EXTRACT` | `L-NERYMYLHAGHUU` | нэрымылъагъуу | `VISIBILITY` | `MOMENT` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 964 | `SAFE_EXTRACT` | `L-NERYMYLHAGHUU` | нэрымылъагъуу | `VISIBILITY` | `BINOCULARS` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 965 | `SAFE_EXTRACT` | `L-NERLHEGHU` | нэрлъэгъу | `VISIBILITY` | `CLEAR` | `VISIBILITY` | `root:R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 966 | `SAFE_EXTRACT` | `L-NERLHEGHU` | нэрлъэгъу | `VISIBILITY` | `GLANCE` | `VISIBILITY` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 967 | `SAFE_EXTRACT` | `L-NERLHEGHU` | нэрлъэгъу | `VISIBILITY` | `INVISIBLE` | `VISIBILITY` | `root:R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 968 | `SAFE_EXTRACT` | `L-NERLHEGHU` | нэрлъэгъу | `VISIBILITY` | `MOMENT` | `VISIBILITY` | `root:R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 969 | `SAFE_EXTRACT` | `L-NERLHEGHU` | нэрлъэгъу | `VISIBILITY` | `BINOCULARS` | `VISIBILITY` | `root:R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 970 | `SAFE_EXTRACT` | `L-NERYMYLHAGHU` | нэрымылъагъу | `INVISIBLE` | `CLEAR` | `VISIBILITY` | `root:R-LA_1,R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 971 | `SAFE_EXTRACT` | `L-NERYMYLHAGHU` | нэрымылъагъу | `INVISIBLE` | `VISIBILITY` | `VISIBILITY` | `root:R-LA_1,R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 972 | `SAFE_EXTRACT` | `L-NERYMYLHAGHU` | нэрымылъагъу | `INVISIBLE` | `GLANCE` | `VISIBILITY` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 973 | `SAFE_EXTRACT` | `L-VERIFIED-00086` | нэплъэгъуэ | `MOMENT` | `CLEAR` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 974 | `SAFE_EXTRACT` | `L-VERIFIED-00086` | нэплъэгъуэ | `MOMENT` | `VISIBILITY` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 975 | `SAFE_EXTRACT` | `L-VERIFIED-00086` | нэплъэгъуэ | `MOMENT` | `GLANCE` | `VISIBILITY` | `root:R-NE,R-PLH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 976 | `SAFE_EXTRACT` | `L-VERIFIED-01254` | нэрыплъэ | `BINOCULARS` | `CLEAR` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 977 | `SAFE_EXTRACT` | `L-VERIFIED-01254` | нэрыплъэ | `BINOCULARS` | `VISIBILITY` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 978 | `SAFE_EXTRACT` | `L-VERIFIED-01254` | нэрыплъэ | `BINOCULARS` | `GLANCE` | `VISIBILITY` | `root:R-NE,R-PLH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 979 | `SAFE_EXTRACT` | `L-VERIFIED-01646` | нэплъэжыгъуэ | `BREATHING_SPACE` | `CLEAR` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 980 | `SAFE_EXTRACT` | `L-VERIFIED-01646` | нэплъэжыгъуэ | `BREATHING_SPACE` | `VISIBILITY` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 981 | `SAFE_EXTRACT` | `L-VERIFIED-01646` | нэплъэжыгъуэ | `BREATHING_SPACE` | `GLANCE` | `VISIBILITY` | `root:R-NE,R-PLH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 982 | `SAFE_EXTRACT` | `L-KBD-03711` | нэплъапӀэ | `AMUSEMENT` | `CLEAR` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 983 | `SAFE_EXTRACT` | `L-KBD-03711` | нэплъапӀэ | `AMUSEMENT` | `VISIBILITY` | `VISIBILITY` | `root:R-N,R-NE,R-NE-VISION / wf:WF-NE-VISION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 984 | `SAFE_EXTRACT` | `L-KBD-03711` | нэплъапӀэ | `AMUSEMENT` | `GLANCE` | `VISIBILITY` | `root:R-NE,R-PLH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 987 | `SAFE_EXTRACT` | `L-SHCHYM` | щым | `QUIET` | `NEIGH` | `SOUND` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 989 | `SAFE_EXTRACT` | `L-SHCHYSHCHYN` | щыщын | `NEIGH` | `QUIET` | `SOUND` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 990 | `KEEP_EXCEPTION` | `L-SHCHYSHCHYN` | щыщын | `NEIGH` | `DOG_BARK_VERB` | `SOUND` | `c-root:R-SHY / c-wf:WF-SHY` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 991 | `KEEP_EXCEPTION` | `L-KUEBZHE` | куэбжэ | `COURTYARD_DOOR` | `SICKLE` | `DOOR_TYPE` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=DOOR_TYPE) |
| 992 | `KEEP_EXCEPTION` | `L-GHUBZHE` | гъубжэ | `SICKLE` | `COURTYARD_DOOR` | `DOOR_TYPE` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=DOOR_TYPE) |
| 994 | `SAFE_EXTRACT` | `L-KBD-00060` | Ӏуплъэгъуэ | `VIEW` | `LOOK_AGAIN` | `PERCEPTION` | `root:R-PLH,R-PLHE / wf:WF-PLHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 996 | `SAFE_EXTRACT` | `L-KBD-00061` | Ӏуплъэжын | `LOOK_AGAIN` | `VIEW` | `PERCEPTION` | `root:R-PLH,R-PLHE / wf:WF-PLHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 997 | `SAFE_EXTRACT` | `L-HEDE` | хьэдэ | `DEAD` | `GRAVE` | `DEAD_BODY` | `root:R-HED` | 4 koşul sağlandı (morfolojik türev/aile) |
| 998 | `SAFE_EXTRACT` | `L-VERIFIED-01976` | хьэдащхьэ | `GRAVE` | `DEAD` | `DEAD_BODY` | `root:R-HED` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1000 | `KEEP_EXCEPTION` | `L-PEGUN` | пэгун | `BUCKET` | `AUTHORITATIVE` | `CONTAINER` | `root:R-PE / wf:WF-PE` | IS_A_DOMAIN(via=CONTAINER) |
| 1001 | `KEEP_EXCEPTION` | `L-PEGUN` | пэгун | `BUCKET` | `ABYSS` | `CONTAINER` | `root:R-PE / wf:WF-PE` | IS_A_DOMAIN(via=CONTAINER) |
| 1002 | `KEEP_EXCEPTION` | `L-KBD-04837` | хьэӀусыпэ | `AUTHORITATIVE` | `BUCKET` | `CONTAINER` | `root:R-PE / wf:WF-PE` | IS_A_DOMAIN(via=CONTAINER) |
| 1004 | `KEEP_EXCEPTION` | `L-KBD-04837` | хьэӀусыпэ | `AUTHORITATIVE` | `ABYSS` | `CONTAINER` | `root:R-PE / wf:WF-PE` | IS_A_DOMAIN(via=CONTAINER) |
| 1005 | `KEEP_EXCEPTION` | `L-KBD-04837` | хьэӀусыпэ | `AUTHORITATIVE` | `BUCKET_HANDLE` | `CONTAINER` | `root:R-PE / wf:WF-PE` | IS_A_DOMAIN(via=CONTAINER) |
| 1007 | `KEEP_EXCEPTION` | `L-PEGUNYKUE` | пэгуныкъу | `BUCKET_HANDLE` | `AUTHORITATIVE` | `CONTAINER` | `root:R-PE / wf:WF-PE` | IS_A_DOMAIN(via=CONTAINER) |
| 1008 | `KEEP_EXCEPTION` | `L-PEGUNYKUE` | пэгуныкъу | `BUCKET_HANDLE` | `ABYSS` | `CONTAINER` | `root:R-PE / wf:WF-PE` | IS_A_DOMAIN(via=CONTAINER) |
| 1009 | `SAFE_EXTRACT` | `L-PEGHUNEGHU` | пэгъунэгъу | `NEAR` | `NEARBY` | `PROXIMITY` | `root:R-GHUN,R-P,R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1010 | `SAFE_EXTRACT` | `L-PEBLAGHE` | пэблагъэ | `NEARBY` | `NEAR` | `PROXIMITY` | `root:R-BLAGH,R-P,R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1011 | `SAFE_EXTRACT` | `L-SHCHHEPE` | щхьэпэ | `USEFUL` | `CONTRADICTION` | `HEAD_BENEFIT` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1012 | `SAFE_EXTRACT` | `L-KBD-05448` | щхьэпэджэн | `CONTRADICTION` | `USEFUL` | `HEAD_BENEFIT` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1013 | `SAFE_EXTRACT` | `L-KBD-05449` | щхьэпэжын | `USEFUL` | `CONTRADICTION` | `HEAD_BENEFIT` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1014 | `SAFE_EXTRACT` | `L-SHCHHENTE` | щхьэнтэ | `PILLOW` | `SHAVEN` | `HEAD_REST` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1015 | `SAFE_EXTRACT` | `L-KBD-05411` | щхьэбалыджэ | `SHAVEN` | `PILLOW` | `HEAD_REST` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1016 | `SAFE_EXTRACT` | `L-GULHYTENSHEU` | гулъытэншэу | `INDIFFERENTLY` | `MIND` | `INATTENTIVE` | `root:R-GU / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1017 | `KEEP_EXCEPTION` | `L-HELHEZESHE` | хьэлъэзешэ | `TRANSPORT` | `CARRIAGE` | `VEHICLE` | `root:R-SH` | IS_A_DOMAIN(via=VEHICLE) |
| 1018 | `KEEP_EXCEPTION` | `L-KBD-04891` | хьэмкӀэшыгу | `CARRIAGE` | `TRANSPORT` | `VEHICLE` | `root:R-SH` | IS_A_DOMAIN(via=VEHICLE) |
| 1019 | `SAFE_EXTRACT` | `L-PEBLAGHEU` | пэблагъэу | `NEARBY_ADV` | `NEARBY` | `PROXIMITY_ADV` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1020 | `SAFE_EXTRACT` | `L-PEMYZHYZHEU` | пэмыжыжьэу | `NEARBY` | `NEARBY_ADV` | `PROXIMITY_ADV` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1021 | `SAFE_EXTRACT` | `L-PEGHUNEGHUU` | пэгъунэгъуу | `NEAR` | `NEARBY_ADV` | `PROXIMITY_ADV` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1022 | `SAFE_EXTRACT` | `L-PEGHUNEGHUU` | пэгъунэгъуу | `NEAR` | `NEARBY` | `PROXIMITY_ADV` | `root:R-GHUN,R-P,R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1023 | `SAFE_EXTRACT` | `L-PEGHUENEGHUU` | пэгъуэнэгъуу | `NEAR` | `NEARBY_ADV` | `PROXIMITY_ADV` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1024 | `SAFE_EXTRACT` | `L-PEGHUENEGHUU` | пэгъуэнэгъуу | `NEAR` | `NEARBY` | `PROXIMITY_ADV` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1025 | `SAFE_EXTRACT` | `L-NEBAL` | нэбал | `WITH_BULGING_EYES` | `FALCON` | `BULGING_EYE` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1026 | `SAFE_EXTRACT` | `L-KBD-03679` | нэбажэ | `FALCON` | `WITH_BULGING_EYES` | `BULGING_EYE` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1027 | `SAFE_EXTRACT` | `L-NEPENCHE` | нэпэнчъэ | `SHAME` | `PERSECUTE` | `SHAME` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1028 | `SAFE_EXTRACT` | `L-NEPENCHE` | нэпэнчъэ | `SHAME` | `FACIAL_FEATURES` | `SHAME` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1029 | `SAFE_EXTRACT` | `L-VERIFIED-02555` | нэпч | `PERSECUTE` | `SHAME` | `SHAME` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1030 | `SAFE_EXTRACT` | `L-VERIFIED-02555` | нэпч | `PERSECUTE` | `FACIAL_FEATURES` | `SHAME` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1031 | `SAFE_EXTRACT` | `L-KBD-03714` | нэпэпкъ | `FACIAL_FEATURES` | `SHAME` | `SHAME` | `root:R-N,R-NE,R-P` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1032 | `SAFE_EXTRACT` | `L-KBD-03714` | нэпэпкъ | `FACIAL_FEATURES` | `PERSECUTE` | `SHAME` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1033 | `SAFE_EXTRACT` | `L-KBD-03720` | нэукӀытэ | `SHAME` | `PERSECUTE` | `SHAME` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1034 | `SAFE_EXTRACT` | `L-KBD-03720` | нэукӀытэ | `SHAME` | `FACIAL_FEATURES` | `SHAME` | `root:R-N,R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1035 | `SAFE_EXTRACT` | `L-HELEBELYKE` | хьэлэбэлыкъ | `CHAOS` | `HOOPOE` | `CHAOS_NOISE` | `root:R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1036 | `SAFE_EXTRACT` | `L-VERIFIED-01894` | хьэрхьуп | `HOOPOE` | `CHAOS` | `CHAOS_NOISE` | `root:R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1037 | `KEEP_EXCEPTION` | `L-SHCHYLYCH` | щылыч | `STEEL` | `CLOTH` | `MATERIAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=MATERIAL) |
| 1038 | `KEEP_EXCEPTION` | `L-SHCHYLYCH` | щылыч | `STEEL` | `FEED_GRAIN` | `MATERIAL` | `c-root:R-1E` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor); IS_A_DOMAIN(via=MATERIAL) |
| 1039 | `KEEP_EXCEPTION` | `L-VERIFIED-00709` | щыухьэ | `CLOTH` | `STEEL` | `MATERIAL` | `root:R-SHCH / wf:WF-SHCH` | IS_A_DOMAIN(via=MATERIAL) |
| 1040 | `KEEP_EXCEPTION` | `L-VERIFIED-00709` | щыухьэ | `CLOTH` | `FEED_GRAIN` | `MATERIAL` | `c-root:R-PKH` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor); IS_A_DOMAIN(via=MATERIAL) |
| 1041 | `KEEP_EXCEPTION` | `L-THEGHU` | тхьэгъу | `RING` | `BELL` | `OBJECT_RING` | `root:R-TH` | IS_A_GLOSS(gloss_hypernym('çan' <- 'çan, zil')) |
| 1043 | `SAFE_EXTRACT` | `L-HELU` | хьэлу | `FLATBREAD` | `FOOD` | `BREAD` | `root:R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1044 | `SAFE_EXTRACT` | `L-HELYGHUANE` | хьэлыгъуанэ | `BAGEL` | `FOOD` | `BREAD` | `root:R-HELE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1045 | `SAFE_EXTRACT` | `L-PROMPT-00055` | хьэлыгъу | `FOOD` | `FLATBREAD` | `BREAD` | `root:R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1046 | `SAFE_EXTRACT` | `L-THEUSYXEN` | тхьэусыхэн | `COMPLAINT` | `COMPLAIN` | `COMPLAINT_GRIEF` | `root:R-TH,R-TKH,R-USYX / wf:WF-TKHE-COMPLAINT` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1047 | `SAFE_EXTRACT` | `L-KBD-04412` | тхьэусыхалэ | `COMPLAIN` | `COMPLAINT` | `COMPLAINT_GRIEF` | `root:R-TH,R-TKH,R-USYX / wf:WF-TKHE-COMPLAINT` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1048 | `SAFE_EXTRACT` | `L-SHCHHEZAKUEE` | щхьэзакъуэ | `ALONE` | `DIZZINESS` | `HEAD_SOLO` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1049 | `SAFE_EXTRACT` | `L-SHCHHEZE` | щхьэзэ | `DIZZINESS` | `ALONE` | `HEAD_SOLO` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1050 | `SAFE_EXTRACT` | `L-SHCHHEZE` | щхьэзэ | `DIZZINESS` | `SELF_WORKER` | `HEAD_SOLO` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1051 | `SAFE_EXTRACT` | `L-VERIFIED-01962` | щхьэзакъуэрылажьэ | `SELF_WORKER` | `ALONE` | `HEAD_SOLO` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1052 | `SAFE_EXTRACT` | `L-VERIFIED-01962` | щхьэзакъуэрылажьэ | `SELF_WORKER` | `DIZZINESS` | `HEAD_SOLO` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1053 | `SAFE_EXTRACT` | `L-MEZAXE` | мэзахэ | `DARKNESS` | `NIGHT` | `DARKNESS` | `root:R-MEZ / wf:WF-MEZ` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1054 | `SAFE_EXTRACT` | `L-VERIFIED-00580` | мэзах | `DARKNESS` | `NIGHT` | `DARKNESS` | `root:R-MEZ / wf:WF-MEZ` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1055 | `KEEP_EXCEPTION` | `L-VERIFIED-01897` | тхьэбзэгъуджэ | `UNMARKED` | `MARK` | `EAR_MARK` | `root:R-BZ,R-TH,R-TKHEBZE / wf:WF-TKHEBZE` | PART_OF_SEMANTIC(via=EAR_MARK) |
| 1056 | `SAFE_EXTRACT` | `L-GUEN` | гуэн | `BARN` | `SHED` | `BARN` | `root:R-GU / wf:WF-BORROWING` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1057 | `SAFE_EXTRACT` | `L-PEGHEUVYN` | пэгъэувын | `PLACE_FORWARD` | `BURN` | `CAUSATIVE_PLACE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1058 | `SAFE_EXTRACT` | `L-KBD-04100` | пэрыгъэсхьэн | `BURN` | `PLACE_FORWARD` | `CAUSATIVE_PLACE` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1059 | `KEEP_EXCEPTION` | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` | `LAMPSHADE` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1060 | `KEEP_EXCEPTION` | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` | `VEIL` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1061 | `KEEP_EXCEPTION` | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` | `PUT_ON_HEAD` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1062 | `KEEP_EXCEPTION` | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` | `HEADWEAR` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1063 | `KEEP_EXCEPTION` | `L-SHCHHEPYLHE` | щхьэпылъэ | `EXECUTION` | `HEADBAND` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1064 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` | `EXECUTION` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1065 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` | `VEIL` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1066 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` | `PUT_ON_HEAD` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1067 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` | `HEADWEAR` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1068 | `KEEP_EXCEPTION` | `L-SHCHHESHCHYLHHEN` | щхьэщылъхьэн | `LAMPSHADE` | `HEADBAND` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1069 | `KEEP_EXCEPTION` | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` | `EXECUTION` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1070 | `KEEP_EXCEPTION` | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` | `LAMPSHADE` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1071 | `KEEP_EXCEPTION` | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` | `PUT_ON_HEAD` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1072 | `KEEP_EXCEPTION` | `L-SHCHHETEPKHUE` | щхьэтепхъуэ | `VEIL` | `HEADWEAR` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1073 | `KEEP_EXCEPTION` | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` | `EXECUTION` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1074 | `KEEP_EXCEPTION` | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` | `LAMPSHADE` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1075 | `KEEP_EXCEPTION` | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` | `VEIL` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1076 | `KEEP_EXCEPTION` | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` | `HEADWEAR` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1077 | `KEEP_EXCEPTION` | `L-VERIFIED-01226` | щхьэрыкъуэн | `PUT_ON_HEAD` | `HEADBAND` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1078 | `KEEP_EXCEPTION` | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` | `EXECUTION` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1079 | `KEEP_EXCEPTION` | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` | `LAMPSHADE` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1080 | `KEEP_EXCEPTION` | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` | `VEIL` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1081 | `KEEP_EXCEPTION` | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` | `PUT_ON_HEAD` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1082 | `KEEP_EXCEPTION` | `L-KBD-05418` | щхьэгъэ | `HEADWEAR` | `HEADBAND` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1083 | `KEEP_EXCEPTION` | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` | `EXECUTION` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1084 | `KEEP_EXCEPTION` | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` | `LAMPSHADE` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1085 | `KEEP_EXCEPTION` | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` | `PUT_ON_HEAD` | `HEAD_COVER` | `root:R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1086 | `KEEP_EXCEPTION` | `L-KBD-05466` | щхьэфэщӀэпхэ | `HEADBAND` | `HEADWEAR` | `HEAD_COVER` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | IS_A_DOMAIN(via=HEAD_COVER) |
| 1087 | `SAFE_EXTRACT` | `L-SHCHYXUN` | щыхун | `FALL` | `PATCH` | `MOTION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1088 | `SAFE_EXTRACT` | `L-SHCHYXUN` | щыхун | `FALL` | `DIP` | `MOTION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1089 | `SAFE_EXTRACT` | `L-SHCHYXUN` | щыхун | `FALL` | `TIGHTEN` | `MOTION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1090 | `SAFE_EXTRACT` | `L-SHCHYDEZHYN` | щыдэжын | `PATCH` | `FALL` | `MOTION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1091 | `SAFE_EXTRACT` | `L-SHCHYDEZHYN` | щыдэжын | `PATCH` | `DIP` | `MOTION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1092 | `SAFE_EXTRACT` | `L-SHCHYDEZHYN` | щыдэжын | `PATCH` | `TIGHTEN` | `MOTION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1093 | `SAFE_EXTRACT` | `L-VERIFIED-02025` | щыгъэхун | `DIP` | `FALL` | `MOTION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1094 | `SAFE_EXTRACT` | `L-VERIFIED-02025` | щыгъэхун | `DIP` | `PATCH` | `MOTION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1095 | `SAFE_EXTRACT` | `L-VERIFIED-02025` | щыгъэхун | `DIP` | `TIGHTEN` | `MOTION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1096 | `SAFE_EXTRACT` | `L-KBD-05494` | щыгъэлъэдэн | `TIGHTEN` | `FALL` | `MOTION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1097 | `SAFE_EXTRACT` | `L-KBD-05494` | щыгъэлъэдэн | `TIGHTEN` | `PATCH` | `MOTION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1098 | `SAFE_EXTRACT` | `L-KBD-05494` | щыгъэлъэдэн | `TIGHTEN` | `DIP` | `MOTION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1099 | `SAFE_EXTRACT` | `L-HEZHY` | хьэжы | `PILGRIM` | `DAGGER` | `PILGRIM_RELIGION` | `root:R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1100 | `SAFE_EXTRACT` | `L-HEZHY` | хьэжы | `PILGRIM` | `PILGRIMAGE` | `PILGRIM_RELIGION` | `root:R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1101 | `SAFE_EXTRACT` | `L-KBD-04847` | хьэджэсэ | `DAGGER` | `PILGRIM` | `PILGRIM_RELIGION` | `root:R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1102 | `SAFE_EXTRACT` | `L-KBD-04847` | хьэджэсэ | `DAGGER` | `PILGRIMAGE` | `PILGRIM_RELIGION` | `root:R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1103 | `SAFE_EXTRACT` | `L-KBD-04848` | хьэджэш | `PILGRIMAGE` | `PILGRIM` | `PILGRIM_RELIGION` | `root:R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1104 | `SAFE_EXTRACT` | `L-KBD-04848` | хьэджэш | `PILGRIMAGE` | `DAGGER` | `PILGRIM_RELIGION` | `root:R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1105 | `SAFE_EXTRACT` | `L-SHCHHESHCHYTKHU` | щхьэщытхъу | `BOASTFUL` | `BOASTING` | `HEAD_BOAST` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1106 | `SAFE_EXTRACT` | `L-VERIFIED-00489` | щхьэщытхъугъэ | `BOASTING` | `BOASTFUL` | `HEAD_BOAST` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1107 | `SAFE_EXTRACT` | `L-NEGUZYUZH` | нэгузыужь | `AMUSEMENT` | `FACE` | `CHEERFUL` | `root:R-GU,R-N,R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1108 | `SAFE_EXTRACT` | `L-VERIFIED-02613` | нэщхы-гущх | `FACE` | `AMUSEMENT` | `CHEERFUL` | `root:R-NE / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1110 | `SAFE_EXTRACT` | `L-SHCHHERYUEN` | щхьэрыуэн | `STUMBLE` | `BIG_HEAD` | `HEAD_ERROR` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1111 | `SAFE_EXTRACT` | `L-KBD-05463` | щхьэумэ | `BIG_HEAD` | `STUMBLE` | `HEAD_ERROR` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1112 | `SAFE_EXTRACT` | `L-THEGURYMAGHUE` | тхьэгурымагъуэ | `MYTHOLOGY` | `WOOLLY_BURDOCK` | `DEITY_HEARTH` | `root:R-TH,R-TKH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1113 | `SAFE_EXTRACT` | `L-VERIFIED-02246` | тхьэгъэгурым | `WOOLLY_BURDOCK` | `MYTHOLOGY` | `DEITY_HEARTH` | `root:R-TH,R-TKH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1114 | `SAFE_EXTRACT` | `L-SHCHHEH-PSEHU` | щхьэхь-псэхьу | `FAST` | `PANIC` | `HEAD_PANIC` | `root:R-H,R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1115 | `SAFE_EXTRACT` | `L-VERIFIED-01614` | щхьэхь-псэхь | `PANIC` | `FAST` | `HEAD_PANIC` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1116 | `SAFE_EXTRACT` | `L-VERIFIED-01614` | щхьэхь-псэхь | `PANIC` | `QUICKLY` | `HEAD_PANIC` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1117 | `SAFE_EXTRACT` | `L-VERIFIED-02292` | щхьэхьу | `QUICKLY` | `FAST` | `HEAD_PANIC` | `root:R-H,R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1118 | `SAFE_EXTRACT` | `L-VERIFIED-02292` | щхьэхьу | `QUICKLY` | `PANIC` | `HEAD_PANIC` | `root:R-H,R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1119 | `SAFE_EXTRACT` | `L-PLHEGHU` | плъэгъу | `SEE` | `LOOK` | `SIGHT_VIEW` | `root:R-PLHE / wf:WF-PLHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1120 | `SAFE_EXTRACT` | `L-KBD-03853` | плъэгъуэ | `LOOK` | `SEE` | `SIGHT_VIEW` | `root:R-PLH,R-PLHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1121 | `SAFE_EXTRACT` | `L-NEUTX` | нэутх | `DILIGENT` | `CHEERFUL` | `SHARP_MIND` | `root:R-NE / wf:WF-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1122 | `SAFE_EXTRACT` | `L-KBD-03721` | нэутхэ | `CHEERFUL` | `DILIGENT` | `SHARP_MIND` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1123 | `SAFE_EXTRACT` | `L-PERYGHEUVEN` | пэрыгъэувэн | `BLOCK_PLACE_CAUS` | `CAUSATIVE_LIE_IN_FRONT` | `CAUSATIVE_BLOCK` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1124 | `SAFE_EXTRACT` | `L-KBD-04067` | пэгъэгъуэлъын | `CAUSATIVE_LIE_IN_FRONT` | `BLOCK_PLACE_CAUS` | `CAUSATIVE_BLOCK` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1125 | `SAFE_EXTRACT` | `L-PEDZHEZHYN` | пэджэжын | `RESPOND` | `CALL` | `ANSWER_CALL` | `root:R-J,R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1127 | `SAFE_EXTRACT` | `L-PEDZHEN` | пэджэн | `CALL` | `RESPOND` | `ANSWER_CALL` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1128 | `KEEP_EXCEPTION` | `L-PEDZHEN` | пэджэн | `CALL` | `REPLY` | `ANSWER_CALL` | `c-root:R-1E` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 1129 | `SAFE_EXTRACT` | `L-UNK-YBZE` | ӀункӀыбзэ | `KEY` | `NAIL` | `TOOL` | `root:R-UN` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1131 | `SAFE_EXTRACT` | `L-UNE` | Ӏунэ | `NAIL` | `KEY` | `TOOL` | `root:R-UN` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1133 | `SAFE_EXTRACT` | `L-SHCHYSHCH-YN` | щыщӀын | `BUILD` | `BE_DEFICIENT_VERB` | `LACK_ACTION` | `root:R-SH1Y,R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1134 | `SAFE_EXTRACT` | `L-SHCHYSHCH-EN` | щыщӀэн | `BE_DEFICIENT_VERB` | `BUILD` | `LACK_ACTION` | `root:R-SH1Y,R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1135 | `KEEP_EXCEPTION` | `L-SHCHYTYP-E` | щытыпӀэ | `LOCATION` | `LIP_CORNER` | `LOCATION` | `c-root:R-1E` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 1136 | `SAFE_EXTRACT` | `L-KBD-00002` | ӀуапӀэ | `THRESHING_FLOOR` | `LOCATION` | `LOCATION` | `root:R-1E,R-P1E / wf:WF-P1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1137 | `SAFE_EXTRACT` | `L-KBD-00002` | ӀуапӀэ | `THRESHING_FLOOR` | `LIP_CORNER` | `LOCATION` | `root:R-1E,R-IWO` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1138 | `SAFE_EXTRACT` | `L-KBD-00906` | джэгупӀэ | `PLAYGROUND` | `LOCATION` | `LOCATION` | `root:R-P1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1140 | `SAFE_EXTRACT` | `L-DZHEGUAK-UE` | джэгуакӀуэ | `MINSTREL` | `ORGANIZER` | `OCCUPATION` | `root:R-DZHE_1 / wf:WF-DZHE_1` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1141 | `SAFE_EXTRACT` | `L-KBD-00904` | джэгузэхэшэ | `ORGANIZER` | `MINSTREL` | `OCCUPATION` | `root:R-DZHE_1 / wf:WF-DZHE_1` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1142 | `KEEP_EXCEPTION` | `L-HE-UPS` | хьэӀупс | `TORMENT` | `BARLEY_SOUP` | `SOUP_FOOD` | `root:R-H` | IS_A_DOMAIN(via=SOUP_FOOD) |
| 1143 | `KEEP_EXCEPTION` | `L-HE-UPS` | хьэӀупс | `TORMENT` | `GLUE_ADHESIVE` | `SOUP_FOOD` | `root:R-PS` | IS_A_DOMAIN(via=SOUP_FOOD) |
| 1144 | `KEEP_EXCEPTION` | `L-VERIFIED-01933` | шхэпс | `GLUE_ADHESIVE` | `TORMENT` | `SOUP_FOOD` | `root:R-PS` | IS_A_DOMAIN(via=SOUP_FOOD) |
| 1146 | `KEEP_EXCEPTION` | `L-UDE` | Ӏудэ | `STITCH` | `THREAD` | `FABRIC` | `root:R-ANA,R-D,R-IWO` | IS_A_DOMAIN(via=FABRIC) |
| 1147 | `KEEP_EXCEPTION` | `L-KBD-00037` | ӀулӀэӀуданэ | `THREAD` | `STITCH` | `FABRIC` | `root:R-D` | IS_A_DOMAIN(via=FABRIC) |
| 1148 | `KEEP_EXCEPTION` | `L-EDE` | Ӏэдэ | `PLIERS` | `LED_HORSE` | `HAND_TOOL` | `c-root:R-1E / c-wf:WF-1E` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor); IS_A_DOMAIN(via=HAND_TOOL) |
| 1149 | `KEEP_EXCEPTION` | `L-EDE` | Ӏэдэ | `PLIERS` | `MANY` | `HAND_TOOL` | `c-root:R-1E / c-wf:WF-1E` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor); IS_A_DOMAIN(via=HAND_TOOL) |
| 1150 | `KEEP_EXCEPTION` | `L-KBD-00153` | Ӏэдэж | `LED_HORSE` | `PLIERS` | `HAND_TOOL` | `root:R-1E / wf:WF-1E` | IS_A_DOMAIN(via=HAND_TOOL) |
| 1151 | `KEEP_EXCEPTION` | `L-KBD-00153` | Ӏэдэж | `LED_HORSE` | `MANY` | `HAND_TOOL` | `root:R-1E / wf:WF-1E` | IS_A_DOMAIN(via=HAND_TOOL) |
| 1152 | `KEEP_EXCEPTION` | `L-KBD-00169` | Ӏэмэ | `MANY` | `PLIERS` | `HAND_TOOL` | `root:R-1E / wf:WF-1E` | IS_A_DOMAIN(via=HAND_TOOL) |
| 1153 | `KEEP_EXCEPTION` | `L-KBD-00169` | Ӏэмэ | `MANY` | `LED_HORSE` | `HAND_TOOL` | `root:R-1E / wf:WF-1E` | IS_A_DOMAIN(via=HAND_TOOL) |
| 1154 | `KEEP_EXCEPTION` | `L-ESHCHHE` | Ӏэщхьэ | `SLEEVE` | `HAND_BACK` | `SLEEVE_CLOTH` | `root:R-1E` | IS_A_DOMAIN(via=SLEEVE_CLOTH) |
| 1155 | `KEEP_EXCEPTION` | `L-KBD-00216` | ӀэщӀ | `HAND_BACK` | `SLEEVE` | `SLEEVE_CLOTH` | `root:R-1E / wf:WF-1E` | IS_A_DOMAIN(via=SLEEVE_CLOTH) |
| 1156 | `SAFE_EXTRACT` | `L-EZAGHE` | Ӏэзагъэ | `MASTERY` | `SIGN_LANGUAGE` | `HAND_SKILL` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1157 | `SAFE_EXTRACT` | `L-KBD-00195` | Ӏэпэтэрмэш | `SIGN_LANGUAGE` | `MASTERY` | `HAND_SKILL` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1158 | `SAFE_EXTRACT` | `L-VERIFIED-01349` | шхэгъу | `DINING_COMPANION` | `TIME` | `MEAL_TIME` | `root:R-SHKH / wf:WF-SHKHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1159 | `SAFE_EXTRACT` | `L-VERIFIED-00176` | лъабэдий | `TEACH_CHILD_WALK` | `SHIN` | `LEG_LENGTH` | `root:R-DIY,R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1160 | `SAFE_EXTRACT` | `L-KBD-03337` | лъакъуэдий | `SHIN` | `TEACH_CHILD_WALK` | `LEG_LENGTH` | `root:R-DIY,R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1161 | `SAFE_EXTRACT` | `L-VERIFIED-00302` | щхьэгуэ | `HORNLESS` | `BALD` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1162 | `SAFE_EXTRACT` | `L-VERIFIED-00302` | щхьэгуэ | `HORNLESS` | `UNCOVERED` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1163 | `SAFE_EXTRACT` | `L-VERIFIED-00302` | щхьэгуэ | `HORNLESS` | `CLEARLY_PLAIN` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1164 | `SAFE_EXTRACT` | `L-VERIFIED-01065` | щхьэфэкъу | `BALD` | `HORNLESS` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1165 | `SAFE_EXTRACT` | `L-VERIFIED-01065` | щхьэфэкъу | `BALD` | `UNCOVERED` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1166 | `SAFE_EXTRACT` | `L-VERIFIED-01065` | щхьэфэкъу | `BALD` | `CLEARLY_PLAIN` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1167 | `SAFE_EXTRACT` | `L-VERIFIED-01245` | щхьэфэху | `BALD` | `HORNLESS` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1168 | `SAFE_EXTRACT` | `L-VERIFIED-01245` | щхьэфэху | `BALD` | `UNCOVERED` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1169 | `SAFE_EXTRACT` | `L-VERIFIED-01245` | щхьэфэху | `BALD` | `CLEARLY_PLAIN` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1170 | `SAFE_EXTRACT` | `L-KBD-05460` | щхьэтепӀэншэ | `UNCOVERED` | `HORNLESS` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1171 | `SAFE_EXTRACT` | `L-KBD-05460` | щхьэтепӀэншэ | `UNCOVERED` | `BALD` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1172 | `SAFE_EXTRACT` | `L-KBD-05460` | щхьэтепӀэншэ | `UNCOVERED` | `CLEARLY_PLAIN` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1173 | `SAFE_EXTRACT` | `L-KBD-05462` | щхьэтечу | `CLEARLY_PLAIN` | `HORNLESS` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1174 | `SAFE_EXTRACT` | `L-KBD-05462` | щхьэтечу | `CLEARLY_PLAIN` | `BALD` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1175 | `SAFE_EXTRACT` | `L-KBD-05462` | щхьэтечу | `CLEARLY_PLAIN` | `UNCOVERED` | `HEAD_BARE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1177 | `SAFE_EXTRACT` | `L-VERIFIED-00645` | нэхай | `SULLEN` | `REVENGE` | `INNOCENT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1178 | `SAFE_EXTRACT` | `L-KBD-03723` | нэхей | `REVENGE` | `SULLEN` | `INNOCENT` | `root:R-NE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1180 | `SAFE_EXTRACT` | `L-VERIFIED-00739` | гухэ | `SOFTHEARTED` | `SENSITIVE` | `SENTIMENTAL` | `root:R-GU,R-X / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1181 | `SAFE_EXTRACT` | `L-KBD-00597` | гухэпсыхэ | `SENSITIVE` | `SOFTHEARTED` | `SENTIMENTAL` | `root:R-GU,R-X / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1182 | `SAFE_EXTRACT` | `L-VERIFIED-01205` | щхьэуэ | `SMOKE_POISONING` | `HEAD_HIT` | `HEAD_HIT` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1183 | `SAFE_EXTRACT` | `L-KBD-05451` | щхьэрыӀун | `HEAD_HIT` | `SMOKE_POISONING` | `HEAD_HIT` | `root:R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1184 | `SAFE_EXTRACT` | `L-VERIFIED-01501` | щыхьан | `NAG_TWIST` | `QUARREL` | `CONFLICT_ACTION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1185 | `SAFE_EXTRACT` | `L-KBD-05529` | щыхьэжын | `QUARREL` | `NAG_TWIST` | `CONFLICT_ACTION` | `root:R-SHCH / wf:WF-SHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1186 | `SAFE_EXTRACT` | `L-VERIFIED-01622` | гузэвэх | `RESTLESS` | `ANXIOUSLY` | `RESTLESS` | `root:R-GU / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1187 | `SAFE_EXTRACT` | `L-KBD-00140` | Ӏэгуэ | `HANDFUL` | `RELATIVES` | `HAND_GESTURE` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1188 | `SAFE_EXTRACT` | `L-KBD-00201` | Ӏэулэд | `RELATIVES` | `HANDFUL` | `HAND_GESTURE` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1189 | `SAFE_EXTRACT` | `L-KBD-00176` | ӀэплӀакӀуэ | `ARMLOAD_FULL_OF` | `MIGRATE_BACK` | `EMBRACE_ACTION` | `root:R-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1190 | `SAFE_EXTRACT` | `L-KBD-00180` | Ӏэпхъуэжын | `MIGRATE_BACK` | `ARMLOAD_FULL_OF` | `EMBRACE_ACTION` | `root:R-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1191 | `SAFE_EXTRACT` | `L-KBD-00219` | ӀэщӀэгъупщыкӀын | `ACCIDENTAL_FORGET` | `HAND_OVER` | `INVOLUNTARY_ACTION` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1192 | `SAFE_EXTRACT` | `L-KBD-00219` | ӀэщӀэгъупщыкӀын | `ACCIDENTAL_FORGET` | `SPIN` | `INVOLUNTARY_ACTION` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1193 | `SAFE_EXTRACT` | `L-KBD-00220` | ӀэщӀэгъэувэн | `HAND_OVER` | `ACCIDENTAL_FORGET` | `INVOLUNTARY_ACTION` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1194 | `SAFE_EXTRACT` | `L-KBD-00220` | ӀэщӀэгъэувэн | `HAND_OVER` | `ACCIDENTAL_ROLL` | `INVOLUNTARY_ACTION` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1195 | `SAFE_EXTRACT` | `L-KBD-00220` | ӀэщӀэгъэувэн | `HAND_OVER` | `SPIN` | `INVOLUNTARY_ACTION` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1196 | `SAFE_EXTRACT` | `L-KBD-00220` | ӀэщӀэгъэувэн | `HAND_OVER` | `ACCIDENTAL_SQUEEZE` | `INVOLUNTARY_ACTION` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1197 | `SAFE_EXTRACT` | `L-KBD-00223` | ӀэщӀэкӀэрэхъукӀын | `ACCIDENTAL_ROLL` | `HAND_OVER` | `INVOLUNTARY_ACTION` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1198 | `SAFE_EXTRACT` | `L-KBD-00223` | ӀэщӀэкӀэрэхъукӀын | `ACCIDENTAL_ROLL` | `SPIN` | `INVOLUNTARY_ACTION` | `root:R-1E,R-KEREKHU / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1199 | `SAFE_EXTRACT` | `L-KBD-00224` | ӀэщӀэкӀэрэхъухьын | `SPIN` | `HAND_OVER` | `INVOLUNTARY_ACTION` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1200 | `SAFE_EXTRACT` | `L-KBD-00225` | ӀэщӀэкъузэн | `ACCIDENTAL_SQUEEZE` | `HAND_OVER` | `INVOLUNTARY_ACTION` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1201 | `SAFE_EXTRACT` | `L-KBD-00225` | ӀэщӀэкъузэн | `ACCIDENTAL_SQUEEZE` | `SPIN` | `INVOLUNTARY_ACTION` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1202 | `SAFE_EXTRACT` | `L-KBD-00232` | ӀэщӀэхужын | `ACCIDENTAL_REDROP` | `ACCIDENTAL_DROP` | `INVOLUNTARY_DROP` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1203 | `SAFE_EXTRACT` | `L-KBD-00233` | ӀэщӀэхун | `ACCIDENTAL_DROP` | `ACCIDENTAL_REDROP` | `INVOLUNTARY_DROP` | `root:R-1E / wf:WF-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1204 | `SAFE_EXTRACT` | `L-KBD-00258` | адэмыгу | `OPPRESSED` | `STEPFATHER` | `STEPFATHER` | `root:R-ADE / wf:WF-ADE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1205 | `SAFE_EXTRACT` | `L-KBD-00259` | адэнэпӀэс | `STEPFATHER` | `OPPRESSED` | `STEPFATHER` | `root:R-ADE / wf:WF-ADE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1206 | `KEEP_EXCEPTION` | `L-KBD-00516` | гуаным | `CART_PART` | `NIGHTSHADE` | `PLANT_TYPE` | `root:R-GU` | IS_A_DOMAIN(via=PLANT_TYPE) |
| 1207 | `KEEP_EXCEPTION` | `L-KBD-00909` | джэдгъалӀэ | `NIGHTSHADE` | `CART_PART` | `PLANT_TYPE` | `root:R-GU` | IS_A_DOMAIN(via=PLANT_TYPE) |
| 1208 | `SAFE_EXTRACT` | `L-KBD-00539` | гузэсэжын | `DEEP_GRIEF` | `WORRY` | `EXPERIENCE_DEEP_GRIEF_OR_WOE` | `root:R-GU,R-S / wf:WF-GU` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1209 | `SAFE_EXTRACT` | `L-KBD-00910` | джэдгын | `HERB` | `BERMUDA_GRASS` | `BOTANY` | `root:R-DZHED / wf:WF-DZHED` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1210 | `SAFE_EXTRACT` | `L-KBD-00915` | джэдлъэбжьанэ | `BERMUDA_GRASS` | `HERB` | `BOTANY` | `root:R-DZHED / wf:WF-DZHED` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1211 | `SAFE_EXTRACT` | `L-KBD-03738` | нэшхуэгушхуэу | `BRAVELY` | `BRAVE` | `GENEROUS` | `root:R-GU,R-N,R-NE,R-SHKHU / wf:WF-NE-EXPRESSION` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1212 | `SAFE_EXTRACT` | `L-KBD-04068` | пэгъэжыжьэн | `KEEP_AT_DISTANCE` | `REPAY` | `CAUSATIVE_RETURN` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1213 | `SAFE_EXTRACT` | `L-PEGHEK-UEZHYN` | пэгъэкӀуэжын | `REPAY` | `KEEP_AT_DISTANCE` | `CAUSATIVE_RETURN` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1214 | `SAFE_EXTRACT` | `L-PERYDZYN` | пэрыдзын | `THROW` | `THROW_BACK` | `THROW_ACTION` | `root:R-DZ,R-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1215 | `SAFE_EXTRACT` | `L-PERYDZYN` | пэрыдзын | `THROW` | `ANSWER` | `THROW_ACTION` | `root:R-DZ,R-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1216 | `SAFE_EXTRACT` | `L-PEDZYN` | пэдзын | `ANSWER` | `THROW_BACK` | `THROW_ACTION` | `root:R-DZ,R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1217 | `SAFE_EXTRACT` | `L-KBD-04075` | пэжыпӀэ | `TRUTH_PLACE` | `REAL` | `REALITY` | `root:R-PEZH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1218 | `SAFE_EXTRACT` | `L-AUTO-01545` | пэж дыдэу щыӀэ | `REAL` | `TRUTH_PLACE` | `REALITY` | `root:R-PEZH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1220 | `SAFE_EXTRACT` | `L-KBD-04080` | пэкӀуэтэн | `ADVANCE` | `APPROACH_FRONT` | `MOVE_FORWARD` | `root:R-KUET` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1221 | `SAFE_EXTRACT` | `L-WIKT-KBD-33795` | пэрыкӀуэтэн | `APPROACH_FRONT` | `ADVANCE` | `MOVE_FORWARD` | `root:R-KUET / wf:WF-KUET` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1223 | `SAFE_EXTRACT` | `L-WIKT-KBD-33830` | пэщӀэкӀуэтэн | `APPROACH_FRONT` | `ADVANCE` | `MOVE_FORWARD` | `root:R-KUET / wf:WF-KUET` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1226 | `SAFE_EXTRACT` | `L-KBD-04101` | пэрыгъэтӀысхьэн | `SEAT_IN_FRONT` | `SIT_BEFORE` | `CAUSATIVE_SIT` | `root:R-S / wf:WF-S` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1227 | `KEEP_EXCEPTION` | `L-WIKT-KBD-33787` | пэрыгъэсын | `SIT_BEFORE` | `AMBUSH` | `CAUSATIVE_SIT` | `c-root:R-PE` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 1229 | `SAFE_EXTRACT` | `L-WIKT-KBD-33821` | пэщӀэгъэтӀысхьэн | `SEAT_UNDER_FRONT` | `SIT_BEFORE` | `CAUSATIVE_SIT` | `root:R-S / wf:WF-S` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1230 | `SAFE_EXTRACT` | `L-KBD-04102` | пэрыгъэтын | `STAND` | `RISE` | `CAUSATIVE_STAND` | `root:R-PE,R-T / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1231 | `SAFE_EXTRACT` | `L-KBD-04102` | пэрыгъэтын | `STAND` | `MAKE_STAND_IN_FRONT` | `CAUSATIVE_STAND` | `root:R-T` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1232 | `SAFE_EXTRACT` | `L-WIKT-KBD-33820` | пэщӀэгъэтын | `MAKE_STAND_IN_FRONT` | `STAND` | `CAUSATIVE_STAND` | `root:R-T / wf:WF-T` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1233 | `SAFE_EXTRACT` | `L-WIKT-KBD-33820` | пэщӀэгъэтын | `MAKE_STAND_IN_FRONT` | `RISE` | `CAUSATIVE_STAND` | `root:R-T / wf:WF-T` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1235 | `SAFE_EXTRACT` | `L-KBD-04396` | тхьэгъэпсэу | `BLESSING` | `LIVER` | `PRAYER_BLESSING` | `root:R-TKH / wf:WF-TKHE-BLESSING` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1236 | `SAFE_EXTRACT` | `L-KBD-04396` | тхьэгъэпсэу | `BLESSING` | `SHAPELY` | `PRAYER_BLESSING` | `root:R-TH,R-TKH / wf:WF-TKHE-BLESSING` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1237 | `SAFE_EXTRACT` | `L-KBD-04407` | тхьэмщӀыгъу | `LIVER` | `BLESSING` | `PRAYER_BLESSING` | `root:R-TKH / wf:WF-TKHE-BLESSING` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1238 | `SAFE_EXTRACT` | `L-KBD-04407` | тхьэмщӀыгъу | `LIVER` | `SHAPELY` | `PRAYER_BLESSING` | `root:R-TKH / wf:WF-TKHE-BLESSING` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1239 | `SAFE_EXTRACT` | `L-KBD-04413` | тхьэхулъэху | `SHAPELY` | `BLESSING` | `PRAYER_BLESSING` | `root:R-TH,R-TKH / wf:WF-TKHE-BLESSING` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1240 | `SAFE_EXTRACT` | `L-KBD-04413` | тхьэхулъэху | `SHAPELY` | `LIVER` | `PRAYER_BLESSING` | `root:R-TKH / wf:WF-TKHE-BLESSING` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1241 | `SAFE_EXTRACT` | `L-KBD-04397` | тхьэгъэпцӀ | `PERJURER` | `OATH` | `OATH_FALSE` | `root:R-P1C1,R-TH,R-TKH / wf:WF-TKHE-OATH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1242 | `SAFE_EXTRACT` | `L-KBD-04845` | хьэдагъэкӀэ | `OF_COURSE` | `MEMORIAL_MEAL` | `FUNERAL` | `root:R-HED` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1243 | `SAFE_EXTRACT` | `L-KBD-04845` | хьэдагъэкӀэ | `OF_COURSE` | `OUTCAST` | `FUNERAL` | `root:R-HED` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1244 | `SAFE_EXTRACT` | `L-KBD-04852` | хьэдэӀус | `MEMORIAL_MEAL` | `OF_COURSE` | `FUNERAL` | `root:R-HED` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1245 | `SAFE_EXTRACT` | `L-KBD-04852` | хьэдэӀус | `MEMORIAL_MEAL` | `OUTCAST` | `FUNERAL` | `root:R-HED` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1246 | `SAFE_EXTRACT` | `L-KBD-04854` | хьэдэтемыхьэ | `OUTCAST` | `OF_COURSE` | `FUNERAL` | `root:R-HED` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1247 | `SAFE_EXTRACT` | `L-KBD-04854` | хьэдэтемыхьэ | `OUTCAST` | `MEMORIAL_MEAL` | `FUNERAL` | `root:R-HED,R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1248 | `SAFE_EXTRACT` | `L-KBD-04851` | хьэдрыхэегъу | `MORTAL_ENEMY` | `CORPSE` | `AFTERLIFE` | `root:R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1249 | `SAFE_EXTRACT` | `L-KBD-04853` | хьэдэлъэмыж | `CORPSE` | `MORTAL_ENEMY` | `AFTERLIFE` | `root:R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1250 | `SAFE_EXTRACT` | `L-KBD-04871` | хьэкӀэлъыкӀэ | `BATTLE` | `WELCOMING` | `HOSPITALITY` | `root:R-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1251 | `SAFE_EXTRACT` | `L-KBD-04933` | хьэщӀэхуэфӀ | `WELCOMING` | `BATTLE` | `HOSPITALITY` | `root:R-1E` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1252 | `KEEP_EXCEPTION` | `L-KBD-04878` | хьэлӀамэцӀыртӀ | `PASTRY_SWEET` | `STUFFED_PASTRY` | `TRADITIONAL_FOOD` | `root:R-LHE / wf:WF-LHE` | IS_A_DOMAIN(via=TRADITIONAL_FOOD) |
| 1254 | `KEEP_EXCEPTION` | `L-KBD-04881` | хьэлывэдэлъхьэ | `STUFFED_PASTRY` | `PASTRY_SWEET` | `TRADITIONAL_FOOD` | `root:R-LHE / wf:WF-LHE` | IS_A_DOMAIN(via=TRADITIONAL_FOOD) |
| 1258 | `KEEP_EXCEPTION` | `L-KBD-04888` | хьэмкӀэгу | `TWO_WHEELED_CART` | `HAWTHORN` | `FARM` | `c-root:R-HAE / c-wf:WF-HAE` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 1259 | `SAFE_EXTRACT` | `L-KBD-04894` | хьэмыгъашхэ | `A_SHELF` | `INHOSPITABLE` | `GREED` | `root:R-SHKH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1260 | `SAFE_EXTRACT` | `L-KBD-04930` | хьэщӀэмыгъашхэ | `INHOSPITABLE` | `A_SHELF` | `GREED` | `root:R-SHKH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1261 | `SAFE_EXTRACT` | `L-KBD-05408` | щхьэӀуо | `THRESH` | `PERMANENTLY` | `HEAD_OPEN` | `root:R-IWO,R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1262 | `SAFE_EXTRACT` | `L-KBD-05408` | щхьэӀуо | `THRESH` | `FULL` | `HEAD_OPEN` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1263 | `SAFE_EXTRACT` | `L-KBD-05409` | щхьэӀуу | `PERMANENTLY` | `THRESH` | `HEAD_OPEN` | `root:R-IWO,R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1264 | `SAFE_EXTRACT` | `L-KBD-05409` | щхьэӀуу | `PERMANENTLY` | `FULL` | `HEAD_OPEN` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1265 | `SAFE_EXTRACT` | `L-KBD-05410` | щхьэӀууду | `FULL` | `THRESH` | `HEAD_OPEN` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1266 | `SAFE_EXTRACT` | `L-KBD-05410` | щхьэӀууду | `FULL` | `PERMANENTLY` | `HEAD_OPEN` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1267 | `SAFE_EXTRACT` | `L-KBD-05428` | щхьэкӀуае | `GRIEF` | `TOUCHY` | `HEAD_DISEASE` | `root:R-KWA,R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1268 | `SAFE_EXTRACT` | `L-KBD-05429` | щхьэкӀуэ | `MESSENGER` | `GRIEF` | `HEAD_DISEASE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1269 | `SAFE_EXTRACT` | `L-KBD-05429` | щхьэкӀуэ | `MESSENGER` | `TOUCHY` | `HEAD_DISEASE` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1270 | `SAFE_EXTRACT` | `L-KBD-05430` | щхьэкӀуэн | `SADDEN` | `GRIEF` | `HEAD_DISEASE` | `root:R-KWA,R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1271 | `SAFE_EXTRACT` | `L-KBD-05430` | щхьэкӀуэн | `SADDEN` | `MESSENGER` | `HEAD_DISEASE` | `root:R-KWA,R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1272 | `SAFE_EXTRACT` | `L-KBD-05430` | щхьэкӀуэн | `SADDEN` | `TOUCHY` | `HEAD_DISEASE` | `root:R-KWA,R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1273 | `SAFE_EXTRACT` | `L-KBD-05431` | щхьэкӀуэх | `TOUCHY` | `GRIEF` | `HEAD_DISEASE` | `root:R-KWA,R-SHCHH,R-SHHYE,R-X / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1274 | `SAFE_EXTRACT` | `L-KBD-05431` | щхьэкӀуэх | `TOUCHY` | `MESSENGER` | `HEAD_DISEASE` | `root:R-KWA,R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1275 | `SAFE_EXTRACT` | `L-KBD-05431` | щхьэкӀуэх | `TOUCHY` | `SADDEN` | `HEAD_DISEASE` | `root:R-KWA,R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1276 | `SAFE_EXTRACT` | `L-KBD-05450` | щхьэпэлъахъшэ | `LOW_SHORT` | `INDOLENCE` | `HEAD_LOW` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1277 | `SAFE_EXTRACT` | `L-KBD-05467` | щхьэх | `INDOLENCE` | `LOW_SHORT` | `HEAD_LOW` | `root:R-SHCHH,R-SHHYE / wf:WF-SHHA` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1278 | `SAFE_EXTRACT` | `L-PESHCHYTYN` | пэщытын | `IN_FRONT_OF` | `RESIST` | `RESIST_ACTION` | `root:R-PE,R-T / wf:WF-T` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1284 | `SAFE_EXTRACT` | `L-WIKT-KBD-33796` | пэрыкӀуэтын | `STEP_AWAY` | `FRONT` | `MOVE_AWAY` | `root:R-KUET / wf:WF-KUET` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1285 | `SAFE_EXTRACT` | `L-WIKT-KBD-33796` | пэрыкӀуэтын | `STEP_AWAY` | `RETREAT` | `MOVE_AWAY` | `root:R-KUET / wf:WF-KUET` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1286 | `SAFE_EXTRACT` | `L-PESHCHESHCHEREY` | пэщэщэрей | `FUSSY` | `BUSTLING` | `FUSSY_QUALITY` | `root:R-PESHCHESHCH / wf:WF-PESHCHESHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1287 | `SAFE_EXTRACT` | `L-PESHCHESHCHALE` | пэщэщалэ | `FUSSY` | `BUSTLING` | `FUSSY_QUALITY` | `root:R-PESHCHESHCH / wf:WF-PESHCHESHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1288 | `SAFE_EXTRACT` | `L-PESHCHESHCHERILE` | пэщэщэрилэ | `FUSSY` | `BUSTLING` | `FUSSY_QUALITY` | `root:R-PESHCHESHCH / wf:WF-PESHCHESHCH` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1289 | `KEEP_EXCEPTION` | `L-WIKT-KBD-33853` | пэӀуджэжын | `REGRET` | `MAKE_JEALOUS` | `REGRET_ACTION` | `c-root:R-KHUEPS / c-wf:WF-KHUEPS` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 1290 | `KEEP_EXCEPTION` | `L-WIKT-KBD-33854` | пэӀужын | `REGRET` | `MAKE_JEALOUS` | `REGRET_ACTION` | `c-root:R-KHUEPS / c-wf:WF-KHUEPS` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 1291 | `SAFE_EXTRACT` | `L-WIKT-KBD-33819` | пэщӀэгъэлъын | `MAKE_LIE_IN_FRONT` | `LEAVE_LYING` | `CAUSATIVE_LIE` | `root:R-LHE / wf:WF-LHE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1292 | `SAFE_EXTRACT` | `L-PEZELHAFE` | пэзелъафэ | `RUNNY_NOSE` | `SYPHILIS` | `NOSE_AILMENT` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1293 | `SAFE_EXTRACT` | `L-PEIUE` | пэиуэ | `SYPHILIS` | `RUNNY_NOSE` | `NOSE_AILMENT` | `root:R-PE / wf:WF-PE` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1294 | `SAFE_EXTRACT` | `L-WIKT-KBD-33783` | пэрыгъэкӀуэтэн | `MOVE` | `APPROACH` | `CAUSATIVE_APPROACH` | `root:R-KUET / wf:WF-KUET` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1295 | `SAFE_EXTRACT` | `L-WIKT-KBD-33815` | пэщӀэгъэкӀуэтэн | `APPROACH` | `MOVE` | `CAUSATIVE_APPROACH` | `root:R-KUET / wf:WF-KUET` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1296 | `SAFE_EXTRACT` | `L-WIKT-KBD-33784` | пэрыгъэкӀуэтын | `MOVE_AWAY` | `CAUSATIVE_FOR` | `CAUSATIVE_MOVE` | `root:R-KUET / wf:WF-KUET` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1297 | `SAFE_EXTRACT` | `L-WIKT-KBD-33816` | пэщӀэгъэкӀуэтын | `CAUSATIVE_FOR` | `MOVE_AWAY` | `CAUSATIVE_MOVE` | `root:R-KUET / wf:WF-KUET` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1298 | `SAFE_EXTRACT` | `L-WIKT-KBD-33818` | пэщӀэгъэлъэдэн | `MAKE_RUN_UP_FRONT` | `RUN_TOWARD` | `CAUSATIVE_RUN` | `root:R-LHED / wf:WF-LHED` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1299 | `SAFE_EXTRACT` | `L-WIKT-KBD-33822` | пэщӀэгъэукӀуриен | `MAKE_FALL_UNDER_FRONT` | `FALL` | `CAUSATIVE_FALL` | `root:R-UKURIY / wf:WF-UKURIY` | 4 koşul sağlandı (morfolojik türev/aile) |
| 1300 | `KEEP_EXCEPTION` | `L-WIKT-KBD-33843` | пэщӀэфэхъуэн | `FALL_UNDER` | `OVERTURN` | `FALL_UNDER` | `c-root:R-XHW / c-wf:WF-FEKHU,WF-XU` | UI_INDIRECT_ONLY(Kavram duzeyi dolayli eslesme; kaynak lexeme ile hedef lexeme dogrudan ortak rootId/wordFamilyId tasimiyor) |
| 1301 | `KEEP_EXCEPTION` | `L-PERYTEDZHAP1E` | пэрытеджапӀэ | `PRIMARY_SCHOOL` | `SHARPENER` | `EDUCATION_PLACE` | `root:R-PE / wf:WF-PE` | IS_A_DOMAIN(via=EDUCATION_PLACE) |
| 1302 | `KEEP_EXCEPTION` | `L-PERYTKHUPS` | пэрытхупс | `SHARPENER` | `PRIMARY_SCHOOL` | `EDUCATION_PLACE` | `root:R-PE / wf:WF-PE` | IS_A_DOMAIN(via=EDUCATION_PLACE) |
