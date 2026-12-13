# TASK_GRAPH_001F_SECURITY_HARDENING_REVIEW.md

## 0. Kapsam ve kanıt durumu

| Kalem | Değer |
|---|---|
| İncelenen dosya | `scripts/task_graph_001f_apply.py` |
| Satır sayısı | 933 (tam kaynak okundu) |
| Betik SHA-256 | `E50CD5573A6376E82E1F4A0275CFE639B03DAF4255AD193B27983E190C488204` |
| Git durumu | `git status` boş → izlenen ve temiz |
| Çalışma modu | STRICT READ-ONLY; çalıştırma yok, yazma yok, commit yok |
| `task_graph_001f_faz2c1_apply.py` | **Görülmedi.** Bu rapor onu kapsamaz; aşağıdaki hiçbir hüküm o betiğe aktarılamaz. |

Yedi bulgunun tamamı kod düzeyinde karara bağlanabilir; hiçbiri veri dosyası okumayı gerektirmiyor. Yalnızca 7. bulguda "tetiklenip tetiklenmediği" `lexemes.json` kök yapısına bağlı — kodun kendisi ise koşulsuz olarak kayıp üretiyor. Bunu ayrıca belirtiyorum.

## 1. Özet matris

| # | Bulgu | Durum | Yer |
|---|---|---|---|
| 1 | `--faz 2` 1.302 kenar seçiyor | **FAIL** | 194-207, 210-215 |
| 2 | Onaylı anahtar listesi zorunlu değil | **FAIL** | 442-453, 857-883 |
| 3 | Önce/sonra ilişki sayısı doğrulanmıyor | **FAIL** | 487, 519, 732-733 |
| 4 | Sınıflandırma artefaktı hash kilidi yok | **FAIL** | 373-392, 139-169 |
| 5 | Rollback manifest'i geri yüklemiyor | **FAIL** | 784-817 |
| 6 | `--manifest` geçmişi sıfırlıyor | **FAIL** | 845 |
| 7 | Sarmalayıcı ek alanları kayboluyor | **FAIL** | 458, 524 |

Yedi bulgu da düzeltilmemiş durumda. Aşağıda her biri için kanıt, risk, en küçük düzeltme ve kabul testi var.

---

## Bulgu 1 — `--faz 2`, 637 yerine 1.302 kenar seçiyor

**Durum: FAIL — sorun aynen devam ediyor.**

**Kod kanıtı:**

```
198:    if sinif == "THEMATIC_ONLY":
199:        kanit = k.get("kanit") or {}
200:        if kanit.get("morfolojik") or kanit.get("anatomik"):
201:            return 2
```

```
214:    if faz_no == 2:
215:        return [k for k in kenarlar if kenar_fazi(k) == 2], "kaldir", None
```

`kenar_fazi` faz 2'yi `morfolojik` **veya** `anatomik` kanıtı olan tüm `THEMATIC_ONLY` kenarlara veriyor. `FAZ_AKSIYON[2] = ("kaldir", None)` (227). Yani seçim kümesi = 1.176 morfolojik + 70 erişilemeyen morfolojik + 56 anatomik = **1.302**.

Korunması gereken kümeler betikte ayrı bir kavram olarak yok:

| Küme | Seçiciye girer | Karar | Betiğin eylemi |
|---|---|---|---|
| SAFE_EXTRACT (637/808) | Evet | Çıkar | Çıkarır |
| KEEP_EXCEPTION 368 | Ayırt edilemez | Koru | Duruma göre çıkarır |
| Erişilemeyen morfolojik 70 | **Evet** | **Koru** | **Çıkarır** |
| Doğrudan anatomik 56 | **Evet** | **Koru, part_of incelemesi** | **Çıkarır** |

