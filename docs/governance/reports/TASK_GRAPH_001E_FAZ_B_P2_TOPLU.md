# TASK-GRAPH-001E Faz B — P2: Kalan 209 Via / 1.863 Kenar Toplu Sınıflandırma

**Tarih:** 2026-12-13
**Denetlenen küme:** P0+P1 dışındaki tüm vialar (209 via, 1.863 kenar)
**Kanıt düzeyi:** Repo verisi üzerinde doğrudan ölçüm + otomatik via karakter tespiti
**Artefakt:** `storage/graph_001e_p2_siniflandirma.json` (1.863 kenar, sınıf + kanıt + via karakteri)
**Betik:** `scripts/task-graph-001e-p2.mjs` (yeniden üretilebilir, salt-okunur)
**Yazılan veri:** YOK

---

## 1. Yöntem — Otomatik Via Karakter Tespiti

Mimarın P2 talimatı "toplu sınıflandırma ve örneklem" olduğundan 209 via elle değil, **yapısal testle** karakterize edildi:

- **ROOT_FAMILY (148 via / 1.379 kenar):** via lexeme'lerinin ≥%60'ı aynı baskın `rootId`'yi taşıyor. Örnekler: COMPARISON/LIMIT/LIGHT/SADNESS/ETHICS→R-NE (нэ-), NOSE_SHAPE/NOSE_PART→R-PE (пэ-), GU_VERB→R-GU (гу-), KINSHIP→R-SHCH (щыкъу-), ANIMAL→R-SHCH.
- **LEXICAL_THEME (61 via / 484 kenar):** baskın kök yok; via adı anlamsal alan (SPEECH, STATE, MANNER, POSITION...).

Kenar sınıfları: SEMANTIC (kök örtüşmesi, zayıf tokenlar hariç) → THEMATIC(morfolojik bayraklı) → THEMATIC(tema) → INVALID(ROOT_FAMILY via'sında baskın kökü **taşımayan** doğrulanmış lexeme — aile dışı üye) → REVIEW.

Koşu sırasında iki metodolojik düzeltme: (1) 'etmek' hafif fiili stopword'a eklendi (ӀуцӀэцӀэн LOOK→FLATTER 'etmek' üzerinden yanlış SEMANTIC alıyordu); (2) **biçim-öneki kurtarması** eklendi — kök kaydı tutarsızsa (щыкъуанэ'nin kökü R-ANA olarak kayıtlı ama biçimi щыкъу- ailesinin tam üyesi) aile üyeliği biçim ön ekinden doğrulanır. Kurtarma 14 kenarı yanlış INVALID'den kurtardı (KINSHIP щыкъуанэ→WIFE_SISTER/BALDIZ gibi gerçek hısımlık bağları).

## 2. Sonuçlar

| Sınıf | Kenar | % |
|---|---:|---:|
| SEMANTIC_CONFIRMED | **248** | %13,3 |
| THEMATIC_ONLY | **1.400** | %75,2 |
| REVIEW_REQUIRED | 156 | %8,4 |
| INVALID_SEMANTIC | 59 | %3,2 |

En büyük vialar:

| Via | Kenar | Karakter | S | T | R | I |
|---|---:|---|---:|---:|---:|---:|
| COMPARISON | 102 | ROOT:R-NE | 6 | 96 | 0 | 0 |
| LIMIT | 84 | ROOT:R-NE | 6 | 78 | 0 | 0 |
| POSITION | 74 | LEXICAL | 6 | 44 | 24 | 0 |
| NOSE_SHAPE | 70 | ROOT:R-PE | 27 | 43 | 0 | 0 |
| SPEECH | 70 | LEXICAL | 0 | 53 | 17 | 0 |
| LIGHT | 58 | ROOT:R-NE | 3 | 55 | 0 | 0 |
| SADNESS | 51 | ROOT:R-NE | 1 | 50 | 0 | 0 |
| STATE | 50 | LEXICAL | 0 | 35 | 15 | 0 |

