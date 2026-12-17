# TASK-G7 — 97 Rusça `См.` Artığı Karar Raporu

- **Tarih:** 2026-12-17
- **Görev:** `TASK-G7` (`g2_ru_broken_see_stubs.csv` çözümlemesi)
- **Mod:** `STRICT READ-ONLY` (Kanonik `public/data/linguistic/*` dosyalarına sıfır yazım; tahminle tamamlama yapılmadı)
- **Girdi:** [g2_ru_broken_see_stubs.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g2_ru_broken_see_stubs.csv) (`97` kayıt)
- **Çıktı CSV:** [g7_ru_reference_resolution.csv](file:///d:/projeler/Cerkesce/storage/corpus_leak_audit_002/g7_ru_reference_resolution.csv)

## 1. Karar Özeti (`97` Kayıt)

| Karar | Sayı | Açıklama |
|---|---:|---|
| **`FIX`** | **`57`** | `18.Kbd-Ru&En` (`47`), `5.Ady-Rus_Qarden` (`7`), `20.Kbd-Ru-Jonty` (`2`), `36.Kbd-Rus-LSD` (`1`) — lehçe uyumlu, sondaki makine-İngilizce parantezlerinden ve Çerkesçe açıklamalardan arındırılmış saf Rusça karşılıklar |
| **`KEEP`** | **`0`** | `97` kaydın tamamı hedefi eksik `<madde>: См.` olarak kesildiği için geçerli tamamlanmış çapraz referans yok |
| **`REVIEW`** | **`40`** | Sözlükte yalnızca `см.` yönlendirmesi içerenler, içinde Çerkesçe açıklama/örnek bulunanlar, yalnızca farklı lehçe sözlüğünde (`30.ThreeVolumes` / `33.Ady-Rus-1960`) yer alanlar, deyim/anlam farkı tespit edilen `5` kayıt (`L-PSEKHUP1E`, `L-K1UE-IMP`, `L-AUTO-00376`, `L-AUTO-01213`, `L-KBD-05011`) ve hiçbir sözlükte bulunamayanlar |
| **Toplam** | **`97`** | **`0` uydurma tanım · `0` kanonik değişiklik** |

## 2. Öne Çıkan Kalite Bulguları

- **Başka Kelimenin Artığı Yapışan `5` Kayıt:** `L-EGHEZASHCH-E` (`егъэзащӀэ` içinde `Ӏуэхушхуэ: См.`), `L-TXYGHEK1ESHCH1` (`тхыгъэкӀэщӀ` içinde `псэхупӀэ: См.`), `L-KAPTS1EN` (`къапцӀэн` içinde `псэхупӀэ: См.`), `L-KUENTKH` (`къуэнтх` içinde `псэхупӀэ: См.`) ve `L-MYSHCHYPKEN` (`мыщыпкъэн` içinde `псэхупӀэ: См.`) — bu `5` kayıt yüksek öncelikli inceleme adaylarıdır.
- **KBD/ADY Lehçe Sınırı:** `KBD` kayıtlarına `30.Ady-Rus_ThreeVolumes` veya `33.Ady-Rus-1960` gibi Batı Adıgece sözlüklerden otomatik atama yapılmadı (`REVIEW`).
- **Doğrulanmış `FIX` Örnekleri:** `L-UNEK1AF1E` (`5.Qarden`), `L-KEEHEK-NEHEK` (`18.Kbd-Ru&En`), `L-F-YSHCH-EK-E` (`18.Kbd-Ru&En`: `послелог благодаря`), `L-KBD-00312` (`20.Jonty`: `зрелость`), `L-KBD-00319` (`5.Qarden`: `одышка`), `L-AUTO-00582` (`5.Qarden`).
