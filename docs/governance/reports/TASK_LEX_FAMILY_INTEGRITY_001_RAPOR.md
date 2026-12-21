# TASK-LEX-FAMILY-INTEGRITY-001 — Büyük Kelime Aileleri Tutarlılık Denetimi

**Tarih:** 2026-12-16 · **Mod:** READ-ONLY AUDIT · **Veri:** lexemes.json (41.747) · word_families.json (7.948) · roots.json · concept-tr.json

---

## 1. Hedef aileler (lexeme sayısına göre ilk 10)

| Aile | Kök | Kök formu · anlamı | Üye | Kavram | KBD/ADY/COMMON | Kök-uyumlu üye |
|---|---|---|---|---|---|---|
| WF-LHE | R-LHE | лъэ · ayak, bacak | 968 | 739 | 705/51/212 | 964 |
| WF-SHHA | R-SHHYE | щхьэ · baş, kafa | 763 | 563 | 498/44/221 | 736 |
| WF-GU | R-GU | гу · kalp, gönül | 707 | 508 | 602/68/37 | 705 |
| WF-PE | R-PE | пэ · burun | 598 | 459 | 327/66/205 | 590 |
| WF-1E | R-1E | Ӏэ · el | 590 | 460 | 493/26/71 | 583 |
| WF-SHA | R-SHE2 | шэ · süt | 476 | 373 | 184/54/238 | 475 |
| WF-NE-DIGER | R-NE | нэ · göz ("gramer havuzu") | 469 | 371 | 353/69/47 | 457 |
| WF-SHCH | R-SHCH | щы · üç/uc | 449 | 376 | 194/76/179 | 449 |
| WF-SH1E | R-SH1E | щӀэ · yeni | 426 | 352 | 386/7/33 | 426 |
| WF-BORROWING | — (bilinçli köksüz) | ödünç havuzu | 408 | 315 | 238/54/116 | — |

## 2. Bulgular ve kanıt sınıflandırması

### CONFIRMED — mevcut veriyle kanıtlanan hatalar
**WF-NE-DIGER içerik taşması** — aile notu: *"нэхъ, нэс, нэужь — gramer, göz değil"* (bilinçli gramer havuzu). Ancak havuzda anlam ve kök bağı olmayan kayıtlar var; her biri kendi kökünü taşıdığından doğru aileleri mevcut olmalı:
- `былымхъарбыз` / `хъарбыдз` (karpuz) → R-KHARBYZ
- `чэшыбзыу` (yarasa) → R-DZYGHU
- `шэкуанэ` (petek gözü) → R-BEZ
- `ехьакъун` (havlamak) → R-BEN
- `пшъэшъагъ` (genç kız) → R-KHYJEBZ

### PROBABLE — güçlü kanıt, kesinleşmeyen
1. **WF-SHHA homonim kök karışımı ([C]):** aile R-SHHYE (щхьэ 'baş') tanımlı, 27 üye ise R-SHCHH (щхьэ'nin diğer homonimi) taşıyor. щхьэ iki köklü: `[R-SHHYE, R-SHCHH]`. Anlamca 'baş'la bağı kurulamayan üyeler: `блыпэ` (pazartesi), `тэмэкӀ` (tepe, R-UASHCHH), dağbülbülü kümesi (`кӀыкъыржьэгъуфӀыцӀэ`, `кӀыкъырфагъуэ`, `къыркъэргъей` — R-QHYR 'kayıf/tepe'?), ocak kümesi (`жьэгугъуэ`, `джэныкъу` — R-ZHEGU), `кӀашъу` (çatı). Ailenin ikiye ayrılması (R-SHHYE / R-SHCHH) değerlendirilmeli.
2. **WF-LHE / R-LHES karışması:** 4 üye (`лъэсын`, `лъэсэн`, `ӀулъэсыкӀын`, `хуэгъэлъэсэн` — 'yıkmak' fiilleri) лъэ 'ayak' değil R-LHES kökü taşıyor — лъэ~лъэс yüzeysel benzerliği.
3. **WF-SHA ilgisiz üyeler:** `пкъы` (vücut), `нысэ` (gelin) — шэ 'süt' içermez ve anlam bağı zayıf.

### REVIEW — insan incelemesi gerektiren
- **[E] Yapısal senkron eksiği:** `root.lexemeIds ↔ lexeme.rootIds` sapması büyük (ör. R-LHE: 1029 ↔ 1424; R-SHHYE: 429 ↔ 968). `validate:data` yalnız birincil `rootId` alanını denetliyor; çoklu `rootIds` senkronu kapsanmıyor. Bilinçli tasarım mı (yardımcı bağlantılar) yoksa eksik güncelleme mi netleştirilmeli.
- WF-SHA `къоепсы` (peynir altı suyu, R-PS) — süt ürünü: semantik üyelik olabilir.
- WF-PE `хьэжькхъуэжь` (karışma, burnunu sokma) — anlamca bağlı (burun) ama пэ formu taşımıyor.
- WF-1E ikilemeleri (`Ӏэпэ-лъапэ` R-P vb.) — ikilemenin ikinci parçanın kökünü taşıması tasarım olabilir.
- WF-NE-DIGER'ın "DIĞER" havuzu olarak kalan kapsamı (грамер dışı üyelerin tamamı).

### FALSE POSITIVE — incelendi, hata değil
- **`санэхуафэ`** (şenlik sofrası): geçmişte bildirilen R-UAF (gökyüzü) bağlantısı **mevcut veride yok** — doğru biçimde R-SANA köküne, WF-SANA ailesine, FEAST kavramına bağlı.
- `щищ` (300) WF-SHCH üyeliği: щы 'üç' sayı sistemi (3×100) — morfolojik doğru.
- WF-BORROWING'in köksüzlüğü: Faz 4 / Adım 4.1'de WF-UNCLEAR'dan bilinçli ayrılmış ödünç havuzu.
- [D] kavram katmanı: örneklemde tüm şüpheli üyelerin `conceptId ↔ sözlük anlamı` DOĞRU (блыпэ→MONDAY, пкъы→BODY_PART, нысэ→BRIDE, жьэгугъуэ→HEARTH...). Farklı kavramların aynı ailede bulunması türetme gereği tasarım — kavram katmanı bu ailelerde temiz.

## 3. Ters referanslar ([E])
`wf.lexemeIds ↔ lexeme.wordFamilyId`: 10 ailede **birebir** (968↔968, 763↔763, ...) ✓ — validate:data kapsamında.
`root.lexemeIds ↔ lexeme.rootIds`: yukarıdaki REVIEW maddesi dışında kök-uyumlu üye oranları %99+.

## 4. Öneriler (sıra ile)
1. CONFIRMED WF-NE-DIGER kayıtlarının kendi kök ailelerine taşınması (5 kayıt).
2. WF-SHHA homonim ayrımı değerlendirmesi (R-SHHYE vs R-SHCHH; ~27 üye).
3. R-LHES üyelerinin WF-LHE'den ayrılması değerlendirmesi (4 kayıt).
4. validate:data'ya `rootIds` (çoklu) senkron denetimi eklenmesi — yapısal karar.

**Hiçbir dosya değiştirilmedi; tüm bulgular salt-okunur analizle üretildi. Kürasyon kararları Baş Mimar'a aittir.**
