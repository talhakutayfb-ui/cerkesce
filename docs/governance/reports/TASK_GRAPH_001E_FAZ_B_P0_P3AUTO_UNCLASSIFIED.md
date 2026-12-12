# TASK-GRAPH-001E Faz B — P3_AUTO ve UNCLASSIFIED Salt-Okunur Sınıflandırma

**Tarih:** 2026-12-12
**Denetlenen kümeler:** `via=P3_AUTO` (110 kenar) · `via=UNCLASSIFIED` (98 kenar)
**Kanıt düzeyi:** Repo verisi üzerinde doğrudan ölçüm — lexeme tr anlamları ↔ concept-tr etiketleri
**Artefakt:** `storage/graph_001e_p0_siniflandirma.json` (208 kenarın tamamı, sınıf + kanıt kaydıyla)
**Betik:** `scripts/task-graph-001e-p0.mjs` (yeniden üretilebilir, salt-okunur)
**Yazılan veri:** YOK

---

## 1. Yöntem

Mimarın 3. yol önerisinde andığı **P2 granülarite yönteminin grafa uygulanması**: kenar, lexeme'in Türkçe anlamı ile hedef kavramın `concept-tr` etiketi arasındaki **anlamlı kelime-kökü örtüşmesiyle** doğrulanır.

- Tam eşleşme (≥2 harf, stopword/lehçe-notu haric) · diakritik katlanmış eşleşme (≥3 harf; bazı etiketler diakritiksiz: "dayi"↔"dayı") · kök-öneki (≥4 harf, olumsuzluk eki -sZk korumalı).
- Kaynak etiketiyle örtüşme ikincil kanıt: lexeme kendi kavramıyla doğrulanıyorsa ama hedefle örtüşmüyorsa, kenar anlam taşımıyor sayılır (INVALID). İkisiyle de örtüşmüyorsa kanıt yetersiz (REVIEW).

## 2. P3_AUTO (110 kenar, 22 lexeme) — Hüküm: Kurtarılacak Değer Yok

**Yapı:** 22 temel kelime (dayı, sonbahar, ot, çağırmak, diş, anne, hızlı, doldurmak...) × 5-6 sabit hedef (AUTUMN, GRASS, CALL, TOOTH, UNCLE_MATERNAL, SIT_ON). Kaynak kavramlar hedef kümesinin kendisi — yani her lexeme, grubun **diğer bütün** kavramlarına bağlanmış (self-link hariç tam çift yönlü fan-out). Otomatik üretim izi (%100).

| Sınıf | Kenar |
|---|---:|
| SEMANTIC_CONFIRMED | **0** |
| THEMATIC_ONLY | 0 |
| REVIEW_REQUIRED | 35 (7 lexeme) |
| INVALID_SEMANTIC | **75** |

Örnek: бжьыхьэ (sonbahar) → TOOTH/GRASS/CALL/UNCLE_MATERNAL — hepsi INVALID. ятэш (dayı) → AUTUMN/GRASS/CALL/TOOTH — INVALID.

REVIEW'daki 7 lexeme (щиз, сай, гыз, пщыгъуэ, хъуэрэ, иужьы, нос) kendi kaynak etiketiyle de örtüşmüyor — kanıt yetersiz, ayrıca veri kalitesi şüphesi (bkz. §4).

**Mimar kararına girdi:** P3_AUTO kümesinde sözlük kanıtıyla savunulabilir tek kenar yok. Kümenin tamamı kaldırma/karantina adayıdır.

## 3. UNCLASSIFIED (98 kenar, 24 lexeme) — Karantina Önerildiği Gibi

**Yapı:** ~23 lexeme × 4 sabit hedef (ANXIETY, WORRY, RUDE, GRAMMAR_SENTENCE) + seyrek (INTERLOCUTOR, UNDERSTAND). Aynı fan-out hastalığı; ancak bu kümede az sayıda gerçek örtüşme var:

| Sınıf | Kenar |
|---|---:|
| SEMANTIC_CONFIRMED | **3** |
| THEMATIC_ONLY | 0 |
| REVIEW_REQUIRED | 32 (8 lexeme) |
| INVALID_SEMANTIC | **63** |

SEMANTIC_CONFIRMED olanlar:
- гумэкӀ (kaygı, endişe) ANXIETY→WORRY
- гумэкӀын (endişelenmek, kaygılanmak) WORRY→ANXIETY
- губжыпх (öfkeli, hırçın) ANGRY→RUDE

Not: bunlar karşılıklı yakın-anlam çiftleri — Level 2 `related` ilişkisinin tam tipik örnekleri; mevcut `same_concept_group` etiketi altında kalsalar da tip düzeltmesi (TASK-GRAPH-002) gerektirir.

## 4. Yan Bulgular (veri kalitesi)

- **tr alanında Çerkesçe kalmış kayıtlar:** гурыӀогъуаеу tr "kemküm", гулъыт tr "basar" — Türkçe anlam alanı dolmalı.
- **Kaynak-tr uyuşmazlıkları:** сай [COSTUME='milli kıyafet'] tr "batak"; пщыгъуэ [PRINCIPALITY] tr "ikindi vakti, akşamüstü"; щиз [FILL='doldurmak'] tr "dolmak, taşmak" (morfolojik akraba ama kök örtüşmesi zayıf — 'dol-mak'/'dol-dur-mak').
- гущыӀэухыгъэ tr "bağınsız" [GRAMMAR_SENTENCE='cümle'] — anlam-kavram tutarsızlığı.

## 5. TASK-GRAPH-001E Faz B Genel Durum

| Küme | Kenar | SEMANTIC | THEMATIC | REVIEW | INVALID |
|---|---:|---:|---:|---:|---:|
| EMOTION | 959 | 5 | 346 | 48 | 560 |
| P3_AUTO | 110 | 0 | 0 | 35 | 75 |
| UNCLASSIFIED | 98 | 3 | 0 | 32 | 63 |
| **P0 toplam** | **1.167** | **8** | **346** | **115** | **698** |

P0 önceliği tamamlandı. Kalan: P1 (ACTION 202, MOVEMENT 110, HEAD_OVER 200, EYE 86 = 598 kenar) + P2 (~1.860 kenar).

**Kapanış koşulları durumu:** "3.628 ilişkinin tamamı sınıflandırılmış" — 1.167/3.628 (%32). Veri yazımı mimar kararıyla hâlâ yasak.

---
*Salt-okunur analiz: veri dosyalarına yazılmadı.*
