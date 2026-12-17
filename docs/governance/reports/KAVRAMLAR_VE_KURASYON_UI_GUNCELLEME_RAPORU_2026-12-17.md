# `/kavramlar` & Admin Kürasyon UI — Güncelleme ve Doğrulama Raporu (2026-12-17)

**Tarih:** 2026-12-17  
**Kapsam:** `/kavramlar` arayüz/veri düzeltmeleri, `/admin/curation/single` & `/admin/curation/concepts` yenilemeleri, kritik kaydetme/biçim koruma onarımı ve doğrulama kapıları.  
**Kanıt Düzeyi:** Doğrudan yerel kaynak kodlar, canlı JSON veri ölçümleri ve yürütülen test/doğrulama çıktıları üzerinden doğrulanmıştır.

---

## 1. `/kavramlar` — Lehçe Sızıntı Koruması, Köken Ayrımı ve Alıntı Veri Temizliği

### 1.1 Karşı-Sütun Lehçe Sızıntı Koruması (`TASK-DIALECT-UI-LEAK-001`)
- **Dosyalar:** `app/kavramlar/page.tsx`, `src/tests/KavramlarDialectLeak.test.ts`
- **Değişiklikler:**
  - `ADY_EXCLUSIVE_GRAPHEMES` deseni `/(?:чъ|жъ|шъ|чӀ|шӀ)/i`, `KBD_EXCLUSIVE_GRAPHEMES` deseni `/(?:кхъ|щӀ|фӀ)/i` olarak sıkılaştırıldı (`isVerifiedCrossDialectForm` kapısı).
  - Büyük/küçük harf farklılıklarının aynı sütunda mükerrer çip üretmemesi için `normalizeFormKey` tabanlı tekilleştirme uygulandı (`Зэрджай` / `зэрджай` tekrarı engellendi).
  - `COMMON` kayıtları korundu ve otomatik yeniden sınıflandırma yapılmadı.

### 1.2 Köken Ayrımı ve Arayüz Taşma Onarımı (`TASK-KAVRAMLAR-ORIGIN-SPLIT`)
- **Dosyalar:** `src/components/dictionary/KavramlarExplorer.tsx`, `src/tests/KavramlarExplorer.originFilter.test.ts`
- **Değişiklikler:**
  - `Birleşik` (`compound`) ve `Türetilmiş` (`derived`) filtreleri `Diğer / Belirsiz` kümesinden ayrıldı.
  - Rozet renkleri ve etiketleri köken türüne göre ayrıştırıldı (`alıntı`: amber, `karma`: rose, `birleşik`: indigo, `türetilmiş`: teal, `varyant`: sky, `ek`: zinc, `belirsiz`: slate).
  - `affix` ve `unknown` kayıtları (`isNonWordOrigin`) ana kelime çiplerinden ayrılıp kolon altında kompakt `"Ek / belirsiz"` satırında listelendi.
  - Üç lehçe sütununda (`Adıgece`, `Kabardeyce`, `Ortak`) uzun çiplerin (`хъыбарегъащӀэ` vb.) yan sütuna taşması `min-w-0 overflow-hidden`, `max-w-full flex-wrap` ve `break-words` sınıflarıyla giderildi; canlı tarayıcı (`final_step_45.png`) üzerinde görsel doğrulama yapıldı.

### 1.3 Hedefli 40 Kayıtlık `lexemes.json` Alıntı / Tür Temizliği
- **Yedek Konumu:** `storage/backups_kavramlar_alinti_20261217/lexemes.json`
- **Düzenlenen 40 Kayıt (41.721 lexeme korundu, 0 yetim kavram):**
  - **`WOMAN` (19 kayıt):** Yanlış bağlı etnonimler (`DAGESTANI`, `KAZAKH`, `KOREAN`, `KARACHAY`, `LEZGIN`, `LITHUANIAN`, `MOLDOVAN`, `OSSETIAN`, `TATAR`, `CZECH`, `TAT`, `SWEDISH`, `KYRGYZ`, `NATION`) ve `L-LYOTCHITSE` (`PILOT`) doğru kavramlara taşındı (`WOMAN` alıntı/karma: `26 → 7`).
  - **`ONE` (12 kayıt):** İlgisiz alıntılar (`METER`, `LAW`, `EDUCATION`, `ORE`, `LENS`, `MANAGEMENT`, `JEALOUSY`, `SATIN`, `MERCHANT`, `BOOK`) doğru kavramlara taşındı (`ONE` alıntı/karma: `12 → 0`).
  - **`SCHOOL` (2 kayıt):** `L-SHAKEE` ve `L-GISHEV-412` → `INK` (`SCHOOL` alıntı/karma: `8 → 6`).
  - **`NAME` (2 kayıt):** `L-VERIFIED-01172` (`лондон`, `ломдон → лондон`) ve `L-VERIFIED-01751` (`тувин`) `pos`/`partOfSpeech`: `verb → noun`.
  - **`loan_compound` tek sözcüklü düzeltmeler (5 kayıt):** `L-KQALEM`, `L-ZHOR`, `L-KEALEN` → `borrowed`; `L-GAZ` → `loanword`; `L-SAXUE` → `native`.

---

## 2. Admin Kürasyon Paneli Yenilemeleri (`/admin/curation/*`)