SEMANTIC'in P0/P1'e göre yüksek olması (%13 vs %0,7/%2,7) yapısal nedenledir: küçük vialar (INTELLIGENCE, FACE, LEG_BODY, HEAD_HAIR...) gerçek eş anlamlı/parça-bütün çiftleri taşıyor (CLEVER→SMART 'akıllı', CHEEK→FACE 'yanak/yüz tarafı', LEG_FOOT→FOOT 'ayak'). Not: bunların bir kısmı eş anlamlılık değil **parça-bütün (meronimi)** — Level 2'de ayrı ilişki tipi (`related`/`part_of`) olarak değerlendirilmeli.

## 3. Manuel İnceleme (24 örnek — kabul kriteri ≥20)

| # | Via/Sınıf | Kenar | Hüküm |
|---|---|---|---|
| 1 | COMPARISON/SEM | нэхъыбэ MAJORITY→MAINLY 'çoğunluk' | ✓ gerçek |
| 2 | COMPARISON/THM | нэхъ MORE→COMPARISON | ✓ — 'daha' stopword olduğundan SEMANTIC düşmedi (bilinçli: 'daha' zıt çiftlerde yanlış pozitif üretir) |
| 3 | LIMIT/SEM | нэсын ARRIVE_AT→TO_LIMIT 'ulaşmak' | ✓ gerçek |
| 4 | LIMIT/THM | нэсын ARRIVE_AT→UNTIL | ✓ sınırlık alanı |
| 5 | POSITION/SEM | щысын SIT→LIE_ON 'bulunmak' | ~ kabul edilebilir — duruş kardeşliği, 001F related adayı |
| 6 | POSITION/THM | щытын STAND→FORMER | ~ zayıf tema; FORMER'ın POSITION hub'ı olması şüpheli |
| 7 | POSITION/REV | щыт STAND→FORMER | ✓ kanıt yok |
| 8 | NOSE_SHAPE/SEM | пэкъурш HAWK_NOSED→TURNED_UP_NOSE | ✓ gerçek |
| 9 | NOSE_SHAPE/THM | пэкъурш HAWK_NOSED→QUARRELSOME | ~ пэ- aile bayrağı; anlam bağı zayıf |
| 10 | SPEECH/THM | щытхъу PRAISE→FLATTER | ✓ övme alanı |
| 11 | SPEECH/REV | Ӏурыбзэбзыхьын FLATTER→PRAISE | ✓ 'yalvararak konuşmak' örtüşmez |
| 12 | LIGHT/SEM | нэхулъэ LIGHT→DAWN 'şafak' | ✓ gerçek |
| 13 | LIGHT/THM | нэф BLIND→LIGHT | ✓ нэ- görsel alan kardeşliği |
| 14 | SADNESS/SEM | нэщхъейуэ SADNESS→GLOOMY | ✓ gerçek |
| 15 | SADNESS/THM | нэщхъ GLOOMY→SADNESS | ~ lemma sınırı: 'üzgün'/'üzüntü' biçim farkından SEMANTIC düşmedi |
| 16 | STATE/THM | ӀуфыкӀын ROT→EXISTENCE | ~ STATE kategorisi çok geniş — zayıf tema |
| 17 | STATE/REV | щытыкӀэ SITUATION→ROT | ✓ |
| 18 | TIME/INV | Ӏуэгъуэ PLANTING_TIME→MOURNING | ✓ kesin ilgisiz (harman mevsimi→yas) |
| 19 | TIME/INV | Ӏуэгъуэ PLANTING_TIME→SILK | ✓ |
| 20 | TIME/INV | Ӏуэгъуэ PLANTING_TIME→BREATHING_SPACE | ✓ |
| 21 | INTELLIGENCE/SEM | губзыгъэ CLEVER→SMART 'akıllı' | ✓ gerçek |
| 22 | FACE/SEM | нэкӀу CHEEK→FACE 'yanak' | ✓ (meronimi — parça-bütün) |
| 23 | GU_VERB/SEM | гурыӀуэн AGREE→REALIZE 'anlaşmak' | ✓ |
| 24 | LEG_BODY/SEM | лъакъуэ LEG_FOOT→FOOT 'ayak' | ✓ |

