# TASK-DIALECT-VARIANT-UNATTESTED-AUDIT-007 — Kalan 5.046 Tanıklanmamış `dialectVariants.adyghe` Kaydının Kaynaklı Değerlendirmesi

- **Tarih:** 2026-12-18
- **Görev ID:** `TASK-DIALECT-VARIANT-UNATTESTED-AUDIT-007`
- **Mod:** `STRICT READ-ONLY / SOURCE-BACKED EVALUATION` (kanonik JSON değiştirilmedi)
- **Git Referansı:** `HEAD = origin/main = 5c9f6bc2` (`42.157` Lexeme · `4.674` Root · `7.952` Family/WF)
- **Betik ve Çıktılar:**
  - `storage/dialect_variant_unattested_audit_007/audit_unattested_variants.py`
  - `storage/dialect_variant_unattested_audit_007/unattested_audit_007_full.csv` (`5.046` satır)
  - `storage/dialect_variant_unattested_audit_007/unattested_audit_007_actionable_queue.csv` (`601` satır: `T3 + T4`)
  - `storage/dialect_variant_unattested_audit_007/unattested_audit_007_summary.json`

---

## 1. Kapsam ve KBD Sızıntısı Koruma Kalkanı

`TASK-DIALECT-VARIANT-MIXED-AUDIT-003` raporundaki **5.049** `UNATTESTED_PLAUSIBLE` kaydının **3** tanesi `005`/`006` görevlerinde zaten temizlenmişti (`L-XUEMYSEBEP`, `L-XUEMYSEBEPYZH`, `L-XUBELA`). Kalan **5.046** canlı kayıt ile `004` görevinde incelemeye bırakılan **237** `REVIEW` kaydı, genişletilmiş Batı Adıgece kaynakları üzerinden sıfır kanonik yazımla değerlendirildi.

Şema doğrulamasında dosya adında `Ady` geçtiği hâlde hedef/kaynak dili **Kabardeyce (`Kbd`)** olan sözlükler ile ortak `COMMON` başlıkları ADY indeksinden **kesin olarak dışlandı**:
- **Dışlanan KBD Sözlükleri:** `1.Ady-Ady_AP.json`, `5.Ady-Rus_Qarden.json`, `6.Ady-Rus_Sherdjes.json`, `25.Rus-Ady_UASP.json` (`to='Kbd'`), `27.Tur-Ady_Abaze.json` (`to='Kbd'`)
- **Yalnızca ADY Tarafı Ayrıştırılan İki Lehçeli Sözlükler:** `8.Ady-Tur_Huvaj.json` ve `28.Tur-Ady_Huvaj.json` (`<b>...</b>` içindeki KBD karşılıkları temizlendi)
- **Kullanılan Genişletilmiş Saf ADY Kaynakları:**
  - **7 ADY Hedefli Ters/Çift Dilli Sözlük (`9`, `10`, `23`, `24`, `28` ADY-tarafı, `29`, `31`):** **103.459** benzersiz ADY biçimciği
  - **2 Özgün ADY Paralel Korpus (`circassian_ady_ru.jsonl` + `circassian_ru_ady.jsonl`):** **111.294** cümle, **123.972** benzersiz ADY biçimciği
  - **Birincil Saf ADY Başlıkları (`dialect == 'ADY'` + 7 `from='Ady'` sözlük + `8` ADY yarısı):** **57.810** benzersiz ADY başlığı

---

## 2. Sınıflandırma Sonuçları (`5.046` Canlı Kayıt)

Tanıklanmamış biçimler **otomatik hatalı sayılmadı**. Yalnızca kaynak alternatifleriyle doğrudan çelişenler (`T3`) ve açık morfotaktik/ödünçleme bozulması taşıyanlar (`T4`) inceleme/müdahale kuyruğuna ayrıldı:

