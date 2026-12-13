# TASK-GRAPH-001F — GERİ ALMA PROSEDÜRÜ (Faz 0 Teslimi)

**Tarih:** 2026-12-13
**İlke:** Her faz bağımsız commit olarak uygulanır; her fazın kendi tam yedeği ve kenar arşivi vardır. Geri alma, faz commit'inin geri alınması + yedek doğrulamasıyla iki katmanlı yapılır.

---

## 1. Geri Alma Envanteri (her --apply otomatik üretir)

| Kaynak | İçerik | Kullanım |
|---|---|---|
| `storage/_backups/lexemes_001f_fazN_<zaman>.json` | Uygulama ÖNCESİ lexemes.json tam kopyası (bayt-bayt) | Dosya düzeyinde geri yükleme |
| `storage/_archive/graph_001f_fazN_uygulanan_<zaman>.json` | Uygulanan kenarların tam listesi (sınıf + kanıt + via dahil) | Seçici geri ekleme / denetim |
| Git commit (`data(graph-001f-fazN): …`) | Uygulama sonrası durum | `git revert` ile commit düzeyinde geri alma |

## 2. Prosedür A — Commit Düzeyinde (tercih edilen)

```
# 1. Hangi faz commit'i? (her faz tek commit'tir)
git log --oneline --grep "graph-001f-faz"

# 2. Faz N commit'ini geri al (geçmiş yeniden YAZILMAZ — revert kullanılır)
git revert <fazN-commit>

# 3. Kapıları koştur
npx tsc --noEmit && npm run build && npm test && npm run validate:data

# 4. Doğrula: ilişki sayısı faz öncesi değere döndü mü?
python scripts/task_graph_001f_apply.py --faz N   # uygulanacak == küme boyutu olmalı
```

Not: Faz 3 (retype) revert'u tip alanını `same_concept_group`'a döndürür; Faz 3 ile aynı commit'te gelen DTO/UI değişiklikleri de otomatik geri döner.

## 3. Prosedür B — Yedek Dosyasından (git kullanılamıyorsa / dosya düzeyinde)

```
# 1. Hedef fazın yedeğini bul (uygulama logundaki zaman damgası)
ls storage/_backups/lexemes_001f_fazN_*.json

# 2. SHA-256 doğrula (manifestle karşılaştır — yanlış yedeği geri yüklemeyi önler)
sha256sum storage/_backups/lexemes_001f_fazN_<zaman>.json

# 3. Geri yükle
cp storage/_backups/lexemes_001f_fazN_<zaman>.json public/data/linguistic/lexemes.json

# 4. Kapılar + birebir kontrol
npx tsc --noEmit && npm run build && npm test && npm run validate:data
python scripts/task_graph_001f_apply.py --dogrula
```

**Uyarı:** Prosedür B, faz N'den SONRAKI fazlar da uygulanmışsa onları da geri alır (yedek, faz N öncesi durumun tam anlık görüntüsüdür). Sıralı geri alma gerekiyorsa en son fazdan başlayın: Faz 5 → 4 → 3 → 2 → 1.

## 4. Prosedür C — Seçici Geri Ekleme (tek kenar / alt küme)

Arşiv dosyasındaki kenar listesinden yalnızca istenen kenarları geri eklemek için:

```
# 1. Arşivden alt küme seç (storage/_archive/graph_001f_fazN_uygulanan_<zaman>.json)
# 2. Her kenarın kaydı: lexemeId, kaynak, hedef, via, sinif, kanit
# 3. Kürasyon kuralı (KARAR-16) gereği lexemes.json'a elle geri ekleyin:
#    ilgili lexeme kaydının relatedConcepts dizisine
#    {"type": "same_concept_group", "conceptId": <hedef>, "via": <via>} ekleyin
# 4. Kapılar + --dogrula
```

## 5. Faz 0 Durum Kilidi (uygulama öncesi doğrulama)

İlk `--apply` öncesi, manifestteki hash'ler canlı dosyalarla karşılaştırılmalıdır — aradaki herhangi bir paralel yazım (morphemes batch'leri vb.) kilitli durumdan sapma demektir:

```
python scripts/task_graph_001f_apply.py --manifest   # yeniden üret ve karşılaştır
```

Sapma varsa: sınıflandırma geçerli kalır (anahtar eşleşmesi `--dogrula` ile yeniden kanıtlanır), ancak yeni kenarlar eklenmişse `canlidaOlupSiniflandirmadaOlmayan > 0` çıkar — bu durumda **yeni kenarlar sınıflandırılmadan hiçbir faz uygulanmaz** (betik yalnızca sınıflandırılmış kümeye dokunur; faz kümelerindeki tüm anahtarlar birebir eşleşmek zorundadır, aksi halde durur).

## 6. Sorumluluk Matrisi

| Adım | Sorumlu | Kapı |
|---|---|---|
| `--apply` koşusu | uygulayıcı oturum | betiğin anahtar/mükerrer/idempotens kontrolleri |
| Kapı zinciri | uygulayıcı oturum | `tsc` + `build` + `npm test` + `validate:data` tam PASS |
| Commit | uygulayıcı oturum | kapılar geçmeden commit yok; her faz ayrı commit |
| Kabul | Baş Mimar | örneklem denetimi + rapor |

---
*Faz 0 teslimi: bu prosedürde ve hazırlık koşularında hiçbir veri dosyası değiştirilmedi.*
