# TASK-GRAPH-001F — Faz 2C-1 Post-Execution Veri Bütünlüğü Denetim Raporu

- **Tarih:** 2026-12-13 15:46:28
- **Çalışma Modu:** `STRICT READ-ONLY` (Canlı veri yazımı, Git commit/push/merge ve otomatik düzeltme yapılmamıştır)
- **Denetlenen Commit:** `8923884e` (`feat(graph): apply TASK-GRAPH-001F Phase 2C-1 safe morphological separation (637 edges)`)
- **Genel Denetim Hükmü:** **PASS (8 / 8 KONTROL GEÇTİ)**

## 1. İncelenen Dosyalar ve SHA-256 Bütünlük Kilidi

| Dosya | SHA-256 Özeti | Salt-Okunur Kilit |
| :--- | :--- | :---: |
| `public\data\linguistic\lexemes.json` | `dfd9d2366ca608266df879e6db7cbd4752b801e13b9dd09aef4dd1dcfb822507` | `VERIFIED` |
| `storage\graph_001f_faz0_manifest.json` | `84109e70e1c3c5353259cca9cda2cb0088f5ba072011e1b21347e501fa72693d` | `VERIFIED` |
| `storage\graph_001f_faz2c_637_candidates.json` | `ed916c932a17339f163d3c7ed3115ce64daf07e44c5ea3e865625cbc1dd0d35a` | `VERIFIED` |
| `storage\_archive\graph_001f_faz2c1_uygulanan_20261213T122939Z.json` | `02837b7750f8b4dc5be18e0931f2660b58950b528d59050f17e0a75180a1daf3` | `VERIFIED` |
| `storage\_txn\graph_001f_txn_20261213T122939Z_faz2c1.json` | `2658e1d6b8dc990aba039c38a14e1d8dbf1b9143f414938076a89215dbab2773` | `VERIFIED` |
| `storage\_backups\lexemes_001f_faz2c1_20261213T122939Z.json` | `bcb736c0a246073866d3e8c06b16735262a6b26e79b6bd42184bfff1e6e290ee` | `VERIFIED` |
| `public\data\linguistic\roots.json` | `1c9e1ff1e1c9852923b4bcf0c4a35d6a95087c20af40fd78013a852a8281db77` | `VERIFIED` |
| `public\data\linguistic\word_families.json` | `b21c6b82cddbab3277ec2138ba32392ab7ff68b9305d6a7afc6a23f6ed89e763` | `VERIFIED` |
| `public\data\linguistic\concepts.json` | `215f3a5b148258ecb12b439b5841a7c5acfdd186f353ad28a09242db0c08c44c` | `VERIFIED` |
| `public\data\linguistic\morphemes.json` | `f16072471e8e609855dc1c3f0f6c85e987c2960caaebdfa2226236e26c554823` | `VERIFIED` |

## 2. Sekiz Noktalı Bağımsız Veri Bütünlüğü Denetim Matrisi

