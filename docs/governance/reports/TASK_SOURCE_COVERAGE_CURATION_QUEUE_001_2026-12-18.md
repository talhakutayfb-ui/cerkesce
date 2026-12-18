# TASK-SOURCE-COVERAGE-CURATION-QUEUE-001

- **Tarih:** 2026-12-18
- **Kapsam:** Adım 1 (`dictionaries.json` meta veri hizalaması) ve Adım 2 (`KBD ≥ 3` bağımsız aile + `ADY ≥ 7` sözlük eksik tek sözcüklü aday kuyruğunun sınıflandırılması)
- **Mod (Adım 2):** STRICT READ-ONLY (`public/data/linguistic/*.json` değiştirilmedi; 41.722 Lexeme korundu)

---

## 1. Adım 1 — `dictionaries.json` Meta Veri Düzeltmesi ve Envanter Hizalaması

**Commit SHA (`main = origin/main`):** `d50c9ede`

| Dosya | Yapılan Değişiklik | Doğrulama |
|---|---|---|
| `public/data/dictionaries.json` | `1.Ady-Ady_AP.json` (`western / ady / Maykop`) kaydı içerikle uyumlu biçimde `DOGU / kbd / Nalçik (Elbrus) / Kabardeyce-Rusça Sözlük` olarak düzeltildi; `36.Kbd-Rus-Aciklamali-LSD.json` (`27.363` madde, `DOGU / kbd -> ru`) envantere eklendi (`36 -> 37` kayıt). | JSON parse PASS |
| `src/data/dictionaries.json` | Aynı düzeltme ve `36.Kbd-Rus-Aciklamali-LSD.json` kaydı (`displayName` dâhil) yansıtıldı (`36 -> 37` kayıt). | JSON parse PASS |
| `src/constants/dictionarySources.ts` | Paralel çalışma farkı içerdiği için **dokunulmadı** ve commit dışı bırakıldı. | Korundu |

### Adım 1 Doğrulama Kapıları

- `npx tsc --noEmit`: **0 hata**
- Hedefli Vitest (`CorpusExplorerService.test.ts`, `DictionaryProvider.test.ts`, `InflectionWiring.test.ts`): **3/3 dosya, 18/18 test PASS**
- `npm run validate:data`: **49/49 PASS**
- `npm run build`: **63/63 PASS**
- `git diff --cached --check`: **0 hata**

---

## 2. Adım 2 — Kontrollü Eksik Madde Kürasyon Kuyruğu (`KBD ≥ 3` Aile ve `ADY ≥ 7` Sözlük)

- **Üretici Betik:** `storage/source_coverage_curation_001/build_curation_queues.py`
- **Çıktılar (yerel, `.gitignore` kapsamında):**
  - `storage/source_coverage_curation_001/kbd_missing_ge3_queue.csv` (**171 satır**; Apazhev soyağacı (`1.AP + 18.Kbd + 36.LSD`) tek aile sayıldığında `≥ 3` aile = **144 satır**)
  - `storage/source_coverage_curation_001/ady_missing_ge7_queue.csv` (**128 satır**; **29** adet `8/8` sözlük + **99** adet `7/8` sözlük)
  - `storage/source_coverage_curation_001/summary.json`
- **Palochka Bütünlüğü:** Çıktı `form` alanlarında kanonik `Ӏ` (`U+04C0`) kullanıldı; küçük harf `ӏ` (`U+04CF`) sızıntısı **0** (`palochka_lowercase_leak_in_output: 0`).
- **Kapsam Dışı Bırakılanlar:** Başında/sonunda `-` bulunan morfem/ekler, çok sözcüklü deyimler ve hâlihazırda `Lexeme.form` veya `dialectVariants` içinde kayıtlı biçimler kuyruğa alınmadı.

### 5 Sınıflı Dağılım Tablosu

