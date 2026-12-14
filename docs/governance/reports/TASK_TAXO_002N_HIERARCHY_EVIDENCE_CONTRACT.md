# TASK-TAXO-002N — TAKSONOMİ V2 HİYERARŞİ KANIT SÖZLEŞMESİ (K8 KAPISI)

**Tarih:** 2026-12-14  
**Durum:** `PROPOSED / MİMAR ONAYI BEKLİYOR`  
**Öncelik:** P0 (`TASK_TAXO_002M_V2_READINESS.md` içindeki K8 tek açık koşulu: `CONDITIONAL_GO → GO` kapısı)  
**Mod:** `STRICT READ-ONLY` — canlı JSON'a yazım yok, yeni CAT/concept/lexeme üretilmedi, commit/push yapılmadı.  
**Kod Tip Sözleşmesi:** `src/domain/concept/types/ConceptRelation.ts` (`RelationType`, `RelationDirection`)

---

## 1. Kapsam ve Mimari Çerçeve

Baş Mimar kararı (2026-12-14) uyarınca **Taksonomi V2 = Kavram → Alt kavram hiyerarşisidir; CAT genişletmesi DEĞİLDİR.**

- v1 `public/data/linguistic/taxonomy.json` (`3` alan / `27` kategori / `0` runtime tüketici) bu sözleşmenin kapsamı dışındadır ve v2 hiyerarşisine girdi sayılmaz.
- Hiyerarşik kenarlar `ConceptRelation.ts` içindeki mevcut tip sözleşmesini kullanır (`RelationType` satır 7–15):
  - **Taksonomik Üst-Alt Tür (`is_a`):** `HYPERNYM` (üst kavram) / `HYPONYM` (alt kavram)
  - **Parça-Bütün (`part_of`):** `PART_OF` (parça) / `HOLONYM` (bütün)
- UI etiketi karşılıkları Faz 3A (`1136749e`) ile uyumludur: `is_a` → *"Tür / Alt Tür"*, `part_of` → *"Parça-Bütün"*.

---

## 2. İzin Verilen İlişki Türleri ve Semantik Ayrım

| Kanonik Yön (Depolanan) | Ters Türetim (Runtime) | Semantik Test | Geçerli Örnek | Geçersiz / Yasak Örnek |
|---|---|---|---|---|
| `HYPONYM → HYPERNYM` (`is_a`) | `HYPERNYM → HYPONYM` | *"X bir Y türüdür"* | `EAGLE → BIRD`, `OAK → TREE`, `DOG → ANIMAL` | `FINGER → HAND` (`is_a` değil, `part_of`), `SECOND_HAND_BOOKSELLER → SECOND` |
| `PART_OF → HOLONYM` (`part_of`) | `HOLONYM → PART_OF` | *"X, Y'nin yapısal/anatomik bir parçasıdır"* | `FINGER → HAND`, `BRANCH → TREE`, `ROOT_PLANT → PLANT` | `DOG → ANIMAL` (`part_of` değil, `is_a`), `EYELASH → SEE` (eylem/işlev) |

**Katı Ayrım Kuralı (`BODY_PART` Disiplini):**
- Bir çift arasında **hem `is_a` hem `part_of`** kenarı aynı anda kurulamaz.
- İşlevsel/eylemsel yakınlık (`KNIFE → CUT`, `EYE → SEE`) hiyerarşik `is_a` veya `part_of` kenarı değildir; Level 2 `RELATED` kapsamına aittir.

---

## 3. Kabul Edilen Kanıt Sınıfları (Zorunlu `evidence` Alanı)

Her hiyerarşik kenar kaydı boş olmayan bir `evidence` metadata nesnesi taşımalıdır. Aşağıdaki üç kanıt sınıfından **en az biri** zorunludur:

1. **`E1` — Kanonik Sözlük Tanımı (Genus-Differentia Kanıtı):**
   - Kanonik kaynakların (Apaşev 2008, Kardanov 1957, AIG 2006, Gişev 2004, Amaltus, КЧЯ, Şagirov) en az birinde açık cins-tür (*"...bir ağaç/kuş/alet türüdür"*) veya parça-bütün (*"...parçasıdır/bölümüdür"*) tanımının bulunması.
   - Zorunlu alanlar: `evidence.class = "E1"`, `evidence.source`, `evidence.quote` (veya tanım referansı).
2. **`E2` — Çoklu Dil Teyidi + İnsan Kürasyon Onayı:**
   - `concepts.json` içindeki `tr`, `en`, `ru` etiketlerinin hedef üst/bütün kavramla çelişmemesi **VE** yetkili küratör/mimar tarafından onaylanmış kayıt bulunması.
   - Zorunlu alanlar: `evidence.class = "E2"`, `evidence.reviewer`, `evidence.reviewedAt`, `evidence.rationale`.
