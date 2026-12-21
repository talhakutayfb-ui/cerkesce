# TASK-CONCEPT-SUBSTRING-CONTAMINATION-AUDIT-022 — Salt-Okunur Denetim Raporu

**Tarih:** 2026-12-19
**HEAD / origin/main:** `0f3e724c`
**Mod:** STRICT READ-ONLY (kanonik JSON'lara yazım yapılmadı)

---

## 1. Üretici Mekanizma (Git Geçmişi & Script Bulgusu)
- `84f983d0` (`feat(architecture): enforce canonical UPPER_SNAKE_CASE concept IDs and ratify ADR-GOV-015`) ile eklenen [normalize-lexemes.mjs](file:///d:/projeler/Cerkesce/scripts/normalize-lexemes.mjs#L33-L64) içindeki `inferConceptFromEnglish()` fonksiyonu İngilizce `translations.en` değerinin ilk virgül/parantez parçasını kesip (`48` karaktere kadar) `UPPER_SNAKE_CASE` kavram adına çevirmiştir (ör. `THIS_WAS_ALSO_THE_NAME_OF_THE_CI`).
- Ardından erken dönem İngilizce alt-dize/deyim eşleyici ve `concept_mapping.json` hatları, çok sözcüklü İngilizce ifadelerdeki fonksiyon/bağlam kelimelerini (`each other` → `OTHER`, `once again` → `ONCE`, `for example` → `EXAMPLE`, `go/give back` → `BACK`, `sit/put down` → `DOWN`, `someone/one another` → `ONE`, `as well / water well` → `WELL`, `part.` → `PART`) tekil hedef kavram olarak atamıştır.

---

## 2. `OTHER` ve 9 Hedef Küme Sayısal Denetimi (`248` Kayıt)

Karar CSV'si: [decision_table.csv](file:///d:/projeler/Cerkesce/storage/concept_substring_audit_022/decision_table.csv)

| Küme | Toplam | Kesin Yanlış (`DEFINITE_WRONG`) | Belirsiz (`UNCERTAIN`) | Doğru (`KEEP_CORRECT`) | Ana Kirlilik Mekanizması |
|---|---:|---:|---:|---:|---|
| `OTHER` | 32 | **15** | 2 | 15 | **13** `зэ-` işteş fiili (`each other`) + **2** `зэ-` işteş sıfat/isim (`L-ZEMYL-EUZHYGHUE`, `L-KBD-01613`) |
| `ONCE` | 5 | 0 | 1 | 4 | Önceki `0e930e04` temizliği sonrası kalan `4` doğru + `1` belirsiz |
| `THAT` | 25 | **21** | 1 | 3 | `that` yan tümce/bağlaç sızıntısı (`pos=verb/noun/adj`) |
| `WELL` | 24 | **7** | 12 | 5 | `kuyu` homografı + `as well / get well` fiil sızıntısı |
| `PART` | 13 | 0 | 5 | 8 | Önceki `0e930e04` temizliği sonrası kalan `8` doğru + `5` belirsiz |
| `ONE` | 86 | **53** | 0 | 33 | `someone / anyone / one another` ve sayı dışı fiil/isimler |
| `BACK` | 24 | **8** | 1 | 15 | `sırt` (anatomi) yerine `give/go back` (`RETURN`) fiilleri |
| `DOWN` | 29 | **25** | 4 | 0 | `sit/put/calm/write down` öbek fiil sızıntısı |
| `TEN` | 10 | 0 | 5 | 5 | Önceki `0e930e04` temizliği sonrası kalan `10` sayı/onlu kaydı |
| **Toplam** | **248** | **129** | **31** | **88** | |

### `OTHER` İçindeki `13` `зэ-` İşteş Fiili (`each other`)
`L-ZEXUEKHUN` (`зэхуэхъун`), `L-ZEPYTYN` (`зэпытын`), `L-ZEXUEGHEDEN` (`зэхуэгъэдэн`), `L-VERIFIED-00452` (`зэхъурджэуэн`), `L-KBD-01654` (`зэкӀэрыщӀэн`), `L-KBD-01766` (`зэпылъын`), `L-KBD-01956` (`зэтегъуэн`), `L-ZERYZELHEFEN` (`зэрызелъэфэн`), `L-ZEBGHEDELHYN` (`зэбгъэдэлъын`), `L-ZEUEL-EN` (`зэуэлӀэн`), `L-ZEXUEK-UEN` (`зэхуэкӀуэн`), `L-ZESHCHYGUGHYN` (`зэщыгугъын`), `L-ZEGURYMY1UEN` (`зэгурымыӀуэн`).

---

## 3. Korpus Geneli Benzer Alt-Dize / Deyim Kirliliği Taraması
- Tam `42.170` Lexeme taramasında **`106` kümede** en az `3` deyim/fonksiyon alt-dize adayı tespit edildi ([repo_wide_substring_summary.csv](file:///d:/projeler/Cerkesce/storage/concept_substring_audit_022/repo_wide_substring_summary.csv)).
- En kritik yeni adaylar: `EXAMPLE` (`12` kayıttan `11`'i `"for example"` sızıntısı), `SOME` (`25` kayıtta `12` fiil + `6` deyim), `DOWN` (`29` kayıtta `23` fiil + `1` deyim), `ONE` (`86` kayıtta `53` yanlış), `THAT` (`25` kayıtta `21` yanlış), `BACK` (`24` kayıtta `8` `RETURN`/fiil).
