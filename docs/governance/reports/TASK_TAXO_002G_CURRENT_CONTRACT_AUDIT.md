# TASK-TAXO-002G — MEVCUT TAXONOMY SÖZLEŞMESİ DENETİMİ

**Tarih:** 2026-12-13
**Mod:** STRICT READ-ONLY — hiçbir veri/kod dosyası değiştirilmedi, betik çalıştırılmadı, commit/push yapılmadı.
**Denetlenen:** `public/data/linguistic/taxonomy.json` ve repo genelindeki sözleşme ayak izi.
**SHA-256 (taxonomy.json):** `1b616b244dbb3ae3943834f02b69340f719a187115cd36cdad7c3c994050c1e4` (644 bayt)

---

## 1. Yönetici Özeti

1. **taxonomy.json,.runtime'da ÖLÜ bir artefaktır:** `src/` ve `app/` genelinde dosyayı okuyan sıfır tüketici vardır; `validate:data` zincirinde ve test paketinde taxonomy kontrolü yoktur (kanıt: §4).
2. **Tek seferlik, donmuş bir anlık görüntüdür:** git geçmişinde tam 1 commit (`ea9e6170`) vardır; üreticisi `_scripts/sprint_t1_taxonomy.py` T1 sprint döneminde lexeme'lerin o zamanki `conceptNorm` dağılımından üretmiştir (kanıt: §5).
3. **Sözleşme kaydı eski kimlik sistemine bağlıdır:** 25 `conceptNorm` kaydından yalnızca **6'sı** (`PERSON, ANIMAL, FISH, LOCATION, WATER, TIME`) concepts.json registry'sinde geçerlidir; `ACTION_VERB`, `QUALITY_ADJ`, `GRAMMAR_SPATIAL` gibi 19 kayıt sınıf-adı benzeri eski kimliklerdir (kanıt: §3).
4. **Kategori üyeliği liste değil, kütleme (count) olarak tutulur** — hangi lexeme/kavramın üye olduğu dosyadan çıkartılamaz; `conceptId` alanı hiç yoktur (kanıt: §2).
5. **Gerçek taxonomy ayak izi asıl lexemes.json'dadır:** 12.363 lexeme `conceptNorm` (çoğu Kiril serbest metin, örn. `"ПЯТИГОРСК Г"`), 2.473 lexeme `taxonomyFamily`, 41 lexeme `semanticDomain` taşır — bunların hiçbiri runtime'da tüketilmez (kanıt: §3–4).
6. **Gemini'nin Taxonomy v2 şeması repoda bulunamadı** — yalnızca CAT eşleşme kanıtları commit'lenmiştir (`b5142659`). §7'deki fark matrisi görev metninden türetilmiştir; bu bir VARSAYIMDIR.