| Katman | Kayıt | Oran | Açıklama ve Karar |
|---|---:|---:|---|
| `T1_NEWLY_ATTESTED_REVERSE_DICT` | **148** | %2,93 | 7 ADY ters sözlüğünde en az 1 kez doğrudan tanıklı (`86` kayıt 1, `52` kayıt 2, `6` kayıt 3, `3` kayıt 4, `1` kayıt 5 sözlükte). **Kesin korunur.** |
| `T2_NEWLY_ATTESTED_ADY_CORPUS` | **4** | %0,08 | Özgün ADY korpusunda `>= 2` kez geçen biçimler (`щӀафэ→чӀафэ`, `Ӏэгубжьэ→Ӏэгубжъэ`, `къыщӀэкӀ→къычӀэкӀ`, `тутыныбжьэ→тутыныбжъэ`). **Korunur.** |
| `T2B_CORPUS_HAPAX_SINGLETON` | **8** | %0,16 | ADY korpusunda tek kez (`freq == 1`) rastlananlar (not: `L-BYDALE → алъэ` gibi kesik örnekler tek geçişle doğrulanmış sayılmaz). **İncelemeyle korunur.** |
| `T3_CONTRADICTED_BY_EXPANDED_ALT` | **161** | %3,19 | Yazıldığı biçim tüm 14 ADY sözlükte ve ADY korpusunda yok; buna karşılık aynı kökten minimal-çift alternatifi ADY kaynaklarında tanıklı (`69` `SAME_AS_KBD_FORM`, `48` `M2_ALT_K1`, `24` `M2_ALT_SH1`, `12` `M1_ALT_ZHYN_SOFT`, `7` `M5_ALT_SHWU`, `1` `M5_ALT_ZH1`). **Faz 008 kaynaklı düzeltme adayı.** |
| `T4_HIGH_RISK_SYNTHETIC_CANDIDATE` | **440** | %8,72 | Hiçbir ADY kaynakta yok ve yüksek riskli sentetik desen taşıyor (`347` `D1_M1_REVERSIVE_ZHYN_TO_CHYN`, `35` `D3B_ILLEGAL_F_CLUSTER`, `32` `D2_LOANWORD_MUTATED`, `17` `D3A_FE_TO_SHWO`, `6` `D4_ULTRA_SHORT_WORD`, `3` karma). **Faz 008 Baş Mimar inceleme adayı.** |
| `T5_UNATTESTED_PLAUSIBLE_PRESERVED` | **4.285** | %84,92 | Fonolojik olarak geçerli, karşıt kanıtı veya morfotaktik risk işareti bulunmayan olası varyantlar. **Otomatik hata değildir; korunur.** |
| **Toplam Canlı Havuz** | **5.046** | **%100,0** | **`160` yeni tanıklı (`T1+T2+T2B`) · `601` öncelikli inceleme (`T3+T4`) · `4.285` korunan (`T5`)** |

**İkincil Çapraz Kontrol (`004` / `237` `REVIEW` Kaydı):** `TASK-DIALECT-VARIANT-CONFLICT-RESOLUTION-004` içinde belirsiz bırakılan `237` kaydın tamamı genişletilmiş ADY ters sözlükler ve korpus taramasında `STILL_UNATTESTED` (`237/237`) çıktı; dolayısıyla mevcut `REVIEW` durumları korunmalıdır.

---

## 3. Somut Kanıt Örnekleri

### A. Yeni Doğrulananlar (`T1` / `T2` — Kesin Korunacak)
- `L-VERIFIED-00122` (`щхьа` → `шъхьа`): 3 ters ADY sözlükte tanıklı (`24.Rus-Ady_UAG`, `29.Tur-Ady_Teshu`, `31.Tu-Ady_Hilmi`)
- `L-ILHESITXU` (`илъэситху` → `илъэситф`): 2 ters ADY sözlük (`24`, `31`) + ADY korpus (`freq=2`)
- `L-ZYGHEPSEXU` (`зыгъэпсэху` → `зыгъэпсэф`): 2 ters ADY sözlük (`24`, `31`) + ADY korpus (`freq=4`)
- `L-EMYSHCHH` (`емыщхь` → `емышъхь`): 2 ters ADY sözlük (`24`, `31`) + ADY korpus (`freq=1`)
- `L-EGUBZHE` (`Ӏэгубжьэ` → `Ӏэгубжъэ`): ADY korpus `freq=18`

