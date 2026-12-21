# -*- coding: utf-8 -*-
import json, re, shutil, datetime
from pathlib import Path

BASE = Path(r"E:\projeler\Cerkesce")
LEX = BASE/"public/data/linguistic/lexemes.json"

lex_raw = json.loads(LEX.read_bytes().decode("utf-8-sig"))
is_dict = isinstance(lex_raw, dict)
lex = lex_raw.get("lexemes", []) if is_dict else lex_raw
print(f"Lexemes: {len(lex)}")

# ============================================
# KABARDEYCE G2P (Grapheme -> IPA)
# ============================================
FONEMLER = {
    "кхъу": "q͡χʷ", "кхъ": "q͡χ",
    "гу": "gʷ", "гъ": "ʁ", "гъу": "ʁʷ",
    "дж": "dʒ", "дз": "dz", "дзу": "dzʷ",
    "жь": "ʑ", "жъ": "ʐ", "жу": "ʒʷ",
    "ку": "kʷ", "къ": "q", "къу": "qʷ",
    "кӀ": "kʼ", "кӀу": "kʷʼ",
    "лъ": "ɬ", "лӀ": "ɬʼ",
    "пӀ": "pʼ", "пӀу": "pʷʼ",
    "тӀ": "tʼ", "тӀу": "tʷʼ",
    "фӀ": "fʼ",
    "хъ": "χ", "хъу": "χʷ", "хь": "ħ",
    "цӀ": "tsʼ", "цу": "tsʷ",
    "чӀ": "tʃʼ", "чъ": "tʂ",
    "шъ": "ʂ", "шӀ": "ʃʼ", "шу": "ʃʷ",
    "щӀ": "ɕʼ",
    "Ӏу": "ʔʷ",
    "а": "a", "э": "ɐ", "ы": "ə", "и": "i", "о": "o", "у": "w",
    "б": "b", "в": "v", "г": "g", "д": "d", "з": "z",
    "й": "j", "к": "k", "л": "l", "м": "m", "н": "n",
    "п": "p", "р": "r", "с": "s", "т": "t", "ф": "f",
    "х": "x", "ц": "ts", "ч": "tʃ", "ш": "ʃ", "щ": "ɕ",
    "Ӏ": "ʔ", "ъ": "", "ь": "",
}
FONEM_SIRALI = sorted(FONEMLER.keys(), key=len, reverse=True)

def form_to_ipa(form):
    if not form: return None
    s = form.lower()
    s = s.replace("ӏ", "Ӏ").replace("i", "Ӏ").replace("1", "Ӏ").replace("l", "Ӏ")
    if s.startswith("-") or s.endswith("-"): return None
    sonuc = []
    i = 0
    while i < len(s):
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
            sonuc.append(s[i])
            i += 1
    ipa = "".join(sonuc)
    if not ipa or ipa == "/": return None
    return f"/{ipa}/"

# ============================================
# UYGULA
# ============================================
ts = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
shutil.copy(LEX, LEX.parent / f"lexemes.json.bak-g2p-{ts}")
print(f"[YEDEK] _bak-g2p-{ts}\n")

guncellenen = 0
atlanan = 0
ornekler = []

for l in lex:
    form = (l.get("form") or "").strip()
    if not form: continue
    if l.get("ipa"): continue
    if form.startswith("-") or form.endswith("-"):
        atlanan += 1; continue
    # Latin harfli -> atla
    if any('a' <= c.lower() <= 'z' and c.isascii() for c in form):
        atlanan += 1; continue
    # Cok kelimeli
    if " " in form:
        parcalar = form.split()
        ipa_parcalar = []
        for p in parcalar:
            ipa_p = form_to_ipa(p)
            if ipa_p: ipa_parcalar.append(ipa_p.strip("/"))
        if ipa_parcalar:
            l["ipa"] = "/" + " ".join(ipa_parcalar) + "/"
            guncellenen += 1
            if len(ornekler) < 20: ornekler.append((form, l["ipa"]))
        else:
            atlanan += 1
        continue
    # Normal
    yeni_ipa = form_to_ipa(form)
    if yeni_ipa:
        l["ipa"] = yeni_ipa
        guncellenen += 1
        if len(ornekler) < 20: ornekler.append((form, yeni_ipa))
    else:
        atlanan += 1

if is_dict:
    lex_raw["lexemes"] = lex
    LEX.write_text(json.dumps(lex_raw, ensure_ascii=False, indent=2), encoding="utf-8")
else:
    LEX.write_text(json.dumps(lex, ensure_ascii=False, indent=2), encoding="utf-8")

dolu = sum(1 for l in lex if l.get("ipa"))
print(f"=== SONUC ===")
print(f"Guncellenen:  {guncellenen}")
print(f"Atlanan:      {atlanan}")
print(f"IPA dolu:     {dolu} (%{100*dolu/len(lex):.1f})")
print(f"\n=== ORNEKLER (20) ===")
for form, ipa in ornekler:
    print(f"  {form:25} -> {ipa}")