# ipa_g2p.py
import json
import re
import shutil
import datetime
from pathlib import Path

BASE = Path(r"E:\projeler\Cerkesce")
LEX = BASE/"public/data/linguistic/lexemes.json"

lex = json.loads(LEX.read_text(encoding="utf-8"))

# ============================================
# KABARDEYCE G2P (Grapheme -> IPA)
# ============================================
# Cok harfli fonemler ONCE kontrol edilir (uzun match onceligi)

FONEMLER = {
    # 3 harfli
    "кхъу": "q͡χʷ",
    "кхъ": "q͡χ",
    # 2 harfli
    "гу": "gʷ",   "гъ": "ʁ",   "гъу": "ʁʷ",
    "дж": "dʒ",   "дз": "dz",  "дзу": "dzʷ",
    "жь": "ʑ",    "жъ": "ʐ",   "жу": "ʒʷ",
    "ку": "kʷ",   "къ": "q",   "къу": "qʷ",
    "кӀ": "kʼ",   "кӀу": "kʷʼ",
    "лъ": "ɬ",    "лӀ": "ɬʼ",
    "пӀ": "pʼ",   "пӀу": "pʷʼ",
    "тӀ": "tʼ",   "тӀу": "tʷʼ",
    "фӀ": "fʼ",
    "хъ": "χ",    "хъу": "χʷ", "хь": "ħ",
    "цӀ": "tsʼ",  "цу": "tsʷ",
    "чӀ": "tʃʼ",  "чъ": "tʂ",
    "шъ": "ʂ",    "шӀ": "ʃʼ",  "шу": "ʃʷ",
    "щӀ": "ɕʼ",
    "Ӏу": "ʔʷ",
    # 1 harfli
    "а": "a",  "э": "ɐ",  "ы": "ə",  "и": "i", "о": "o", "у": "w",
    "б": "b",  "в": "v",  "г": "g",  "д": "d", "з": "z",
    "й": "j",  "к": "k",  "л": "l",  "м": "m", "н": "n",
    "п": "p",  "р": "r",  "с": "s",  "т": "t", "ф": "f",
    "х": "x",  "ц": "ts", "ч": "tʃ", "ш": "ʃ", "щ": "ɕ",
    "Ӏ": "ʔ",
    "ъ": "",   "ь": "",
}

# 3 harfli, sonra 2, sonra 1 harf — uzun oncelikli
FONEM_SIRALI = sorted(FONEMLER.keys(), key=len, reverse=True)


def form_to_ipa(form):
    """Form -> IPA (G2P kural motoru)"""
    if not form:
        return None

    # Kucuk harfe cevir (buyuk harfle baslayanlar icin)
    s = form.lower()

    # Ozel durumlar: Buyuk harfle baslayan Kiril -> kucuk harf
    # Ama Ӏ, I, 1 gibi palochkalar korunur
    s = s.replace("ӏ", "Ӏ").replace("i", "Ӏ").replace("1", "Ӏ").replace("l", "Ӏ")

    # Basta/tire ile baslayanlari atla
    if s.startswith("-") or s.endswith("-"):
        return None

    sonuc = []
    i = 0
    while i < len(s):
        # Uzun fonemleri dene (3, sonra 2, sonra 1)
        matched = False
        for uzunluk in [3, 2, 1]:
            if i + uzunluk <= len(s):
                parca = s[i:i+uzunluk]
                if parca in FONEMLER:
                    sonuc.append(FONEMLER[parca])
                    i += uzunluk
                    matched = True
                    break
        if not matched:
            # Eslesmeyen karakter (Latin, rakam vs)
            sonuc.append(s[i])
            i += 1

    ipa = "".join(sonuc)

    if not ipa or ipa == "/":
        return None

    return f"/{ipa}/"


# ============================================
# UYGULA
# ============================================

ts = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
shutil.copy(str(LEX), str(LEX) + f".bak-g2p-{ts}")
print(f"Backup: *-bak-g2p-{ts}\n")

guncellenen = 0
atlanan = 0
ornekler = []

for l in lex:
    form = (l.get("form") or "").strip()
    if not form:
        continue

    if l.get("ipa"):
        continue  # Zaten var

    # Atlanacaklar
    if form.startswith("-") or form.endswith("-"):
        atlanan += 1
        continue

    # Turkce alinti (Latin harfli)
    if any('a' <= c.lower() <= 'z' and c.isascii() for c in form):
        # Latin alfabesi ile baslayanlar -> IPA olarak kendisi
        atlanan += 1
        continue

    # Cok kelimeli (bosluk)
    if " " in form:
        # Parca parca IPA
        parcalar = form.split()
        ipa_parcalar = []
        for p in parcalar:
            ipa_p = form_to_ipa(p)
            if ipa_p:
                ipa_parcalar.append(ipa_p.strip("/"))
        if ipa_parcalar:
            yeni_ipa = "/" + " ".join(ipa_parcalar) + "/"
            l["ipa"] = yeni_ipa
            guncellenen += 1
            if len(ornekler) < 20:
                ornekler.append((form, yeni_ipa))
        else:
            atlanan += 1
        continue

    # Normal form -> G2P
    yeni_ipa = form_to_ipa(form)
    if yeni_ipa:
        l["ipa"] = yeni_ipa
        guncellenen += 1
        if len(ornekler) < 20:
            ornekler.append((form, yeni_ipa))
    else:
        atlanan += 1

LEX.write_text(json.dumps(lex, ensure_ascii=False, indent=2), encoding="utf-8")

dolu = sum(1 for l in lex if l.get("ipa"))
print(f"=== SONUC ===")
print(f"Guncellenen:  {guncellenen}")
print(f"Atlanan:      {atlanan}")
print(f"IPA dolu:     {dolu} (%{100*dolu/len(lex):.1f})")

print(f"\n=== ORNEKLER ===")
for form, ipa in ornekler:
    print(f"  {form:25} -> {ipa}")
