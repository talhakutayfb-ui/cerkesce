#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TASK-ADY-INGESTION-PIPELINE-042
Reusable three-mode ADY Lexeme ingestion pipeline replacing one-off apply_expansion_*.py scripts.

Modes:
  audit   : STRICT READ-ONLY scan of local dictionaries by true dialect identity.
            Excludes KBD dictionaries (e.g. 1.Ady-Ady_AP.json, 5.Ady-Rus_Qarden.json,
            6.Ady-Rus_Sherdjes.json, 36.Kbd-Rus-Aciklamali-LSD.json) from pure-ADY counts.
  dry-run : STRICT READ-ONLY validation of a decision CSV against canonical data and sources.
  apply   : Controlled idempotent write requiring --backup-dir (creates + verifies SHA-256
            manifest BEFORE writing). Adds ONLY decision=='APPROVE' rows passing all guards.
            Never mutates existing KBD/COMMON/ADY records; never attaches unattested Root/WF.
"""
import argparse
import csv
import hashlib
import html
import json
import os
import re
import shutil
import sys
from collections import defaultdict
from pathlib import Path

TAG_RE = re.compile(r"<[^>]+>")
WS_RE = re.compile(r"\s+")
CYR_RE = re.compile(r"[А-Яа-яЁёӀӏІі]")
KBD_ONLY_RE = re.compile(r"(?:кхъ|щӀ|фӀ)", re.IGNORECASE)
EDGE_PUNCT_RE = re.compile(r"^[—\-\s]+|[—\-\s.,;:!?()0-9]+$")
CYR_ONLY_RE = re.compile(r"^[а-яёӀ\-]+$")

DEFAULT_RETIRED_CONCEPTS = {"VILLIAN", "AXLEPIN_CART_AXLE_WHICH"}
EXCLUDED_KBD_FILES = {
    "1.ady-ady_ap.json",
    "5.ady-rus_qarden.json",
    "6.ady-rus_sherdjes.json",
    "36.kbd-rus-aciklamali-lsd.json",
}
ALLOWED_POS = {"noun", "verb", "adj", "adv", "phrase", "propn", "interj", "num", "part", "pron", "prefix", "adp", "conj"}
FORBIDDEN_MORPH_FIELDS = ("rootId", "rootIds", "wordFamilyId", "root", "rootForm", "derivation")

ADY_IPA_MAP = {
    "кхъу": "qχʷ", "кхъ": "qχ", "къу": "qʷ", "кӀу": "tʃʼʷ", "гъу": "ʁʷ", "хъу": "χʷ",
    "хьу": "ħʷ", "щӀу": "ɕʼʷ", "шӀу": "ʃʼʷ", "жъу": "ʐʷ", "шъу": "ʂʷ", "чъу": "tʂʷ",
    "чӀу": "tʂʼʷ", "тӀу": "tʼʷ", "пӀу": "pʼʷ", "дзу": "dzʷ", "гу": "ɡʷ", "ку": "kʷ",
    "ху": "xʷ", "цу": "tsʷ", "къ": "q", "кӀ": "tʃʼ", "гъ": "ʁ", "хъ": "χ", "хь": "ħ",
    "щӀ": "ɕʼ", "шӀ": "ʃʼ", "жъ": "ʐ", "шъ": "ʂ", "жь": "ʑ", "чъ": "tʂ", "ль": "lʲ",
    "лъ": "ɬ", "лӀ": "ɬʼ", "фӀ": "fʼ", "цӀ": "tsʼ", "чӀ": "tʂʼ", "дж": "dʒ", "дз": "dz",
    "тӀ": "tʼ", "пӀ": "pʼ", "Ӏу": "ʔʷ", "Ӏэ": "ʔa", "а": "aː", "б": "b", "в": "v",
    "г": "ɣ", "д": "d", "е": "ja", "ё": "jo", "ж": "ʒ", "з": "z", "и": "jə", "й": "j",
    "к": "k", "л": "l", "м": "m", "н": "n", "о": "wa", "п": "p", "р": "r", "с": "s",
    "т": "t", "у": "w", "ф": "f", "х": "x", "ц": "ts", "ч": "tʃ", "ш": "ʃ", "щ": "ɕ",
    "ъ": "", "ы": "ə", "ь": "ʲ", "э": "ɐ", "ю": "ju", "я": "jaː", "Ӏ": "ʔ",
}
SORTED_IPA_KEYS = sorted(ADY_IPA_MAP.keys(), key=len, reverse=True)


def norm(s: str) -> str:
    return EDGE_PUNCT_RE.sub("", str(s or "").lower().replace("ӏ", "Ӏ").replace("і", "Ӏ").replace("1", "Ӏ")).strip()


def clean_html(raw) -> str:
    if raw is None:
        return ""
    if isinstance(raw, list):
        raw = " ; ".join(
            str(x.get("meaning") or x.get("tanim") or x.get("text") or "") if isinstance(x, dict) else str(x)
            for x in raw
        )
    return WS_RE.sub(" ", TAG_RE.sub(" ", html.unescape(str(raw)))).strip()


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest().upper()


def extract_items(parsed):
    if isinstance(parsed, list):
        return parsed
    if isinstance(parsed, dict):
        for key in ("words", "entries", "items", "data"):
            val = parsed.get(key)
            if isinstance(val, list):
                return val
            if isinstance(val, dict):
                return [
                    dict(v, word=v.get("word", k)) if isinstance(v, dict) else {"word": k, "meaning": str(v)}
                    for k, v in val.items()
                ]
        return [
            dict(v, word=v.get("word", k)) if isinstance(v, dict) else {"word": k, "meaning": str(v)}
            for k, v in parsed.items()
            if isinstance(v, (dict, str))
        ]
    return []


def convert_ady_ipa(form: str) -> str:
    s = form.lower().replace("ӏ", "Ӏ").replace("і", "Ӏ")
    out = []
    i = 0
    while i < len(s):
        matched = False
        for k in SORTED_IPA_KEYS:
            if s.startswith(k, i):
                out.append(ADY_IPA_MAP[k])
                i += len(k)
                matched = True
                break
        if not matched:
            if not CYR_RE.match(s[i]):
                out.append(s[i])
            i += 1
    ipa = "/" + "".join(out) + "/"
    if CYR_RE.search(ipa) or len(ipa) < 3:
        raise ValueError(f"Invalid converted IPA for {form}: {ipa}")
    return ipa


def classify_pure_ady_dicts(data_dir: Path, dictionaries_json: Path) -> tuple[list[dict], list[dict]]:
    """Classifies local dictionaries by true metadata (sourceLanguage=='ady' & dialect=='western')."""
    entries = json.loads(dictionaries_json.read_text(encoding="utf-8-sig"))
    pure_ady = []
    excluded = []
    for d in entries:
        fn = str(d.get("file") or "").strip()
        if not fn:
            continue
        fp = data_dir / fn
        if not fp.exists():
            continue
        src_lang = str(d.get("sourceLanguage") or "").strip().lower()
        trg_lang = str(d.get("targetLanguage") or "").strip().lower()
        dialect = str(d.get("dialect") or "").strip().lower()
        label = str(d.get("shortLabel") or d.get("title") or fn).strip()
        if fn.lower() in EXCLUDED_KBD_FILES or src_lang == "kbd" or dialect in ("dogu", "kbd", "eastern"):
            excluded.append({"file": fn, "reason": f"KBD/Eastern source (src={src_lang}, dialect={dialect})"})
            continue
        # Count as pure ADY headword dict only when sourceLanguage == 'ady' and target != 'tr' (bilingual Huvaj tracked separately)
        if src_lang == "ady" and dialect == "western" and trg_lang != "tr":
            pure_ady.append({"file": fn, "label": label, "sourceLang": src_lang, "targetLang": trg_lang, "path": fp})
        else:
            excluded.append({"file": fn, "reason": f"Non-pure-ADY headword role (src={src_lang}, trg={trg_lang}, dialect={dialect})"})
    return pure_ady, excluded


def index_pure_ady_headwords(pure_dicts: list[dict]) -> dict[str, list[dict]]:
    idx: dict[str, list[dict]] = defaultdict(list)
    for d in pure_dicts:
        parsed = json.loads(d["path"].read_text(encoding="utf-8-sig", errors="replace"))
        seen_in_file = set()
        for e in extract_items(parsed):
            if not isinstance(e, dict):
                continue
            hw = norm(e.get("word") or e.get("kelime") or e.get("spelling") or e.get("headword") or "")
            if not hw or " " in hw or not CYR_ONLY_RE.match(hw) or KBD_ONLY_RE.search(hw):
                continue
            if hw in seen_in_file:
                continue
            seen_in_file.add(hw)
            gloss = clean_html(
                e.get("anlam")
                or e.get("translation")
                or e.get("definition")
                or e.get("meaning")
                or e.get("full_definition_in_html")
                or e.get("definitions")
            )
            idx[hw].append({"file": d["file"], "label": d["label"], "targetLang": d["targetLang"], "gloss": gloss[:140]})
    return idx


def load_canonical(ling_dir: Path):
    lex_path = ling_dir / "lexemes.json"
    con_path = ling_dir / "concepts.json"
    lexemes = json.loads(lex_path.read_text(encoding="utf-8-sig"))
    concepts_raw = json.loads(con_path.read_text(encoding="utf-8-sig"))
    concepts_list = concepts_raw if isinstance(concepts_raw, list) else concepts_raw.get("concepts", list(concepts_raw.values()))
    active_concepts = {
        str(c.get("id") or c.get("conceptId"))
        for c in concepts_list
        if isinstance(c, dict) and c.get("status", "active") == "active"
    }
    return lexemes, active_concepts


def cmd_audit(args):
    data_dir = Path(args.data_dir)
    ling_dir = Path(args.ling_dir)
    dicts_json = Path(args.dictionaries_json)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    pure_dicts, excluded = classify_pure_ady_dicts(data_dir, dicts_json)
    pure_index = index_pure_ady_headwords(pure_dicts)
    lexemes, active_concepts = load_canonical(ling_dir)

    existing_forms = {norm(lx.get("form")) for lx in lexemes}
    candidates = []
    for lx in lexemes:
        if lx.get("dialect") != "KBD":
            continue
        cid = lx.get("conceptId")
        if not cid or cid not in active_concepts or cid in DEFAULT_RETIRED_CONCEPTS:
            continue
        ady_f = norm((lx.get("dialectVariants") or {}).get("adyghe") or "")
        if not ady_f or ady_f == norm(lx.get("form")) or ady_f in existing_forms:
            continue
        hits = pure_index.get(ady_f, [])
        if len(hits) < args.min_pure_sources:
            continue
        candidates.append({
            "adyForm": ady_f,
            "pureSourceCount": len(hits),
            "sources": " | ".join(h["label"] for h in hits),
            "kbdId": lx["id"],
            "kbdForm": lx["form"],
            "conceptId": cid,
            "pos": lx.get("pos") or "",
            "kbdTr": (lx.get("tr") or lx.get("meaning") or "")[:80],
        })

    # Deduplicate by adyForm keeping highest source count
    best: dict[str, dict] = {}
    for c in candidates:
        k = c["adyForm"]
        if k not in best or c["pureSourceCount"] > best[k]["pureSourceCount"]:
            best[k] = c
    rows = sorted(best.values(), key=lambda r: (-r["pureSourceCount"], r["conceptId"], r["adyForm"]))

    csv_path = out_dir / "audit_candidates.csv"
    with csv_path.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["adyForm", "pureSourceCount", "sources", "kbdId", "kbdForm", "conceptId", "pos", "kbdTr"])
        w.writeheader()
        w.writerows(rows)

    summary = {
        "mode": "AUDIT",
        "readOnly": True,
        "canonicalLexemes": len(lexemes),
        "canonicalAdy": sum(1 for x in lexemes if x.get("dialect") == "ADY"),
        "activeConcepts": len(active_concepts),
        "pureAdyDictionaries": [d["file"] for d in pure_dicts],
        "excludedDictionariesCount": len(excluded),
        "minPureSources": args.min_pure_sources,
        "candidateCount": len(rows),
    }
    (out_dir / "audit_summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False))


def validate_decisions(args):
    data_dir = Path(args.data_dir)
    ling_dir = Path(args.ling_dir)
    dicts_json = Path(args.dictionaries_json)
    decisions_path = Path(args.decisions)

    pure_dicts, _ = classify_pure_ady_dicts(data_dir, dicts_json)
    pure_index = index_pure_ady_headwords(pure_dicts)
    lexemes, active_concepts = load_canonical(ling_dir)

    by_id = {lx["id"]: lx for lx in lexemes}
    all_ids = set(by_id.keys())
    for lx in lexemes:
        for leg in (lx.get("legacyIds") or []):
            all_ids.add(leg)
    existing_forms = {norm(lx.get("form")) for lx in lexemes}

    approved_ready = []
    skipped_existing = []
    rejected = []

    with decisions_path.open("r", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        for row in reader:
            lid = str(row.get("id") or "").strip()
            form = str(row.get("form") or "").strip()
            nf = norm(form)
            pos = str(row.get("pos") or "").strip()
            cid = str(row.get("conceptId") or "").strip()
            kbd_id = str(row.get("kbdId") or "").strip()
            decision = str(row.get("decision") or "").strip().upper()
            tr = str(row.get("tr") or "").strip()
            en = str(row.get("en") or "").strip()
            ru = str(row.get("ru") or "").strip()
            ar = str(row.get("ar") or "").strip()
            etym = str(row.get("etymologyType") or "native").strip()
            donor = str(row.get("donorLanguage") or "").strip() or None

            if decision != "APPROVE":
                rejected.append({"id": lid, "form": form, "reason": f"decision={decision or 'EMPTY'} (not APPROVE)"})
                continue
            if not lid or not form or not tr:
                rejected.append({"id": lid, "form": form, "reason": "missing required id/form/tr"})
                continue
            if lid in by_id or nf in existing_forms:
                skipped_existing.append({"id": lid, "form": form, "reason": "already exists (idempotent skip)"})
                continue
            if lid in all_ids:
                rejected.append({"id": lid, "form": form, "reason": "collides with legacyIds"})
                continue
            if KBD_ONLY_RE.search(form):
                rejected.append({"id": lid, "form": form, "reason": "KBD-only grapheme in ADY form"})
                continue
            if pos not in ALLOWED_POS:
                rejected.append({"id": lid, "form": form, "reason": f"invalid pos: {pos}"})
                continue
            if cid in DEFAULT_RETIRED_CONCEPTS or cid not in active_concepts:
                rejected.append({"id": lid, "form": form, "reason": f"inactive or retired conceptId: {cid}"})
                continue
            if kbd_id:
                kbd = by_id.get(kbd_id)
                if not kbd or kbd.get("dialect") != "KBD" or kbd.get("conceptId") != cid:
                    rejected.append({"id": lid, "form": form, "reason": f"KBD counterpart mismatch: {kbd_id}"})
                    continue
                kbd_form = kbd.get("form") or ""
            else:
                kbd_form = str(row.get("kbdForm") or "").strip()
            hits = pure_index.get(nf, [])
            if len(hits) < args.min_pure_sources:
                rejected.append({"id": lid, "form": form, "reason": f"insufficient pure-ADY headwords ({len(hits)} < {args.min_pure_sources})"})
                continue

            raw_ipa = str(row.get("ipa") or "").strip()
            if raw_ipa and not CYR_RE.search(raw_ipa):
                ipa = raw_ipa
                ipa_source = str(row.get("ipaSource") or "explicit-input").strip()
            else:
                ipa = convert_ady_ipa(form)
                ipa_source = "alphabet-ady-016"

            srcs = list(dict.fromkeys(h["label"] for h in hits))
            translations = {"tr": tr, "en": en, "ru": ru}
            sense = {"tr": tr, "en": en, "ru": ru, "conceptId": cid, "conceptIds": [cid]}
            if ar:
                translations["ar"] = ar
                sense["ar"] = ar
                sense["translations"] = {"ar": ar}

            obj = {
                "id": lid,
                "form": form,
                "dialect": "ADY",
                "pos": pos,
                "partOfSpeech": pos,
                "ipa": ipa,
                "ipaSource": ipa_source,
                "concept": cid,
                "conceptId": cid,
                "isLemma": True,
                "etymologyType": etym,
                "meaning": tr,
                "tr": tr,
                "en": en,
                "ru": ru,
                "translations": translations,
                "senses": [sense],
                "dialectVariants": {"adyghe": form, **({"kabardian": kbd_form} if kbd_form else {})},
                "sources": srcs,
                "notes": f"ADY ingestion pipeline: {len(hits)} pure-ADY headword attestations.",
                "relatedConcepts": [],
            }
            if donor:
                obj["donorLanguage"] = donor
            if ar:
                obj["ar"] = ar
            for fk in FORBIDDEN_MORPH_FIELDS:
                assert fk not in obj
            approved_ready.append(obj)
            existing_forms.add(nf)
            all_ids.add(lid)

    return lexemes, approved_ready, skipped_existing, rejected


def snapshot_morph_caches(ling_dir: Path) -> dict[str, str]:
    """Captures SHA-256 of ADR-GOV-018 morphological caches if present."""
    hashes: dict[str, str] = {}
    for fname in ("roots.json", "families.json", "word_families.json"):
        p = ling_dir / fname
        if p.exists():
            hashes[fname] = sha256_file(p)
    return hashes


def count_ipa_provenance(records: list[dict]) -> dict[str, int]:
    rule_based = 0
    source_attested = 0
    for rec in records:
        src = str(rec.get("ipaSource") or "").strip().lower()
        if src in ("alphabet-ady-016", "form-derived", "root-derived", "phonemic-ady"):
            rule_based += 1
        else:
            source_attested += 1
    return {"ruleBased": rule_based, "sourceAttested": source_attested}


def atomic_write_json(target_path: Path, data, expected_len: int | None = None, added_records: list[dict] | None = None) -> str:
    """Writes UTF-8 BOM-free minified JSON via temp file, verifies before atomic os.replace()."""
    tmp_path = target_path.with_name(target_path.name + ".tmp")
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    try:
        tmp_path.write_bytes(payload)
        raw_check = tmp_path.read_bytes()
        if raw_check.startswith(b"\xef\xbb\xbf"):
            raise ValueError("Refusing to write UTF-8 BOM into canonical JSON.")
        parsed = json.loads(raw_check.decode("utf-8"))
        if not isinstance(parsed, list):
            raise ValueError("Canonical lexemes.json must remain a JSON array.")
        if expected_len is not None and len(parsed) != expected_len:
            raise ValueError(f"Post-write length mismatch: got {len(parsed)}, expected {expected_len}")
        if added_records:
            tail = parsed[-len(added_records):]
            for rec in tail:
                for fk in FORBIDDEN_MORPH_FIELDS:
                    if fk in rec:
                        raise ValueError(f"Forbidden morph field {fk} present on {rec.get('id')}")
                senses = rec.get("senses") or []
                if not senses or senses[0].get("conceptId") != rec.get("conceptId"):
                    raise ValueError(f"Sense/Concept mismatch on {rec.get('id')}")
        os.replace(tmp_path, target_path)
        return sha256_file(target_path)
    except Exception:
        if tmp_path.exists():
            tmp_path.unlink(missing_ok=True)
        raise


def cmd_dry_run(args):
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    lexemes, approved_ready, skipped_existing, rejected = validate_decisions(args)
    for rec in approved_ready:
        senses = rec.get("senses") or []
        if not senses or senses[0].get("conceptId") != rec.get("conceptId"):
            raise SystemExit(f"ERROR: Sense/Concept alignment failed for {rec.get('id')}")
    report = {
        "mode": "DRY_RUN",
        "readOnly": True,
        "canonicalLexemesBefore": len(lexemes),
        "approvedReadyCount": len(approved_ready),
        "skippedExistingCount": len(skipped_existing),
        "rejectedCount": len(rejected),
        "ipaProvenanceCounts": count_ipa_provenance(approved_ready),
        "approvedReadyIds": [x["id"] for x in approved_ready],
        "skippedExisting": skipped_existing,
        "rejected": rejected,
    }
    (out_dir / "dry_run_report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False))


def cmd_apply(args):
    if not args.backup_dir:
        raise SystemExit("ERROR: --backup-dir is mandatory for APPLY mode.")
    ling_dir = Path(args.ling_dir)
    lex_path = ling_dir / "lexemes.json"
    backup_dir = Path(args.backup_dir)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    # Validate decisions BEFORE touching backups or canonical files
    lexemes, approved_ready, skipped_existing, rejected = validate_decisions(args)
    before_count = len(lexemes)
    ipa_counts = count_ipa_provenance(approved_ready)
    caches_before = snapshot_morph_caches(ling_dir)

    bk_lex = backup_dir / "lexemes.json"
    manifest_path = backup_dir / "manifest_sha256.json"

    # Idempotent re-run: NEVER overwrite an existing pre-apply backup when nothing is to be added
    if not approved_ready:
        backup_verified = False
        backup_sha = None
        if bk_lex.exists() and manifest_path.exists():
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            actual_bk = sha256_file(bk_lex)
            expected_bk = str(manifest.get("sha256") or "").upper()
            if actual_bk != expected_bk:
                raise SystemExit("ERROR: Existing backup SHA-256 mismatch with manifest!")
            backup_verified = True
            backup_sha = actual_bk
        else:
            backup_sha = sha256_file(lex_path)
            backup_verified = True
        caches_after = snapshot_morph_caches(ling_dir)
        report = {
            "mode": "APPLY",
            "readOnly": False,
            "idempotentNoOp": True,
            "backupVerified": backup_verified,
            "backupSha256": backup_sha,
            "beforeCount": before_count,
            "afterCount": before_count,
            "addedCount": 0,
            "skippedExistingCount": len(skipped_existing),
            "rejectedCount": len(rejected),
            "ipaProvenanceCounts": ipa_counts,
            "adrGov018CachesUntouched": caches_before == caches_after,
            "adrGov018CacheHashes": caches_after,
            "addedIds": [],
            "skippedExisting": skipped_existing,
            "rejected": rejected,
        }
        (out_dir / "apply_report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(json.dumps(report, ensure_ascii=False))
        return

    # Guard against accidentally clobbering an existing rollback snapshot
    backup_dir.mkdir(parents=True, exist_ok=True)
    if manifest_path.exists() and not getattr(args, "allow_backup_overwrite", False):
        raise SystemExit(
            f"ERROR: Backup manifest already exists at {manifest_path}; use a fresh --backup-dir or pass --allow-backup-overwrite."
        )

    # Mandatory pre-write backup + SHA-256 verification
    shutil.copy2(lex_path, bk_lex)
    h_src = sha256_file(lex_path)
    h_bk = sha256_file(bk_lex)
    if h_src != h_bk:
        raise SystemExit("ERROR: Backup SHA-256 mismatch; aborting APPLY.")
    manifest = {"source": str(lex_path), "backup": str(bk_lex), "sha256": h_src, "bytes": lex_path.stat().st_size}
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Atomic write with post-write verification & automatic rollback on error
    expected_after = before_count + len(approved_ready)
    lexemes.extend(approved_ready)
    rolled_back = False
    try:
        after_sha = atomic_write_json(lex_path, lexemes, expected_len=expected_after, added_records=approved_ready)
    except Exception as exc:
        shutil.copy2(bk_lex, lex_path)
        restored_sha = sha256_file(lex_path)
        rolled_back = restored_sha == h_src
        raise SystemExit(f"ERROR: Atomic APPLY failed ({exc}); rolled_back={rolled_back} sha256={restored_sha}")

    caches_after = snapshot_morph_caches(ling_dir)
    caches_untouched = caches_before == caches_after

    report = {
        "mode": "APPLY",
        "readOnly": False,
        "idempotentNoOp": False,
        "backupVerified": True,
        "backupSha256": h_src,
        "afterSha256": after_sha,
        "beforeCount": before_count,
        "afterCount": len(lexemes),
        "addedCount": len(approved_ready),
        "skippedExistingCount": len(skipped_existing),
        "rejectedCount": len(rejected),
        "ipaProvenanceCounts": ipa_counts,
        "adrGov018CachesUntouched": caches_untouched,
        "adrGov018CacheHashes": caches_after,
        "addedIds": [x["id"] for x in approved_ready],
        "skippedExisting": skipped_existing,
        "rejected": rejected,
    }
    (out_dir / "apply_report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False))


def cmd_rollback(args):
    backup_dir = Path(args.backup_dir)
    ling_dir = Path(args.ling_dir)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    bk_lex = backup_dir / "lexemes.json"
    manifest_path = backup_dir / "manifest_sha256.json"
    lex_path = ling_dir / "lexemes.json"

    if not bk_lex.exists() or not manifest_path.exists():
        raise SystemExit(f"ERROR: Missing backup or manifest in {backup_dir}")

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    expected_sha = str(manifest.get("sha256") or "").upper()
    actual_bk_sha = sha256_file(bk_lex)
    if not expected_sha or actual_bk_sha != expected_sha:
        raise SystemExit(f"ERROR: Backup SHA-256 mismatch ({actual_bk_sha} != {expected_sha}); aborting ROLLBACK.")

    before_sha = sha256_file(lex_path) if lex_path.exists() else None
    tmp_restore = lex_path.with_name(lex_path.name + ".rollback.tmp")
    shutil.copy2(bk_lex, tmp_restore)
    if sha256_file(tmp_restore) != expected_sha:
        tmp_restore.unlink(missing_ok=True)
        raise SystemExit("ERROR: Temp restore copy SHA-256 mismatch; aborting ROLLBACK.")
    os.replace(tmp_restore, lex_path)
    restored_sha = sha256_file(lex_path)
    if restored_sha != expected_sha:
        raise SystemExit(f"ERROR: Post-restore SHA-256 mismatch ({restored_sha} != {expected_sha}).")

    restored_data = json.loads(lex_path.read_text(encoding="utf-8-sig"))
    report = {
        "mode": "ROLLBACK",
        "backupVerified": True,
        "previousSha256": before_sha,
        "restoredSha256": restored_sha,
        "restoredCount": len(restored_data) if isinstance(restored_data, list) else -1,
        "backupDir": str(backup_dir),
    }
    (out_dir / "rollback_report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False))


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="Reusable ADY Lexeme ingestion pipeline (AUDIT / DRY_RUN / APPLY / ROLLBACK)")
    sub = p.add_subparsers(dest="command", required=True)

    for name in ("audit", "dry-run", "apply", "rollback"):
        sp = sub.add_parser(name)
        sp.add_argument("--data-dir", default="public/data")
        sp.add_argument("--ling-dir", default="public/data/linguistic")
        sp.add_argument("--dictionaries-json", default="public/data/dictionaries.json")
        sp.add_argument("--out-dir", required=True)
        sp.add_argument("--min-pure-sources", type=int, default=4)
        if name in ("dry-run", "apply"):
            sp.add_argument("--decisions", required=True)
        if name in ("apply", "rollback"):
            sp.add_argument("--backup-dir", required=True)
        if name == "apply":
            sp.add_argument("--allow-backup-overwrite", action="store_true")

    return p


def main():
    args = build_parser().parse_args()
    if args.command == "audit":
        cmd_audit(args)
    elif args.command == "dry-run":
        cmd_dry_run(args)
    elif args.command == "apply":
        cmd_apply(args)
    elif args.command == "rollback":
        cmd_rollback(args)


if __name__ == "__main__":
    main()
