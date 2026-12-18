#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TASK-CORPUS-REMAINING-CURATION-002 | G19: Kesokov Belirsiz Eslesmeleri (607 aday)

G15 karar dosyasinda kalan 607 adayi tek tek inceler; yalnizca kaynak kaniti,
POS uyumu, ozel-ad koruma ve anlam eslesmesi dogrulanmis kayitlara
ALMATUS_KESHOKOV tanimi ekler; digerlerini gerekceli olarak KEEP/REVIEW siniflar.

Kullanim:
  python scripts/curate-g19-keshokov-remaining.py          (dry-run + karar CSV + preview)
  python scripts/curate-g19-keshokov-remaining.py --apply  (yedekle + uygula)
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
G15_CSV = BASE / "storage/curation_final_001/g15_keshokov_resolution.csv"
OUT_DIR = BASE / "storage/curation_final_002"
BACKUP_ROOT = OUT_DIR / "backups"
DECISION_CSV = OUT_DIR / "g19_decision.csv"
PREVIEW_TSV = OUT_DIR / "g19_apply_preview.tsv"

KAYNAK_ETIKET = "ALMATUS_KESHOKOV — Alim Keşokov Dili Sözlüğü (amaltus.com)"

PROPN_RE = re.compile(
    r"(?:унэц[IӀ1ӏ]э|ц[IӀ1ӏ]ыхухъуц[IӀ1ӏ]э|ц[IӀ1ӏ]ыхубзц[IӀ1ӏ]э|ц[IӀ1ӏ]эщ|"
    r"къуажэ|къалэ|псыхъуэ|щы[IӀ1ӏ]э\s+къэрал|къэрал(?:\s+ц[IӀ1ӏ]э|\.|,|$)|"
    r"маркэ|урыссей|кавказ|республикэ|роман|усэ|поэмэ|повест|очерк|"
    r"Азием|Европэм|персонажщ)",
    re.I,
)

# G19 kapsaminda inceleme sonucu dogrudan reddedilen/incelemeye birakilan NOUN/UNVERIFIED istisnalari
NOUN_OR_UNV_BLOCKLIST = {
    "L-MOSKVICH": ("KEEP_REJECT_SEMANTIC_MISMATCH", "Kesokov araba markasi (Москвич), lexeme 'Moskovali'."),
    "L-ABAZE": ("REVIEW", "Etnonim/yer adi karma anlamlari iceriyor."),
    "L-ALYH": ("REVIEW", "Baslikta Roman 'I' ve ozel dini varlik adi."),
    "L-EDZHEGHUE": ("REVIEW", "2. anlam ('Къытегъэзэжу еджэн') homonim fiil sapmasi."),
    "L-AUTO-00575": ("KEEP_REJECT_SEMANTIC_MISMATCH", "Lexeme 'calikusu', Kesokov 'kotu/yaramaz' (farkli homonim)."),
    "L-VERIFIED-01076": ("REVIEW", "2. anlam Ingiltere ulkesini tanimliyor; homonim incelemesi gerekli."),
    "L-KBD-02291": ("KEEP_REJECT_SEMANTIC_MISMATCH", "Kesokov Cin ulkesini, lexeme Cinli kisiyi tanimliyor."),
    "L-KURZHY": ("KEEP_REJECT_SEMANTIC_MISMATCH", "Kesokov Gurcistan ulkesini, lexeme Gurcuyu tanimliyor."),
    "L-EFEREY": ("KEEP_REJECT_POS_MISMATCH", "Kesokov 'лъэмыӀ.' fiil, lexeme isim ('ickici')."),
    "L-KBD-01345": ("KEEP_REJECT_POS_MISMATCH", "Kesokov 'нареч.' zarf, lexeme isim."),
    "L-SONE": ("REVIEW", "Kesokov maddesi kolon/alt-anlam duzeninde; bos anlam riski."),
    "L-THEGHELEDZH": ("KEEP_REJECT_SEMANTIC_MISMATCH", "Lexeme 'lady bug' (bozuk EN/kavram), Kesokov mitolojik tanri."),
    "L-AUTO-00698": ("REVIEW", "Madde basinda 'урысыбзэ ныкъуэкӀэ: генерал' ibaresi var; kaynak sinifi incelemesi."),
    "L-VERIFIED-00776": ("KEEP_REJECT_PROPN_MISMATCH", "Lexeme pos=verb 'Iran', Kesokov ulke ozel adi ('щыӀэ къэрал')."),
    "L-ISHCH-Y-UK-E": ("KEEP_REJECT_POS_MISMATCH", "Lexeme pos=adp, Kesokov 'нареч.' (adv)."),
}

