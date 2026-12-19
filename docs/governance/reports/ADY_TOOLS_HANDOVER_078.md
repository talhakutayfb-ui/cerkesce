# TASK-ADY-TOOLS-AND-METHODS-HANDOVER-078 — Bağımsız ADY Araçları, Yöntemler ve Çoklu Ajan Devir Kılavuzu

**Tarih:** 2026-12-19
**Aktif Depo Kökü:** `D:\projeler\Cerkesce` *(not: `E:\projeler\Cerkesce` mevcut değildir; harici yedek dizini `E:\Cerkesce_Backups\` erişilebilir durumdadır)*
**Taban Commit:** `7d686f6fd96b2e3d2c45da1e13cc28a7898dc864` (`HEAD === origin/main`)
**Kanonik Taban Sayıları:** `43.116` Lexeme (`ADY: 3.701 · KBD: 33.182 · COMMON: 6.233`, `lexemes.json`: `70.80 MB` / `74.235.038` bayt) · `17.992` aktif Concept · `4.674` Root · `7.952` WordFamily / Family · `373` Morfem

---

## 1. Araç Envanteri (Gerçek Konumlar, Bağımlılıklar, Girdi/Çıktılar)

### 1.1. Git'te İzlenen Çekirdek Araçlar (`tracked=True` — Tüm Ajanlar Erişebilir)

| Dosya | Satır | Çalışma Ortamı / Bağımlılık | Girdi | Çıktı |
|---|---:|---|---|---|
| `scripts/ady_ingestion_pipeline.py` | 997 | Python 3 stdlib (`argparse`, `csv`, `hashlib`, `html`, `json`, `re`, `shutil`) | `public/data/`, `public/data/linguistic/`, `public/data/dictionaries.json`, karar CSV'si | `audit_candidates.csv`, `audit_summary.json`, `dry_run_report.json`, `apply_report.json`, `rollback_report.json` + SHA-256 yedek manifestosu (`CanonicalTransaction`) |
| `scripts/validate-linguistic.mjs` | 670 | Node.js (`npm run validate:data`) | `public/data/linguistic/*.json` | 56 bütünlük kontrolü (`PASS`/`FAIL`) |
| `scripts/canonical-impact-guard.ts` | 98 | `tsx` (`npm run guard:impact`) | `HEAD` vs çalışma ağacı `public/data/linguistic/` | `VERDICT: SAFE / REVIEW / BLOCK` (`--json` ile makine-okunur JSON) |
| `scripts/sync-morphology-caches.ts` | 301 | `tsx` | `lexemes.json` → `roots.json`, `families.json`, `word_families.json` | ADR-GOV-018 uyumlu morfoloji önbellek eşitlemesi *(yalnızca kök/WF değişikliğinde)* |
| `src/lib/normalizers/lexemeProvenanceResolver.ts` | 344 | TypeScript | `public/data/dictionaries.json`, `src/data/dictionaries.json`, `sources[]`, `ipaSource` | Kaynak ailesi tekilleştirme, `auditDictionariesRegistry()`, IPA köken çözümlemesi |
| `src/lib/governance/canonicalIntegrityGuard.ts` | 743 | TypeScript | Kanonik Lexeme/Concept/Sense/Root değişim çiftleri | `SAFE` / `REVIEW` / `BLOCK` etki analizi ve `affectedTestFiles` |

### 1.2. Yerel Görev Betikleri (`storage/` — `.gitignore` Altında, Yalnızca Yerel Diskte)

> **Önemli:** `storage/` klasörü `.gitignore` altındadır; bu dosyalar GitHub'da yer almaz, yalnızca `D:\projeler\Cerkesce\storage\` üzerinde bulunur.

| Dosya | Satır | Görev / Amaç | Başlıca Çıktılar |
|---|---:|---|---|
| `storage/ady_mass_075/build_mass_audit_075.py` | 550 | `TASK-075` 52.848 tekil saf ADY madde başı taraması ve 6 sınıf bölümlemesi | `storage/ady_mass_075/audit_075_summary.json`, `decisions_075_master.csv`, `batches/batch_01..09.csv` |
| `storage/ady_mass_075/build_turkish_bridge_075b.py` | 469 | İlk salt-okunur Türkçe anlam köprüsü (`KBD → TR → ADY`) analizi | `storage/ady_mass_075/turkish_bridge_decisions_075b.csv`, `turkish_bridge_pipeline_ready_075b.csv`, `turkish_bridge_summary_075b.json` |
| `storage/ady_bridge_076/build_semantic_bridge_076.py` | 552 | `TASK-076` 15.734 `REVIEW_SEMANTIC` adayının 8 sınıflı bölümlemesi ve 100 çift seçimi | `storage/ady_bridge_076/bridge_076_decisions.csv`, `bridge_076_summary.json`, `decisions_076_master.csv`, `batches/batch_01..04.csv` |
| `storage/ady_mass_077/build_mass_bridge_077.py` | 651 | `TASK-077` geliştirilmiş çift yollu (`Path A + Path B`, 1960/AIG/ThreeVolumes ayrıştırıcılı + ters RU/EN) köprü | `storage/ady_mass_077/decisions_077_full.csv`, `decisions_077_master.csv`, `audit_077_summary.json`, `batches/batch_01..04.csv` |

### 1.3. Yerel Sözlük Arşivi (`public/data/`) ve Rol Ayrımı

- **7 Saf ADY Madde Başı Sözlüğü** (`ady_ingestion_pipeline.py` tarafından `pureAdyDictionaries` olarak sayılır):
  1. `0.Ady-Ady_AIG.json` — `AIG (2006)` (`AIG_2006`)
  2. `2.Ady-Ara.json` — `Lash (2013)` (`LASH_2013`)
  3. `3.Ady-En.json` — `Derleme Kaynak` (`DERLEME_ADY_EN`)
  4. `30.Ady-Rus_ThreeVolumes.json` — `Enstitüsü (2011)` (`AC_ENSTITUSU_2011`)
  5. `33.Ady-Rus-1960.json` — `Şıgaje (1960)` (`SHIGAJE_1960`)
  6. `4.Ady-En_Adam.json` — `Shagash (2020)` (`SHAGASH_ADAM_2020`)
  7. `7.Ady-Rus_Tharkaho.json` — `Tharkaho (1991)` (`THARKAHO_1991`)
- **Açıkça Hariç Tutulan KBD Dosyaları** (`EXCLUDED_KBD_FILES` — saf ADY tanıklığı sayılmaz!):
  - `1.Ady-Ady_AP.json`, `5.Ady-Rus_Qarden.json`, `6.Ady-Rus_Sherdjes.json`, `36.Kbd-Rus-Aciklamali-LSD.json`
- **Türkçe Anlam Köprüsü & İki Lehçeli Yardımcı Sözlükler:**
  - `8.Ady-Tur_Huvaj.json`, `28.Tur-Ady_Huvaj.json` (`HUVAJ_2007` — tek kaynak ailesi!)
  - `29.Tur-Ady_Teshu.json` (`TESHU_1991`)
  - `31.Tu-Ady_Hilmi.json` (`HILMI_2013`)
- **Ters RU/EN Çapraz Doğrulama Kaynakları:**
  - `23.Rus-Ady_Blaghoj.json`, `24.Rus-Ady_UAG.json`, `25.Rus-Ady_UASP.json`
  - `10.En-Ady_Adam.json`, `9.En-Ady.json`

### 1.4. Korunması Gereken Eski / Tek Seferlik Betikler
Depo kökündeki eski `apply_*.py`, `dry_run_*.py`, `inspect_*.py` dosyaları ve `scripts/curate-*.py` tarihsel görev betikleridir. **Yeni ADY eklemelerinde yalnızca `scripts/ady_ingestion_pipeline.py` kullanılmalıdır.**

---

## 2. Gerçek Çalıştırılabilir PowerShell Komutları

Tüm komutlar `D:\projeler\Cerkesce` dizininden çalıştırılır.

### 2.1. `ady_ingestion_pipeline.py` Doğrulanmış CLI Parametreleri

Ortak parametreler (4 alt komutun tamamında geçerli):
- `--data-dir` (varsayılan: `public/data`)
- `--ling-dir` (varsayılan: `public/data/linguistic`)
- `--dictionaries-json` (varsayılan: `public/data/dictionaries.json`)
- `--out-dir` (**zorunlu**)
- `--min-pure-sources` (varsayılan: `4`)

Alt komuta özgü parametreler:
- `dry-run`: `--decisions <csv>` (**zorunlu**)
- `apply`: `--decisions <csv>` (**zorunlu**), `--backup-dir <dizin>` (**zorunlu**), `--allow-backup-overwrite` (opsiyonel bayrak — normalde kullanmayın!)
- `rollback`: `--backup-dir <dizin>` (**zorunlu**)

### 2.2. Salt-Okunur Komutlar (Kanonik Veriye Dokunmaz)

```powershell
Set-Location "D:\projeler\Cerkesce"

# 1) Depo ve Git eşitlik kontrolü
git rev-parse HEAD
git rev-parse origin/main
git status -s public/data/linguistic/

# 2) AUDIT (salt-okunur) — 2026-12-19 canlı doğrulama çıktısı: candidateCount=154 (43116 lexeme, 3701 ADY)
python scripts/ady_ingestion_pipeline.py audit `
  --out-dir storage/ady_audit_next `
  --min-pure-sources 4

# 3) DRY_RUN (salt-okunur) — karar CSV'sini doğrulamak için
python scripts/ady_ingestion_pipeline.py dry-run `
  --decisions storage/ady_batch_next/decisions.csv `
  --out-dir storage/ady_batch_next/dry_run `
  --min-pure-sources 4

# 4) Veri doğrulama ve etki analizi (salt-okunur)
npm run validate:data
npm run guard:impact
npx tsx scripts/canonical-impact-guard.ts --json
```

### 2.3. Kontrollü Yazma Komutu (`APPLY` — Yalnızca `DRY_RUN` `rejectedCount=0` Sonrası!)

```powershell
# UYARI: Kanonik public/data/linguistic/lexemes.json dosyasını atomik olarak günceller.
# Önce mutlaka DRY_RUN çıktısında rejectedCount == 0 olduğunu doğrulayın.
python scripts/ady_ingestion_pipeline.py apply `
  --decisions storage/ady_batch_next/decisions.csv `
  --out-dir storage/ady_batch_next/apply `
  --backup-dir storage/backups/ady_batch_next `
  --min-pure-sources 4

# Her APPLY sonrasında zorunlu kontroller:
npm run validate:data
npx tsx scripts/canonical-impact-guard.ts --json
```

### 2.4. Nihai Test, Build ve Git Komutları

```powershell
npx tsc --noEmit
# DİKKAT: Paralel Vitest 70 MB lexemes.json okurken zaman aşımına takılabilir; --maxWorkers=1 kullanın.
npx vitest run --maxWorkers=1 src/tests/AdyMassBridge077.test.ts src/tests/CanonicalIntegrityGuard046.test.ts
npx vitest run --config vitest.cert.config.ts --maxWorkers=1
npm run build
git diff --check
```

---

## 3. Ortak CSV Karar Şeması (Tüm Ajanlar İçin Tek Sözleşme)

### 3.1. `ady_ingestion_pipeline.py` Giriş Şeması (`decisions.csv`)

Zorunlu / standart 11 sütun (UTF-8):

```csv
id,form,pos,conceptId,kbdId,kbdForm,decision,tr,en,ru,etymologyType
```

Opsiyonel desteklenen sütunlar (kodda doğrulanmıştır): `ar`, `donorLanguage`, `ipa`, `ipaSource`.
- `decision`: Yalnızca `APPROVE` olan satırlar eklenir; diğerleri (`REVIEW`, `REJECT` vb.) red listesine düşer.
- `pos`: `noun | verb | adj | adv | phrase | propn | interj | num | part | pron | prefix | adp | conj`.
- `ipa` boşsa veya Kiril içeriyorsa pipeline otomatik kural tabanlı IPA üretir ve **`ipaSource: "alphabet-ady-016"`** yazar.
- Pipeline yasaklı morfoloji alanlarını (`rootId`, `rootIds`, `wordFamilyId`, `root`, `rootForm`, `derivation`) yeni kayda **eklemez**.

### 3.2. Tam İzlenebilirlik Denetim Şeması (`decisions_077_full.csv` / `bridge_076_decisions.csv`)

```csv
id,adyForm,kbdId,kbdForm,trMeaning,conceptId,senseRef,pos,sourceDicts,authors,works,years,sourceFamilies,ipaSource,acceptanceReason,en,ru
```

### 3.3. 8 Standart Karar Sınıfı

| Sınıf | Anlamı |
|---|---|
| `ATTESTED_READY` | `>= 2` saf ADY tanığı + Türkçe köprü + EN/RU doğrulama + POS uyumu + aktif Concept + sıfır mükerrer |
| `ALREADY_EXISTS` | Biçim kanonik `lexemes.json` içinde zaten mevcut (`ADY`, `COMMON` veya aynı biçimli `KBD`) |
| `REVIEW_SEMANTIC` | Çoklu ADY adayı, belirsiz POS/Sense veya eksik EN/RU çapraz doğrulama |
| `REVIEW_HOMONYM` | Sözlükte `II` / `III` homonim işareti veya çelişen ana anlamlar (ör. `шъун`) |
| `REVIEW_DIALECT` | ADY etiketli kaynakta KBD-özel grafem (`кхъ`, `щӀ`, `фӀ`) veya belirsiz lehçe kimliği |
| `REVIEW_SOURCE` | Yalnızca `1` saf ADY kaynakta tanıklı (ikinci bağımsız kaynak bekleniyor) |
| `NEEDS_CONCEPT_DECISION` | Aktif ve uygun İngilizce ID'li Concept bulunmuyor (ör. Türkçe ID'li `ARZU_ISTEK`, `PSY1UPE`) |
| `REJECTED_SYNTHETIC` | Yalnızca `DialectConverter` / sentetik `dialectVariants.adyghe` önerisi (`0` saf ADY tanığı) |

---

## 4. Kaynak Doğrulama, 10 Adımlı Manuel Kılavuz ve Web Kaynakları

### 4.1. 10 Adımlı Manuel Çalışma Kılavuzu

1. **Yerel KBD sözlüğünden kelime bulma:** `lexemes.json` içindeki `dialect: "KBD"` kaydının `id`, `form`, `pos`, `conceptId` ve `senses[]` alanlarını çıkarın.
2. **Türkçe anlamını çıkarma:** KBD kaydının `senses[].tr` (yoksa `tr`) değerini atomik ifadelere bölün; Türkçe küçük harf dönüşümünde **`İ → i`**, **`I → ı`** kullanın (birleşik nokta U+0307 temizlenir).
3. **Aynı anlamın ADY karşılıklarını arama:** `8.Ady-Tur_Huvaj.json`, `28.Tur-Ady_Huvaj.json`, `29.Tur-Ady_Teshu.json`, `31.Tu-Ady_Hilmi.json` dosyalarında Türkçe karşılıktan ADY madde başlarını bulun.
4. **Saf ADY kaynak tanıklıklarını karşılaştırma:** Aday ADY biçiminin 7 saf ADY sözlüğünden en az **2'sinde** (öncelikle `>= 4`) doğrudan tekil madde başı olduğunu ve KBD-özel grafem (`кхъ`/`щӀ`/`фӀ`) taşımadığını doğrulayın.
5. **Homonim ve POS ayrımı:** Sözlük maddesinde `II`/`III` varsa veya `шъун` gibi çatışan birincil anlamlar (*гнить* vs *ıslanmak*) bulunuyorsa `REVIEW_HOMONYM` olarak ayırın. `Масд.`/`имасд.` → `verb`; `къып.`/`прил.` → `adj`; `нареч.` → `adv`; tekil isim çekimleri → `noun`.
6. **Concept/Sense doğrulaması:** Hedef `conceptId` `concepts.json` içinde `status: "active"` olmalı, Türkçe ID'li/geniş/test-kilitli olmamalı ve EN/RU anlamı ADY tanıklığıyla örtüşmelidir.
7. **Kaynak/yazar/eser/yıl bilgisini kaydetme:** Bilinmeyen yılı **asla uydurmayın** (`Derleme Kaynak` yıl boş bırakılır). `sourceFamilies` ile kopya eserleri tekilleştirin.
8. **`AUDIT` ve `DRY_RUN` çalıştırma:** `ady_ingestion_pipeline.py dry-run` çıktısında `rejectedCount == 0` ve `skippedExistingCount == 0` olduğunu doğrulayın.
9. **Onaylı kayıtları `APPLY` ile ekleme:** En fazla `<= 50` kayıtlık partilerle, her parti için ayrı `--backup-dir` vererek uygulayın.
10. **Test ve Git teslimatı:** Taban sayısı testlerini (16 dosya) hizalayın, `validate:data`, `guard:impact`, `tsc --noEmit`, hedefli Vitest (`--maxWorkers=1`), `test:cert` (`--maxWorkers=1`), `npm run build` ve `git diff --check` geçtikten sonra **veri ve testleri ayrı commit'lerle** fast-forward push yapın.

### 4.2. Web Kaynakları Kuralları (`robots.txt` Doğrulandı: 2026-12-19)

| Kaynak | `robots.txt` Kısıtları | İzin Verilen Kullanım | Bağımsız ADY Kaynağı mı? |
|---|---|---|---|
| **Murat Topçu** (`https://www.cerkessozluk.com/`) | `Disallow: /admin`, `/api`, `/login`, `/*?q=` | **Yalnızca manuel tekil doğrulama.** Otomatik toplu kazıma / `?q=` / `/api` sorgusu **YASAK**. | Kaynak eserine göre kontrol edilmeli; toplu veri çekilmez. |
| **Adigebze** (`https://adigebze.org/`, © Seyfi Tokuç) | `Disallow: /admin`, `/api/`, `/search` | **Tekil madde sayfaları** (`/dictionary/<kelime>`) ve `/about` incelenebilir (aralıklı, düşük hacimli). | **Hayır.** `/about` sayfasına göre ADY kayıtları yerel arşivimizdeki **Fahri Huvaj (2007)** (`HUVAJ_2007`) ve Abaze (2005) eserlerinin dijital kopyasıdır; Bagov (1999) ve Bijoyev (2016) Doğu (KBD) eserleridir. |

**Kesin kural:** `adigebze.org` üzerindeki Huvaj maddeleri yerel `8.Ady-Tur_Huvaj.json` / `28.Tur-Ady_Huvaj.json` dosyalarından ayrı **ikinci bağımsız kaynak sayılmaz**. Toplu kazıma betiği hazırlanmaz.

---

## 5. `KBD → TR → ADY` Çift Yollu Algoritması (`build_mass_bridge_077.py`)

- **Path A (`KBD → Türkçe Sense → Concept → ADY`):**
  Her kanonik KBD kaydının her `senses[]` girdisi için Türkçe anlamlar çıkarılır → Türkçe köprü sözlüklerinden ADY adayları bulunur → en az 2 saf ADY kaynağı + homonim yok + kesin `POS` uyumu + **en az bir doğrudan EN veya RU eşleşmesi** (`PA1..PA5` kuralları) şart koşulur. Türkçe eşleşme tek başına **asla** kabul edilmez.
- **Path B (Concept-Exact `TR` + Doğrudan `EN`/`RU`):**
  Her `>= 2` saf ADY madde başı için doğrudan `EN`/`RU` tanımları (ve ters RU/EN sözlük doğrulaması) aktif `Concept` ile kesiştirilir, Türkçe köprü tanığıyla birleştirilir, KBD POS'uyla çelişmediği doğrulanır (`PB1..PB2`).
- **Rusça ayrıştırma kuralları (`extract_ru_improved`):**
  - `ThreeVolumes`: `Масд.`, `-хэм.`, `-мэ.` sonrasındaki ilk Rusça tanım alınır; örnek cümleler ve Çerkesçe digraflar kesilir.
  - `1960` / `AIG`: başlık ve parantez çekimi atılır, `имасд.` / `къып.` / `>` sonrasındaki ilk Rusça tanım alınır.
  - `Tharkaho`: ilk Çerkesçe karakter/digraf (`Ӏ`, `шъ`, `жъ`, `чъ`, `гъ`, `хъ`, `къ`, `лъ`, `пӀ`, `тӀ`, `цӀ`, `кӀ`, `чӀ`, `щӀ`, `фӀ`, `дз`, `дж`, `жь`, `уэ`) görüldüğünde durulur.
- **9 Hassas Kavram Dışlama Listesi (otomatik eşleştirme kapalı):**
  `ONE`, `OTHER`, `WELL`, `BACK`, `PUT`, `EARTH`, `HAND`, `MATERIAL`, `FABRIC`
  *(Ayrıca Türkçe-ID'li/bozuk kavramlar `ARZU_ISTEK`, `DONEM`, `ARKADAS`, `SOLEN`, `YARARLI`, `TEL`, `PSY1UPE`, `TENSOR`, `AY_A`, `MILL_DAM`, `TOBACCO_SMOKE`, `HATEFULLY`, `DISDAINFUL`, `DEBTOR`, `BOARD` ve test-kilitli kavramlar dışlanır.)*

---

## 6. Güvenlik Kapıları ve Mimari Değişmezler

1. **`validate:data` (56/56 PASS):** Mükerrer ID `0`, kırık `conceptId` `0`, kırık `senses[].conceptId` `0`, IPA Kiril sızıntısı `0`, `ADR-GOV-018` önbellek sapması `0`.
2. **`guard:impact`:** Commit öncesi `APPLY` sonrası `blockCount === 0`, `invariantViolationCount === 0`, `modifiedCount === 0`, `removedCount === 0`; commit sonrası **`VERDICT: SAFE`**.
3. **Değişmezlik:** `KBD` (`33.182`), `COMMON` (`6.233`), `Concept` (`17.992`), `Root` (`4.674`), `WordFamily` / `Family` (`7.952` / `7.952`) dokunulmadan korunur. Yeni ADY kayıtlarına kanıtsız `rootId`/`wordFamilyId` eklenmez.
4. **IPA kökeni:** Kural tabanlı IPA `ipaSource: "alphabet-ady-016"` olarak etiketlenir; sözlük IPA'sı gibi gösterilmez.
5. **Dosya biçimi:** `public/data/linguistic/*.json` UTF-8 **BOM'suz, tek satır (minified)** kalır. `TASK-056` gereği Git LFS veya JSON sharding açılmaz.
6. **Git hijyeni:** `git add .`, `reset --hard`, `git clean`, `--force` yasaktır. Görev dışı çalışma ağacı dosyaları (`AGENTS.md`, `KelimeDetayDrawer.tsx.backup` vb.) korunur.

---

## 7. Yedekleme ve Rollback Prosedürü

### 7.1. Mevcut Doğrulanmış Yedek Konumları

- Yerel taban yedekleri: `storage/backups/pre_067_baseline/`, `final_closure_071/`, `pre_075_baseline/`, `pre_076_baseline/`, `pre_076b_tb28_baseline/`, `pre_077_baseline/` ve parti yedekleri (`ady_mass_075_batch_01..09`, `ady_bridge_076_batch_01..04`, `ady_bridge_076b_tb28`, `ady_mass_077_batch_01..04`).
- Bağımsız disk ZIP yedeği (`TASK-071` tabanı): `E:\Cerkesce_Backups\Cerkesce_Final_Closure_071_2026-12-19.zip` (SHA-256: `7c6cef27ce29dc34ac101ff08f418e1487540f871c5dbf1cd972b59ee8759bbf`).

### 7.2. Rollback PowerShell Komutu

```powershell
Set-Location "D:\projeler\Cerkesce"

# Başarısız bir partiyi SHA-256 doğrulamalı yedeğinden geri yükler:
python scripts/ady_ingestion_pipeline.py rollback `
  --backup-dir storage/backups/ady_batch_next `
  --out-dir storage/ady_batch_next/rollback

# Geri dönüş sonrası zorunlu doğrulama:
npm run validate:data
npm run guard:impact
```

---

## 8. Çoklu Ajan Görev Dağılımı (Tek CSV Sözleşmesi)

| Ajan | Sorumluluk Alanı | Ürettiği / Tükettiği Çıktı |
|---|---|---|
| **Claude** | Yerel betik çalıştırma (`audit` / `dry-run` / `apply` / `rollback`), UI ve arama entegrasyonu, test hizalama, build ve Git teslimatı | Karar CSV'sini tüketir → `lexemes.json`, regresyon testi, ayrı veri/test commit'leri |
| **Gemoş** | Dilbilimsel kaynak ve anlam doğrulaması, `REVIEW_HOMONYM` (`шъун` vb.) ve `REVIEW_SEMANTIC` incelemesi, Sense/Concept/POS kararı | Ortak 11/17 sütunlu CSV'de `decision=APPROVE / REVIEW / REJECT` + kaynak/yazar/eser/yıl alanları |
| **Monika** | Kod ve veri bütünlüğü denetimi (`validate:data`, `guard:impact`, ADR-GOV-018, kaynak ailesi bağımsızlığı, test kilidi uyumu) | Denetim onayı (`SAFE` / `BLOCK` gerekçesi) |
| **Free AI** | GitHub üzerinden **salt-okunur** inceleme (`scripts/ady_ingestion_pipeline.py`, `docs/`, `src/tests/`, commit geçmişi) | Bulgular ve öneri listesi *(yerel `storage/` `.gitignore` altında olduğundan CSV özetleri PR/mesaj üzerinden paylaşılır)* |

---

## 9. Bilinen Sınırlamalar

1. **`storage/` `.gitignore` altındadır:** `build_mass_audit_075.py`, `build_turkish_bridge_075b.py`, `build_semantic_bridge_076.py`, `build_mass_bridge_077.py` ve ham yedekler GitHub'da değildir; yalnızca yerel `D:\projeler\Cerkesce\storage\` dizinindedir.
2. **`lexemes.json` dosya boyutu (`70.80 MB`):** GitHub `GH001` bilgilendirme uyarısı verir (100 MB sert sınırına kadar yaklaşık `29 MB` boşluk vardır).
3. **Paralel Vitest CPU çekişmesi:** Çoklu worker ile `npm test` veya `test:cert` koşulursa 70 MB parse nedeniyle 5s zaman aşımı oluşabilir; daima **`--maxWorkers=1`** kullanın.
4. **16 Sabit Taban Sayısı Testi:** Her yeni ADY eklemesinde `src/tests/` içinde `43116` ve `3701` geçen şu 16 dosya güncellenmelidir: `AdyExpansion055`, `AdyIngestionPipeline042`, `AdyMassBridge077`, `AdyMassExpansion075`, `AdyPipelineLivePilot043`, `AdySemanticBridge076`, `ConceptIdentityResolution033`, `FinalClosure067_070`, `IndependentAdyExpansion030`, `IndependentAdyExpansion031`, `IndependentAdyExpansion034`, `IndependentAdyExpansion035`, `IndependentAdyPilot028`, `IndependentAdyPilot029`, `MorphCacheIntegrity`, `Wave3BQuality036`.
5. **Tarihsiz 14 sözlük:** `auditDictionariesRegistry()` içinde gerçek basım yılı bulunamadığı için `REVIEW` durumundadır (uydurma yıl yazılmaz).
6. **Kalan havuzlar:** `14.957` `REVIEW_SEMANTIC` (`>= 2` saf ADY), `525` homonim (`REVIEW_HOMONYM`), `29.925` tek kaynaklı ADY (`REVIEW_SOURCE`), `10` `REVIEW_DIALECT`, `5.392` `REJECTED_SYNTHETIC`.
7. **Web kısıtları:** `cerkessozluk.com` ve `adigebze.org` üzerinde toplu kazıma/API sorgulaması yapılmaz.
8. **Yol farkı:** Bazı eski belgelerde geçen `E:\projeler\Cerkesce` mevcut değildir; aktif depo `D:\projeler\Cerkesce` konumundadır.

---

## 10. Sonraki Ajan İçin İlk Uygulanabilir Adım

1. **Tabanı doğrula:** `git rev-parse HEAD` ve `git rev-parse origin/main` çıktılarının **`7d686f6fd96b2e3d2c45da1e13cc28a7898dc864`** olduğunu kontrol et; `npm run validate:data` (`56/56 PASS`) çalıştır.
2. **En küçük, en değerli ilk paketle başla (`Gemoş` → `Claude`):**
   - `TASK-076B`'den `REVIEW`'da bırakılan 3 yüksek-tanıklıklı adayı çöz:
     - `шъун`: `DECAY` (*çürümek, bozulmak*) ve `GET_WET` (*ıslanmak*) ayrımı için çift Sense kararı.
     - `шӀоигъу`: Türkçe `ARZU_ISTEK` yerine aktif İngilizce `DESIRE` / `WISH` Concept seçimi ve `noun`/`adj` ayrımı.
     - `ӀэпэӀас`: `SKILLFUL` kavramı için `adj` (*becerikli, hamarat*) vs `noun` (*usta*) POS doğrulaması.
3. Ardından `python scripts/ady_ingestion_pipeline.py audit --out-dir storage/ady_079_audit --min-pure-sources 4` çıktısındaki **154** `>= 4` kaynaklı adaydan `Gemoş` onayıyla `<= 50` kayıtlık `decisions.csv` oluştur, `dry-run` (`rejectedCount=0`) → SHA-256 yedekli `apply` → `validate:data` → `guard:impact` → 16 test hizalama → ayrı veri/test commit + fast-forward push akışıyla ilerle.
