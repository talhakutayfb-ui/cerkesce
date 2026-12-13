# TASK-GRAPH-001F — DRY-RUN MATRİSİ (Faz 0 Teslimi)

**Tarih:** 2026-12-13
**Betik:** `scripts/task_graph_001f_apply.py` (varsayılan dry-run; `--apply` gerekmeden veri yazılmaz)
**Kilitli durum:** HEAD `57306a09` · lexemes.json SHA-256 `3b56b6f1…a9bcca` (`storage/graph_001f_faz0_manifest.json`)
**Bu koşuda yazılan veri:** YOK — tüm sonuçlar simülasyon.

---

## 1. Birebir Eşleşme Kontrolü (sınıflandırma ↔ canlı veri)

| Kontrol | Sonuç |
|---|---:|
| Canlı `relatedConcepts` toplamı | 3.628 |
| Sınıflandırmada olup canlıda olmayan | **0** |
| Canlıda olup sınıflandırmada olmayan | **0** |
| Mükerrer anahtar (canlı veride) | **0** |

Anahtar: `lexemeId|kaynak|hedef|via` — kaynak = lexeme'in `conceptId` alanı. Sınıflandırma artefaktı (`graph_001e_final_siniflandirma.json`) ile canlı veri birebir örtüşüyor.

## 2. Faz Bazlı Dry-Run Matrisi (her faz bağımsız, mevcut durumdan)

| Faz | İşlem | Küme | Uygulanacak | Zaten uygulanmış | Hata | Etkilenen lexeme | İlişki önce → sonra |
|---|---|---:|---:|---:|---:|---:|---|
| 1 | INVALID kaldırma | 805 | 805 | 0 | **0** | 219 | 3.628 → 2.823 |
| 2 | Morfolojik/anatomik ayırma | 1.302 | 1.302 | 0 | **0** | 519 | 3.628 → 2.326 |
| 3 | Tema → `thematic_group` retype | 870 | 870 | 0 | **0** | 253 | 3.628 → 3.628 (tip değişimi) |
| 4 | SEMANTIC → `related` retype | 272 | 272 | 0 | **0** | 205 | 3.628 → 3.628 (tip değişimi) |
| 5 | REVIEW karantina | 379 | 379 | 0 | **0** | 116 | 3.628 → 3.249 |

## 3. Kümülatif Önce/Sonra Matrisi (fazlar sırayla uygulandığında)

| Durum | same_concept_group | thematic_group | related | TOPLAM |
|---|---:|---:|---:|---:|
| **Önce (bugün)** | 3.628 | 0 | 0 | **3.628** |
| Faz 1 sonrası | 2.823 | 0 | 0 | 2.823 |
| Faz 2 sonrası | 1.521 | 0 | 0 | 1.521 |
| Faz 3 sonrası | 651 | 870 | 0 | 1.521 |
| Faz 4 sonrası | 379 | 870 | 272 | 1.521 |
| Faz 5 sonrası (nihai) | 0 | **870** | **272** | **1.142** |

**Nihai grafik:** 1.142 kenar — 870 `thematic_group` (tema) + 272 `related` (kanıtlı semantik). Kaldırılan 2.107 kenarın morfolojik bilgisi roots/word_families katmanında zaten mevcut; INVALID 805 ve karantina 379 arşivde geri alınabilir biçimde saklanır.

## 4. Güvenlik Mekanizmaları (betik sözleşmesi)

1. **Varsayılan dry-run:** `--apply` yoksa hiçbir dosya yazılmaz.
2. **Anahtar eşleşmesi:** her kenar `lexemeId|kaynak|hedef|via` ile canlı veride aranır; beklenen durumda değilse (`same_concept_group` tipi) betik **DURUR**, hiçbir şey yazılmaz.
3. **Mükerrer koruması:** canlı veride anahtar çakışması varsa durur.
4. **İdempotens:** daha önce uygulanmış kenar (kaldırılmış / yeni tipe geçmiş) `zatenUygulanmis` olarak atlanır; ikinci koşu değişiklik üretmez.
5. **Yedek + arşiv:** `--apply` öncesi `storage/_backups/lexemes_001f_fazN_<zaman>.json` tam kopyası; uygulanan kenarların tam listesi `storage/_archive/graph_001f_fazN_uygulanan_<zaman>.json`.
6. **Format kilidi:** yazım öncesi serileştirme yeniden üretilip orijinalla karşılaştırılır (compact/indent2/indentN, BOM, CRLF, trailing newline); uyuşmazsa yazmaz.
7. **Kapı zinciri:** her `--apply` sonrası çıktıda hatırlatılır — `tsc`, `build`, `npm test`, `validate:data` geçmeden commit atılmaz.

## 5. Önerilen Uygulama Sırası

Faz 1 → kapılar → commit → Faz 2 → kapılar → commit → Faz 3 (DTO/tip/UI güncellemesiyle birlikte — `RelatedConceptItem.type` birleşimine `thematic_group` eklenmeli) → Faz 4 yalnızca insan örnekleminden sonra → Faz 5 ayrı kabul kontrolüyle.

Faz 3'ün kod tarafı: `src/domain/concept/ConceptExplorerDTO.ts` içindeki `type: "same_concept_group" | "dialect_variant" | string` zaten açık uçlu; UI etiket haritasına `thematic_group → "Tema Grubu"` eklenmeli (`ConceptRelationList.semanticLabel`). Bu, Faz 3 ile aynı commit'te teslim edilmelidir.

---
*Faz 0 teslimi: bu raporda ve betik koşularında hiçbir veri dosyası değiştirilmedi.*
