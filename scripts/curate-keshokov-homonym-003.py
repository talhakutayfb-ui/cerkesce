#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TASK-KESHOKOV-HOMONYM-CURATION-003: G19 Sonrasi 366 Kesokov REVIEW Adayinin Semantik Cozumlemesi

storage/curation_final_002/g19_decision.csv icindeki 366 REVIEW adayini mevcut Kabardeyce
explanations kok-govde ortusmesi + acik POS uyumu + ozel-ad/katalog korumalariyla denetler;
yalnizca sifir-suphe ile dogrulanan eslesmelere ALMATUS_KESHOKOV tanimi ekler.

Kullanim:
  python scripts/curate-keshokov-homonym-003.py          (dry-run + karar CSV + tam onizleme TSV)
  python scripts/curate-keshokov-homonym-003.py --apply  (yedekle + uygula)
"""
import csv
import json
import pathlib
import re
import shutil
import sys
from collections import Counter, defaultdict
from datetime import datetime, timezone

for _s in (sys.stdin, sys.stdout, sys.stderr):
    if hasattr(_s, "reconfigure"):
        try:
            _s.reconfigure(encoding="utf-8")
        except Exception:
            pass

BASE = pathlib.Path(r"D:\projeler\Cerkesce")
sys.path.insert(0, str(BASE / "storage/keshokov_fill"))
from build_keshokov_bucket_b import (  # noqa: E402
    clean_definition_fragment,
    norm_key,
    norm_pal_upper,
    parse_entry_html,
    strip_tags,
)

APPLY = "--apply" in sys.argv
LEX_PATH = BASE / "public/data/linguistic/lexemes.json"
CAT_PATH = BASE / "storage/keshokov_fill/keshokov_catalog.json"
G19_CSV = BASE / "storage/curation_final_002/g19_decision.csv"
OUT_DIR = BASE / "storage/curation_keshokov_003"
BACKUP_ROOT = OUT_DIR / "backups"
DECISION_CSV = OUT_DIR / "keshokov_003_decision.csv"
PREVIEW_TSV = OUT_DIR / "keshokov_003_apply_preview.tsv"

KAYNAK_ETIKET = "ALMATUS_KESHOKOV — Alim Keşokov Dili Sözlüğü (amaltus.com)"

# Onizleme denetimi sonrasi gerekirse buraya eklenir
EXPLICIT_BLOCKLIST: set[str] = set()

PROPN_RE = re.compile(
    r"(?:унэц[IӀ1ӏ]э|ц[IӀ1ӏ]ыхухъуц[IӀ1ӏ]э|ц[IӀ1ӏ]ыхубзц[IӀ1ӏ]э|ц[IӀ1ӏ]эщ|"
    r"къуажэ|къалэ|псыхъуэ|щы[IӀ1ӏ]э\s+къэрал|къэрал(?:\s+ц[IӀ1ӏ]э|\.|,|$)|"
    r"маркэ|урыссей|кавказ|республикэ|роман|усэ|поэмэ|повест|очерк|"
    r"Азием|Европэм|персонажщ)",
    re.I,
)

STOPWORDS = {
    "зыгуэр", "зыгуэрым", "зыгуэрхэм", "зыгуэркӀэ", "зыщӀыпӀэ", "щӀыпӀэ", "гуэр", "гуэрым",
    "хуэдэ", "хуэдэу", "щыӀэ", "ящыщ", "щыщ", "псалъэ", "псалъэм", "нэхъ", "псори",
    "абы", "ахэр", "икӀи", "папщӀэ", "деж", "къыщӀэ", "зэры", "зэгуэрым", "сыт", "куэд",
    "щыт", "щытын", "хъун", "щӀын", "етын", "лъэӀ", "лъэмыӀ", "зэхь", "нареч", "плъыф",
    "междом", "частицэ", "союз", "устар", "перен", "букв", "с.ху", "п.п", "иӀэ", "иӀэу",
}

POS_DETECTORS_HTML = {
    "verb": re.compile(r"(?:^|[\s.;)\]])(?:лъэ[IӀӀ1]\s*\.|лъэмы[IӀӀ1]\s*\.|гл\s*\.|зыгъ\s*\.)"),
    "adj": re.compile(r"(?:^|[\s.;)\]])(?:плъыф\s*\.|прил\s*\.)"),
    "adv": re.compile(r"(?:^|[\s.;)\]])(?:нареч\s*\.)"),
    "interj": re.compile(r"(?:^|[\s.;)\]])(?:межд\s*\.|междом\s*\.)"),
    "conj": re.compile(r"(?:^|[\s.;)\]])(?:союз\s*\.)"),
    "adp": re.compile(r"(?:^|[\s.;)\]])(?:послел\s*\.)"),
    "part": re.compile(r"(?:^|[\s.;)\]])(?:частиц[аыэ]?\s*\.|вводн[аыэ]?\.?\s*п\s*\.)"),
    "num": re.compile(r"(?:^|[\s.;)\]])(?:числ\s*\.|бжыгъэц[IӀӀ1]э\s*\.?)"),
    "pron": re.compile(r"(?:^|[\s.;)\]])(?:ц[IӀӀ1]эп\s*\.|мест\s*\.)"),
    "noun": re.compile(r"(?:^|[\s.;)\]])(?:сущ\s*\.)"),
}


def detect_pos_from_html_head(html: str) -> set[str]:
    plain = strip_tags(html)
    zone = norm_pal_upper(plain[:200]).lower()
    hits = {p for p, rx in POS_DETECTORS_HTML.items() if rx.search(zone)}
    if re.search(r"(?:^|[\s.;)\]])вводн[аыэ]?\.?\s*п\s*\.", zone):
        hits.add("interj")
    return hits


def kbd_tokens(text: str) -> set[str]:
    s = norm_pal_upper(text or "").lower()
    toks = re.findall(r"[а-яёӀӏ]{4,}", s)
    out = set()
    for t in toks:
        if t in STOPWORDS:
            continue
        out.add(t[:6] if len(t) >= 6 else t)
    return out


def split_roman_sections(li_html: str) -> list[str]:
    html = re.sub(r'<h3[^>]*class="widget-title"[^>]*>.*?</h3>', "", li_html, flags=re.S | re.I).strip()
    parts = re.split(r"(?=<b>\s*(?:I{1,3}|IV)\s*</b>)", html)
    return [p for p in parts if re.search(r"<b>\s*(?:I{1,3}|IV)\s*</b>", p)]


def has_roman_homonym(html: str) -> bool:
    return bool(re.search(r"<b>\s*(?:I{1,3}|IV)\s*</b>", html))


def extract_roman_senses(sec_html: str) -> list[str]:
    cleaned_sec = re.sub(r"^\s*<b>\s*(?:I{1,3}|IV)\s*</b>\s*", "", sec_html.strip(), flags=re.S).strip()
    chunks = re.split(r"<br\s*/?>", cleaned_sec, flags=re.I)
    senses = []
    for idx, chunk in enumerate(chunks):
        c = chunk.strip()
        if not c:
            continue
        if idx == 0:
            if re.match(r"^\(\s*[0-9IӏӀ]+\s*\)\s*:", strip_tags(c)):
                return []
            c = re.sub(r"^\(\s*[0-9IӏӀ]+\s*\)\.?\s*<b>\s*1\.?\s*</b>\s*", "", c, flags=re.S).strip()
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


def validate_added_senses(senses: list[str]) -> list[str]:
    out = []
    for s in senses:
        s_up = norm_pal_upper(s).strip()
        s_up = re.sub(r"\s*\[[^\]]{1,40}\]\s*$", "", s_up).strip()
        s_up = re.sub(r"^\d+\s*\(\d+\)\.?\s*", "", s_up).strip()
        if not s_up or len(s_up) < 8:
            continue
        low = s_up.lower()
        if "еплъ" in low or "см." in low or "урысыбзэ" in low or "адыгэбзэ ныкъуэ" in low:
            continue
        if "\u04cf" in s_up:
            raise ValueError(f"Kucuk harf palochka sizintisi: {s_up}")
        out.append(s_up)
    return out


def norm_cmp(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").strip()).replace("\u04c0", "\u04cf").lower()


def lexeme_kbd_tokens(lx: dict) -> set[str]:
    toks = set()
    for e in lx.get("explanations") or []:
        if isinstance(e, dict) and e.get("kbd"):
            toks |= kbd_tokens(str(e["kbd"]))
    return toks


def main() -> None:
    lexemes = json.loads(LEX_PATH.read_text(encoding="utf-8-sig"))
    lex_by_id = {str(x["id"]): x for x in lexemes}
    lex_by_form = defaultdict(list)
    for x in lexemes:
        lex_by_form[norm_key(x.get("form", ""))].append(x)

    cat = json.loads(CAT_PATH.read_text(encoding="utf-8-sig"))
    cat_by_key = defaultdict(list)
    for e in cat["entries"]:
        k = norm_key(e.get("headword") or "")
        if k:
            cat_by_key[k].append(e)

    with G19_CSV.open("r", encoding="utf-8-sig", newline="") as f:
        rev_rows = [r for r in csv.DictReader(f) if r.get("decision") == "REVIEW"]

    assert len(rev_rows) == 366, f"Beklenen 366 satir, bulunan {len(rev_rows)}"

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    decision_rows = []
    apply_queue = []
    counts = Counter()

    # Sibling cozumleri oncesi bilgi toplamak icin: ayni formda hangi siblinglerin tekil eslestigini onceden belirleyelim
    sibling_winners: dict[str, tuple[str, list[str], set[str], str]] = {}
    for r in rev_rows:
        if r.get("sub_decision") in ("KEEP_REVIEW_SAME_POS_HOMONYMS", "KEEP_REVIEW_MULTI_LEXEME_AMBIGUOUS"):
            form_k = norm_key(r.get("form", ""))
            if form_k in sibling_winners:
                continue
            entries = cat_by_key.get(norm_key(r.get("keshokov_headword", ""))) or cat_by_key.get(form_k) or []
            same_lxs = lex_by_form.get(form_k, [])
            if len(entries) == 1 and not has_roman_homonym(entries[0].get("html", "")) and len(same_lxs) >= 2:
                e = entries[0]
                parsed = parse_entry_html(e["headword"], e["html"])
                raw_senses = [] if parsed.get("is_colon_container") else parsed.get("senses", [])
                clean_s = validate_added_senses(raw_senses)
                dp = detect_pos_from_html_head(e["html"])
                if clean_s and not PROPN_RE.search(" ".join(clean_s)):
                    # Birincil anlam senses[0] uzerinden sibling karsilastirmasi yap
                    s0_toks = kbd_tokens(clean_s[0])
                    matches = []
                    zero_all_others = True
                    for slx in same_lxs:
                        s_pos = (slx.get("pos") or "").strip().lower()
                        ov = lexeme_kbd_tokens(slx) & s0_toks
                        if len(ov) >= 2 and (not dp or s_pos in dp):
                            matches.append((slx["id"], ov))
                        elif len(ov) > 0:
                            zero_all_others = False
                    if len(matches) == 1 and zero_all_others:
                        win_id, win_ov = matches[0]
                        sibling_winners[form_k] = (win_id, clean_s, win_ov, e["headword"])

    for r in rev_rows:
        lid = r["lexeme_id"]
        lx = lex_by_id.get(lid)
        form = r.get("form", "")
        form_k = norm_key(form)
        g19_sub = r.get("sub_decision", "")
        hw = r.get("keshokov_headword", "")
        lx_pos = (lx.get("pos") or "").strip().lower() if lx else ""
        entries = cat_by_key.get(norm_key(hw)) or cat_by_key.get(form_k) or []
        same_lxs = lex_by_form.get(form_k, [])

        decision = "REVIEW"
        sub_decision = g19_sub or "KEEP_REVIEW_AMBIGUOUS"
        senses: list[str] = []
        matched_hw = hw
        ov_toks: set[str] = set()
        rationale = "Kaynak/semantik ortusme kaniti yetersiz; guvenlik geregi REVIEW'de korundu."

        if not lx or lid == "L-SHE" or lid in EXPLICIT_BLOCKLIST:
            decision = "REVIEW"
            sub_decision = "SKIP_BLOCKLIST_OR_L_SHE"
            rationale = "Karantina/ozel engel listesi geregi korundu."
        elif any("ALMATUS_KESHOKOV" in str(e.get("source", "")) for e in (lx.get("explanations") or [])):
            decision = "KEEP"
            sub_decision = "SKIP_ALREADY_HAS_KESHOKOV"
            rationale = "ALMATUS_KESHOKOV tanimi zaten mevcut."
        elif g19_sub == "KEEP_REVIEW_ROMAN_HOMONYM" and len(same_lxs) == 1 and len(entries) == 1:
            e = entries[0]
            secs = split_roman_sections(e.get("html", ""))
            ex_toks = lexeme_kbd_tokens(lx)
            if len(secs) >= 2 and ex_toks:
                sec_infos = []
                for sec in secs:
                    raw_s = extract_roman_senses(sec)
                    clean_s = validate_added_senses(raw_s)
                    dp = detect_pos_from_html_head(sec)
                    has_p = bool(PROPN_RE.search(" ".join(clean_s)))
                    stoks = kbd_tokens(" ".join(clean_s))
                    ov = ex_toks & stoks
                    sec_infos.append((clean_s, dp, has_p, ov))
                ov_matches = [
                    i
                    for i, (cs, dp, hp, ov) in enumerate(sec_infos)
                    if len(ov) >= 2 and cs and not hp and (not dp or lx_pos in dp)
                ]
                if len(ov_matches) == 1:
                    idx = ov_matches[0]
                    if all(len(sec_infos[j][3]) == 0 for j in range(len(sec_infos)) if j != idx):
                        decision = "APPLY"
                        sub_decision = "APPLY_ROMAN_KBD_OVERLAP"
                        senses = sec_infos[idx][0]
                        matched_hw = e["headword"]
                        ov_toks = sec_infos[idx][3]
                        rationale = f"Romen I/II bolumlerinden yalnizca biri mevcut Kabardeyce aciklamayla {len(ov_toks)} kok-govde ortusmesi ({', '.join(sorted(ov_toks)[:5])}) ve POS uyumu gosterdi; diger bolumlerle ortusme = 0."
        elif g19_sub == "KEEP_REVIEW_MULTI_ENTRY_HOMONYM" and len(same_lxs) == 1 and len(entries) >= 2:
            ex_toks = lexeme_kbd_tokens(lx)
            if ex_toks:
                cand_infos = []
                for e in entries:
                    if has_roman_homonym(e.get("html", "")):
                        cand_infos.append(([], set(), True, set(), e))
                        continue
                    parsed = parse_entry_html(e["headword"], e["html"])
                    raw_s = [] if parsed.get("is_colon_container") else parsed.get("senses", [])
                    clean_s = validate_added_senses(raw_s)
                    dp = detect_pos_from_html_head(e["html"])
                    has_p = bool(PROPN_RE.search(" ".join(clean_s)))
                    stoks = kbd_tokens(" ".join(clean_s))
                    ov = ex_toks & stoks
                    cand_infos.append((clean_s, dp, has_p, ov, e))
                ov_matches = [
                    i
                    for i, (cs, dp, hp, ov, _) in enumerate(cand_infos)
                    if len(ov) >= 2 and cs and not hp and (not dp or lx_pos in dp)
                ]
                if len(ov_matches) == 1:
                    idx = ov_matches[0]
                    if all(len(cand_infos[j][3]) == 0 for j in range(len(cand_infos)) if j != idx):
                        decision = "APPLY"
                        sub_decision = "APPLY_MULTI_ENTRY_KBD_OVERLAP"
                        senses = cand_infos[idx][0]
                        matched_hw = cand_infos[idx][4]["headword"]
                        ov_toks = cand_infos[idx][3]
                        rationale = f"Coklu katalog maddeleri icinde yalnizca '{matched_hw}' maddesi {len(ov_toks)} Kabardeyce kok-govde ortusmesi sagladi; digerleri = 0."
        elif g19_sub in ("KEEP_REVIEW_SAME_POS_HOMONYMS", "KEEP_REVIEW_MULTI_LEXEME_AMBIGUOUS") and form_k in sibling_winners:
            win_id, win_senses, win_ov, win_hw = sibling_winners[form_k]
            if lid == win_id:
                decision = "APPLY"
                sub_decision = "APPLY_SIBLING_UNIQUE_OVERLAP"
                senses = win_senses
                matched_hw = win_hw
                ov_toks = win_ov
                rationale = f"Ayni yazimli esyazim grubunda yalnizca bu lexeme senses[0] ile {len(win_ov)} kok-govde ortusmesi verdi; diger kardeslerde ortusme = 0."
            else:
                decision = "KEEP"
                sub_decision = "KEEP_REJECT_OTHER_SENSE_HOMONYM"
                rationale = f"Kesokov tekil maddesi ayni yazimli {win_id} homonimiyle eslestigi icin bu farkli anlamli kardese eklenmedi."

        counts[(decision, sub_decision)] += 1
        existing_kbd = " | ".join(
            str(e.get("kbd", ""))[:90] for e in (lx.get("explanations") or []) if isinstance(e, dict) and e.get("kbd")
        )
        decision_rows.append(
            {
                "lexeme_id": lid,
                "form": form,
                "pos": lx_pos,
                "g19_sub_decision": g19_sub,
                "keshokov_headword": matched_hw,
                "decision": decision,
                "sub_decision": sub_decision,
                "overlap_count": len(ov_toks),
                "overlap_tokens": ",".join(sorted(ov_toks)),
                "sense_count": len(senses),
                "first_sense": senses[0][:140] if senses else "",
                "rationale": rationale,
            }
        )
        if decision == "APPLY":
            apply_queue.append((lid, sub_decision, matched_hw, senses, len(ov_toks), ",".join(sorted(ov_toks)), existing_kbd))

    with DECISION_CSV.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(decision_rows[0].keys()))
        w.writeheader()
        w.writerows(decision_rows)

    with PREVIEW_TSV.open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, delimiter="\t")
        w.writerow(["lexeme_id", "form", "pos", "sub_decision", "ov_cnt", "ov_tokens", "tr", "ru", "existing_kbd", "added_senses"])
        for lid, sdec, mhw, senses, ov_c, ov_t, ex_kbd in apply_queue:
            lx = lex_by_id[lid]
            w.writerow(
                [
                    lid,
                    lx.get("form", ""),
                    lx.get("pos", ""),
                    sdec,
                    ov_c,
                    ov_t,
                    (lx.get("translations") or {}).get("tr", "")[:45],
                    (lx.get("translations") or {}).get("ru", "")[:45],
                    ex_kbd[:110],
                    " || ".join(senses)[:220],
                ]
            )

    added_exps = 0
    backup_file = None
    if APPLY and apply_queue:
        BACKUP_ROOT.mkdir(parents=True, exist_ok=True)
        stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        backup_file = BACKUP_ROOT / f"lexemes_pre_kesh003_{stamp}.json"
        shutil.copy2(LEX_PATH, backup_file)

        for lid, _, _, senses, _, _, _ in apply_queue:
            lx = lex_by_id[lid]
            exps = lx.get("explanations")
            if not isinstance(exps, list):
                exps = []
                lx["explanations"] = exps
            existing_norms = {norm_cmp(e.get("kbd", "")) for e in exps if isinstance(e, dict)}
            next_n = max(
                [e.get("n", 0) for e in exps if isinstance(e, dict) and isinstance(e.get("n"), int)],
                default=0,
            ) + 1
            for s in senses:
                if norm_cmp(s) in existing_norms:
                    continue
                exps.append({"n": next_n, "kbd": s, "source": KAYNAK_ETIKET})
                existing_norms.add(norm_cmp(s))
                next_n += 1
                added_exps += 1
            srcs = lx.get("sources")
            if srcs is None:
                lx["sources"] = [KAYNAK_ETIKET]
            elif isinstance(srcs, list) and not any("ALMATUS_KESHOKOV" in str(x) for x in srcs):
                srcs.append(KAYNAK_ETIKET)

        tmp = LEX_PATH.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(lexemes, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        tmp.replace(LEX_PATH)

    summary = {
        "mode": "APPLY" if APPLY else "DRY_RUN",
        "totalReviewed": len(rev_rows),
        "applyLexemes": len(apply_queue),
        "applySensesPlanned": sum(len(x[3]) for x in apply_queue),
        "addedExplanations": added_exps,
        "keepCount": sum(v for (d, _), v in counts.items() if d == "KEEP"),
        "reviewCount": sum(v for (d, _), v in counts.items() if d == "REVIEW"),
        "breakdown": {f"{d}:{sd}": c for (d, sd), c in sorted(counts.items())},
        "backupFile": str(backup_file.relative_to(BASE)).replace("\\", "/") if backup_file else None,
    }
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
