import json
import shutil
import datetime
from pathlib import Path

BASE = Path(r"E:\projeler\Cerkesce")
LEX = BASE/"public/data/linguistic/lexemes.json"

lex = json.loads(LEX.read_text(encoding="utf-8"))

# Kiril -> IPA (kalanlar icin)
KIRIL_TO_IPA = {
    "е": "e",
    "ё": "jo",
    "ж": "ʒ",
    "з": "z",
    "и": "i",
    "й": "j",
    "к": "k",
    "л": "l",
    "м": "m",
    "н": "n",
    "о": "o",
    "п": "p",
    "р": "r",
    "с": "s",
    "т": "t",
    "у": "u",
    "ф": "f",
    "х": "x",
    "ц": "ts",
    "ч": "tʃ",
    "ш": "ʃ",
    "щ": "ɕ",
    "ъ": "",
    "ы": "ə",
    "ь": "",
    "э": "ɐ",
    "ю": "ju",
    "я": "ja",
    "а": "a",
    "б": "b",
    "в": "v",
    "г": "g",
    "д": "d",
}

def duzelt_ipa(ipa):
    """IPA icindeki Kiril harfleri Latin IPA'ya cevir"""
    if not ipa:
        return ipa
    ic = ipa.strip("/")
    sonuc = []
    for c in ic:
        if '\u0400' <= c <= '\u04FF':
            sonuc.append(KIRIL_TO_IPA.get(c.lower(), c))
        else:
            sonuc.append(c)
    return "/" + "".join(sonuc) + "/"

ts = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
shutil.copy(str(LEX), str(LEX) + f".bak-kiril-ipa-{ts}")
print(f"Backup: *-bak-kiril-ipa-{ts}\n")

guncellenen = 0
ornekler = []

for l in lex:
    ipa = l.get("ipa")
    if not ipa:
        continue
    if not any('\u0400' <= c <= '\u04FF' for c in ipa):
        continue  # Kiril yok

    yeni_ipa = duzelt_ipa(ipa)
    l["ipa"] = yeni_ipa
    guncellenen += 1
    if len(ornekler) < 20:
        ornekler.append((l.get("form"), ipa, yeni_ipa))

LEX.write_text(json.dumps(lex, ensure_ascii=False, indent=2), encoding="utf-8")

# Kontrol
kalan_kiril = sum(1 for l in lex if l.get("ipa") and any('\u0400' <= c <= '\u04FF' for c in l["ipa"]))

print(f"=== SONUC ===")
print(f"Guncellenen:    {guncellenen}")
print(f"Kalan Kiril:    {kalan_kiril}")

print(f"\n=== ORNEKLER ===")
for form, eski, yeni in ornekler:
    print(f"  {form:20}")
    print(f"    ESKI: {eski}")
    print(f"    YENI: {yeni}")