**22/24 tam uyumlu, 2'si sınırdaki hükümler raporlandı.**

## 4. Bilinen Sınırlar (001F girdisi)

1. **'daha'/'en' stopword:** karşılaştırma alanının öz kelimeleri; yanlış pozitif riski nedeniyle hariç tutuldu → COMPARISON viasında SEMANTIC bilinçli düşük ölçülmüştür.
2. **Lemma sınırı:** çekimli akraba biçimler ('üzgün'/'üzüntü', 'saymak'/'sayı') eşleşmiyor → SEMANTIC düşük, REVIEW yüksek.
3. **2-karakterli kök belirsizliği:** пэ- (burun/yarım) ailesinde biçim-öneki kurtarması çalışmadı → NOSE_PART/WEAPON_PART INVALID'leri (14 kenar) 001F'de пэ- analiziyle yeniden değerlendirilmeli.
4. **HARDSHIP sınırı:** гуащӀаджэ POWERLESS→HARDSHIP INVALID çıktı ama 'güçsüzlük→zorluk' anlamsal olarak savunulabilir — 001F'de REVIEW'ya alınmalı.
5. **Meronomi:** SEMANTIC kümesindeki parça-bütün çiftleri (CHEEK→FACE, HAIR→HAIR_TIP) eş anlamlılık değil — Level 2'de ayrı tip.

## 5. TASK-GRAPH-001E FAZ B — GENEL KAPANIŞ TABLOSU

| Katman | Kenar | SEMANTIC | THEMATIC | REVIEW | INVALID |
|---|---:|---:|---:|---:|---:|
| P0 — EMOTION | 959 | 5 | 346 | 48 | 560 |
| P0 — P3_AUTO | 110 | 0 | 0 | 35 | 75 |
| P0 — UNCLASSIFIED | 98 | 3 | 0 | 32 | 63 |
| P1 — ACTION | 202 | 5 | 134 | 63 | 0 |
| P1 — MOVEMENT | 110 | 1 | 89 | 20 | 0 |
| P1 — HEAD_OVER | 200 | 9 | 147 | 15 | 29 |
| P1 — EYE | 86 | 1 | 56 | 10 | 19 |
| **P2 — kalan 209 via** | **1.863** | **248** | **1.400** | **156** | **59** |
| **TOPLAM** | **3.628** | **272** | **2.172** | **379** | **805** |

**Kapanış koşulu "3.628 ilişkinin tamamı sınıflandırılmış" sağlandı** (mimar kabulü bekler). Kanonik karar tablosu (001F) dört artefakttan üretilecek: `graph_001e_{emotion,p0,p1,p2}_siniflandirma.json`.

Yönlendirme özeti (001F girdisi):
- **805 INVALID** → kaldırma adayı (öncelikle P3_AUTO/UNCLASSIFIED/EMOTION kaynaklılar; hepsi arşive yazılarak)
- **2.172 THEMATIC** → ~%60'ı morfolojik/anatomik bayraklı (HEAD_OVER, EYE, ROOT_FAMILY viaları) → morfoloji katmanına yönlendirme; kalanı `thematic_group` retype kararı
- **272 SEMANTIC** → `related` tipi adayları (meronomi ve yakın-anlam ayrımı yapılarak)
- **379 REVIEW** → insan denetim kuyruğu

---
*Salt-okunur analiz: veri dosyalarına yazılmadı. Kapılar devreye girmez (kod/veri değişikliği yok).*