| # | Kontrol Başlığı | Sonuç | Ölçülen Değer | Kanıt | Açık Risk |
| :---: | :--- | :---: | :--- | :--- | :--- |
| **1** | Canlı İlişki Sayısı (`2.186`) | **PASS** | 2186 toplam / 2186 benzersiz (mükerrer=0) | `public/data/linguistic/lexemes.json` (41,753 lexeme) tarandı; yedek (2,823) - çıkarılan (637) = 2,186 | Yok (`0` açık risk). |
| **2** | Arşiv Tekilliği (`637` Benzersiz Kenar) | **PASS** | 637 kayıt / 637 benzersiz (aday listesi uyumu=True) | `storage\_archive\graph_001f_faz2c1_uygulanan_20261213T122939Z.json` ile `storage\graph_001f_faz2c_637_candidates.json` küme farkı: `0` eksik, `0` fazla | Yok (`0` açık risk). |
| **3** | Arşivlenen `637` Kenarın Canlıdan Temizliği | **PASS** | 0 / 637 canlı veride kaldı | 637 arşiv anahtarının tamamı canlı `lexemes.json` `relatedConcepts` dizilerinde sorgulandı (`0` eşleşme) | Yok (`0` açık risk). |
| **4** | Diğer `2.186` İlişkinin Değişmeden Korunması | **PASS** | 2.186 / 2.186 korunmuş (eksik=0, fazla=0, değişen=0) | Yedek (`lexemes_001f_faz2c1_20261213T122939Z.json`) ile nesne düzeyinde birebir diff; kalan dağılım: `THEMATIC_ONLY=1535`, `SEMANTIC_CONFIRMED=272`, `REVIEW_REQUIRED=379` | Yok (`0` açık risk). |
| **5** | Manifest SHA-256 Eşleşmesi | **PASS** | `dfd9d2366ca608266df879e6db7cbd4752b801e13b9dd09aef4dd1dcfb822507` (Manifest uyumu=True, iliskiSayisi=2186) | `storage\graph_001f_faz0_manifest.json` `dosyalar.lexemes.json.sha256` ve `uygulamaGecmisi[-1]` (`altFaz=2C-1`) canlı dosya SHA-256 özetiyle birebir aynı | Yok (`0` açık risk). |
| **6** | İşlem Günlüğü (`COMMITTED`) Durumu | **PASS** | `durum=COMMITTED` (`2823 -> 2186`, `-637`, `sonrakiSha256` eşleşti) | `storage\_txn\graph_001f_txn_20261213T122939Z_faz2c1.json` (`islemId=001f-faz2c1-20261213T122939Z`, `bitisUtc=20261213T122941Z`) | Yok (`0` açık risk). |
| **7** | Korumalı Kümelerin (`91`, `87`, `70`, `56`) Bütünlüğü | **PASS** | 91/91 kök üyelik | 87/87 semantik-asimetrik (80+8) | 70/70 erişilemeyen | 56/56 anatomik | Canlı `lexemes.json` içinde: `REGISTRY_MEMBERSHIP_GAP=91/91`, `ASYMMETRIC_REVERSE=80/80`, `HIGH_GLOSS_OVERLAP=8/8` (`87/87` benzersiz), `korunan70=70/70`, `korunan56=56/56` | Düşük/Yönetilen Risk: Kümeler eksiksiz korundu; ancak `87` semantik/asimetrik, `70` erişilemeyen ve `56` anatomik küme henüz `Faz 2C-2` / `Faz 3` / `Faz 4` karar kapılarında işlenmeyi bekliyor (`LOCKED`). |
| **8** | `rootIds` ve `wordFamilyId` Bağlantı Bütünlüğü | **PASS** | 0 kayıp (41.753 lexeme; rootId farkı=0, rootIds farkı=0, wordFamilyId farkı=0, diğer alan farkı=0) | Canlı `lexemes.json` ile yedek (`lexemes_001f_faz2c1_20261213T122939Z.json`) arasında `relatedConcepts` dışındaki tüm alanlar (`rootId`, `rootIds`, `wordFamilyId`, `conceptId`, `form`, `senses` vb.) `41.753 / 41.753` birebir özdeş; `roots.json`, `word_families.json` ve `morphemes.json` SHA-256 değerleri değişmedi | Yok (`0` açık risk). |

## 3. Sayısal Geçiş ve Kalan Sınıf Özeti

| Katman / Sınıf | Faz 2C-1 Öncesi | Çıkarılan | Faz 2C-1 Sonrası (Canlı) |
| :--- | :---: | :---: | :---: |
| `SEMANTIC_CONFIRMED` | 272 | 0 | **272** |
| `THEMATIC_ONLY` | 2.172 | -637 | **1535** |
| `REVIEW_REQUIRED` | 379 | 0 | **379** |
| **Toplam `relatedConcepts`** | **2.823** | **-637** | **2186** |
