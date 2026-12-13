# TASK-GRAPH-001F — Genel Uygulama Betiği Güvenlik Denetimi

Çalışma modu: STRICT READ-ONLY. Çalıştırma yok, yazma yok, commit yok.

## 0. Kapsam ve kanıt durumu

| Kalem | Değer |
|---|---|
| İncelenen dosya | scripts/task_graph_001f_apply.py |
| İlk denetim SHA-256 | E50CD5573A6376E82E1F4A0275CFE639B03DAF4255AD193B27983E190C488204 |
| Güncel SHA-256 | E74B296FEF46A15ABBDB220BBE9A7EB22C21444EDC7C783F1E0D244910E34C20 |
| Fark | 160 ekleme / 28 silme; --ignore-all-space ile aynı |
| Kapsam dışı | scripts/task_graph_001f_faz2c1_apply.py (görülmedi) |

## 1. Özet matris — E50CD5 sürümü

| # | Bulgu | Durum |
|---|---|---|
| 1 | --faz 2, 637 yerine 1.302 kenar seçiyor | FAIL |
| 2 | Onaylı anahtar listesi zorunlu değil | FAIL |
| 3 | Önce/sonra ilişki sayısı doğrulanmıyor | FAIL |
| 4 | Sınıflandırma artefaktı hash kilidi yok | FAIL |
| 5 | Rollback manifest'i geri yüklemiyor | FAIL |
| 6 | --manifest geçmişi sıfırlıyor | FAIL |
| 7 | Sarmalayıcı ek alanları kayboluyor | FAIL |
## 2. Bulgu 1 — --faz 2, 637 yerine 1.302 seçiyor

Durum (E50CD5): FAIL. Durum (E74B29): PASS.

Kanıt (E50CD5): satır 198-202, kanit.morfolojik veya kanit.anatomik olan her
THEMATIC_ONLY kenara faz 2 veriliyordu. Satır 214-215, faz 2'nin tüm eşleşen
kenarları "kaldir" olarak döndürüyordu. Seçim = 1.176 + 70 + 56 = 1.302;
hedef 2.186 değil 1.521.

Kanıt (E74B29): faz_kumesi içinde faz_no == "2" artık SystemExit ile
reddediliyor, kör seçici kaldırılmış. Yerine --faz 2c hattı gelmiş; küme
storage/graph_001f_faz2b_dryrun.json içindeki kesinCikarilabilirAnahtarlar
listesinden okunuyor.

Veri kaybı riski (eski): 70 erişilemeyen ve 56 anatomik kenar sessizce
silinirdi; bu kümeler kök/kelime ailesi üzerinden yeniden türetilemez.

Düzeltme: uygulandı. Kalan öneri: reddetme için çıkış kodu 2 kullanılsın ve
CI'da bu etiketin reddedildiği test edilsin.

Kabul testi: (1) --faz 2 sıfırdan farklı çıkış verir, yazım olmaz.
(2) --faz 2c + 808 anahtarlı artefakt -> küme 808.
(3) Listede olmayan anatomik kenar kümeye girmez.

## 3. Bulgu 2 — onaylı anahtar listesi zorunlu değil

Durum (E50CD5): FAIL. Durum (E74B29): PASS (kısmi).

Kanıt (E50CD5): satır 857-883 argüman ayrıştırıcısında liste parametresi yok;
faz_uygula_ve_yaz imzasında (442-453) da yok. Seçim tamamen --final-yol
artefaktına bağlıydı.

Kanıt (E74B29): faz2b_yukle() artefaktı zorunlu kılıyor ve şunları denetliyor:
dosya varlığı, kesinCikarilabilirAnahtarlar listesinin boş olmaması,
ozet.kesinCikarilabilir ile sayı tutarlılığı, her kayıtta lexemeId/kaynak/
hedef/via zorunluluğu, mükerrer anahtar reddi, canliLexemesSha256 varlığı.

Kalan eksik: artefakt yolu sabit kodlu (VARSAYILAN_FAZ2B_YOL), CLI parametresi
yok. Alternatif artefaktla çalıştırma mümkün değil; ayrıca yol değiştirilemediği
için test edilebilirlik düşük.

Düzeltme: --izinli-anahtar-dosyasi parametresi eklenip faz2b_yukle(yol) bu
değerle çağrılmalı; verilmezse varsayılan kullanılsın.

Kabul testi: (1) 808 satırlı liste -> küme 808. (2) Listede artefaktta olmayan
anahtar -> exit. (3) Mükerrer satır -> exit. (4) Liste 807 satır -> exit.

## 4. Bulgu 3 — önce/sonra ilişki sayısı doğrulanmıyor

Durum (E50CD5): FAIL. Durum (E74B29): DEĞİŞMEDİ (görünen diff).