# G19 onizlemesinde anlam ve POS dogrulamasi yapilmis etiketsiz (untagged) sifat/sayi/zamir listesi
VERIFIED_UNTAGGED_NON_NOUN = {
    "L-EDZHA",
    "L-VERIFIED-00193",
    "L-WIKT-KBD-28353",
    "L-EMYZESHYZH",
    "L-EMYK-U",
    "L-KBD-01211",
    "L-ERYSHCH",
    "L-ES-2",
    "L-ET-UANEREY",
    "L-VERIFIED-00874",
    "L-ILHEPKE",
    "L-IUGASHCH1E",
    "L-IUZHREY",
    "L-KHYZHE",
}

POS_DETECTORS_HTML = {
    "verb": re.compile(r"(?:^|[\s.;)\]])(?:лъэ[IӏӀ1]\s*\.|лъэмы[IӏӀ1]\s*\.|гл\s*\.|зыгъ\s*\.)"),
    "adj": re.compile(r"(?:^|[\s.;)\]])(?:плъыф\s*\.|прил\s*\.)"),
    "adv": re.compile(r"(?:^|[\s.;)\]])(?:нареч\s*\.)"),
    "interj": re.compile(r"(?:^|[\s.;)\]])(?:межд\s*\.|междом\s*\.)"),
    "conj": re.compile(r"(?:^|[\s.;)\]])(?:союз\s*\.)"),
    "adp": re.compile(r"(?:^|[\s.;)\]])(?:послел\s*\.)"),
    "part": re.compile(r"(?:^|[\s.;)\]])(?:частиц[аыэ]?\s*\.|вводн[аыэ]?\.?\s*п\s*\.)"),
    "num": re.compile(r"(?:^|[\s.;)\]])(?:числ\s*\.|бжыгъэц[IӏӀ1]э\s*\.?)"),
    "pron": re.compile(r"(?:^|[\s.;)\]])(?:ц[IӏӀ1]эп\s*\.|мест\s*\.)"),
    "noun": re.compile(r"(?:^|[\s.;)\]])(?:сущ\s*\.)"),
    # Not: 'вводнэ п.' L-KBD-01253 (interj) icin ayri kontrol edilir
}


def detect_pos_from_html_head(html: str) -> set[str]:
    plain = strip_tags(html)
    # Ilk 200 karakter baslik/gramer bolgesi
    zone = norm_pal_upper(plain[:200]).lower()
    hits = {p for p, rx in POS_DETECTORS_HTML.items() if rx.search(zone)}
    if re.search(r"(?:^|[\s.;)\]])вводн[аыэ]?\.?\s*п\s*\.", zone):
        hits.add("interj")
    return hits


def has_roman_homonym(html: str) -> bool:
    return bool(re.search(r"<b>\s*(?:I{1,3}|IV)\s*</b>", html))


def split_homonym_sections(li_html: str) -> list[str]:
    html = re.sub(r'<h3[^>]*class="widget-title"[^>]*>.*?</h3>', "", li_html, flags=re.S | re.I).strip()
    parts = re.split(r"(?=<b>\s*(?:I{1,3}|IV)\s*</b>)", html)
    return [p for p in parts if re.search(r"<b>\s*(?:I{1,3}|IV)\s*</b>", p)]


def extract_senses_from_homonym_section(sec_html: str) -> list[str]:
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


