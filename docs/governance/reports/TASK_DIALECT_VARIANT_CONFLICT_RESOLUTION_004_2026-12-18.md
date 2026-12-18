# TASK-DIALECT-VARIANT-CONFLICT-RESOLUTION-004 — 335 Kaynak Çelişkisinin Kayıt Bazlı Çözümü

- **Tarih:** 2026-12-18
- **Görev ID:** `TASK-DIALECT-VARIANT-CONFLICT-RESOLUTION-004`
- **Başlangıç Referansı:** `449100d5` (`42.157` Lexeme, `4.674` Root)
- **Girdi Kaynağı:** `storage/dialect_variant_mixed_audit_003/mixed_audit_003_contradicted.csv` (`335` satır)
- **Uygulama Betiği ve Çıktılar:**
  - `storage/dialect_variant_conflict_004/resolve_335_conflicts.py`
  - `storage/dialect_variant_conflict_004/conflict_resolution_004_all_335.csv` (`335` satır)
  - `storage/dialect_variant_conflict_004/conflict_resolution_004_review.csv` (`237` korunan inceleme kuyruğu)
  - `storage/dialect_variant_conflict_004/conflict_resolution_004_applied.json`
  - `storage/dialect_variant_conflict_004/lexemes_pre_conflict_004_backup.json`

---

## 1. İncelenen 335 Kaydın Karar Özeti

| Kaynak Kümesi | İncelenen | Düzeltilen (`REPLACE`) | Korunan (`REVIEW`) | Doğrulama Yöntemi |
|---|---:|---:|---:|---|
| Batch 1: `CONTRADICTED_BY_HUVAJ` | 14 | **12** | 2 | Huvaj sözlük çiftleri + anlam + `Ӏ` U+04C0 kontrolü |
| Batch 2: `CONTRADICTED_BY_ADY_DICT` (`DIFF`) | — | **68** | — | Huvaj-dışı ADY sözlük (`>=1`) + doğrudan anlam çakışması (`L-KEYDESHCH-YN` hariç) |
| Batch 2: `CONTRADICTED_BY_ADY_DICT` (`SHARED`) | — | **18** | — | Ortak KBD=ADY biçimi Huvaj-dışı `>=2` ADY sözlük + anlam çakışması |
| Batch 2 Toplamı | 321 | **86** | 235 | Kanıtsız/homonim adaylar `REVIEW` olarak korundu |
| **Genel Toplam** | **335** | **98** | **237** | %100 `lexemes.json` tekil alan (`dialectVariants.adyghe`) değişimi |

**Korunan Değişmezler:**
- `form`, `dialectVariants.kabardian`, `conceptId`, `rootId`, `wordFamilyId`, `crossDialectEquivalents` ve morfolojik önbellekler (`roots.json`, `families.json`, `word_families.json`) üzerinde sıfır değişiklik.
- Mevcut `1.843` doğrulanmış ve `5.049` olası varyanta toplu müdahale yapılmadı; kanıtı yeterli olmayan `237` kayıt dokunulmadan `REVIEW` kuyruğunda tutuldu (`L-SHCH-Y-UZEF-EDZE`, `L-XUEL-E`, `L-KEYDESHCH-YN` dahil).

---

## 2. Önce / Sonra Karşılaştırması

### Batch 1 — Tüm 12 Huvaj Doğrulamalı Düzeltme