### B. Genişletilmiş Alternatifle Çelişenler (`T3` — `161` Aday)
- `L-GURYSHCH-E` (`гурыщӀэ`): sentetik `гурычӀэ` ↔ ADY tanıklı **`гурышӀэ`** (`REV`)
- `L-KBD-00818` (`гъэфӀэжын`): sentetik `гъэшӀочъын` ↔ ADY tanıklı **`гъэшӀожьын`** (`REV(1) + CORPUS(3)`)
- `L-VERIFIED-00476` (`еплъыжын`): sentetik `еплъычъын` ↔ ADY tanıklı **`еплъыжьын`** (`REV(1)`)
- `L-KBD-00780` (`гъэпщылӀын`): sentetik `гъэпшылӀын` ↔ ADY tanıklı **`гъэпщылӀын`** (`PRIMARY_ADY + 5 REV + CORPUS(2)`)
- `L-KBD-00901` (`джыназ`): sentetik `дчъыназ` ↔ ADY tanıklı **`джыназ`** (`REV(1)`)

### C. Yüksek Riskli Sentetik Desenler (`T4` — `440` Aday)
- `D3B_ILLEGAL_F_CLUSTER` (`35+3` kayıt): `L-XUZEBLESHYN` (`хузэблэшын` → `фзэблэшын`), `L-XUTEKUETEN` (`хутекъутэн` → `фтекъутэн`), `L-VERIFIED-01239` (`хузэгуэпын` → `фзэгопын`), `L-VERIFIED-02297` (`хунэмысын` → `фнэмысын`) — Çerkesçe fonotaktiğinde imkânsız `ф + ünsüz` öbeklenmesi.
- `D1_M1_REVERSIVE_ZHYN_TO_CHYN` (`347` kayıt): `L-ZEGHEZEXUEZHYN` (`зэгъэзэхуэжын` → `зэгъэзэхочъын`), `L-VERIFIED-01648` (`хэхуэжын` → `хэхочъын`) — `-жын` geri/tekrar ekinin yanlış `-чъын` ("koşmak") köküne çevrilmesi.
- `D2_LOANWORD_MUTATED` (`32+1` kayıt) & `D3A_FE_TO_SHWO` (`17` kayıt): Ödünç köklerin mekanik ses değişimine uğratılması veya `фэ- → шъо-` önek hatası.

---

## 4. Doğrulama ve Baş Mimar Önerisi

- **Kanıtlı Temizlik:** `public/data/linguistic/` altında hiçbir dosya değiştirilmedi (`git status --short public/data/linguistic/` boş); `npm run validate:data` **49/49 PASS** (`TUM KONTROLLER GECTI`).
- **Önerilen Sonraki Adım (`TASK-DIALECT-VARIANT-TARGETED-CLEANUP-008`, Baş Mimar Onayına Bağlı):**
  1. `T1 + T2` (`152` kayıt) ve `T5` (`4.285` kayıt) **kesinlikle korunmalıdır**.
  2. İstenirse yalnızca **`T3` (`161` kaynak çelişkisi)** ve **`T4` içindeki kesin fonotaktik imkânsızlıklar (`D3B_ILLEGAL_F_CLUSTER` + `D3A_FE_TO_SHWO` + `D2_LOANWORD_MUTATED` + doğrulanmış `D1_M1_REVERSIVE_ZHYN_TO_CHYN`)** kayıt bazında kontrollü temizliğe alınabilir.
