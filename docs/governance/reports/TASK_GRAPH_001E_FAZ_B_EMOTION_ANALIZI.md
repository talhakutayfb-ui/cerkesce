# TASK-GRAPH-001E Faz B — EMOTION Grubu Salt-Okunur Sınıflandırma

**Tarih:** 2026-12-12
**Denetlenen küme:** `via=EMOTION` · 959 kenar · 239 benzersiz lexeme · 197 benzersiz kaynak kavram
**Kanıt düzeyi:** Repo verisi üzerinde doğrudan ölçüm (lexemes.json tr alanları + concept-tr.json etiketleri)
**Artefakt:** `storage/graph_001e_emotion_siniflandirma.json` (959 kenarın tamamı, sınıf + kanıt kaydıyla)
**Betik:** `scripts/task-graph-001e-emotion.mjs` (yeniden üretilebilir, salt-okunur)
**Yazılan veri:** YOK — lexemes.json ve tüm veri dosyaları dokunulmadı

---

## 1. Yapısal Bulgu — Mekanik Fan-Out Deseni

959 kenar yalnızca **6 hedefe** gidiyor:

| Hedef | Kenar |
|---|---:|
| SOUL_DEPTH | 238 |
| DREAM | 238 |
| JOY | 236 |
| CALM | 235 |
| GRIEF | 9 |
| HOPE | 3 |

**239 lexeme'in 230'u aynı dört hub'a birden bağlı** (CALM+DREAM+JOY+SOUL_DEPTH). FEAR, GRIEF, ANGER, HOPE, COMPASSION... kaynaklı her lexeme, anlamından bağımsız olarak aynı dörde bağlanmış. Bu bir anlamsal ağ değil, **"duygu alanı lexeme'leri × 4 hub" indeksidir**. 001D'deki ANGER→JOY (antonim) ve джэнджей→CALM (civciv) bulguları bu yapının doğal sonuçlarıdır.

Çift tekrarları: 789 benzersiz kaynak→hedef çifti; en yoğunlar FEAR→{JOY,SOUL_DEPTH,DREAM,CALM} (9'ar lexeme), GRIEF→{...} (7'şer), ANGER→{...} (5'er).

## 2. Sınıf Dağılımı

| Sınıf | Kenar | % | Anlamı |
|---|---:|---:|---|
| **SEMANTIC_CONFIRMED** | 5 | %0,5 | Lexeme anlamı hedefle kelime kökü düzeyinde örtüşüyor (sözlük kanıtı) |
| **THEMATIC_ONLY** | 346 | %36 | Lexeme duygu alanında; hedefle doğrudan anlam örtüşmesi yok |
| **REVIEW_REQUIRED** | 48 | %5 | Duygu-ailedeş gri bölge (karakter özelliği, bilişsel durum, talihsizlik) |
| **INVALID_SEMANTIC** | 560 | %58 | Anlam duygu alanı dışında; bağlantı açıkça yanlış |

Lexeme düzeyi (239): **140 lexeme (%59) tamamıyla INVALID** · 82 (%34) tamamıyla THEMATIC_ONLY · 12 tamamıyla REVIEW · 5 karışık.

**Mimarın sorusuna yanıt:** 959 kenarın **5'i** sözlük kanıtıyla semantik olarak savunulabilir; 346'sı dürüst bir "tema üyeliği" olarak kalabilir; **560'ı (%58) kaynağın kendi anlamıyla hiçbir köprüsü olmayan gürültüdür.** Kurtarılacak semantik değer yok denecek kadar az; korunacak tematik değer ~%36.

## 3. Yöntem (kural seti tamamen artefakta kayıtlı)

- **Kök-öneki eşleşmesi:** Türkçe ek uyumu için token tam eşleşme + ≥4 harf kökte önek eşleşmesi ('kaygı'→'kaygılı'); kısa kökler yalnız tam eşleşir ('yas'≠'yastık').
- **Olumsuzluk eki koruması (hedef doğrulamasında):** 'huzursuz' ≠ 'huzur', 'umutsuz' ≠ 'umut' — -sZk ekiyle başlayan artık reddedilir.
- **Bileşik tuzağı koruması:** SOUL_DEPTH yalnız öbeklerle doğrulanır ('ruh derinliği', 'iç dünya'); tek başına 'gönül'/"gönül bağı" doğrulama üretmez.
- **Diakritik katlama:** â→a, î→i, û→u ('âşık'→'aşık').
- Kaynak kavramın conceptId'si ikincil kanıt olarak kullanılır (etiket sözlük taramasıyla duygu kavramı küresi).

Örneklem doğrulaması: 001D'de kanıtlanmış yanlışların tamamı INVALID'e düştü (джэнджей, лыжэежэх); ANGER→JOY THEMATIC_ONLY + antonim işareti (24 kenar antonim işaretli); rastgele INVALID örnekleri anlamsal olarak savunulamaz durumda (NATIONAL→CALM, BUSINESSWOMAN→CALM, CLEANER→DREAM, BAA→DREAM, MUMBLE_MUTTER→CALM).

## 4. SEMANTIC_CONFIRMED Kenarlar (tam liste)

| Lexeme | Kaynak→Hedef | tr kanıt | Eşleşen |
|---|---|---|---|
| гугъэ | HOPE→DREAM | umut, ümit, hayal | hayal |
| гуфӀэгъуэ | CELEBRATION→JOY | sevinç, bayram, neşeli kutlama | sevinç, neşe |
| гукъыдэж | CHEERFUL_MOOD→JOY | neşe, moral, gönül hoşluğu | neşe |
| гупсэхугъуэ | RELIEF→CALM | iç ferahlığı, nefes alma vakti, huzur | huzur |
| зыгъэсэбырын | CALM_DOWN→CALM | sükûnet bulmak, sabırla yatışmak | sükûnet |

Not: bunlar zaten kavramın kendi alanındaki lexeme'lerdir (гукъыдэж'in conceptId'si CHEERFUL_MOOD) — semantik bilgi asıl kayıtta mevcut; kenar katma değer taşımıyor.

## 5. Yan Bulgular (veri kalitesi)

- **Kavram registry'sinde yabancı kökenli id'ler:** `CATLAMAK` (Türkçe fiil id'si), `ALPHABETICAL` (duygu kümesinde) — ayrı denetim adayı.
- `L-KBDNEW-40899` gibi standart dışı lexeme id biçimi mevcut.
- `RELIEF` kavramının tr etiketi "yürek sızlatan" (RELIEF≠acı) — etiket hatalı görünüyor.
- 001D'deki уэрамдэкӏ→CALM, Ӏупкӏэу→LIP_CORNER kenarları EMOTION dışındaki via'larla üretilmiş (muhtemelen MANNER) — sonraki fazlarda ele alınacak.

## 6. Sonraki Adımlar (mimar öncelik tablosuna göre)

| Öncelik | Küme | Durum |
|---|---|---|
| P0 | EMOTION 959 | **BU RAPOR — sınıflandırıldı** |
| P0 | P3_AUTO 110 | bekliyor |
| P0 | UNCLASSIFIED 98 | bekliyor (karantina adayı) |
| P1 | ACTION 202, MOVEMENT 110 | bekliyor |
| P1 | HEAD_OVER 200, EYE 86 | bekliyor |
| P2 | kalan ~1.900 kenar | bekliyor |

Uygulama kararı (kenar silme / retype) mimar onayına kadar **veri yazımı yoktur**.

---
*Salt-okunur analiz: veri dosyalarına yazılmadı. Kapılar bu aşamada devreye girmez (kod/veri değişikliği yok).*