**Veri kaybı riski:** Yüksek. `--faz 2` tek komutta `2.823 → 1.521` üretir; hedeflenen `2.186` değil. 126 kenar (70 + 56) yanlışlıkla silinir ve bu kümeler "erişilemeyen" olduğu için kök/kelime ailesi üzerinden yeniden türetilemez. Kayıp geri alınabilir (yedek var) ama sessizce fark edilmez çünkü 3. bulgu gereği sayım kapısı yok.

**En küçük güvenli düzeltme:** `faz_kumesi` içinde faz 2 için tek satırlık daraltma:

```
214:    if faz_no == 2:
215:        secim = [k for k in kenarlar if kenar_fazi(k) == 2 and not (k.get("kanit") or {}).get("anatomik")]
```

Bu, anatomik 56'yı çıkarır. 70'in ayrılması `kanit` alanında erişilebilirlik bilgisi gerektirdiği için tek satırla çözülmez; asıl çözüm 2. bulgudaki onaylı anahtar listesidir. En küçük güvenli adım: faz 2'yi onaylı liste olmadan **çalıştırmayı reddetmek**.

**Kabul testi:**
1. 1.302 faz-2 kenarı içeren sentetik artefakt + 637 anahtarlı onay listesi → dry-run `kumeBoyutu: 637`, `uygulanacak: 637`.
2. Aynı artefakt, onay listesi olmadan → sıfırdan farklı çıkış kodu ve "onaylı anahtar listesi zorunlu" mesajı.
3. Artefakta 56 anatomik kenar eklenmiş hâlde → bu 56 anahtar `kume` içinde **bulunmamalı**.
4. Artefaktta `kanit.anatomik: true` olan tek kenar → `faz_kumesi(final, 2)` onu döndürmemeli.

---

## Bulgu 2 — Onaylı anahtar listesi zorunlu değil

**Durum: FAIL — sorun aynen devam ediyor.**

**Kod kanıtı:** Argüman ayrıştırıcıda böyle bir parametre yok:

```
859:    p.add_argument("--faz", type=int, choices=[1, 2, 3, 4, 5])
871:    p.add_argument("--lexemes-yol", type=Path, default=VARSAYILAN_LEX_YOL)
872:    p.add_argument("--final-yol", type=Path, default=VARSAYILAN_FINAL_YOL)
873:    p.add_argument("--manifest-yol", type=Path, default=VARSAYILAN_MANIFEST_YOL)
```

`faz_uygula_ve_yaz` imzasında da yok (442-453). Seçim tamamen `--final-yol` artefaktına bağlı. Tek kısmi koruma `final_yukle` içindeki mükerrer anahtar kontrolü (164-167) — bu, artefaktın kendi içinde tutarlı olduğunu doğrular, hangi kenarların onaylandığını değil.

---

## Bulgu 2 — Onaylı anahtar listesi zorunlu değil

**Durum: FAIL — sorun aynen devam ediyor.**

**Kod kanıtı:** Argüman ayrıştırıcıda böyle bir parametre yok:

```
859:    p.add_argument("--faz", type=int, choices=[1, 2, 3, 4, 5])
871:    p.add_argument("--lexemes-yol", type=Path, default=VARSAYILAN_LEX_YOL)
872:    p.add_argument("--final-yol", type=Path, default=VARSAYILAN_FINAL_YOL)
873:    p.add_argument("--manifest-yol", type=Path, default=VARSAYILAN_MANIFEST_YOL)
```

`faz_uygula_ve_yaz` imzasında da yok (442-453). Seçim tamamen `--final-yol` artefaktına bağlı. Tek kısmi koruma `final_yukle` içindeki mükerrer anahtar kontrolü (164-167) — bu, artefaktın kendi içinde tutarlı olduğunu doğrular, hangi kenarların onaylandığını değil.

**Veri kaybı riski:** Yüksek. Artefakt sürümlenmiyor ve hash'lenmiyor (4. bulgu). Artefakt herhangi bir nedenle değişirse — yeniden üretim, elle düzeltme, başka bir sprint betiği — seçim kümesi sessizce değişir. Betik bunu fark etmez; `--faz 2` çalışmaya devam eder ve farklı bir kenar kümesini siler.

