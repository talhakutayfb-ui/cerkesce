#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TASK-CORPUS-FINAL-CURATION-001 | G15: Kesokov Belirsiz Eslesmeleri (Bucket A: 16 + Bucket B: 778)

Bucket B HTML/Palochka ayristiricisini yeniden kullanarak yalnizca acik POS + ozel-ad
guvenlik kapilarini gecen 100% kanitli kayitlari ekler; belirsizleri CSV'de korur.
"""
import csv
import json
import pathlib
import re
import shutil
import sys

sys.path.insert(0, str(pathlib.Path(r"D:\projeler\Cerkesce\storage\keshokov_fill")))
from build_keshokov_bucket_b import clean_definition_fragment, norm_key, norm_pal_upper, parse_entry_html  # noqa: E402

APPLY = "--apply" in sys.argv
BASE = pathlib.Path(r"D:\projeler\Cerkesce")
LEX_PATH = BASE / "public/data/linguistic/lexemes.json"
CAT_PATH = BASE / "storage/keshokov_fill/keshokov_catalog.json"
BA_CSV = BASE / "storage/keshokov_fill/keshokov_homonym_review.csv"
BB_CSV = BASE / "storage/keshokov_fill/bucket_b_review.csv"
OUT_DIR = BASE / "storage/curation_final_001"
BACKUP_ROOT = OUT_DIR / "backups"
KAYNAK_ETIKET = "ALMATUS_KESHOKOV — Alim Keşokov Dili Sözlüğü (amaltus.com)"

PROPN_RE = re.compile(
    r"(?:унэцӀэ|цӀыхухъуцӀэ|цӀыхубзцӀэ|цӀэщ|къуажэ|къалэ|псыхъуэ|урыссей|кавказ|къэбэрдей|республикэ|роман|усэ|поэмэ|повест|очерк)",
    re.I,
)

# Acik gramer POS belirtecleri
POS_DETECTORS = {
    "verb": re.compile(r"(?:^|[\s.;])(?:лъэ[IӏӀ]\.|лъэмы[IӏӀ]\.|гл\.|зыгъ\.)"),
    "adj": re.compile(r"(?:^|[\s.;])(?:плъыф\.|прил\.)"),
    "adv": re.compile(r"(?:^|[\s.;])(?:нареч\.)"),
    "interj": re.compile(r"(?:^|[\s.;])(?:межд\.|междом\.)"),
    "conj": re.compile(r"(?:^|[\s.;])(?:союз\.)"),
    "adp": re.compile(r"(?:^|[\s.;])(?:послел\.)"),
    "part": re.compile(r"(?:^|[\s.;])(?:частиц[аы]?\.|вводн\.?\s*п\.)"),
    "num": re.compile(r"(?:^|[\s.;])(?:числ\.)"),
    "pron": re.compile(r"(?:^|[\s.;])(?:ц[IӏӀ]эп\.|мест\.)"),
    "noun": re.compile(r"(?:^|[\s.;])(?:сущ\.)"),
}


def detect_explicit_pos(text: str) -> set[str]:
    low = norm_pal_upper(text).lower()
    hits = set()
    for pos, rx in POS_DETECTORS.items():
        if rx.search(low):
            hits.add(pos)
    return hits


def extract_senses_from_homonym_section(sec_html: str) -> list[str]:
    cleaned_sec = re.sub(r"^\s*<b>\s*(?:I{1,3}|IV)\s*</b>\s*", "", sec_html.strip(), flags=re.S).strip()
    chunks = re.split(r"<br\s*/?>", cleaned_sec, flags=re.I)
    senses = []
    for idx, chunk in enumerate(chunks):
        c = chunk.strip()
        if not c:
            continue
        if idx == 0:
            c = re.sub(r"^\(\s*[0-9IӏӀ]+\s*\)\.?\s*<b>\s*1\.\s*</b>\s*", "", c, flags=re.S).strip()
            m_sub = re.search(r"<b>(?!\s*\d+\.?\s*</b>)([^<]{3,})</b>", c)
            c_main = c[: m_sub.start()].strip() if m_sub else c
            defn = clean_definition_fragment(c_main)
            if defn:
                senses.append(defn)
        else:
            m_num = re.match(r"^\s*<b>\s*(\d+)\.?\s*</b>(.*)$", c, flags=re.S)
            if not m_num:
                break
            defn = clean_definition_fragment(m_num.group(2))
            if defn:
                senses.append(defn)
    return senses


def split_homonym_sections(li_html: str) -> list[str]:
    html = re.sub(r'<h3[^>]*class="widget-title"[^>]*>.*?</h3>', "", li_html, flags=re.S | re.I).strip()
    parts = re.split(r"(?=<b>\s*(?:I{1,3}|IV)\s*</b>)", html)
    out = [p for p in parts if re.search(r"<b>\s*(?:I{1,3}|IV)\s*</b>", p)]
    return out


def norm_cmp(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").strip()).replace("\u04c0", "\u04cf").lower()


def main():
    lexemes = json.loads(LEX_PATH.read_text(encoding="utf-8-sig"))
    lex_by_id = {x["id"]: x for x in lexemes}

    cat = json.loads(CAT_PATH.read_text(encoding="utf-8-sig"))
    cat_by_key = {}
    for e in cat["entries"]:
        k = norm_key(e.get("headword") or "")
        if k and k not in cat_by_key:
            cat_by_key[k] = e

    rows = []
    for bucket, p in (("A", BA_CSV), ("B", BB_CSV)):
        with p.open("r", encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                r["_bucket"] = bucket
                rows.append(r)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    res_rows = []
    applied_items = []
    reason_counts = {}

    for r in rows:
        lid = r["lexeme_id"]
        lx = lex_by_id.get(lid)
        reason = r["reason"]
        bucket = r["_bucket"]
        hw = r["keshokov_headword"]
        cat_entry = cat_by_key.get(norm_key(hw)) or cat_by_key.get(norm_key(lx.get("form") if lx else ""))

        if not lx or lid == "L-SHE":
            dec = "SKIP_MISSING_OR_QUARANTINED"
            senses = []
        elif any("ALMATUS_KESHOKOV" in str(e.get("source", "")) for e in (lx.get("explanations") or [])):
            dec = "SKIP_ALREADY_HAS_KESHOKOV"
            senses = []
        elif reason == "CASE_DIFF_PROPN_RISK":
            lx_pos = (lx.get("pos") or "").strip().lower()
            parsed = parse_entry_html(hw, cat_entry["html"]) if cat_entry else {"senses": [], "is_colon_container": True}
            senses_raw = [] if parsed.get("is_colon_container") else parsed.get("senses", [])
            full_txt = " ".join(senses_raw) if senses_raw else (r.get("sense_1") or "")
            if PROPN_RE.search(full_txt):
                dec = "REJECT_PROPN_MARKER"
                senses = []
            elif lx_pos == "noun" or not lx_pos:
                # Buyuk harfli madde basinda isimlerde ozel ad riski korunur
                dec = "KEEP_CASE_DIFF_NOUN_REVIEW"
                senses = []
            else:
                explicit = detect_explicit_pos(full_txt)
                if explicit == {lx_pos} and senses_raw:
                    dec = "APPLY_VERIFIED_CASE_DIFF_NON_NOUN"
                    senses = senses_raw
                else:
                    dec = "KEEP_CASE_DIFF_UNVERIFIED_POS"
                    senses = []
        elif reason == "KESHOKOV_HOMONYM_I_II":
            lx_pos = (lx.get("pos") or "").strip().lower()
            sections = split_homonym_sections(cat_entry["html"]) if cat_entry else []
            if len(sections) >= 2 and lx_pos and lx_pos != "noun":
                sec_info = []
                for sec in sections:
                    sec_senses = extract_senses_from_homonym_section(sec)
                    sec_txt = " ".join(sec_senses)
                    sec_info.append((sec_senses, detect_explicit_pos(sec_txt), bool(PROPN_RE.search(sec_txt))))
                matching = [info for info in sec_info if info[1] == {lx_pos} and not info[2] and info[0]]
                others = [info for info in sec_info if info not in matching]
                others_explicit_diff = all(bool(o[1]) and lx_pos not in o[1] for o in others)
                if len(matching) == 1 and others_explicit_diff:
                    dec = "APPLY_VERIFIED_HOMONYM_POS"
                    senses = matching[0][0]
                else:
                    dec = "KEEP_HOMONYM_AMBIGUOUS"
                    senses = []
            else:
                dec = "KEEP_HOMONYM_AMBIGUOUS"
                senses = []
        else:
            dec = f"KEEP_{reason}"
            senses = []

        reason_counts[dec] = reason_counts.get(dec, 0) + 1
        res_rows.append(
            {
                "bucket": bucket,
                "lexeme_id": lid,
                "form": r.get("form", ""),
                "pos": lx.get("pos", "") if lx else "",
                "orig_reason": reason,
                "keshokov_headword": hw,
                "decision": dec,
                "sense_count": len(senses),
                "first_sense": senses[0][:120] if senses else "",
            }
        )
        if dec.startswith("APPLY_"):
            applied_items.append((lid, dec, senses))

    res_csv = OUT_DIR / "g15_keshokov_resolution.csv"
    with res_csv.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(res_rows[0].keys()))
        w.writeheader()
        w.writerows(res_rows)

    backup_dir = None
    added_explanations = 0
    if APPLY and applied_items:
        from datetime import datetime, timezone

        stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        backup_dir = BACKUP_ROOT / f"g15_{stamp}"
        backup_dir.mkdir(parents=True, exist_ok=True)
        shutil.copy2(LEX_PATH, backup_dir / "lexemes.json")

        for lid, _, senses in applied_items:
            lx = lex_by_id[lid]
            exps = lx.get("explanations")
            if not isinstance(exps, list):
                exps = []
                lx["explanations"] = exps
            existing_norms = {norm_cmp(e.get("kbd", "")) for e in exps if isinstance(e, dict)}
            next_n = max([e.get("n", 0) for e in exps if isinstance(e, dict) and isinstance(e.get("n"), int)], default=0) + 1
            for s in senses:
                if norm_cmp(s) in existing_norms:
                    continue
                exps.append({"n": next_n, "kbd": s, "source": KAYNAK_ETIKET})
                existing_norms.add(norm_cmp(s))
                next_n += 1
                added_explanations += 1
            # sources dizisini guncelle
            srcs = lx.get("sources")
            if srcs is None:
                lx["sources"] = [KAYNAK_ETIKET]
            elif isinstance(srcs, list) and not any("ALMATUS_KESHOKOV" in str(x) for x in srcs):
                srcs.append(KAYNAK_ETIKET)

        tmp = LEX_PATH.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(lexemes, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        tmp.replace(LEX_PATH)

    print(
        json.dumps(
            {
                "mode": "APPLY" if APPLY else "DRY_RUN",
                "totalReviewed": len(rows),
                "appliedLexemes": len(applied_items),
                "addedExplanations": added_explanations,
                "decisionCounts": reason_counts,
                "sampleApplied": [(lid, dec, s[0][:80]) for lid, dec, s in applied_items[:8]],
                "resolutionCsv": str(res_csv.relative_to(BASE)).replace("\\", "/"),
                "backupDir": str(backup_dir.relative_to(BASE)).replace("\\", "/") if backup_dir else None,
            },
            ensure_ascii=False,
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