Kanıt: satır 487 (once) ve 519 (sonra) hesaplanıyor, satır 732-733'te yalnızca
raporlanıyor. Hiçbir karşılaştırma kapısı yok. dogrula() beklenen toplamı
artefaktan türetiyor (300, 330) — yani döngüsel doğrulama.

Veri kaybı riski: yanlış kapsam sessizce geçer, çıkış kodu 0, "COMMITTED"
yazar. Hata ancak validate:data veya elle inceleme ile görülür.

Düzeltme: --beklenen-once ve --beklenen-sonra parametreleri; kapı 1 satır 487
sonrası, kapı 2 os.replace (satır 615) öncesi. Dry-run'da da çalışmalı.

Kabul testi: (1) Doğru sayılarla COMMITTED. (2) --beklenen-once yanlış ->
pre-commit exit, dosya hash'i değişmemiş. (3) --beklenen-sonra yanlış ->
pre-replace exit, temp dosya kalmamış.
## 9. Yeni sürümün getirdiği bulgular (E74B29)

N1 (kritik): canliLexemesSha256 doğrulanmıyor. Yalnızca varlık ve tip
denetleniyor; eşitlik kapısı yok.

N2 (kritik): audit2c_yukle, ozet.hardBlockers ve ozet.softWarnings alanlarının
int olduğunu denetliyor; hardBlockers > 0 için SystemExit yok. Bağımsız denetim
engel bildirse bile --apply devam eder.

N3: faz_kumesi artık string etiket bekliyor ("2c"). Görünen diff'te argparse
değişikliği yok; --faz hâlâ type=int, choices=[1..5] ise --faz 2c hiç çalışmaz.

N4: uygulanan_fazlari_coz artık string etiket döndürüyor (list[int] -> list).
dogrula() hâlâ int küme kuruyorsa faz 2c sonrası hiçbir kenar uygulanmış
sayılmaz ve grafik eksik/bozuk raporlanır.

N5: manifest geçmişindeki faz alanları int ise string etiketlerle tip
uyuşmazlığı oluşur. Canlı manifestte 2 kayıt var; şema doğrulanmalı.

N6: faz2b_yukle ve audit2c_yukle yolları sabit kodlu; CLI parametresi yok.

N7: Yeni betik LF ile yazılmış, depo CRLF bekliyor (git uyarısı). İşlevsel
değil, diff gürültüsü.

## 10. Canlı veri durumu

| Kontrol | Sonuç |
|---|---|
| Manifest lexemes.json sha256 | dfd9d236...822507 |
| Canlı lexemes.json sha256 | DFD9D236...822507 |
| Eşleşme | EVET |
| Manifest uygulamaGecmisi | 2 kayıt |
| Bulgu 6 canlı tetiklenme | YOK |

storage/_txn ve _archive altında faz1 ve faz2c1 için txn ve arşiv dosyaları
vardır (13.12.2026). Canlı veriye yazım yapıldığı anlaşılmaktadır; txn durum
alanları doğrulanmalıdır. Bu nedenle 2.823 / 2.186 / 637 sayıları güncel kabul
edilemez.

## 11. Karar ve eksik kanıt

Karar: --faz 2 hattı güvenli hâle gelmiştir (kör seçici yok, onaylı liste
zorunlu). Ancak --faz 2c --apply için N1 ve N2 kapatılmalı, N3 ve N4
doğrulanmalıdır. Bulgu 3, 5, 6, 7 durumu kalan diff ile kesinleştirilmelidir.
Bu maddeler kapanmadan canlı yazım açılmamalıdır.

Eksik kanıt:
1. iki txn dosyasının durum alanı
2. canlı güncel ilişki sayısı ve tip dağılımı
3. --faz argparse tanımı
4. dogrula içindeki uygulanan_set kullanımı
5. diff'in 120. satırdan sonraki kısmı
6. task_graph_001f_faz2c1_apply.py (kapsam dışı, ayrı denetim gerekir)
## 5. Bulgu 4 — sınıflandırma artefaktı SHA-256 ile kilitlenmiyor

Durum (E50CD5): FAIL. Durum (E74B29): KISMİ.

Kanıt (E50CD5): satır 383-388 manifestte yalnızca lexemes.json hash'ini
denetliyor. final_yukle (139-169) hash içermiyor. manifest_yaz dosya listesi
(835) artefaktı içermiyor.

Kanıt (E74B29): faz2b_yukle, canliLexemesSha256 alanının boş olmayan string
olduğunu doğruluyor; ancak sha256(lex_yol) ile eşitliğini karşılaştırmıyor.
Beyan edilen hash kaydediliyor, doğrulanmıyor.

Veri kaybı riski: artefakt eski bir veri durumuna göre üretilmişse fark
edilmez; silinecek küme yanlış hesaplanmış olur.