### 2.1 Kritik Kayıt Yazma Hatası Onarımı (`serializeLexemesPreservingFormat`)
- **Dosyalar:** `src/lib/curation/lexemesFileFormat.ts`, `app/api/admin/curation/lexeme/route.ts`, `src/tests/curation/lexemesFileFormat.test.ts`
- **Kök Neden ve Çözüm:** `serializeLexemesPreservingFormat(data, rawText)` değişiklik sonrası `data`'nın JSON çıktısını değişiklik öncesi `rawText` metniyle kıyasladığı için her kürasyon kaydında `"lexemes.json round-trip basarisiz"` hatası fırlatıyordu. Dosya biçimi (`compact` / `indent2` / `indent4` / `tab` + UTF-8 BOM, CRLF ve son satır sonu) doğrudan `rawText` başlığından tespit edilerek değiştirilmiş `data` aynı biçimde serileştirildi; `/api/admin/curation/lexeme` rotasına BOM temizliği ve `partOfSpeech ?? pos` diff kontrolü eklendi. Canlı `lexemes.json` bellek içi round-trip testi dahil **5/5** birim test geçti.

### 2.2 `/admin/curation/single` Tam Alan Denkliği ve Duyarlı Yerleşim
- **Dosyalar:** `src/lib/curation/buildLexemeEditInitial.ts`, `app/admin/curation/[id]/page.tsx`, `app/admin/curation/[id]/EditForm.tsx`, `app/admin/curation/[id]/FamilyList.tsx`, `app/admin/curation/single/page.tsx`
- **Değişiklikler:**
  - Ham kayıt hazırlığı `buildLexemeEditInitial` ile `[id]/page.tsx` ve `single/page.tsx` arasında ortaklaştırıldı.
  - `single/page.tsx` üzerindeki eksik düzenleme alanı kaldırılıp `[id]` ile birebir aynı 6 bölümlü **`EditForm`** (`senses[]`, `examples[]`, `derivation`, `dialectVariants` canlı dönüştürücü düğmeleri, `audioUrl` dinleme, `Taslağı indir`, dry-run → onay + geri bildirim kaydırma) ve **`FamilyList`** (`onSelectMember` ile sayfa içi seçim) bağlandı.
  - Masaüstünde sabit tam-ekran kuyruk (`xl:sticky xl:top-14 xl:h-[calc(100vh-4rem)]`, kompakt kartlarla tek seferde **10–15+ kayıt** görünür), varsayılan kapalı tek satırlık `<details>` içinde `ImportExport`, küçük ekranlar için kuyruk aç/kapa düğmesi ve yükleniyor kartı eklendi.

### 2.3 Yalnızca `☰ Menü` Duyarlı Kürasyon Kabuğu
- **Dosyalar:** `app/admin/curation/CurationShell.tsx`, `app/admin/curation/layout.tsx`, `app/admin/curation/CurationSidebar.tsx`
- **Değişiklikler:** Sabit `260px` yan çubuk ve `overflow: hidden` yerine her ekran genişliğinde yalnızca `☰ Menü` düğmesi barındıran ince sabit üst çubuk ve açılır çekmece menü (`overflow-x-clip` kapsayıcı ile `sticky` uyumlu) eklendi.

### 2.4 `/admin/curation/concepts` ve `ConceptGraph.tsx` Yenilemesi
- **Dosyalar:** `app/kavramlar/ConceptGraph.tsx`, `app/admin/curation/concepts/page.tsx`
- **Değişiklikler:**
  - `ConceptGraph.tsx`: Seçili kökün kelime düğümleri merkezden dışa açılan yelpaze yayına (`R_WORD = 105`, ±105°) alındı; merkez ve kenar çakışmaları giderildi; kelime düğümleri tıklanabilir (`onSelectLexeme`) ve seçili kelime vurgulu hale getirildi.
  - `concepts/page.tsx`: ~17 bin kavramı tek seferde basmak yerine sayfalı (`CONCEPTS_PER_PAGE = 60`) sabit sol liste, dışa aktarım ve **`← Tekli Editör`** / **`Tam Formda Aç ↗`** bağlantıları, çoklu kelime seçimi (`selected.slice(0, 1)` kilidi kaldırıldı), duyarlı 6 dil kartı (`sm:grid-cols-2 2xl:grid-cols-3`) eklendi; `KurasyonKarti` ve salt-okunur `CEFR Pedagojik Kanıtları` korundu.

---

## 3. Doğrulama Kapıları ve Canlı Veri Ölçümü (2026-12-17)

| Kontrol / Ölçüm | Sonuç | Detay |
|---|---|---|
| **`npx tsc --noEmit`** | **PASS** (`0` hata) | Tüm `app/` ve `src/` TypeScript derlemesi temiz |
| **`npm run validate:data`** | **36/36 PASS** | `41.721` lexeme · `4.674` kök · `0` senkron sapması · `0` yetim concept · `0` Taksonomi V2 / ADR-GOV-018 / CEFR UI-map sapması |
| **`npx vitest run --maxWorkers=2`** | **209/209 dosya · 1194/1194 PASS** | Tüm ana birim, entegrasyon, güvenlik, UI ve veri testleri (`0` fail, `0` skipped) |
| **`npm run test:cert`** | **23/23 dosya · 103/103 PASS** | Tüm sertifika testleri (`root-api-404` dahil `0` fail) |
| **Toplam Doğrulanmış Test** | **1297 / 1297 PASS** | `232` test dosyası · `0` hata |

### Canlı Veri Özeti (`public/data/linguistic/`, 2026-12-17)
- **Lexemes:** `41.721` (`KBD: 31.809 · COMMON: 7.518 · ADY: 2.394`)
- **Roots:** `4.674`
- **Word Families (`word_families.json`):** `7.951`
- **Concepts (`concepts.json`):** `17.987` (tamamı `active`)
- **Türkçe Etiketler (`concept-tr.json`):** `18.913`
- **Morfemler (`morphemes.json`):** `371`
- **Taksonomi V2 (`taxonomy_v2.json`):** `1.535` kenar (`0` döngü, `0` self-link, `0` kırık referans)