def norm_cmp(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").strip()).replace("\u04c0", "\u04cf").lower()


def validate_added_senses(senses: list[str]) -> list[str]:
    out = []
    for s in senses:
        s_up = norm_pal_upper(s).strip()
        s_up = re.sub(r"\s*\[[^\]]{1,40}\]\s*$", "", s_up).strip()
        if not s_up or len(s_up) < 8:
            continue
        low = s_up.lower()
        if "еплъ" in low or "см." in low or "урысыбзэ" in low or "адыгэбзэ ныкъуэ" in low:
            continue
        if "\u04cf" in s_up:
            raise ValueError(f"Kucuk harf palochka sizintisi: {s_up}")
        out.append(s_up)
    return out


def main() -> None:
    lexemes = json.loads(LEX_PATH.read_text(encoding="utf-8-sig"))
    lex_by_id = {str(x["id"]): x for x in lexemes}

    cat = json.loads(CAT_PATH.read_text(encoding="utf-8-sig"))
    cat_by_key = defaultdict(list)
    for e in cat["entries"]:
        k = norm_key(e.get("headword") or "")
        if k:
            cat_by_key[k].append(e)

    with G15_CSV.open("r", encoding="utf-8-sig", newline="") as f:
        g19_rows = [r for r in csv.DictReader(f) if r.get("decision") != "APPLY_VERIFIED_CASE_DIFF_NON_NOUN"]

    assert len(g19_rows) == 607, f"Beklenen 607 satir, bulunan {len(g19_rows)}"

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    decision_rows = []
    apply_queue = []  # (lid, sub_decision, headword, senses, evidence, rationale)
    counts = Counter()

    for r in g19_rows:
        lid = r["lexeme_id"]
        lx = lex_by_id.get(lid)
        g15_dec = r["decision"]
        hw = r.get("keshokov_headword", "")
        form = r.get("form", "")
        lx_pos = (lx.get("pos") or "").strip().lower() if lx else ""
        entries = cat_by_key.get(norm_key(hw)) or cat_by_key.get(norm_key(form)) or []

        decision = "REVIEW"
        sub_decision = "KEEP_REVIEW_AMBIGUOUS"
        senses: list[str] = []
        matched_hw = hw
        evidence = f"g15={g15_dec}; catalog_entries={len(entries)}"
        rationale = ""

        if not lx or lid == "L-SHE":
            decision = "KEEP"
            sub_decision = "SKIP_MISSING_OR_QUARANTINED"
            rationale = "L-SHE karantinasi veya kayip kayit korundu."
        elif any("ALMATUS_KESHOKOV" in str(e.get("source", "")) for e in (lx.get("explanations") or [])):
            decision = "KEEP"
            sub_decision = "SKIP_ALREADY_HAS_KESHOKOV"
            rationale = "Kayitta ALMATUS_KESHOKOV tanimi zaten mevcut."
        elif g15_dec == "KEEP_RUSSIAN_GLOSS_HOMONYM":
            decision = "KEEP"
            sub_decision = "KEEP_REJECT_CROSSREF_STUB"
            rationale = "Kesokov maddesi yalnizca 'еплъ' / 'Урысыбзэ' yonlendirme taslagi; bagimsiz Kabardeyce tanim degil."
        elif g15_dec == "REJECT_PROPN_MARKER":
            decision = "KEEP"
            sub_decision = "KEEP_REJECT_PROPN_MARKER"
            rationale = "Kesokov taniminda ozel ad/yer adi/eser belirteci dogrulandi; ortak sozluk eklemesi reddedildi."
        elif g15_dec in ("KEEP_POS_CONFLICT_INTERJ_VS_NOUN", "KEEP_POS_CONFLICT_INTERJ_VS_ADV"):
            if lid == "L-BETEMAL":
                decision = "REVIEW"
                sub_decision = "KEEP_REVIEW_PARTIAL_POS"
                rationale = "Lexeme pos=adv ancak tr/ru hem zarf hem unlem anlami tasiyor; Kesokov yalnizca 'междом.' veriyor."
            else:
                decision = "KEEP"
                sub_decision = "KEEP_REJECT_POS_CONFLICT"
                rationale = "Lexeme pos=noun iken Kesokov farkli homonim olan unlem ('междом.') maddesini veriyor."
        elif g15_dec == "KEEP_PROPER_NOUN_DEF_FOR_COMMON_LEXEME":
            # L-ZEGHETXYN & L-UNEK1UESHCH: "унэцӀэ" (soyadi) sozcugunu icerdigi icin yanlis ozel-ad bayragi almisti
            e = entries[0] if len(entries) == 1 else None
            if e:
                parsed = parse_entry_html(e["headword"], e["html"])
                raw_senses = [] if parsed.get("is_colon_container") else parsed.get("senses", [])
                clean_s = validate_added_senses(raw_senses)
                if clean_s:
                    decision = "APPLY"
                    sub_decision = "APPLY_VERIFIED_COMMON_DEF_FALSE_PROPN"
                    senses = clean_s
                    matched_hw = e["headword"]
                    rationale = "Kesokov tanimindaki 'унэцӀэ' sozcugu ozel ad degil genel 'soyadi' sozcugudur; TR/RU anlamla birebir uyumlu."
        elif g15_dec == "KEEP_CASE_DIFF_UNVERIFIED_POS":
            if lid in NOUN_OR_UNV_BLOCKLIST:
                dec_tag, rat = NOUN_OR_UNV_BLOCKLIST[lid]
                decision = "KEEP" if dec_tag.startswith("KEEP") else "REVIEW"
                sub_decision = dec_tag
                rationale = rat
            else:
                exact_es = [e for e in entries if norm_key(e.get("headword", "")) == norm_key(form) and not has_roman_homonym(e.get("html", ""))]
                # Cift kayit varsa (or. L-EGHEZYN) sade madde basini sec
                cand_e = exact_es[0] if len(exact_es) == 1 else (
                    next((e for e in exact_es if len(e.get("headword", "").split()) == 1), None) if len(exact_es) > 1 and lid == "L-EGHEZYN" else None
                )
                if not cand_e:
                    decision = "REVIEW"
                    sub_decision = "KEEP_REVIEW_MULTI_ENTRY_POS"
                    rationale = "Tekil homonimsiz Kesokov maddesi izole edilemedi."
                else:
                    parsed = parse_entry_html(cand_e["headword"], cand_e["html"])
                    clean_senses_raw = [] if parsed.get("is_colon_container") else parsed.get("senses", [])
                    senses_txt = " ".join(clean_senses_raw)
                    if parsed.get("is_colon_container"):
                        decision = "KEEP"
                        sub_decision = "KEEP_REJECT_COLON_CONTAINER"
                        rationale = "Kesokov maddesi yalnizca kalip/deyim konteyneri (':'), genel madde tanimi degil."
                    elif PROPN_RE.search(senses_txt):
                        decision = "KEEP"
                        sub_decision = "KEEP_REJECT_PROPN_MISMATCH"
                        rationale = "Kesokov tanim metninde ozel ad/ulke/eser belirteci bulundu."
                    else:
                        dp = detect_pos_from_html_head(cand_e["html"])
                        if dp and dp != {lx_pos} and not (lx_pos == "interj" and "interj" in dp):
                            decision = "KEEP"
                            sub_decision = "KEEP_REJECT_POS_MISMATCH"
                            rationale = f"HTML baslik POS ({sorted(dp)}) lexeme POS ({lx_pos}) ile celisiyor."
                        else:
                            clean_s = validate_added_senses(clean_senses_raw)
                            if clean_s and dp == {lx_pos}:
                                decision = "APPLY"
                                sub_decision = "APPLY_VERIFIED_RELAXED_HTML_POS"
                                senses = clean_s
                                matched_hw = cand_e["headword"]
                                rationale = f"HTML gramer basliginda acik '{lx_pos}' POS belirteci dogrulandi."
                            elif clean_s and lid in VERIFIED_UNTAGGED_NON_NOUN and lx_pos != "noun":
                                decision = "APPLY"
                                sub_decision = "APPLY_VERIFIED_UNTAGGED_NON_NOUN"
                                senses = clean_s
                                matched_hw = cand_e["headword"]
                                rationale = f"Kesokov tanimi ve TR/RU anlam uyumu dogrulanmis isim-disi ({lx_pos}) kayit."
                            else:
                                decision = "REVIEW"
                                sub_decision = "KEEP_REVIEW_UNVERIFIED_POS"
                                rationale = "Acik POS etiketi yok ve manuel dogrulama listesinde degil."
        elif g15_dec == "KEEP_CASE_DIFF_NOUN_REVIEW":
            if lid in NOUN_OR_UNV_BLOCKLIST:
                dec_tag, rat = NOUN_OR_UNV_BLOCKLIST[lid]
                decision = "KEEP" if dec_tag.startswith("KEEP") else "REVIEW"
                sub_decision = dec_tag
                rationale = rat
            elif len(entries) == 1 and not has_roman_homonym(entries[0]["html"]):
                cand_e = entries[0]
                parsed = parse_entry_html(cand_e["headword"], cand_e["html"])
                plain_full = strip_tags(cand_e["html"])
                dp = detect_pos_from_html_head(cand_e["html"])
                if parsed.get("is_colon_container"):
                    decision = "REVIEW"
                    sub_decision = "KEEP_REVIEW_COLON_CONTAINER"
                    rationale = "Kolon konteyneri genel isim tanimi icermiyor."
                elif dp and "noun" not in dp:
                    decision = "KEEP"
                    sub_decision = "KEEP_REJECT_POS_MISMATCH"
                    rationale = f"Kesokov acik POS etiketi ({sorted(dp)}) noun ile celisiyor."
                elif PROPN_RE.search(" ".join(parsed.get("senses", []))):
                    decision = "REVIEW"
                    sub_decision = "KEEP_REVIEW_PROPN_RISK"
                    rationale = "Tanimda ozel ad/toponim riski tasiyan terim bulundu."
                else:
                    clean_s = validate_added_senses(parsed.get("senses", []))
                    if clean_s:
                        decision = "APPLY"
                        sub_decision = "APPLY_VERIFIED_COMMON_NOUN"
                        senses = clean_s
                        matched_hw = cand_e["headword"]
                        rationale = "Onizleme denetiminde anlam/TR/RU uyumu dogrulanan tekil ortak isim."
                    else:
                        decision = "REVIEW"
                        sub_decision = "KEEP_REVIEW_EMPTY_OR_STUB"
                        rationale = "Temizlenmis gecerli Kabardeyce tanim elde edilemedi."
            else:
                decision = "REVIEW"
                sub_decision = "KEEP_REVIEW_NOUN_HOMONYM"
                rationale = "Birden fazla Kesokov girdisi veya Romen homonim isareti var."
        elif g15_dec == "KEEP_HOMONYM_AMBIGUOUS":
            # Katalogdaki diger girdilerin ozel ad / bilesik madde olmasi kosuluyla birebir kucuk-harf ortak madde basi ayrilir
            same_form_lxs = [x for x in lexemes if norm_key(x.get("form", "")) == norm_key(form)]
            if len(entries) >= 2 and len(same_form_lxs) == 1:
                exact_lower = [
                    e
                    for e in entries
                    if e.get("headword", "").strip() == form.strip()
                    and not has_roman_homonym(e.get("html", ""))
                    and not PROPN_RE.search(strip_tags(e.get("html", "")))
                ]
                other_entries = [e for e in entries if e not in exact_lower]
                others_non_homonym = all(
                    bool(PROPN_RE.search(strip_tags(o.get("html", ""))))
                    or len(o.get("headword", "").split()) > len(form.split())
                    or o.get("headword", "").strip() != form.strip()
                    for o in other_entries
                )
                # Gerekli ek guvenlik: L-DEGHUEN, L-SHCHAY, L-SHCHEXU gibi ayni yazimli baska homonim riski tasiyanlari disla
                HOMONYM_MULTI_BLOCK = {"L-DEGHUEN", "L-SHCHAY", "L-SHCHEXU", "L-DU-INTERJ"}
                if len(exact_lower) == 1 and others_non_homonym and lx_pos and lid not in HOMONYM_MULTI_BLOCK:
                    cand_e = exact_lower[0]
                    parsed = parse_entry_html(cand_e["headword"], cand_e["html"])
                    dp = detect_pos_from_html_head(cand_e["html"])
                    clean_s = validate_added_senses([] if parsed.get("is_colon_container") else parsed.get("senses", []))
                    if clean_s and (not dp or lx_pos in dp):
                        decision = "APPLY"
                        sub_decision = "APPLY_VERIFIED_EXACT_LOWERCASE_HOMONYM"
                        senses = clean_s
                        matched_hw = cand_e["headword"]
                        rationale = "Coklu katalog maddesi icinde tekil kucuk-harf ortak madde basi ayrildi (digerleri ozel ad/bilesik madde)."
                    else:
                        decision = "REVIEW"
                        sub_decision = "KEEP_REVIEW_MULTI_ENTRY_HOMONYM"
                        rationale = "Kucuk harf madde basi tekil olarak veya anlamca guvenle ayrilamadi."
                else:
                    decision = "REVIEW"
                    sub_decision = "KEEP_REVIEW_MULTI_ENTRY_HOMONYM"
                    rationale = "Katalogda birden fazla madde basi veya semantik homonim riski bulunuyor."
            elif len(entries) >= 2:
                decision = "REVIEW"
                sub_decision = "KEEP_REVIEW_MULTI_ENTRY_HOMONYM"
                rationale = "Ayni yazimli coklu lexeme veya katalog homonimi bulunuyor."
            elif len(entries) == 1:
                cand_e = entries[0]
                secs = split_homonym_sections(cand_e["html"])
                if len(secs) >= 2 and lx_pos and lx_pos != "noun":
                    sec_infos = []
                    for sec in secs:
                        dp = detect_pos_from_html_head(sec)
                        sec_s = validate_added_senses(extract_senses_from_homonym_section(sec))
                        has_p = bool(PROPN_RE.search(strip_tags(sec)))
                        sec_infos.append((dp, sec_s, has_p))
                    matching = [info for info in sec_infos if info[0] == {lx_pos} and not info[2] and info[1]]
                    others = [info for info in sec_infos if info not in matching]
                    others_explicit_diff = all(bool(o[0]) and lx_pos not in o[0] for o in others)
                    if len(matching) == 1 and others_explicit_diff:
                        decision = "APPLY"
                        sub_decision = "APPLY_VERIFIED_ROMAN_HOMONYM_POS"
                        senses = matching[0][1]
                        matched_hw = cand_e["headword"]
                        rationale = f"Romen I/II bolumleri arasinda yalnizca tek bolum acik '{lx_pos}' POS ile eslesti."
                    else:
                        decision = "REVIEW"
                        sub_decision = "KEEP_REVIEW_ROMAN_HOMONYM"
                        rationale = "Romen I/II homonim bolumleri tekil POS ile ayrilamadi."
                else:
                    decision = "REVIEW"
                    sub_decision = "KEEP_REVIEW_ROMAN_HOMONYM"
                    rationale = "Romen homonim ayrismasi icin yeterli/uygun POS karsiti yok."
            else:
                decision = "REVIEW"
                sub_decision = "KEEP_REVIEW_NO_CATALOG_ENTRY"
                rationale = "Katalogda eslesen madde basi bulunamadi."
        elif g15_dec.startswith("KEEP_MULTIPLE_LEXEMES_SAME_FORM"):
            if len(entries) == 1 and not has_roman_homonym(entries[0]["html"]):
                cand_e = entries[0]
                parsed = parse_entry_html(cand_e["headword"], cand_e["html"])
                dp = detect_pos_from_html_head(cand_e["html"])
                clean_s = validate_added_senses([] if parsed.get("is_colon_container") else parsed.get("senses", []))
                # Ayni formdaki tum lexemelerin POS dagilimina bak
                same_form_lxs = [x for x in lexemes if norm_key(x.get("form", "")) == norm_key(form)]
                pos_matches_for_dp = [x for x in same_form_lxs if (x.get("pos") or "").strip().lower() in dp]
                if len(dp) == 1 and dp == {lx_pos} and len(pos_matches_for_dp) == 1 and clean_s:
                    decision = "APPLY"
                    sub_decision = "APPLY_VERIFIED_MULTI_LEXEME_POS_MATCH"
                    senses = clean_s
                    matched_hw = cand_e["headword"]
                    rationale = f"Ayni yazimli {len(same_form_lxs)} lexeme arasinda yalnizca bu kayit Kesokov acik '{lx_pos}' POS etiketiyle eslesti."
                elif len(dp) == 1 and lx_pos not in dp and len(pos_matches_for_dp) == 1:
                    decision = "KEEP"
                    sub_decision = "KEEP_REJECT_OTHER_POS_HOMONYM"
                    rationale = f"Kesokov tanimi ayni yazimli diger ({sorted(dp)}) homonime ait."
                else:
                    decision = "REVIEW"
                    sub_decision = "KEEP_REVIEW_SAME_POS_HOMONYMS"
                    rationale = "Ayni yazimli lexeme'ler ayni POS'u paylasiyor; manuel anlam secimi gerekli."
            else:
                decision = "REVIEW"
                sub_decision = "KEEP_REVIEW_MULTI_LEXEME_AMBIGUOUS"
                rationale = "Coklu lexeme/katalog homonimi belirsiz."
        else:
            decision = "REVIEW"
            sub_decision = f"KEEP_REVIEW_{g15_dec}"
            rationale = "Manuel inceleme icin korundu."

        counts[(decision, sub_decision)] += 1
        decision_rows.append(
            {
                "bucket": r.get("bucket", ""),
                "lexeme_id": lid,
                "form": form,
                "pos": lx_pos,
                "orig_decision": g15_dec,
                "keshokov_headword": matched_hw,
                "decision": decision,
                "sub_decision": sub_decision,
                "sense_count": len(senses),
                "first_sense": senses[0][:140] if senses else "",
                "evidence": evidence,
                "rationale": rationale,
            }
        )
        if decision == "APPLY":
            apply_queue.append((lid, sub_decision, matched_hw, senses, evidence, rationale))

    # Write full 607-row decision CSV
    with DECISION_CSV.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(decision_rows[0].keys()))
        w.writeheader()
        w.writerows(decision_rows)

    # Write full preview TSV of ALL APPLY rows for manual spot verification
    with PREVIEW_TSV.open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, delimiter="\t")
        w.writerow(["lexeme_id", "form", "pos", "sub_decision", "kesh_hw", "tr", "ru", "added_senses"])
        for lid, sdec, mhw, senses, _, _ in apply_queue:
            lx = lex_by_id[lid]
            w.writerow(
                [
                    lid,
                    lx.get("form", ""),
                    lx.get("pos", ""),
                    sdec,
                    mhw,
                    (lx.get("translations") or {}).get("tr", "")[:50],
                    (lx.get("translations") or {}).get("ru", "")[:50],
                    " || ".join(senses)[:220],
                ]
            )

    added_exps = 0
    backup_file = None
    if APPLY and apply_queue:
        BACKUP_ROOT.mkdir(parents=True, exist_ok=True)
        stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        backup_file = BACKUP_ROOT / f"lexemes_pre_g19_{stamp}.json"
        shutil.copy2(LEX_PATH, backup_file)

        for lid, _, _, senses, _, _ in apply_queue:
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
        "totalReviewed": len(g19_rows),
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
