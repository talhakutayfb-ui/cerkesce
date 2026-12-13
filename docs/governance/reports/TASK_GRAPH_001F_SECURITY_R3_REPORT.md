# TASK-GRAPH-001F-SECURITY-R3 — Güvenlik Sertleştirme ve İzole Regresyon Raporu

- **Görev Kodu:** `TASK-GRAPH-001F-SECURITY-R3`
- **Tarih:** 2026-12-13
- **Hedef Betik:** `scripts/task_graph_001f_apply.py`
- **Test Paketi:** `scripts/test_task_graph_001f_security_r3.py`
- **Canlı Veri Kilidi (`public/data/linguistic/lexemes.json`):** `dfd9d2366ca608266df879e6db7cbd4752b801e13b9dd09aef4dd1dcfb822507` (**DEĞİŞTİRİLMEDİ**)

---

## 1. Uygulanan 7 Güvenlik Sertleştirmesi

1. **JSON Sarmalayıcı Alanlarının Korunması (Düzeltme 1):**
   - `lexemes.json` kök yapısı sözlük (`dict`) olduğunda `{"lexemes": lexemeler}` yeniden inşası yerine `kapsayici["lexemes"] = lexemeler` ataması yapıldı ve üst-düzey ek anahtarların (`schemaVersion`, `generatedAt`, `meta` vb.) yazım öncesi/sonrası birebir aynı kaldığı doğrulandı.
2. **Manifest Yedeği ve Atomik Veri + Manifest Geri Alma (Düzeltme 2):**
   - `--apply` öncesi `manifest_001f_faz<faz>_<damga>.json` yedeği alınıp SHA-256 değeri işlem günlüğüne (`PREPARED`) yazıldı.
   - `kurtar_txn()` fonksiyonu hem `FAILED` hem yarıda kalmış `PREPARED` işlemleri destekleyecek biçimde güncellendi; hem `lexemes.json` hem `manifest.json` yedeklerinden atomik geri yükleniyor ve geri yükleme sonrasında dosya ve manifest içi SHA-256 değerlerinin eşitliği zorunlu olarak doğrulanıyor.
   - Aynı saniye içindeki ardışık işlemlerde yedek/günlük dosya adı çakışmasını önlemek için işlem damgasına `<PID>_<6-hex>` eklendi.
3. **Onaylı Kenar Listesi SHA-256 Kilidi (Düzeltme 3):**
   - `--onayli-liste-yol` ve `--onayli-liste-sha256` parametreleri ile `manifest.onayliArtefaktlar` kilit doğrulaması eklendi.
   - `--apply` modunda onaylı kenar listesi artefaktının SHA-256 kilidi verilmemişse veya diskteki hash ile uyuşmuyorsa işlem başlatılmadan reddediliyor.
   - Onaylı listedeki her kenarın ana sınıflandırma artefaktında mevcut olduğu ve ilgili faza ait olduğu doğrulanıyor.
4. **Yazım Öncesi / Sonrası İlişki Sayısı Kabul Kapıları (Düzeltme 4):**
   - Mutasyon öncesinde `--beklenen-once` ve `--beklenen-degisim` kontrolleri; bellek-içi mutasyon sonrasında ise `kaldirilan`/`tiplenen` tutarlılığı, `--beklenen-sonra` ve hedef-dışı kenarların birebir değişmezlik denetimi eklendi.
5. **Geniş `--faz 2` Seçicisinin Kaldırılması (Düzeltme 5):**
   - `--faz 2` CLI `choices`, `FAZ_AKSIYON`, `FAZ_AD`, `GECERLI_FAZ_ETIKETLERI` ve `faz_kumesi()` içinden tamamen çıkarıldı; yalnızca ayrıştırılmış ve kilitli `--faz 2c` seçicisi bırakıldı.
6. **`--manifest` Geçmiş Sıfırlama Engelleyicisi (Düzeltme 6):**
   - Mevcut manifest içinde `uygulamaGecmisi` dolu ise `--manifest` (açık `--manifest-uzerine-yaz` bayrağı verilse dahi) fail-closed olarak reddediliyor; boş geçmişli mevcut manifestin yenilenmesi için açık `--manifest-uzerine-yaz` şartı getirildi.
7. **İkinci Çalıştırmada Sıfır Değişiklik (Idempotency — Düzeltme 7):**
   - Halihazırda uygulanmış bir küme üzerinde ikinci kez `--apply` çağrıldığında `uygulanacak: 0` tespit edilerek diskte hiçbir dosya değiştirilmeden `NOOP` durum kodu döndürülüyor.

---

## 2. İzole Regresyon Test Sonuçları (`TempDir`)

`python scripts/test_task_graph_001f_security_r3.py` çalıştırması **10/10** testte başarılı oldu:

| Test | Senaryo | Sonuç |
|---|---|---|
| `test_01_637_disindaki_kenarlarin_korunmasi` | Onaylı küme dışındaki `SEMANTIC_CONFIRMED`, anatomik, erişilemez ve `REVIEW_REQUIRED` kenarlarının ve kök/aile alanlarının korunması | PASS |
| `test_02_yanlis_manifestin_reddedilmesi` | Manifest içindeki `lexemes.json` SHA-256 uyuşmazlığında işlemin reddedilmesi | PASS |
| `test_03_bozuk_veya_kilitsiz_secim_artefaktinin_reddedilmesi` | Yanlış SHA-256 kilidi veya bozuk JSON seçim artefaktında fail-closed red | PASS |
| `test_04_rollback_sonrasi_manifest_ve_veri_hash_esitligi` | `lexemes.json` ve `manifest.json` yazım hatalarında `--kurtar` sonrası veri + manifest SHA-256 eşitliği | PASS |
| `test_05_ikinci_calistirmada_sifir_degisiklik_idempotency` | İkinci `--apply` çağrısında `NOOP` ve sıfır dosya değişikliği | PASS |
| `test_06_hatali_kaynak_eslesmesinde_fail_closed` | Canlı veride beklenmeyen kenar tipi bulunduğunda yazımın durdurulması | PASS |
| `test_07_sarmalayici_json_alanlarinin_korunmasi` | Sözlük kök yapısındaki üst-düzey ek alanların korunması | PASS |
| `test_08_faz_2_genis_secicisi_kaldirildi` | `--faz 2` argümanının CLI düzeyinde reddedilmesi | PASS |
| `test_09_sayim_kabul_kapisi_uyusmazliginda_fail_closed` | `--beklenen-sonra` uyuşmazlığında disk yazımı öncesi durdurma | PASS |
| `test_10_manifest_gecmis_sifirlama_engeli` | Dolu `uygulamaGecmisi` bulunan manifestin `--manifest` ile sıfırlanmasının engellenmesi | PASS |

---

## 3. Canlı Veri Üzerinde Salt-Okunur Doğrulama Özeti

- Canlı `public/data/linguistic/lexemes.json` dosyasına hiçbir yazım (`--apply`) yapılmadı.
- Başlangıç ve bitiş SHA-256 kilidi: `dfd9d2366ca608266df879e6db7cbd4752b801e13b9dd09aef4dd1dcfb822507` (birebir aynı).
- `storage/graph_001f_faz2c_637_candidates.json` üzerindeki salt-okunur `--dry-run` ve `--dogrula --uygulanan-fazlar 0` kontrolleri hatasız tamamlandı.