**En küçük güvenli düzeltme:**

```
# yeni, yalnızca faz 2/5 için zorunlu
p.add_argument("--izinli-anahtar-dosyasi", type=Path, default=None)
```

`faz_uygula_ve_yaz` başında:

```
if faz_no in (2, 5) and izinli is None:
    raise SystemExit("HATA: Bu faz için --izinli-anahtar-dosyasi zorunludur.")
izinli = {satir.strip() for satir in yol.read_text(encoding="utf-8").splitlines() if satir.strip()}
if len(izinli) != beklenen_adet:
    raise SystemExit(f"HATA: Onaylı anahtar sayısı {len(izinli)}, beklenen {beklenen_adet}.")
kume = [k for k in kume if anahtar(...) in izinli]
if len(kume) != len(izinli):
    raise SystemExit(f"HATA: {len(izinli) - len(kume)} onaylı anahtar artefaktta bulunamadı.")
```

`anahtar()` fonksiyonu (172-173) hazır; `"|"` ayırıcısı zaten kullanılıyor.

**Kabul testi:**
1. Liste 637 satır, artefakt hepsini içeriyor → `kume = 637`.
2. Listedeki bir anahtar artefaktta yok → exit, mesaj anahtarı adlandırır.
3. Listede tekrar eden satır → exit, mükerrer anahtar bildirilir.
4. Liste 636 satır → exit, sayı uyuşmazlığı.
5. `--faz 2` onay listesi olmadan → exit.

---

## Bulgu 3 — Beklenen önce/sonra ilişki sayısı doğrulanmıyor

**Durum: FAIL — sorun aynen devam ediyor.**

**Kod kanıtı:** Sayılar hesaplanıyor ama yalnızca raporlanıyor:

```
487:    once = sum(1 for l in lexemeler for _ in l.get("relatedConcepts") or [])
519:    sonra = sum(1 for l in lexemeler for _ in l.get("relatedConcepts") or [])
```

```
732:        "iliskiOnce": once,
733:        "iliskiSonra": sonra,
```

Hiçbir yerde `once == 2823` veya `sonra == 2186` kontrolü yok. `dogrula()` (267-354) beklenen toplamı sabit bir tabandan değil **artefaktan** türetiyor:

```
300:            beklenen_toplam += 1
330:        and toplam == beklenen_toplam
```

Yani artefakt yanlışsa "beklenen" de yanlış olur; döngüsel doğrulama. `once` değeri 2.823 değilse (örneğin başka bir sprint bir kenar eklediyse) hiçbir uyarı çıkmaz.

**Veri kaybı riski:** Orta-yüksek. Yanlış kapsam sessizce geçer, çıkış kodu 0 olur, "COMMITTED" yazar. Hata ancak `npm run validate:data` veya görsel inceleme ile fark edilir. Kümülatif etki: her yanlış faz bir sonrakinin tabanını da kaydırır.

**En küçük güvenli düzeltme:** İki zorunlu argüman ve iki kapı:

```
p.add_argument("--beklenen-once", type=int, default=None)
p.add_argument("--beklenen-sonra", type=int, default=None)
```

Kapı 1 — yazımdan **önce**, `once` hesaplandıktan sonra (487):

```
if beklenen_once is not None and once != beklenen_once:
    raise SystemExit(f"HATA: Canlı ilişki sayısı {once}, beklenen {beklenen_once}. Yazım yapılmadı.")
```

Kapı 2 — `sonra` hesaplandıktan sonra, `os.replace` (615) **önce**:

```
if beklenen_sonra is not None and sonra != beklenen_sonra:
    raise SystemExit(f"HATA: Hedef toplam {sonra}, beklenen {beklenen_sonra}. Yazım yapılmadı.")
```

Dry-run'da da çalıştırılmalı; aksi hâlde dry-run yeşil, apply kırmızı olur.

