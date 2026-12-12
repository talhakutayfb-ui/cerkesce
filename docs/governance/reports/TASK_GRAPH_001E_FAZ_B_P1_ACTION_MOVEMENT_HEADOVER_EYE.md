# TASK-GRAPH-001E Faz B — P1: ACTION · MOVEMENT · HEAD_OVER · EYE

**Tarih:** 2026-12-13
**Denetlenen kümeler:** `via=ACTION` (202) · `via=MOVEMENT` (110) · `via=HEAD_OVER` (200) · `via=EYE` (86) — **598 kenar**
**Kanıt düzeyi:** Repo verisi üzerinde doğrudan ölçüm (lexeme tr + concept-tr etiketleri + **rootIds morfolojik/anatomik kök kanıtı**)
**Artefakt:** `storage/graph_001e_p1_siniflandirma.json` (598 kenar, sınıf + kanıt + kök kaydıyla)
**Betik:** `scripts/task-graph-001e-p1.mjs` (yeniden üretilebilir, salt-okunur)
**Yazılan veri:** YOK — relink, toplu silme, tip değişimi yok; P0 sonuçları değiştirilmedi.

---

## 1. Sonuçlar (kabul kriteri: 598/598 sınıflandırıldı)

| Via | Kenar | SEMANTIC | THEMATIC | REVIEW | INVALID |
|---|---:|---:|---:|---:|---:|
| ACTION | 202 | 5 | 134 | 63 | 0 |
| MOVEMENT | 110 | 1 | 89 | 20 | 0 |
| HEAD_OVER | 200 | 9 | **147 (morfolojik)** | 15 | 29 |
| EYE | 86 | 1 | **56 (anatomik)** | 10 | 19 |
| **P1 toplam** | **598** | **16** | **426** | **108** | **48** |

ACTION ve MOVEMENT'ta INVALID çıkmaması yapısal nedenledir: bu iki via **kategori-tutarlı** hub setlerine sahip (eylem fiilleri / hareket fiilleri) — doğrulanabilen her lexeme kategori üyeliği düzeyinde savunulabilir; temasız setlerdeki (P3_AUTO) gibi açık yanlışlık üretmez. Zayıf nokta ERROR'ın ACTION setinde ve ROCKET'ın MOVEMENT'ta bulunması (üretim parti kirliliği).

## 2. Mimarin Ayrımın Uygulanması

### HEAD_OVER — morfolojik kanıt: R-SHHYE (щхьэ)
40 lexeme'in **39'u rootIds içinde R-SHHYE** taşıyor (tek istisna: R-T köklü 1 kayıt). 147 THEMATIC_ONLY kenarının tümü `kanit.morfolojik` ile işaretlendi: **ortak щхьэ türevi — morfolojik ilişki, anlamsal yakınlık kanıtı DEĞİL.** 001F'de morfoloji katmanına (roots/word_families — zaten mevcut) yönlendirme adayı; semantik grafikte kalmaları AGENTS.md kuralına aykırıdır.

Ayrı anlamsal kanıt gereksinimi üzerine **zayıf token filtresi** eklendi: 'üstünde/üstünden/tepesinde/tepesinden' gibi konum belirteçleri eş anlamlılık kanıtı sayılmaz (bunlar щхьэ morfolojisinin yansımasıdır). Filtre öncesi 14 olan SEMANTIC_CONFIRMED 9'a indi — düşen 5 kenar (ör. щхьэщылъын 'üstünde yatmak'→OVER_PASS) morfolojik THEMATIC'e geçti. Kalan 9'un tamamı içerik fiili eşleşmesi ('aşmak', 'geçmek') taşıyor ve 8'i OVER_PASS hub'ına gidiyor — yani "genel geçiş fiili" anlamındaki hub ile örtüşme; çift-özel eş anlamlılık zayıf, 001F'de `related` tipi için ayrı değerlendirilmeli.

### EYE — anatomik kanıt: R-NE kök ailesi
21 lexeme'in tamamı R-NE ailesinde (R-NE, R-NE-CORE, R-NE-ANATOMY, R-NE-VISION). 56 THEMATIC_ONLY kenarı `kanit.anatomik` ile işaretlendi: **R-NE kökü + göz-domainli hedef (EYE/TEAR/TEARFUL) = anatomik yakınlık, eş anlamlılık değil.** 'göz' tokenı da hedef doğrulamasında kanıt sayılmaz (ör. нэжгъур 'göz yanılması'→EYE eş anlamlılık DEĞİL, anatomik domain — filtreye takıldı, doğruca THEMATIC'e düştü). Göz-dışı hedeflere (GOODNESS, CLEARLY, REACH) giden 19 kenar INVALID.

## 3. Manuel İnceleme (24 örnek — kabul kriteri ≥20)