| Kürasyon Sınıfı | KBD (`≥ 3` aile) | ADY (`≥ 7/8` sözlük) | Toplam | Uygulama Kuralı / Karar İhtiyacı |
|---|---:|---:|---:|---|
| `NEW_LEMMA_CANDIDATE` | 101 | 42 | 143 | Bağımsız tanıklı yeni lemma adayı (`conceptId` / yeni kavram veya mevcut kavram ataması gerektirir) |
| `COGNATE_EXISTS_CANDIDATE` | 21 | 77 | 98 | Karşı lehçe eşdeğeri veya aynı `conceptId` adayı kanonikte mevcut (bağımsız `Lexeme` + `crossDialectEquivalents` vs `dialectVariants` kararı) |
| `RUSSIAN_LOANWORD_CANDIDATE` | 32 | 0 | 32 | Modern Rusça alıntı terim adayı (ör. `естествознание`, `бюллетень`, `элемент`, `аппетит`) |
| `INFLECTED_OR_FUNCTION_FORM` | 14 | 2 | 16 | Tek harfli alfabe/zamir (`а`, `и`, `е`, `я`) veya çekim ekli biçim; otomatik yeni lemma yapılmaz |
| `ORTHOGRAPHIC_OR_FINAL_E_VARIANT` | 3 | 7 | 10 | Anlam örtüşmeli son `-э`/`-ы` yazım varyantı (`ыхьы ↔ ыхь`, `нэхъыбагъ ↔ нэхъыбагъэ`, `мыӀэрыс ↔ мыӀэрысэ`) |
| **Toplam** | **171** | **128** | **299** | |

### Öne Çıkan Yüksek Öncelikli Aday Örnekleri

- **KBD `NEW_LEMMA_CANDIDATE` (`4` bağımsız kaynak aileli):** `ебгъэрыкӀуэныгъэ` (9 sözlük — *saldırı/hücum*), `жьэнахуагъ` (7 sözlük — *açık sözlülük*), `мыкъабзэ` (7 sözlük — *kirli/temiz olmayan*), `щӀыщӀагъ` (7 sözlük — *mağara/yer altı*), `екӀын` (5 sözlük), `жылан` (5 sözlük), `зыфӀэфӀ` (5 sözlük).
- **KBD `COGNATE_EXISTS_CANDIDATE`:** `къу` (*tutamak/kapı kolu*, 5 aile / 7 sözlük — `HANDLE`), `къыкӀэлъыкӀуэ` (*sonraki/ertesi*, `NEXT`), `кӀэлъыплъыныгъэ` (*gözetim/bakım*, `SUPERVISION`), `гущӀэгъулы` (*merhametli*, `SENSITIVE`), `шар` (*küre/top*, `BALL`).
- **ADY `NEW_LEMMA_CANDIDATE` (`8/8` sözlük):** `гъэфэбэн` (*ısıtmak*), `къэрэу` (*turna kuşu*), `кӀэпсэжъый` (*sicim/ip*), `тхьакӀумкӀыхь` (*tavşan*), `тхьаумаф` (*Pazar günü*), `хъот` (*tipi/fırtına*), `шъхьагъ` (*doruk/üst*), `шэфы` (*balmumu*), `бгъэжъ` (7/8 — *kartal*), `бгъэкӀапх` (7/8 — *sütyen*).
- **ADY `COGNATE_EXISTS_CANDIDATE` (`8/8` sözlük):** `гъощэн` (`GET_LOST` — `гъуэщэн`), `кӀон` (`GO` — `кӀуэн`), `лъэмыдж` (`BRIDGE`), `лӀыжъы` (`GRANDFATHER`), `натрыф` (`CORN` — `нартыху`), `нэгъэупӀэпӀэгъу` (`INSTANT`), `пхъэнтӀэкӀу` (`CHAIR` — `шэнт`), `игъэхъон` (`POUR` — `игъэхъуэн`).

---

## 3. Faz 3 İçin Sonraki Güvenli Adım Seçenekleri

1. **Paket A — ADY `8/8` Yüksek Güvenirlikli Çekirdek (`29` kayıt):** `NEW_LEMMA_CANDIDATE` + `COGNATE_EXISTS_CANDIDATE` öğelerini mevcut aktif `conceptId` / yeni tek kelimelik İngilizce `Concept` doğrulamasıyla kanonik `lexemes.json`'a kontrollü ekleme (`dialect: "ADY"`).
2. **Paket B — KBD `≥ 4` Ailelik Çekirdek (`NEW_LEMMA_CANDIDATE` + `COGNATE_EXISTS_CANDIDATE`):** `INFLECTED_OR_FUNCTION_FORM` (`14`) ve `RUSSIAN_LOANWORD_CANDIDATE` (`32`) ayrı karar bırakılarak yalnızca çekirdek KBD lemmalarının eklenmesi.
3. **Paket C — Yazım / Eşdeğer Varyant (`ORTHOGRAPHIC_OR_FINAL_E_VARIANT` — `10` kayıt):** Mevcut `Lexeme.dialectVariants` veya `ALTERNATIVE` varyantlara güvenli bağlama denetimi.