**Kabul testi:**
1. Canlı 2.823, `--beklenen-once 2823 --beklenen-sonra 2186`, 637 çıkarılıyor → COMMITTED, `iliskiSonra: 2186`.
2. `--beklenen-once 2822` → pre-commit exit, `lexemes.json` sha değişmemiş.
3. `--beklenen-sonra 2186` ama onay listesi 636 satır → pre-replace exit, dosya değişmemiş, temp dosya kalmamış.
4. Dry-run aynı uyuşmazlığı yakalar ve exit 1 verir.

---

## Bulgu 4 — Sınıflandırma artefaktı SHA-256 ile kilitlenmiyor

**Durum: FAIL — sorun aynen devam ediyor.**

**Kod kanıtı:** Manifest kontrolü tek dosyaya bakıyor:

```
383:    beklenen = manifest.get("dosyalar", {}).get("lexemes.json", {}).get("sha256")
387:    mevcut = sha256(lex_yol)
388:    if mevcut != beklenen:
```

`final_yukle` (139-169) yalnızca varlık, JSON geçerliliği, alan tipleri ve mükerrer anahtar kontrolü yapıyor; hash yok. `dogrula` da aynı şekilde sadece `lexemes.json` hash'ine bakıyor (316-317). `manifest_yaz` dosya listesinde artefakt yok:

```
835:    for ad in ["lexemes.json", "concepts.json", "word_families.json", "families.json", "roots.json"]:
```

**Veri kaybı riski:** Yüksek. Bu bulgu 2 ile birleşince koruma fiilen sıfırlanıyor: seçim girdisi hem zorunlu değil hem de kilitlenmemiş. Artefaktı değiştiren bir süreç, `lexemes.json` hash'i aynı kaldığı için manifest kapısından geçer ve istediği kenar kümesini sildirebilir. Ayrıca `--final-yol` elle başka bir dosyaya yönlendirilebilir (872), bu da hash'siz bir yol.

**En küçük güvenli düzeltme:**

1. `manifest_oku_ve_dogrula` imzasına `final_yol: Path` ekle ve ikinci hash kontrolü yap:

```
beklenen_final = manifest.get("dosyalar", {}).get("graph_001e_final_siniflandirma.json", {}).get("sha256")
if not beklenen_final:
    raise SystemExit("HATA: Manifest içinde sınıflandırma artefaktı SHA-256 kaydı yok — işlem reddedildi.")
if sha256(final_yol) != beklenen_final:
    raise SystemExit("HATA: Sınıflandırma artefaktı hash uyuşmazlığı — işlem reddedildi.")
```

2. `manifest_yaz` listesine (835) `graph_001e_final_siniflandirma.json` ekle; `yol` çözümü `lex_yol.parent / ad` olduğu için artefakt `public/data/linguistic/` altında değilse yol eşlemesi ayrıca düzeltilmeli (`--final-yol` kullanılıyorsa mutlak yol kaydedilmeli).

3. Çağrı yerini güncelle (456).

**Kabul testi:**
1. Artefaktın tek baytı değiştirilir → `--apply` exit, mesajda dosya adı ve iki hash.
2. Artefakt değişmemiş → `--apply` normal akış.
3. Manifestte artefakt kaydı yok → exit ("kayıt eksik").
4. `--final-yol` başka bir eşdeğer dosyaya yönlendirilir → hash farkı nedeniyle exit.

---

## Bulgu 5 — Rollback sırasında manifest eski duruma dönmüyor

**Durum: FAIL — sorun devam ediyor; önceki denetimde REVIEW demiştim, tam kaynak üzerinde akış kesinleşti.**

**Kod kanıtı:** `kurtar_txn` (744-825). Lexemes geri yükleniyor ve doğrulanıyor:

```
784:        os.replace(tmp_geri, lex_yol)
793:    geri_sha = sha256(lex_yol)
794:    if geri_sha != beklenen_onceki_sha:
795:        raise SystemExit("HATA: Geri yükleme sonrası SHA-256 doğrulaması başarısız!")
```