**Sonuç önerisi (§9):** v1 sözleşmesi hiçbir runtime tüketicisi olmadığından V2 geçişi **yeşil vaha**dır — kırılacak tüketici yok; asıl risk veri tarafındadır (lexemes.json'daki 12.363 `conceptNorm` kalıntısı ve CAT eşleşmelerinin doğrulanmamış olması).

## 2. Gerçek v1 JSON Sözleşmesi

Dosya: `public/data/linguistic/taxonomy.json` (satır 1–145, tamamı okundu).

| Özellik | Gerçeklik | Kanıt |
|---|---|---|
| Kök yapı | 3 alanlı sözlük: `LIVING` (satır 2), `NON_LIVING` (satır 41), `ABSTRACT` (satır 67) | dosya içeriği |
| Kategori sayısı | **27** (LIVING 6, NON_LIVING 10, ABSTRACT 11) — **netleştirme:** görev talimatında 26 geçmektedir; dosyadan sayılan değer 27'dir (aşağıdaki kimlik dökümü kanıttır) | ölçüm |
| Kategori kimlikleri | LIVING: PERSON, ANIMAL, PLANT, BODY_PART, KINSHIP, PEOPLE_GROUP · NON_LIVING: OBJECT, TOOL, WEAPON, CLOTHING, FOOD, BUILDING, VEHICLE, PLACE, MATERIAL, NATURE · ABSTRACT: ACTION_VERB, QUALITY_ADJ, EMOTION, STATE, TIME, NUMBER, RELIGION, LANGUAGE, LAW, EDUCATION, GRAMMAR_SPATIAL | satır 3–143 |
| Üyelik biçimi | `{ "conceptNorm": <eski kimlik>, "count": <lexeme sayısı> }` dizileri — **üye listesi yok, kütleme var** | örn. satır 4–7 |
| `conceptId` alanı | **YOK** — dosyada tek bir `conceptId` geçmez | tam tarama |
| `conceptNorm` biçimi | üst-düzey sınıf adları (`ACTION_VERB`) + birkaç somut kimlik (`FISH`) | §3 |
| Serileştirme | indent2, UTF-8 (BOM yok), trailing newline yok | bayt düzeyi |

Toplam: 25 conceptNorm kaydı, kütleme toplamı **4.724** lexeme.

## 3. Kategori ve Kavram Eşleşmeleri

| Ölçüm | Değer |
|---|---|
| concepts.json registry eşleşmesi | **6 / 25** (%24): `PERSON, ANIMAL, FISH, LOCATION, WATER, TIME` |
| Eşleşmeyen conceptNorm (19) | `PERSON_IDLER, BODY_HAND, BODY_HEAD, BODY_HEART, EARTH_LAND, ACTION_DISAPPEAR, ACTION_VERB, ACTION_DISPERSE, ACTION_CLOSE, ACTION_SEPARATE, ACTION_SPARKLE, QUALITY_CLEAR, QUALITY_ADJ, QUALITY_BAD, QUALITY_GOOD, QUALITY_UNSKILLED, STATE_CALM, GRAMMAR_SPATIAL, GRAMMAR_PREFIX` |
| Boş kategori (17/27) | PLANT, KINSHIP, PEOPLE_GROUP, OBJECT, TOOL, WEAPON, CLOTHING, FOOD, BUILDING, VEHICLE, MATERIAL, EMOTION, NUMBER, RELIGION, LANGUAGE, LAW, EDUCATION |
| Dosya içi mükerrer conceptNorm | **0** |
| Anlık görüntünün bayatlığı | bugün aynı üretici mantığı koşsa: makro sınıflı lexeme 12.363, haritaya bağlanan yalnız **4.232**; `ACTION_VERB` 1.771→1.550, `QUALITY_ADJ` 1.993→1.813, `GRAMMAR_SPATIAL` 758→693 |

**lexemes.json tarafındaki ayak izi (aynı sözleşmenin veri ayağı):**
- `conceptNorm`: 12.363 lexeme — değerler çoğunlukla Kiril serbest metin (`L-PSYXUABE: "ПЯТИГОРСК Г"`, `conceptId: PYATIGORSK` ile yan yana); KBD 1.0 öncesi kalıntı görünümünde.
- `taxonomyFamily`: 2.473 lexeme · `semanticDomain`: 41 lexeme · `subConceptId`: 2.495 lexeme (ayrı ama ilgili kalıntı).
- Bu alanlar `src/domain/linguistic/Lexeme.ts` tipinde tanımlı DEĞİL (yalnız `semanticDomain?: string` satır 94 ve `Root.ts` satır 38 `semanticDomains` tip seviyesinde mevcut).

## 4. Runtime Tüketici Matrisi

**taxonomy.json tüketicisi: YOK.** `grep -rln "taxonomy" src app` → sıfır sonuç. GraphQL katmanı repoda mevcut değil. Sonuç matrisi:

| Tüketicici adayı | Dosya/satır | Okunan alan | Beklenen tip | V2 kırılma riski |
|---|---|---|---|---|
| Concept Explorer | `src/domain/concept/ConceptExplorerService.ts` | taxonomy.json'a erişmez | — | **YOK** |
| Discovery servisleri | `src/domain/discovery/**` | erişmez | — | **YOK** |
| UI bileşenleri | `src/ui/**`, `app/**` | erişmez | — | **YOK** |
| GraphQL | mevcut değil | — | — | **YOK** |
| Tip sistemi | `Lexeme.ts:94` (`semanticDomain`), `Root.ts:38` | lexeme alanı, taxonomy.json değil | string | DOLAYLI — 41 kayıtlık alan; V2 kapsamı dışına düşerse tip kalmalı |
| `app/kavram/[concept]/liste/page.tsx` | kavram başlıklarını `conceptWords`'ten çözer | taxonomy değil | — | **YOK** |

**VARSAYIM (açık ayrılır):** grep tabanlı tarama, dinamik dosya adı oluşturan tüketicileri göremez; ancak `taxonomy.json` dizesi repo kaynak kodunun hiçbir yerinde geçmediğinden dinamik erişim olasılığı düşük kabul edilir.

## 5. Üretici Betik Riskleri

`taxonomy.json` dizesini içeren 7 betik (`_scripts/`):

| Betik | Rol | Kanıt | Risk |
|---|---|---|---|
| `_scripts/sprint_t1_taxonomy.py` | **TEK YAZICI (üretici)** | satır 7 (yol), 63 ("taxonomy.json olustur"), 95 (`write_text`) | **YÜKSEK:** (a) **satır 4'te sabit `ROOT = Path("E:/projeler/Cerkesce")`** — repo D:'de; betik bu makinede hedef dosyaya yazamaz ama yanlış sürücüde yaratıcı etki; (b) 27 kategorilik harita satır 22–54'te koda gömülü; (c) `conceptNorm` eski kimliklerine bağlı |
| `_scripts/taxonomy_ara.py` | salt-okunur keşif | satır 3 (`base = Path(r"D:\projeler\Cerkesce\...")` — **D: yolu**), satır 4–26 (yalnız `read_text` + print) | **YOK — netleştirme:** görev talimatında `E:/` yolu bu betiğe atfedilmiştir; ölçümde `E:/` sabiti **yalnızca üretici `sprint_t1_taxonomy.py` satır 4'te** bulunur. `taxonomy_ara.py` D: yoluyla okur, hiçbir dosyaya yazmaz |
| `_scripts/siniflandir_pending_ve_pos.py` | okuyucu (geçerli kimlik kaynağı olarak) | satır 10–11 | ORTA — v1 silinirse/boyut değişirse kırılır; üretim dışı analiz betiği |
| `_scripts/analiz_681_pos_ve_pending_detay.py`, `gercek_kavram_ve_pos_analizi.py`, `sprint_ozet.py`, `teshis_son_iki_kume.py` | okuyucu/analiz | dosya adı referansları | DÜŞÜK — üretim dışı |

**Hiçbir üretici betik çalıştırılmadı.**

## 6. Validator Kapsamı

| Mekanizma | Taxonomy kapsamı |
|---|---|
| `npm run validate:data` (`scripts/validate-linguistic.mjs`) | **YOK** — "taxonomy" dizesi geçmez; 29 kontrolün hiçbiri taxonomy.json'a dokunmaz |
| `npm run report:governance` | **YOK** |
| Test paketi (ana 1132 + cert 103+) | **YOK** — `grep taxonomy src/tests` sıfır |
| Betik içi doğrulama | üreticide yok (sayım + yazım, şema denetimi yok) |

Sonuç: taxonomy.json **hiçbir kapı tarafından doğrulanmayan, hiçbir tüketici tarafından okunmayan** bir veri dosyasıdır.

## 7. Gemini v2 Tasarımıyla Fark Matrisi

**VARSAYIM (açık ayrılır):** Gemini'nin v2 şema önerisi repoda commit'lenmiş değildir (`docs/` taraması: "Taxonomy v2" sıfır sonuç; yalnız CAT kanıtları `b5142659` mevcut). Aşağıdaki matris görev metninden çıkarılabilir gereksinimlere (conceptId alanı, CAT kaynaklı kategoriler) göre kurulmuştur; mimar v2 belgesini paylaşırsa matris revize edilmelidir.

| Boyut | v1 (ölçülen gerçeklik) | v2 gereksinimi (görev metninden) | Fark |
|---|---|---|---|
| Kimlik alanı | `conceptNorm` (6/25 registry geçerli) | `conceptId` (registry bağlantılı) | **Kırılım gerekli** — 19 kimlik çevrilmeli veya atılmalı |
| Üyelik | `{conceptNorm, count}` kütleme | üye listesi (hangi kavram/lexeme) | yapısal değişim |
| Kategori kaynağı | kodda gömülü 27 kategori (üretici satır 22–54) | CAT kaynakları (10 dosya: Anatomy, Animal, Color, Family, Flora, Nature, Number, Occupation, People, Time) | 27 vs 10 — örtüşenler: ANIMAL, NATURE, NUMBER, TIME (kısmen PEOPLE_GROUP/FAMILY); **Anatomy, Color, Flora, Occupation v1'de karşılıksız** |
| Doğrulama | yok | validate:data zincirine girmeli | yeni kapı |
| Veri tabanı | lexemes `conceptNorm` kalıntısı (12.363, Kiril serbest metin) | muhtemelen temiz kesin kimlik | temizlik görevi |

### 7.1. 27 v1 Kategorisi ↔ 10 CAT Kaynak Dosyası Uzlaştırma Matrisi

| CAT dosyası (terim) | v1'de karşılık | Uzlaştırma yolu |
|---|---|---|
| CAT.Animal.md (118) | `ANIMAL` (dolu, 13 lexeme) | doğrudan eşleme — CAT terimleri `ANIMAL` kategorisinin üye listesini oluşturur |
| CAT.Nature.md (23) | `NATURE` (dolu, 7 lexeme) | doğrudan eşleme |
| CAT.Number.md (55) | `NUMBER` (boş) | CAT, boş v1 kategorisinin çekirdek kaynağı olur |
| CAT.Time.md (70) | `TIME` (dolu, 2 lexeme) | doğrudan eşleme; v1'deki 2 kayıtlık kütle CAT listesiyle ikame edilir |
| CAT.Anatomy.md (40) | **karşılıksız** (v1'de ANATOMİ kategorisi yok; en yakını `BODY_PART`, 3 lexeme) | karar gerekir: `BODY_PART` genişletilir mi, yeni `ANATOMY` kategorisi mi açılır |
| CAT.Color.md (53) | **karşılıksız** (v1 `QUALITY_ADJ` içinde eritilmiş) | yeni kategori kararı — renk, nitelik-alt kategorisi mi |
| CAT.Flora.md (73) | `PLANT` (boş) | CAT, boş `PLANT` kategorisinin kaynağı olur (ad uzlaşması: PLANT↔Flora) |
| CAT.Family.md (15) | `KINSHIP` (boş) | CAT, boş `KINSHIP` kaynağı olur (ad uzlaşması) |
| CAT.Occupation.md (1) | `PEOPLE_GROUP` (boş) — ya da karşılıksız | tek terimlik kaynak; kategori açma eşiği mimar kararı |
| CAT.People.md (0) | `PEOPLE_GROUP` (boş) | boş kaynak — kategori askıda kalır |
| — (CAT dışı) | `PERSON`, `BODY_PART`, `OBJECT`, `TOOL`, `WEAPON`, `CLOTHING`, `FOOD`, `BUILDING`, `VEHICLE`, `PLACE`, `MATERIAL`, `EMOTION`, `STATE`, `RELIGION`, `LANGUAGE`, `LAW`, `EDUCATION`, `GRAMMAR_SPATIAL`, `ACTION_VERB`, `QUALITY_ADJ` (20 kategori) | CAT kaynaklı kanıt yok — v1 kalıntısı olarak askıda ya da v2 dışı bırakılır |

**Uzlaştırma ilkesi önerisi:** CAT kaynaklı 10 dosya v2'nin **kanıtlı çekirdeğini** oluşturur (448 terim / 217 registry-eşleşmiş); CAT'siz 20 v1 kategorisi kanıt gelene dek v2'ye alınmaz — böylece "kategori iskeleti kanıtsız taşınmış" olmaz.

## 8. V2 Geçişi İçin Zorunlu Düzeltmeler

1. **Kimlik göçü:** 19 geçersiz `conceptNorm` için eşleştirme tablosu (hangi eski sınıf adı → hangi registry kavramı/kategorisi) üretilmelidir; 6 geçerli olan doğrudan taşınabilir.
2. **CAT eşleşmelerinin insan onayı:** `TASK_TAXO_002_CAT_MATCHES.csv` 448 terimden 217'si geçerli `conceptId` eşleşiyor; kalanlar EXACT dışı/NOT_FOUND — envanterin kendi uyarısı gereği (ayrıştırma artıkları, palochka varyantları, çoklu eşleşmeler) otomatik kanonik kabul edilmez.
3. **Üretici yeniden yazımı:** `sprint_t1_taxonomy.py` (E: sabit yolu, gömülü harita) emekliye ayrılmalı; v2 üreticisi D:/repo yolu, registry-bağlı kimlik ve şema doğrulamasıyla yazılmalı.
4. **Kalıntı alan kararı:** lexemes.json'daki `conceptNorm` (12.363) / `taxonomyFamily` (2.473) alanları v2'de kullanılacaksa temizlenmeli, kullanılmayacaksa kaldırma planına girmeli (ayrı veri görevi, bu denetimde dokunulmadı).
5. **Kapı ekleme:** v2 taxonomy, `validate:data`'ya (şema + registry referans + boş kategori politikası) ve en az bir teste bağlanmalı.
6. **Sözleşme belgesi:** CONSTITUTION SSOT ilkesi (satır 113: "Her bilgi tek bir otorite belgede yaşar") gereği v2 şeması tek bir kanonik belgede tanımlanıp repoya commit'lenmelidir (şu an yok — §7 varsayımı).

## 9. Baş Mimara Karar Önerisi

**Tek sonraki adım:** **Taxonomy v2 şemasının kanonik belge olarak repoya alınması ve onaylanması** (Gemini'nin önerisi tek bir ADR/şema belgesine dönüşür; `taxonomy.v2.json` verisi bu belge onaylanmadan üretilmez).

Bu tek adımın gerekçesi ve sıralama:
- v1'in **sıfır runtime tüketicisi** ve **sıfır validator kapsamı** vardır — v2'yi yeni dosyada kurmak hiçbir şey kırmaz; acele yok.
- Şema belgesi onaylanmadan yapılacak her üretim (CAT eşleştirme, 19 kimlik göçü, kategori seti kararı — §7.1 ve §8'de listelendi) belgeye geri bağımlıdır; önce belge, sonra veri.
- CONSTITUTION SSOT ilkesi (satır 113) gereği şema tek otorite belgesinde yaşamalıdır; şu an repoda v2 belgesi **yoktur** (§7 varsayımı).

Şema belgesi onaylandıktan sonra sırasıyla: (1) CAT çekirdekli kategori seti + insan onaylı eşleşmeler, (2) 19 `conceptNorm` göç tablosu, (3) `taxonomy.v2.json` üretimi + validate:data kapısı, (4) v1 arşiv kararı ve lexemes `conceptNorm` kalıntısı için ayrı görev (TASK-TAXO-LEXEME-CLEANUP).

---
*STRICT READ-ONLY denetim: yalnızca bu rapor dosyası yazıldı. Veri dosyaları, kod, betikler değiştirilmedi; hiçbir betik çalıştırılmadı; commit/push yapılmadı.*