Düzeltme: faz2b_yukle içine eşitlik kapısı eklensin:
if veri["canliLexemesSha256"].lower() != sha256(lex_yol).lower():
    raise SystemExit("HATA: artefakt canliLexemesSha256 uyuşmuyor")

Kabul testi: (1) Hash eşleşiyor -> devam. (2) Artefaktın hash alanı tek
karakter değiştirilir -> exit. (3) Alan boş -> exit.

## 6. Bulgu 5 — rollback manifest'i geri yüklemiyor

Durum (E50CD5): FAIL. Durum (E74B29): DEĞİŞMEDİ (görünen diff).

Kanıt: kurtar_txn (744-825). Satır 784 lexemes'i geri yüklüyor, 793-795
doğruluyor. Ardından manifest geri yüklenmiyor; satır 806-811 yalnızca
karşılaştırıp uyuşmazlıkta SystemExit atıyor. ROLLED_BACK işareti satır 813'te,
yani bu istisnadan sonra — hiç çalışmıyor.

Sonuç: lexemes eski hâline döner, manifest yeni hash'te kalır; txn FAILED
olarak kalır ve cozulmemis_islem_kontrolu sonraki çalıştırmaları bloklar.

Düzeltme: PREPARED kaydına önceki manifest içeriği ve sha'sı eklensin;
kurtar_txn bunu atomik olarak geri yazsın, sonra karşılaştırma yapılsın.
Ayrıca satır 655-659'da yedeğin silinmesi kaldırılsın.

Kabul testi: (1) Manifest yazıldıktan sonraki hata -> --kurtar sonrası iki
dosya da eski hash'te; txn ROLLED_BACK. (2) --kurtar ikinci kez -> durur.
(3) Pre-commit hata -> yedek diskte kalır.

## 7. Bulgu 6 — --manifest uygulama geçmişini sıfırlıyor

Durum (E50CD5): FAIL. Durum (E74B29): DEĞİŞMEDİ (görünen diff).
Canlı veride tetiklenmemiş.

Kanıt: manifest_yaz satır 845 uygulamaGecmisi: [] sabit. Mevcut manifest
okunmuyor; dosya atomik_metin_yaz ile tamamen eziliyor (848-852).
uygulanan_fazlari_coz (257-261) geçmişi buradan okuyor.

Doğrulama: canlı manifestte uygulamaGecmisi.Count = 2. Yani henüz tetiklenmemiş.

Düzeltme: mevcut geçmiş okunup korunsun; geçmiş boş değilse --sifirla-gecmis
verilmeden yazım reddedilsin.

Kabul testi: (1) 2 kayıtlı manifest üzerine iki kez yazım -> hâlâ 2 kayıt.
(2) --sifirla-gecmis olmadan -> exit. (3) --manifest sonrası --dogrula geçer.

## 8. Bulgu 7 — sarmalayıcı ek alanları kayboluyor

Durum (E50CD5): FAIL. Durum (E74B29): DEĞİŞMEDİ (görünen diff).

Kanıt: lexemes_yukle (133, 136) kök sözlüğü ikinci değer olarak döndürüyor;
satır 458'de kapsayici adını alıyor ve bir daha kullanılmıyor. Satır 524
veri = {"lexemes": lexemeler} ile kök sıfırdan kuruluyor. Üst düzey diğer
anahtarlar ve sıraları düşüyor.

Yakın risk: satır 515-516, boşalan relatedConcepts anahtarını tamamen siliyor.

Düzeltme: satır 524 yerine kapsayici["lexemes"] = lexemeler; veri = kapsayici.

Kabul testi: (1) {"meta": {...}, "lexemes": [...]} girdisi -> meta korunur.
(2) Düz liste girdisi -> düz liste çıkar. (3) CRLF+BOM korunur.
## 12. Düzeltme sırası önerisi

| Sıra | Bulgu | Neden bu sırada |
|---|---|---|
| 1 | 7 (sarmalayıcı) | Golden testler buna bağlı |
| 2 | 6 (geçmiş) | Tek satır, tüm doğrulama zincirini etkiler |
| 3 | 2 (onay listesi) | 1, 3 ve 4'ün ön koşulu |
| 4 | 1 (faz 2 daraltma) | 2 ile birlikte anlam kazanır |
| 5 | 3 (sayım kapıları) | 1 ve 2'den sonra anlamlı |
| 6 | 4 (artefakt hash) | Manifest şeması değişikliği |
| 7 | 5 (rollback manifest) | txn şeması değişikliği, en riskli |

## 13. Sağlam kalan yanlar

Atomik yazım (gecici_dosya_hazirla 395-422, atomik_metin_yaz 425-438),
fail-closed biçim tespiti (106-107, 119-120), TOCTOU yeniden kontrolü
(584-585), idempotency (476-477, 523). Bu dört özellik yedi bulgunun hiçbirini
telafi etmez, ancak betiğin tümüyle güvensiz olmadığını gösterir.