3. **`E3` — Bilimsel / Anatomik / Coğrafi Taksonomi Kanıtı:**
   - `lexemes.json` üzerindeki `latinName` / `scientificName` bilimsel taksonomi alanı veya standart anatomik/coğrafi parça-bütün şeması.
   - Zorunlu alanlar: `evidence.class = "E3"`, `evidence.taxonomyRef`.

---

## 4. Kesin Yasaklanan Otomatik Üretim Kaynakları (`AGENTS.md` & `001E` Dersi)

Aşağıdaki sinyaller **kanıt değildir**; tek başına veya birleşik halde otomatik hiyerarşi kenarı üretiminde kullanılması **KESİN YASAKTIR**:

1. **Paylaşılan Önek / `X_Y` Kimlik Deseni:** `TASK_TAXO_002M`'de tespit edilen **5.953** `X_Y` önek çifti yalnızca **insan/sözlük incelemesine girecek aday havuzudur**; otomatik kenar üretimi yasaktır.
   - *Karşı-örnek 1 (sahte `is_a`):* `SECOND` ("Saniye") → `SECOND_HAND_BOOKSELLER` ("sahaf") önek paylaşır ama alakasızdır.
   - *Karşı-örnek 2 (olumsuzlama/fiil tuzağı):* `ABILITY` → `ABILITY_TO_LIE` veya `FAMILY` → `HAVING_NEITHER_FAMILY_NOR_HOME` alt-tür değildir.
2. **Morfolojik Ortaklık (`same_root`, `same_word_family`):** Aynı kök veya kelime ailesini paylaşmak hiyerarşik `is_a` / `part_of` kanıtı değildir.
3. **`concept_mapping.json` ve Alt Dize Eşleşmesi:** Alias tablosu (`9.825` girdi) ve `translations.tr` / `concept-tr.json` içinde geçen kelime benzerlikleri otomatik hiyerarşi üretemez.
4. **Otomatik ADY ↔ KBD Fonolojik Dönüşümü:** Lehçe dönüşüm kurallarıyla yeni kavram/hiyerarşi bağlantısı üretilemez.

---

## 5. Bütünlük, Depolama ve Doğrulama Kapıları (Validator Kuralları)

Canlıya herhangi bir hiyerarşi kenarı yazılmadan önce `validate:data` / graph validator aşağıdaki 6 mekanik şartı **0 hata** ile zorunlu kılar:

| # | Kural | Limit / Şart |
|---|---|---|
| **V1** | **Registry Geçerliliği** | `sourceConceptId` ve `targetConceptId` `concepts.json` aktif registry (`17.988` kavram) içinde olmalı (`0` geçersiz hedef) |
| **V2** | **Self-Link & Mükerrerlik** | `sourceConceptId !== targetConceptId` (`0` self-link); aynı `(source, target, type)` üçlüsü en fazla 1 kez (`0` mükerrer) |
| **V3** | **Asimetri & Döngüsüzlük (DAG)** | `HYPONYM → HYPERNYM` ve `PART_OF → HOLONYM` alt-graflarında çevrim (`cycle`) bulunmamalı (`0` döngü) |
| **V4** | **Tür Ayrımı** | Aynı `(source, target)` çiftinde hem `HYPONYM/HYPERNYM` hem `PART_OF/HOLONYM` aynı anda yasaktır |
| **V5** | **Tek Yönlü Kanonik Depolama** | Diske yalnızca alt→üst (`HYPONYM` veya `PART_OF`) yönü yazılır; ters yön (`HYPERNYM` / `HOLONYM`) resolver tarafından türetilir (çift yönlü senkron sapması = `0`) |
| **V6** | **Kanıt Zorunluluğu** | `evidence.class ∈ {"E1", "E2", "E3"}` olmayan hiçbir kenar kabul edilmez (`0` kanıtsız kenar) |

### İlk Pilot Kabul Kapısı (`TASK-TAXO-002O` adayı)
- **Pilot Boyutu:** İlk dalga en fazla **50–100** kenar (yalnızca `E1`/`E3` + insan onaylı `E2`; 5.953 önek havuzunun filtrelenmiş yüksek güvenli alt kümesi).
- **Kabul Eşiği:** %100 insan doğrulaması (`0` yanlış üst-alt tür, `0` `is_a`/`part_of` karışması), ardından `npx tsc --noEmit`, `npm run build`, graph/registry testleri ve `npm run validate:data` **PASS**.

---

## 6. Karar Kapısı

Bu sözleşme Baş Mimar tarafından **`APPROVED`** edildiğinde `TASK_TAXO_002M` içindeki **K8 (Hiyerarşi kanıt sözleşmesi)** koşulu kapanır ve Taksonomi V2 `CONDITIONAL_GO → GO` statüsüne geçer.