Ardından manifest **geri yüklenmiyor**, sadece okunup karşılaştırılıyor:

```
806:        m = json.loads(manifest_yol.read_text(encoding="utf-8"))
807:        manifest_sha = m.get("dosyalar", {}).get("lexemes.json", {}).get("sha256")
808:        if manifest_sha != geri_sha:
809:            raise SystemExit("HATA: ... manifest SHA-256 hâlâ farklı ...")
```

Ve `ROLLED_BACK` işareti bu kontrolün **sonrasında** (813):

```
813:    txn["durum"] = "ROLLED_BACK"
```

Hata senaryosunu izleyelim: manifest `os.replace` ile yazılıyor (626) ve `manifest_committed = True` oluyor (628). Sonrasında 630-632 hash doğrulaması patlarsa (`yeni_hash != hedef_yeni_hash`), `except` bloğu `lex_committed` True olduğu için POST-REPLACE dalına gider (675+) ve `FAILED` txn yazar. Sonra operatör `--kurtar` çalıştırır: lexemes eski hâline döner, manifest yeni hash'te kalır → 808 istisna → 813 hiç çalışmaz. Sonuç:

- `lexemes.json` eski içerikte, manifest yeni hash'te → **tutarsız çift**.
- txn `FAILED` olarak kalır; `cozulmemis_islem_kontrolu` (358-370) `uyusmazlikVar: true` ise sonraki tüm çalıştırmaları bloklar (fail-closed, iyi) ama kurtarma tamamlanmamış olur.
- Operatörün elinde "lexemes sağlam, manifest bozuk" bir durum kalır ve manifest'i elle düzeltmek gerekir.

Ek olarak pre-commit dalında yedek **siliniyor** (655-659), yani yeniden deneme için adli iz kalmıyor.

**Veri kaybı riski:** Yüksek. Doğrudan veri kaybı yok ama **durum tutarsızlığı** var: doğrulama kapıları (`--dogrula`, `validate:data`, sonraki fazlar) manifest'e dayandığı için yanlış sonuç verir. Kurtarma prosedürü yarıda kalır ve elle müdahale gerektirir; bu sırada yanlış bir `--manifest` çalıştırması 6. bulgu nedeniyle geçmişi de siler.

**En küçük güvenli düzeltme:**

1. `PREPARED` txn kaydına (593-609) önceki manifest içeriğini ekle:

```
"oncekiManifestIcerik": manifest_yol.read_text(encoding="utf-8"),
"oncekiManifestSha256": sha256(manifest_yol),
```

2. `kurtar_txn` içinde lexemes geri yüklendikten sonra manifest'i de atomik olarak geri yaz:

```
if txn.get("manifestYazildi") and txn.get("oncekiManifestIcerik"):
    atomik_metin_yaz(manifest_yol, txn["oncekiManifestIcerik"], json_dogrula=True)
```

3. Ancak bundan sonra 806-811 karşılaştırması yap ve 813'te `ROLLED_BACK` yaz.

4. Pre-commit dalında yedeği silme (655-659); `.superseded` sonekiyle sakla veya silme.

