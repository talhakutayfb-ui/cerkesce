# TASK-056 — Kanonik Veri Depolama Mimarisi Karar Matrisi

**Tarih:** 2026-12-19  
**Kapsam:** [lexemes.json](file:///d:/projeler/Cerkesce/public/data/linguistic/lexemes.json) (`70.30 MB`, `42.447` kayıt) ve GH001 uyarısı değerlendirmesi.  
**Kısıt:** Bu görevde **Git LFS geçişi veya kanonik JSON parçalama uygulanmamıştır.**

## Ölçülmüş Mevcut Telemetri
- Dosya boyutu: **`70.30 MB`** (`~73.7 MB` minify edilmiş tek satır, BOM'suz UTF-8)
- Soğuk `JSON.parse` süresi: **`644 ms`** (paylaşılan önbellekle süreç başına 1 kez)
- Soğuk `/api/search?q=toprak` (TASK-050 sonrası): **`2.17–2.55 s`** (önceden `5.1–6.85 s`)
- Sıcak `/api/search?q=toprak`: **`20.6–23.7 ms`**
- Üretim derleme süresi (`next build`): **`18.3 s`** (`63/63` statik sayfa)

## Karar Matrisi

| Seçenek | Git Geçmişi Etkisi | Deployment Uyumluluğu | Next.js Yükleme Davranışı | Rollback | Veri Bütünlüğü | CI/CD Maliyeti |
|---|---|---|---|---|---|---|
| **1. Mevcut tek JSON dosyasını koruma** | Düşük (GH001 uyarısı sürer; 100 MB sınırı altında) | Çok yüksek (Docker, Vercel, Node standalone sıfır ek bağımlılık) | Paylaşılan önbellekle tek seferlik `644 ms` parse, sıcak `21 ms` | En basit (`git revert` / SHA-256 tek dosya rollback) | En yüksek (atomik `CanonicalTransaction` + 56 doğrulayıcı kontrol) | En düşük (sıfır ek eklenti/adım) |
| **2. Git LFS** | Yüksek (geçmiş yeniden yazımı veya büyük blob kırılması riski) | Orta-düşük (Vercel/Docker LFS pull yapılandırması ve kota riski) | Değişmez (çalışma zamanında yine tek `70 MB` dosya okunur) | Karmaşık (LFS pointer + storage senkronu) | Orta (yanlış clone'da pointer metni riski) | Orta-yüksek (LFS depolama ve bant genişliği kotası) |
| **3. Kontrollü parçalama (sharding)** | Orta (tek seferlik büyük diff; sonraki commit'ler küçülür) | Yüksek (standart dosya sistemi) | Orta-iyi (sıralı çoklu dosya okumada I/O ek yükü olabilir) | Orta (`CanonicalTransaction` çok dosyalı rollback hazır ama diff/inceleme büyür) | Orta (parça sınırı, mükerrer ID ve `roots/families` çapraz eşitlik karmaşıklığı) | Orta (tüm script ve 60+ testin loader katmanına uyarlanması gerekir) |
| **4. Build-time okuma indeksleri** | Düşük (`.gitignore`'lu veya üretilmiş artefakt) | Yüksek (`Dockerfile` builder aşamasında üretilir) | Çok iyi (arama soğuk başlangıcını `< 500 ms` seviyesine indirebilir) | Çok kolay (SSOT değişmez; yeniden üretilir) | Yüksek (türetilmiş indeks; kanonik JSON SSOT kalır) | Düşük-orta (build süresine `+2–5 s`) |
| **5. Sunucu tarafı yükleme optimizasyonu** | Yok (TASK-047 ve TASK-050 ile aktif) | Çok yüksek | İyi (sıcak `21 ms`, eşzamanlı tek build, lazy legacy fallback) | En kolay (standart kod geri alma) | En yüksek (şema değişmez) | Yok |

## Önerilen En Düşük Riskli Yol
1. **Şimdi (Uygulanmış):** **Seçenek 1 + Seçenek 5** — tek kanonik `lexemes.json` korunur; paylaşılan içerik-imzalı önbellek (`TASK-047`), soğuk başlangıç optimizasyonu (`TASK-050`) ve çok dosyalı atomik işlem güvenliği (`TASK-049`) ile mevcut performans ve bütünlük korunur.
2. **Orta vade (İsteğe bağlı, 0-risk):** GitHub boyutu **`>= 85 MB`** eşiğine yaklaşırsa önce **Seçenek 4** (build-time türetilmiş okuma indeksi — SSOT değişmeden soğuk başlangıcı düşürür) devreye alınır.
3. **Tetikleyici eşik (`>= 90 MB`):** Yalnızca dosya GitHub'ın `100 MB` katı red sınırına yaklaştığında **Seçenek 3** (kontrollü harf/lehçe parçalaması, mevcut `CanonicalTransaction` ile) planlı bir görev olarak değerlendirilir. **Git LFS (Seçenek 2) önerilmez** (çalışma zamanı maliyeti değişmeden deployment ve CI/CD riski ekler).