| # | Via/Sınıf | Kenar | Kanıt | Hüküm |
|---|---|---|---|---|
| 1 | ACTION/SEM | щыдзын THROW_OFF→TAKE_OFF_CLOTHES | 'giysiyi üzerinden çıkarmak' | ✓ doğru — gerçek örtüşme |
| 2 | ACTION/SEM | щылъэфын DRAG→TAKE_OFF_CLOTHES | 'çekip çıkarmak (giysi)' | ✓ doğru |
| 3 | ACTION/THM | щыхын TAKE_OFF_CLOTHES→PLAY | kategori ortaklığı, anlam yok | ✓ doğru |
| 4 | ACTION/THM | щыхын TAKE_OFF_CLOTHES→ERROR | kategori ortaklığı | ✓ doğru (ERROR'ın sette olması parti kirliliği) |
| 5 | ACTION/REV | лъытэн COUNT→TAKE_OFF_CLOTHES | 'saymak' vs kaynak 'sayı' — ek farkı | ✓ doğru sınıf (lemma sınırı) |
| 6 | ACTION/REV | лъытэн COUNT→PLAY | aynı | ✓ |
| 7 | MOV/SEM | ӀугъэкӀыжын REMOVE→TURN_AWAY | 'uzaklaştırmak' | ✓ doğru (001D'nin yanlış dediği REMOVE→APPROACH çifti değil) |
| 8 | MOV/THM | Ӏухьэн APPROACH→LEAVE | hareket kategorisi, zıt yön | ✓ tema düzeyinde doğru |
| 9 | MOV/THM | Ӏухьэн APPROACH→GROW | kategori | ✓ |
| 10 | MOV/REV | ӀукӀын LEAVE→APPROACH | 'bırakmak' vs 'uzaklaşmak' örtüşmez | ✓ lemma sınırı |
| 11 | MOV/REV | ӀукӀын LEAVE→GROW | aynı | ✓ |
| 12 | HO/SEM | щхьэдэжэхын RUN_OVER→OVER_PASS | 'aşmak' | ✓ doğru |
| 13 | HO/SEM | щхьэпрыпщын OVER_CRAWL→OVER_PASS | 'sürünerek geçmek' | ✓ |
| 14 | HO/THM | щхьэщыжын OVER_LEAVE→OVER_REMOVE | R-SHHYE ortak kökü | ✓ anlamsal kanıt yok — morfolojik |
| 15 | HO/THM | щхьэщыжын OVER_LEAVE→OVER_THROW | R-SHHYE | ✓ |
| 16 | HO/INV | щхьэдэхуэхын FALL→OVER_LEAVE | 'düşmek' vs 'baştan inmek' | ✓ ilgisiz |
| 17 | HO/INV | щхьэдэхуэхын FALL→OVER_REMOVE | 'düşmek' vs 'defetmek' | ✓ |
| 18 | HO/REV | щхьэщытын OVER_STAND→OVER_LEAVE | 'başında beklemek' | ✓ zayıf |
| 19 | HO/REV | щхьэщытын OVER_STAND→OVER_REMOVE | aynı | ✓ |
| 20 | EYE/SEM | нэпс TEAR→TEARFUL | 'gözyaşı' vs 'ağlamaklı' | ✓ gerçek yakın anlam |
| 21 | EYE/THM | нэпсей TEARFUL→EYE | R-NE + anlam 'hırslı' | ✓ anatomik aile, anlam uyumsuz |
| 22 | EYE/THM | нэпсей TEARFUL→TEAR | R-NE | ✓ |
| 23 | EYE/INV | нэфӀ GOODNESS→CLEARLY | 'iyilik' vs 'açıkça' | ✓ ilgisiz |
| 24 | EYE/INV | нэ EYE→GOODNESS | 'göz' vs 'iyilik' | ✓ ilgisiz |

**24/24 hüküm sınıfıyla uyumlu.**

## 4. SEMANTIC_CONFIRMED Uzlaştırma Notu (mimarın metodolojik düzeltmesi)

Mimarın andığı "Batch 1 için 1 confirmed" figürü hiçbir commit'lenmiş artefakta geçmiyor. Kaynak: EMOTION betiğinin yöntem düzeltmeleri **öncesi** ara koşular (bileşik tuzağı ve olumsuzluk-eki koruması eklenmeden 6-9 confirmed raporlanmıştı). **Kanonik sayılar commit'lenmiş artefaktlardır:** EMOTION 5 (nihai), P0 devamı 3, P1 16 → bugüne dek toplam **24 SEMANTIC_CONFIRMED**. Nihai katlama tablosu (001F) yalnızca artefaktlardan üretilecek; ara koşu çıktıları tarihsel ölçüm sayılır.

## 5. Yan Bulgular (veri kalitesi)

- tr alanında İngilizce/Türkçe-dışı kalmış kayıtlar: 'signal rocket' (хьэрэкӀытӀэ), 'teardrop' (нэпскъудамэ), 'rosy' (нэфӀэгуфӀэу), 'anlı' (нэрылъэгъоу), 'geçişmek' (ӀукӀэн — kaynak dışı sözcük?).
- Kaynak-tr uyumsuzlukları: нэпсей [TEARFUL] tr 'doyumsuz, hırslı' (GREEDY olmalıydı); щыгъэуэн [ERROR] tr 'şaşırtmak'.
- Etiket bozuklukları: OVER_REMOVE "defetmek\"" (kaçış karakteri), OVER_STAND "Ayakta durmak\"".

## 6. TASK-GRAPH-001E Faz B Genel Durum

| Katman | Kenar | SEMANTIC | THEMATIC | REVIEW | INVALID |
|---|---:|---:|---:|---:|---:|
| P0 (EMOTION+P3_AUTO+UNCLASSIFIED) | 1.167 | 8 | 346 | 115 | 698 |
| **P1 (bu rapor)** | **598** | **16** | **426** | **108** | **48** |
| **Toplam** | **1.765** | **24** | **772** | **223** | **746** |

Sınıflandırılan: 1.765/3.628 (%49). Kalan: P2 — ~1.863 kenar (COMPARISON, EYE sonrası 210 via daha). "2.480 REVIEW_REQUIRED çözüldü" iddiası geçerli değildir: REVIEW kümesi çözülmedi, **sınıflandırıldı** — çözümü 001F ve insan denetimini gerektirir.

---
*Salt-okunur analiz: veri dosyalarına yazılmadı. Kapılar devreye girmez (kod/veri değişikliği yok).*