**Kabul testi:**
1. 626 sonrası hata enjekte edilir (hash'i kasıtlı bozuk hedefle) → `--kurtar` sonrası `lexemes.json` **ve** manifest birlikte önceki hash'e döner; `txn.durum == "ROLLED_BACK"`; `--dogrula` geçer.
2. `--kurtar` iki kez çağrılır → ikinci çağrı "durum FAILED değil (ROLLED_BACK)" ile durur, dosyalar değişmez.
3. Yedek elle bozulur → 763-766 SHA uyuşmazlığı ile durur, `lexemes.json` değişmez.
4. Pre-commit hata (`--simule-yazim-hatasi`) → yedek dosyası diskte kalır.

---

## Bulgu 6 — `--manifest`, uygulama geçmişini sıfırlayabiliyor

**Durum: FAIL — sorun aynen devam ediyor.**

**Kod kanıtı:**

```
839:    manifest = {
843:        "dosyalar": dosyalar,
844:        "birebirKontrol": kontrol,
845:        "uygulamaGecmisi": [],
846:        "not": "Uygulama öncesi durum kilidi: ...",
```

`uygulamaGecmisi` koşulsuz boş liste. `manifest_yol.read_text` hiç çağrılmıyor; dosya `atomik_metin_yaz` ile tamamen eziliyor (848-852).

**Veri kaybı riski:** Yüksek ve **sessiz**. `uygulanan_fazlari_coz` (243-264) geçmişi buradan okuyor:

```
257:    if manifest_yol.exists():
260:            gecmis = manifest.get("uygulamaGecmisi") or []
261:            return sorted({int(item["faz"]) for item in gecmis if "faz" in item})
```

Geçmiş silinince `--dogrula` uygulanmış fazları bilmez, tüm kenarların hâlâ `same_concept_group` olmasını bekler, `eksikVeyaBozuk` dolar ve doğrulama başarısız olur. Ayrıca faz başına kaydedilen `yedek` ve `arsiv` dosya adları (575-576) kaybolur — geri alma izi kırılır. `dosyalar.lexemes.json.sha256` yeniden hesaplandığı için mevcut duruma uyar, yani tutarsızlık hemen görünmez.

**En küçük güvenli düzeltme:** Mevcut geçmişi koru:

```
845:        "uygulamaGecmisi": mevcut_gecmis,   # dosya varsa okunur, yoksa []
```

veya daha güvenli: geçmiş boş değilse ve `--sifirla-gecmis` verilmemişse yazımı reddet:

```
if mevcut_gecmis and not args.sifirla_gecmis:
    raise SystemExit("HATA: Manifest'te uygulama geçmişi var. Sıfırlamak için --sifirla-gecmis gerekir.")
```

**Kabul testi:**
1. Geçmişte 2 kayıt varken `--manifest` iki kez çalıştırılır → sonuçta hâlâ 2 kayıt.
2. `--sifirla-gecmis` olmadan mevcut geçmişli manifest üzerine yazma → exit.
3. `--sifirla-gecmis` ile → 0 kayıt ve belirgin uyarı çıktısı.
4. `--manifest` sonrası `--dogrula` hâlâ geçer (geçmiş korunduğu için uygulanan fazlar bilinir).

---

## Bulgu 7 — JSON sarmalayıcı yapısındaki ek alanlar kaybolabiliyor

**Durum: FAIL — kod koşulsuz olarak kayıp üretiyor; tetiklenmesi dosya şekline bağlı.**

**Kod kanıtı:** `lexemes_yukle` kök sözlüğü ikinci değer olarak döndürüyor:

```
133:        return veri["lexemes"], veri, bicim, True
136:    return veri, veri, bicim, False
```

Çağrı yerinde bu değer `kapsayici` adını alıyor:

```
458:    lexemeler, kapsayici, bicim, sarmalayici = lexemes_yukle(lex_yol)
```

Ve **bir daha hiç kullanılmıyor.** Yazımda kök sözlük sıfırdan kuruluyor:

```
524:        veri = {"lexemes": lexemeler} if sarmalayici else lexemeler
```

Yani `{"meta": {...}, "lexemes": [...]}` gibi bir kökte `meta` ve benzeri tüm üst düzey anahtarlar düşer; ayrıca sarmalayıcı anahtarların sırası da korunmaz. Sarmalayıcı içinde birden fazla liste/alan varsa (ör. `schemaVersion`, `updatedAt`, `stats`) hepsi kaybolur.

Yakın ilişkili ikinci şekil değişikliği:

```
513:            if yeni_liste:
514:                lex["relatedConcepts"] = yeni_liste
515:            else:
516:                lex.pop("relatedConcepts", None)
```

Tüm ilişkileri çıkan lexeme'de alan tamamen kaldırılıyor; `[]` bırakılmıyor. Tüketici `relatedConcepts: []` bekliyorsa tip hatası oluşur.

**Veri kaybı riski:** Yüksek (tetiklenirse). Sessiz: betik COMMITTED döner, JSON geçerlidir, `validate:data` çoğu zaman yalnızca `lexemes` dizisine bakar ve kaybı görmez. Kayıp geri alınabilir (yedek var) ama fark edilmesi dosya şemasını bilen birine bağlı.

**En küçük güvenli düzeltme:** Kök sözlüğü yeniden kurmak yerine yüklendiği nesneyi kullan:

```
524:        if sarmalayici:
            kapsayici["lexemes"] = lexemeler
            veri = kapsayici
        else:
            veri = lexemeler
```

Bu, diğer üst düzey anahtarları ve sıralarını korur; `bicim_tespiti`/`bicim_yaz` zaten bayt düzeyinde biçimi koruyor.

Boş dizi için ayrı karar gerekiyor: `lex["relatedConcepts"] = yeni_liste` yapıp `pop`'u kaldırmak, ya da mevcut davranışı bilinçli sözleşme olarak belgeleyip `validate:data` tarafında kabul etmek. Bu bir şema kararı; düzeltme değil karar.

**Kabul testi:**
1. Golden test: `{"meta": {"v": 1}, "lexemes": [<tek lexeme>]}` → dry-run + apply sonrası çıktıda `meta` aynen durur, anahtar sırası `meta, lexemes` korunur.
2. Aynı test `{"lexemes": [...]}` (tek anahtar) ile → çıktı yapısal olarak aynı.
3. Düz liste (`[...]`) ile → `sarmalayici: false` yolu, çıktı düz liste.
4. Tüm ilişkileri çıkarılan bir lexeme → `relatedConcepts` alanının beklenen davranışı (silinmiş veya `[]`) açıkça test edilir ve sözleşme olarak yazılır.
5. Biçim testi: CRLF + BOM + sondaki newline olan sarmalayıcı dosya → çıktı bayt düzeyinde aynı biçimde.

---

## 2. Düzeltme sırası önerisi

Bağımlılıklara göre en küçük güvenli sıra:

| Sıra | Bulgu | Neden bu sırada |
|---|---|---|
| 1 | 7 (sarmalayıcı) | Veri kaybının en sinsi olanı; diğer testlerin golden dosyaları buna bağlı |
| 2 | 6 (geçmiş) | Tek satırlık, ama tüm doğrulama zincirini etkiliyor |
| 3 | 2 (onay listesi) | 1, 3 ve 4'ün ön koşulu |
| 4 | 1 (faz 2 daraltma) | 2 ile birlikte anlam kazanıyor |
| 5 | 3 (sayım kapıları) | 1 ve 2'den sonra anlamlı |
| 6 | 4 (artefakt hash) | Manifest şeması değişikliği, en sona |
| 7 | 5 (rollback manifest) | txn şeması değişikliği, en riskli |

## 3. Genel hüküm

- Yedi bulgunun tamamı **FAIL**; hiçbiri düzeltilmemiş.
- Betiğin sağlam kalan yanları: atomik yazım (`gecici_dosya_hazirla` 395-422, `atomik_metin_yaz` 425-438), fail-closed biçim tespiti (106-107, 119-120), TOCTOU yeniden kontrolü (584-585), idempotency (476-477, 523). Bunlar 7 bulgunun hiçbirini telafi etmiyor.
- Bu haliyle `--apply` çalıştırılmamalı. Özellikle 1 + 2 + 3 birlikte: yanlış kapsam seçilir, yanlış kapsam doğrulanmaz, yanlış sonuç COMMITTED döner.
- `task_graph_001f_faz2c1_apply.py` bu denetimin dışında. O betik için ayrı inceleme gerekir; buradaki PASS/FAIL hükümleri ona aktarılamaz.
