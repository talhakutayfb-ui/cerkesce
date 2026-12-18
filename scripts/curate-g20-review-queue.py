#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TASK-CORPUS-REMAINING-CURATION-002 | G20: G5-G8 Kalan Inceleme Kuyrugu (3.248 kayit)

storage/curation_final_001/g16_review_remaining.csv icindeki 3.248 kaydin tamamini
APPLY / KEEP / REVIEW olarak gerekceli siniflar; yalnizca kaynak/desen kaniti %100
dogrulanmis G8 sizintilarini (Wiktionary morfoloji parcalari, 18.Kbd-Ru&En makine
cevirisi tanim dokumleri, bozuk ALLCAPS iceriksiz/uyumsuz aktarimlar vb.) temizler.
Gercek kelimesi kelimesine bilesen anlamlari ve kisa ASCII/belirsiz G5/G7 kayitlari korunur.

Kullanim:
  python scripts/curate-g20-review-queue.py          (dry-run + tam CSV + onizleme)
  python scripts/curate-g20-review-queue.py --apply  (yedekle + uygula)
"""
import csv
import json
import os
import pathlib
import re
import shutil
import sys
from collections import Counter
from datetime import datetime, timezone

for _s in (sys.stdin, sys.stdout, sys.stderr):
    if hasattr(_s, "reconfigure"):
        try:
            _s.reconfigure(encoding="utf-8")
        except Exception:
            pass

BASE = pathlib.Path(r"D:\projeler\Cerkesce")
APPLY = "--apply" in sys.argv
LEX_PATH = BASE / "public/data/linguistic/lexemes.json"
G16_CSV = BASE / "storage/curation_final_001/g16_review_remaining.csv"
OUT_DIR = BASE / "storage/curation_final_002"
BACKUP_ROOT = OUT_DIR / "backups"
DECISION_CSV = OUT_DIR / "g20_decision.csv"
PREVIEW_TSV = OUT_DIR / "g20_sample_preview.tsv"

# Pattern yardimcilari
WIKT_MORPH_RE = re.compile(
    r"^(?:(?:of|c\.?f\.?)\s+[А-Яа-яЁёIӀӏ\-]+)(?:\s*\|\s*(?:of|c\.?f\.?)\s+[А-Яа-яЁёIӀӏ\-]+)*$",
    re.I,
)
MIXED_18KBD_RE = re.compile(
    r"(?:перех\.\s*гл|неперех\.\s*гл|nepereh\.\s*ch|move\.\s*ch|kuban-zelenchuk|кубано-зеленчук)",
    re.I,
)
MIXED_WIKT_XREF_RE = re.compile(
    r"^(?:n\.f\.|act\.?\s*of|p\.p\.?\s*of|caus\.?\s*of|refl\.?\s*of|recip\.?\s*of|imp\.?\s*of|"
    r"pl\.?\s*of|dim\.?\s*of|pres\.?\s*of|past\.?\s*of|fut\.?\s*of|inf\.?\s*of|part\.?\s*of|"
    r"pass\.?\s*of|agent\s+noun\s+of|verbal\s+noun\s+of|v\.t\.|v\.i\.|see\s+|cf\.|c\.f\.|см\.|еплъ)",
    re.I,
)
MIXED_EX_PARA_DIAL_RE = re.compile(
    r"(?:~|[А-ЯЁIӀ]{3,}\s*/\s*[а-яёIӀ]+|—\s*(?:batı|doğu)\s*formu)",
    re.I,
)
MIXED_DOMAIN_TAG_RE = re.compile(
    r"\b(?:устар\.|бот\.|зоол\.|анат\.|мед\.|муз\.|религ\.|мат\.|воен\.|см\.|hist\.|rel\.|bot\.)\s",
    re.I,
)
# Sonu Ingilizce MT paranteziyle biten Rusca tanimlar: or. "борец (спортсмен) (wrestler (athlete))"
MIXED_RU_EN_PAREN_END_RE = re.compile(
    r"[А-Яа-яЁёIӀӏ].{4,}\([A-Za-z][^()]{2,}(?:\([^()]*\)[^()]*)*\)\.?$"
)
# Kabardeyce sozluk tanimi + noktalı virgül + kısa gloss veya tam cumle
MIXED_CYR_DEF_SEMI_OR_SENT_RE = re.compile(
    r"^(?:[а-яА-ЯёЁIӀӏcCхХрРoOеЕаА]{5,}[^;]{8,}(?:;\s*[^;]{2,60}|[.!?])$)"
)

GENUINE_LITERAL_PLUS_RE = re.compile(r"(?:\+|(?:^|\b)(?:lit\.|harfiyen|kelimesi kelimesine))", re.I)


def classify_row(row: dict, lx: dict) -> tuple[str, str, str]:
    """(decision, sub_decision, rationale) dondurur."""
    src = row.get("sourceGroup", "")
    sub = row.get("subCategory", "")
    lid = row.get("lexemeId", "")

    if not lx or lid == "L-SHE":
        return ("REVIEW", "SKIP_MISSING_OR_L_SHE", "L-SHE karantinasi veya kayip kayit korundu.")

    if src == "G5":
        return (
            "REVIEW",
            "KEEP_REVIEW_G5_NO_LOCAL_SOURCE",
            "Yerel Rusca/ADY/KBD sozluklerde bagimsiz madde basi tanigi bulunamadi; tahminle doldurulmadi.",
        )

    if src == "G7":
        ru = (lx.get("translations") or {}).get("ru", "")
        if "см." in ru.lower():
            return (
                "REVIEW",
                "KEEP_REVIEW_G7_NO_STANDALONE_RU",
                "36.Kbd-LSD/18.Kbd-Ru&En yalnizca deyim alt-maddesi veya baska maddeye 'см.' yonlendirmesi iceriyor; tekil madde anlami uydurulmadi.",
            )
        return ("KEEP", "KEEP_G7_NON_STUB", "Guncel translations.ru kesik 'см.' taslagi degil.")

    # G8: literalMeaning incelemesi
    lit = lx.get("literalMeaning")
    if lit is None or str(lit).strip() == "":
        return ("KEEP", "KEEP_ALREADY_CLEAN_EMPTY", "literalMeaning zaten temiz/bos.")

    lit_s = str(lit).strip()

    if sub == "REVIEW_WIKTIONARY_MORPH_FRAGMENT":
        if WIKT_MORPH_RE.match(lit_s):
            return (
                "APPLY",
                "APPLY_CLEAR_WIKT_MORPH_FRAGMENT",
                "Bozuk Wiktionary cekim/kok eki parcası ('of/c.f <lemma>'); literal anlam degil -> temizlendi.",
            )
        return ("REVIEW", "KEEP_REVIEW_WIKT_OTHER", "Beklenmeyen Wiktionary bicimi incelemede korundu.")

    if sub == "REVIEW_ALLCAPS_TR_GLOSS":
        if "+" in lit_s:
            return ("KEEP", "KEEP_GENUINE_PLUS_LITERAL", "Bilesen '+' isareti tasidigi icin korundu.")
        return (
            "APPLY",
            "APPLY_CLEAR_ALLCAPS_LEGACY_NOISE",
            "Eski buyuk-harfli/uyumsuz Turkce aktarim sizintisi (morfolojik literal breakdown degil) -> temizlendi.",
        )

    if sub == "REVIEW_MIXED_CYR_LATIN":
        if GENUINE_LITERAL_PLUS_RE.search(lit_s):
            return (
                "KEEP",
                "KEEP_GENUINE_MIXED_LITERAL",
                "Bilesen ayrisimi ('+' / 'lit.') iceren gercek kelimesi kelimesine anlam -> korundu.",
            )
        if MIXED_18KBD_RE.search(lit_s):
            return (
                "APPLY",
                "APPLY_CLEAR_18KBD_GRAMMAR_MT_LEAK",
                "18.Kbd-Ru&En gramer kisaltmasi ve makine-cevirisi tanim dokumu -> temizlendi.",
            )
        if MIXED_WIKT_XREF_RE.match(lit_s):
            return (
                "APPLY",
                "APPLY_CLEAR_WIKT_GRAMMAR_XREF_LEAK",
                "Wiktionary/Amjad ng/act/see/cf/ephl yonlendirme/gramer sizintisi -> temizlendi.",
            )
        if MIXED_EX_PARA_DIAL_RE.search(lit_s):
            return (
                "APPLY",
                "APPLY_CLEAR_EXAMPLE_PARADIGM_DIALECT_LEAK",
                "Ornek cumle ('~'), cekim tablosu veya lehce notu sizintisi -> temizlendi.",
            )
        if MIXED_RU_EN_PAREN_END_RE.search(lit_s) or MIXED_DOMAIN_TAG_RE.search(lit_s):
            return (
                "APPLY",
                "APPLY_CLEAR_RU_EN_DICT_DEF_LEAK",
                "Rusca+Ingilizce sozluk tanimi veya alan etiketi ('устар.', 'бот.' vb.) sizintisi -> temizlendi.",
            )
        if MIXED_CYR_DEF_SEMI_OR_SENT_RE.match(lit_s):
            return (
                "APPLY",
                "APPLY_CLEAR_CYR_FULL_DEF_LEAK",
                "Tam Kabardeyce sozluk tanimi/cumlesi literalMeaning alanina sizmis -> temizlendi.",
            )
        return (
            "REVIEW",
            "KEEP_REVIEW_MIXED_BORDERLINE",
            "Kisa karma metin (parantezli Kiril aciklama/sinir durumu) silinmeden incelemede korundu.",
        )

    if sub == "REVIEW_SHORT_ASCII_AMBIGUOUS":
        if "+" in lit_s:
            return (
                "KEEP",
                "KEEP_GENUINE_SHORT_PLUS_LITERAL",
                "Bilesen '+' isareti tasiyan gercek literal anlam -> korundu.",
            )
        # Cok kelimeli kucuk harf bilesik literal adaylari (orn. 'su kenari', 'baba kiz kardes') KEEP, digerleri REVIEW
        if " " in lit_s and lit_s == lit_s.lower() and len(lit_s) >= 6:
            return (
                "KEEP",
                "KEEP_GENUINE_COMPOUND_LITERAL_CANDIDATE",
                "Cok sozcuklu bilesik/kelimesi kelimesine literal anlam adayi (toplu silme yasagi) -> korundu.",
            )
        return (
            "REVIEW",
            "KEEP_REVIEW_SHORT_ASCII_AMBIGUOUS",
            "Kisa ASCII Turkce/karma alan; gercek literal olup olmadigi baglamsal inceleme gerektirir -> korundu.",
        )

    return ("REVIEW", "KEEP_REVIEW_UNCLASSIFIED", "Siniflandirilmamis kayit guvenlik geregi korundu.")


def main() -> None:
    lexemes = json.loads(LEX_PATH.read_text(encoding="utf-8-sig"))
    lex_by_id = {str(x["id"]): x for x in lexemes}

    with G16_CSV.open("r", encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    assert len(rows) == 3248, f"Beklenen 3248 satir, bulunan {len(rows)}"

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    decision_rows = []
    counts = Counter()
    preview_samples = {}
    apply_ids = []

    for r in rows:
        lid = r["lexemeId"]
        lx = lex_by_id.get(lid)
        dec, sub_dec, rat = classify_row(r, lx)
        counts[(dec, sub_dec)] += 1

        old_val = ""
        if lx:
            old_val = str((lx.get("translations") or {}).get("ru", "") if r["sourceGroup"] == "G7" else lx.get("literalMeaning", ""))

        if len(preview_samples.setdefault((dec, sub_dec), [])) < 6:
            preview_samples[(dec, sub_dec)].append((lid, lx.get("form", "") if lx else "", r["subCategory"], old_val[:100]))

        decision_rows.append(
            {
                "sourceGroup": r["sourceGroup"],
                "lexemeId": lid,
                "form": r["form"],
                "field": r["field"],
                "subCategory": r["subCategory"],
                "decision": dec,
                "subDecision": sub_dec,
                "previousValue": old_val[:200],
                "rationale": rat,
            }
        )
        if dec == "APPLY":
            apply_ids.append(lid)

    with DECISION_CSV.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(decision_rows[0].keys()))
        w.writeheader()
        w.writerows(decision_rows)

    with PREVIEW_TSV.open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, delimiter="\t")
        w.writerow(["decision", "subDecision", "count", "lexemeId", "form", "subCategory", "previousValue"])
        for (dec, sub_dec), samps in sorted(preview_samples.items()):
            cnt = counts[(dec, sub_dec)]
            for lid, form, subc, oldv in samps:
                w.writerow([dec, sub_dec, cnt, lid, form, subc, oldv])

    cleared_count = 0
    backup_file = None
    if APPLY and apply_ids:
        BACKUP_ROOT.mkdir(parents=True, exist_ok=True)
        stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        backup_file = BACKUP_ROOT / f"lexemes_pre_g20_{stamp}.json"
        shutil.copy2(LEX_PATH, backup_file)

        for lid in apply_ids:
            if lid == "L-SHE":
                raise ValueError("L-SHE karantina ihlali!")
            lx = lex_by_id[lid]
            if "literalMeaning" in lx:
                del lx["literalMeaning"]
                cleared_count += 1

        tmp = LEX_PATH.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(lexemes, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        tmp.replace(LEX_PATH)

    summary = {
        "mode": "APPLY" if APPLY else "DRY_RUN",
        "totalReviewed": len(rows),
        "applyCount": sum(v for (d, _), v in counts.items() if d == "APPLY"),
        "keepCount": sum(v for (d, _), v in counts.items() if d == "KEEP"),
        "reviewCount": sum(v for (d, _), v in counts.items() if d == "REVIEW"),
        "clearedLiteralMeaningCount": cleared_count,
        "breakdown": {f"{d}:{sd}": c for (d, sd), c in sorted(counts.items())},
        "backupFile": str(backup_file.relative_to(BASE)).replace("\\", "/") if backup_file else None,
    }
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