| Lexeme ID | KBD `form` | Önce (`adyghe`) | Sonra (`adyghe`) | Kanıt |
|---|---|---|---|---|
| `L-KQENESHCHXQEIN` | `Къэнэщхъеин` | `Къэнэшъхъеин` | `къэнэшхъэин` | Huvaj + `2` ADY sözlük (*become upset*) |
| `L-KBD-05040` | `шхупцӀатэ` | `шфпцӀатэ` | `шхыухадзэ` | Huvaj (*закваска для молока / süt mayası*) |
| `L-KBD-05161` | `щӀыӀуб` | `чӀыӀуб` | `шӀумбыякъ` | Huvaj (*крот / köstebek*) |
| `L-KBD-05256` | `щӀэгъэфын` | `чӀэгъэфын` | `чӀэгъэшъун` | Huvaj (*каузатив к щӀэфын / emdirmek*) |
| `L-ZHYDAXASHCH1E` | `жьыдахащӀэ` | `жъыдахашъӀэ` | `жьыдэхашӀ` | Huvaj (bozuk `-шъӀэ-` temizlendi) |
| `L-LHAP1ASHCHE` | `лъапӀащэ` | `лъапӀашъэ` | `лъэпӀащэ` | Huvaj (*слишком дорогой / lüks*) |
| `L-PSHCH1AMP1EDELH` | `пщӀампӀэдэлъ` | `пшъӀампӀэдэлъ` | `пкӀэмпӀэдэлъ` | Huvaj (bozuk `шъӀ` temizlendi) |
| `L-PSHCH1ELEY` | `пщӀэлей` | `пшъӀэлей` | `пкӀэлый` | Huvaj (*премия / prim, ikramiye*) |
| `L-KHUPKHAPSHCH1E` | `хъупхъапщӀэ` | `хъупхъапшъӀэ` | `хъупхъапкӀэ` | Huvaj + `4` ADY sözlük (*премия / ödül*) |
| `L-KHURYSHCH1E` | `хъурыщӀэ` | `хъурышъӀэ` | `хъурышӀэ` | Huvaj (*деньги, монета*) |
| `L-K-UEDA` | `кӀуэда` | `кӀода` | `кӀодыгъэ` | Huvaj + `3` ADY sözlük (*пропавший / kayıp*) |
| `L-SHCH-Y-UBNEF` | `щӀыӀубнэф` | `чӀыӀубнэф` | `чӀыхъумбыйнэшъу` | Huvaj + `2` ADY sözlük (*крот / köstebek*) |

### Batch 2 — Temsili ADY Sözlük Doğrulamalı Düzeltmeler (`86` Kayıttan Seçki)

- `L-KBD-00014` (`ӀугъэкӀыжын`): `ӀугъэкӀычъын -> ӀугъэкӀыжьын`
- `L-KBD-00057` (`ӀунщӀэн`): `ӀунчӀэн -> ӀункӀэн`
- `L-KBD-00235` (`ӀэщӀэхын`): `ӀэчӀэхын -> ӀэкӀэхын`
- `L-KBD-00411` (`бзэхыжын`): `бзэхычъын -> бзэхыжьын`
- `L-KBD-02193` (`кӀыщ`): `кӀышъ -> кӀыщ` (`7` Huvaj-dışı ADY sözlükte ortak biçim)
- `L-SHCHE-UN` (`щэӀун`): `шъэӀун -> щэӀун` (`5` Huvaj-dışı ADY sözlükte ortak biçim)

---

## 3. Doğrulama Sonuçları

- Batch 1 sonrası `npm run validate:data`: **49/49 PASS**
- Batch 2 sonrası `npm run validate:data`: **49/49 PASS**
- Nihai `npm run validate:data`: **49/49 PASS** (`42157 lexeme, 4674 root`, `0` önbellek sapması, `0` ADR-GOV-018 ihlali)
- `npx tsc --noEmit`: **0 hata**
- Hedefli Vitest (`KavramlarDialectLeak` Test #9 dahil, `KavramlarExplorer.originFilter`, `MorphCacheIntegrity`, `valueObjects`, `dialectVariantsAndDeclension`): **5/5 dosya, 34/34 PASS**
- `npm run test:cert`: **23/23 dosya, 103/103 PASS**
- `npm run build`: **63/63 PASS**

---

## 4. RECAP & KARAR

- **RECAP:** 335 kaynak çelişkisinin tamamı kayıt bazında denetlendi; yalnızca iki ayrı kaynak/anlam kapısından geçen **98** kayıt (`12` Huvaj + `86` Huvaj-dışı ADY sözlük) kontrollü 2 paketle güncellendi, **237** belirsiz/homonim aday dokunulmadan `REVIEW` kuyruğunda korundu ve bütün teknik/sertifikasyon/build kapıları yeşil geçti.
- **KARAR:** `TASK-DIALECT-VARIANT-CONFLICT-RESOLUTION-004` **KAPATILDI**. Sıradaki görev olarak **`USELESS / HYPOCRISY / WINDING / TAME` semantik kürasyonuna** geçmeye hazırız.
