#!/usr/bin/env python3
"""
TASK-GRAPH-001F Faz 2C-1: 637 ZERO_FLAG_CLEAN morfolojik iliskinin
atomik yedek, arsiv, islem gunlugu ve faz-duyarli dogrulama ile uygulanmasi.
"""
import argparse
import hashlib
import json
import os
import shutil
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LING_DIR = ROOT / "public" / "data" / "linguistic"
STORAGE_DIR = ROOT / "storage"

LEX_PATH = LING_DIR / "lexemes.json"
MANIFEST_PATH = STORAGE_DIR / "graph_001f_faz0_manifest.json"
FINAL_PATH = STORAGE_DIR / "graph_001e_final_siniflandirma.json"
CANDIDATES_PATH = STORAGE_DIR / "graph_001f_faz2c_637_candidates.json"

BACKUP_DIR = STORAGE_DIR / "_backups"
ARCHIVE_DIR = STORAGE_DIR / "_archive"
TXN_DIR = STORAGE_DIR / "_txn"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def key_tuple(lid: str, src: str, dst: str, via: str) -> tuple[str, str, str, str]:
    return (lid or "", src or "", dst or "", via or "")


def load_candidates() -> tuple[set[tuple[str, str, str, str]], list[dict]]:
    data = json.loads(CANDIDATES_PATH.read_text(encoding="utf-8"))
    adaylar = data.get("adaylar") or []
    keys = {key_tuple(a["lexemeId"], a["kaynak"], a["hedef"], a["via"]) for a in adaylar}
    if len(adaylar) != 637 or len(keys) != 637:
        raise SystemExit(f"HATA: Aday sayisi 637 olmali (liste={len(adaylar)}, benzersiz={len(keys)})")
    return keys, adaylar


def check_unresolved_txn():
    if not TXN_DIR.exists():
        return
    for p in TXN_DIR.glob("*.json"):
        try:
            obj = json.loads(p.read_text(encoding="utf-8"))
            if obj.get("durum") not in {"COMMITTED", "ROLLED_BACK"}:
                raise SystemExit(f"HATA: Cozulmemis islem gunlugu bulundu: {p.name} (durum={obj.get('durum')})")
        except SystemExit:
            raise
        except Exception as exc:
            raise SystemExit(f"HATA: Islem gunlugu okunamadi ({p.name}): {exc}")


def run_pre_gates() -> dict:
    check_unresolved_txn()
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    expected_sha = manifest.get("dosyalar", {}).get("lexemes.json", {}).get("sha256")
    stat_before = LEX_PATH.stat()
    live_sha = sha256_file(LEX_PATH)

    # Kapi 1: Kaynak SHA-256 manifest ile eslesmeli
    if not expected_sha or live_sha != expected_sha:
        raise SystemExit(f"KAPI-1 HATA: Canli SHA-256 ({live_sha}) != Manifest SHA-256 ({expected_sha})")

    clean_keys, adaylar = load_candidates()
    lex_raw = json.loads(LEX_PATH.read_text(encoding="utf-8"))
    lexemes = lex_raw["lexemes"] if isinstance(lex_raw, dict) else lex_raw

    # Kapi 2 & 3 & 4: 637 anahtarin tamami canli veride bulunmali, tam 637 degisiklik ve 2.186 korunmus iliski olmali
    found_keys = set()
    total_before = 0
    total_after = 0
    removed_records = []
    affected_lexemes = set()

    for lex in lexemes:
        lid = lex.get("id")
        src = lex.get("conceptId")
        rels = lex.get("relatedConcepts") or []
        total_before += len(rels)
        for rel in rels:
            kt = key_tuple(lid, src, rel.get("conceptId"), rel.get("via"))
            if kt in clean_keys:
                if kt in found_keys:
                    raise SystemExit(f"KAPI-2 HATA: Canli veride mukerrer aday anahtar: {kt}")
                found_keys.add(kt)
                affected_lexemes.add(lid)
                removed_records.append({
                    "lexemeId": lid,
                    "form": lex.get("form"),
                    "kaynak": src,
                    "hedef": rel.get("conceptId"),
                    "via": rel.get("via"),
                    "type": rel.get("type"),
                })
            else:
                total_after += 1

    missing = clean_keys - found_keys
    if missing:
        raise SystemExit(f"KAPI-2 HATA: {len(missing)} aday anahtar canli veride bulunamadi: {list(missing)[:5]}")
    if total_before != 2823:
        raise SystemExit(f"KAPI-3 HATA: Canli baslangic iliski sayisi 2823 olmali, bulunan: {total_before}")
    if len(removed_records) != 637:
        raise SystemExit(f"KAPI-3 HATA: Cikarilacak kayit 637 olmali, bulunan: {len(removed_records)}")
    if total_after != 2186:
        raise SystemExit(f"KAPI-4 HATA: Korunacak iliski 2186 olmali, bulunan: {total_after}")

    return {
        "manifest": manifest,
        "lexRaw": lex_raw,
        "lexemes": lexemes,
        "cleanKeys": clean_keys,
        "preSha256": live_sha,
        "preMtimeNs": stat_before.st_mtime_ns,
        "preSize": stat_before.st_size,
        "totalBefore": total_before,
        "removedCount": len(removed_records),
        "totalAfter": total_after,
        "affectedLexemes": len(affected_lexemes),
        "removedRecords": removed_records,
    }


def cmd_dry_run():
    ctx = run_pre_gates()
    print("=== FAZ 2C-1 UYGULAMA ONCESI SON KAPI (--dry-run) ===")
    print(f"Kapi 1 (Manifest SHA-256 uyumu) : PASS ({ctx['preSha256']})")
    print(f"Kapi 2 (637 anahtar canli varlik) : PASS ({ctx['removedCount']} / 637)")
    print(f"Kapi 3 (Dry-run degisiklik sayisi): PASS ({ctx['removedCount']} cikarma)")
    print(f"Kapi 4 (Korunan iliski sayisi)    : PASS ({ctx['totalAfter']} / 2186)")
    print(f"Kapi 5 (Yedek/Arsiv/TXN hazirlik) : PASS ({BACKUP_DIR.name}, {ARCHIVE_DIR.name}, {TXN_DIR.name})")
    print(f"Kapi 6 (Es-zamanli yazim kilidi)  : PASS (size={ctx['preSize']}, mtime_ns={ctx['preMtimeNs']})")
    print(f"Etkilenen benzersiz lexeme        : {ctx['affectedLexemes']}")


def cmd_apply():
    ctx = run_pre_gates()
    ts = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")

    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    ARCHIVE_DIR.mkdir(parents=True, exist_ok=True)
    TXN_DIR.mkdir(parents=True, exist_ok=True)

    backup_path = BACKUP_DIR / f"lexemes_001f_faz2c1_{ts}.json"
    archive_path = ARCHIVE_DIR / f"graph_001f_faz2c1_uygulanan_{ts}.json"
    txn_path = TXN_DIR / f"graph_001f_txn_{ts}_faz2c1.json"
    tmp_lex_path = LEX_PATH.with_name(f".lexemes.json.tmp.{os.getpid()}")

    # 1. Tam yedek ve arsiv olustur
    shutil.copy2(LEX_PATH, backup_path)
    backup_sha = sha256_file(backup_path)
    if backup_sha != ctx["preSha256"]:
        raise SystemExit("HATA: Yedek dosya SHA-256 dogrulamasi basarisiz!")

    archive_payload = {
        "gorev": "TASK-GRAPH-001F Faz 2C-1",
        "tarihUtc": ts,
        "oncekiLexemesSha256": ctx["preSha256"],
        "yedekDosya": str(backup_path.relative_to(ROOT)),
        "cikarilanSayi": ctx["removedCount"],
        "kayitlar": ctx["removedRecords"],
    }
    archive_path.write_text(json.dumps(archive_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")

    # 2. Islem gunlugu: PREPARED
    txn_payload = {
        "islemId": f"001f-faz2c1-{ts}",
        "altFaz": "2C-1",
        "durum": "PREPARED",
        "baslangicUtc": ts,
        "oncekiSha256": ctx["preSha256"],
        "yedekDosya": str(backup_path.relative_to(ROOT)),
        "arsivDosya": str(archive_path.relative_to(ROOT)),
        "beklenenOncekiToplam": 2823,
        "beklenenCikarilan": 637,
        "beklenenSonrakiToplam": 2186,
    }
    txn_path.write_text(json.dumps(txn_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")

    # 3. Bellek-ici filtreleme ve gecici dosyaya yazim
    clean_keys = ctx["cleanKeys"]
    lex_raw = ctx["lexRaw"]
    lexemes = ctx["lexemes"]

    actual_removed = 0
    actual_remaining = 0
    for lex in lexemes:
        lid = lex.get("id")
        src = lex.get("conceptId")
        rels = lex.get("relatedConcepts") or []
        if not rels:
            continue
        kept = []
        for rel in rels:
            kt = key_tuple(lid, src, rel.get("conceptId"), rel.get("via"))
            if kt in clean_keys:
                actual_removed += 1
            else:
                kept.append(rel)
        lex["relatedConcepts"] = kept
        actual_remaining += len(kept)

    if actual_removed != 637 or actual_remaining != 2186:
        if tmp_lex_path.exists():
            tmp_lex_path.unlink()
        raise SystemExit(f"HATA: Yazim oncesi sayi sapmasi (removed={actual_removed}, remaining={actual_remaining})")

    serialized = json.dumps(lex_raw, ensure_ascii=False, indent=2) + "\n"
    tmp_lex_path.write_text(serialized, encoding="utf-8", newline="\n")

    # Kapi 6: Atomik degisim oncesi es-zamanli oturum yazimi kontrolu
    stat_now = LEX_PATH.stat()
    if stat_now.st_mtime_ns != ctx["preMtimeNs"] or stat_now.st_size != ctx["preSize"] or sha256_file(LEX_PATH) != ctx["preSha256"]:
        tmp_lex_path.unlink(missing_ok=True)
        raise SystemExit("KAPI-6 HATA: Yazim sirasinda baska bir oturum lexemes.json dosyasini degistirdi! Islem iptal edildi.")

    os.replace(tmp_lex_path, LEX_PATH)
    post_sha = sha256_file(LEX_PATH)

    # 4. Manifest ve islem gunlugunu COMMITTED olarak guncelle
    manifest = ctx["manifest"]
    manifest.setdefault("dosyalar", {}).setdefault("lexemes.json", {})["sha256"] = post_sha
    manifest["dosyalar"]["lexemes.json"]["iliskiSayisi"] = actual_remaining
    manifest.setdefault("uygulamaGecmisi", []).append({
        "altFaz": "2C-1",
        "tarihUtc": ts,
        "oncekiSha256": ctx["preSha256"],
        "sonrakiSha256": post_sha,
        "cikarilanKenar": actual_removed,
        "kalanKenar": actual_remaining,
        "yedek": str(backup_path.relative_to(ROOT)),
        "arsiv": str(archive_path.relative_to(ROOT)),
    })
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")

    txn_payload["durum"] = "COMMITTED"
    txn_payload["bitisUtc"] = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    txn_payload["sonrakiSha256"] = post_sha
    txn_path.write_text(json.dumps(txn_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")

    print("=== FAZ 2C-1 CANLI UYGULAMA TAMAMLANDI (COMMITTED) ===")
    print(f"Onceki SHA-256  : {ctx['preSha256']}")
    print(f"Sonraki SHA-256 : {post_sha}")
    print(f"Iliski gecisi   : {ctx['totalBefore']} -> {actual_remaining} (-{actual_removed})")
    print(f"Yedek dosyasi   : {backup_path.relative_to(ROOT)}")
    print(f"Arsiv dosyasi   : {archive_path.relative_to(ROOT)}")
    print(f"Islem gunlugu   : {txn_path.relative_to(ROOT)}")


def cmd_verify():
    check_unresolved_txn()
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    final_data = json.loads(FINAL_PATH.read_text(encoding="utf-8"))
    clean_keys, _ = load_candidates()

    lex_raw = json.loads(LEX_PATH.read_text(encoding="utf-8"))
    lexemes = lex_raw["lexemes"] if isinstance(lex_raw, dict) else lex_raw

    live_index = {}
    duplicates = []
    live_total = 0
    for lex in lexemes:
        lid = lex.get("id")
        src = lex.get("conceptId")
        for rel in lex.get("relatedConcepts") or []:
            live_total += 1
            kt = key_tuple(lid, src, rel.get("conceptId"), rel.get("via"))
            if kt in live_index:
                duplicates.append(kt)
            live_index[kt] = rel

    # Faz-duyarli beklenti kontrolu:
    # - INVALID_SEMANTIC (805): Faz 1'de kaldirildi
    # - ZERO_FLAG_CLEAN (637): Faz 2C-1'de kaldirildi
    # - Diger tum kenarlar (2.186): same_concept_group olarak korunmali
    still_present_removed = []
    missing_or_wrong_type = []
    expected_total = 0
    class_counts = Counter()

    for k in final_data["kenarlar"]:
        kt = key_tuple(k["lexemeId"], k["kaynak"], k["hedef"], k["via"])
        sinif = k["sinif"]
        rel = live_index.get(kt)
        if sinif == "INVALID_SEMANTIC" or kt in clean_keys:
            if rel is not None:
                still_present_removed.append(kt)
        else:
            expected_total += 1
            class_counts[sinif] += 1
            if rel is None or rel.get("type") != "same_concept_group":
                missing_or_wrong_type.append({"anahtar": kt, "sinif": sinif, "bulunan": rel})

    final_keys = {key_tuple(k["lexemeId"], k["kaynak"], k["hedef"], k["via"]) for k in final_data["kenarlar"]}
    extra_in_live = [kt for kt in live_index if kt not in final_keys]

    live_sha = sha256_file(LEX_PATH)
    manifest_sha = manifest.get("dosyalar", {}).get("lexemes.json", {}).get("sha256")
    sha_ok = bool(manifest_sha and live_sha == manifest_sha)

    valid = (
        len(duplicates) == 0
        and live_total == expected_total == 2186
        and len(still_present_removed) == 0
        and len(missing_or_wrong_type) == 0
        and len(extra_in_live) == 0
        and sha_ok
    )

    result = {
        "gecerli": valid,
        "uygulananFazlar": ["1", "2C-1"],
        "beklenenToplam": expected_total,
        "canliToplam": live_total,
        "cakismaSayisi": len(duplicates),
        "kaldirilmamisSayisi": len(still_present_removed),
        "eksikVeyaBozukSayisi": len(missing_or_wrong_type),
        "fazlalikSayisi": len(extra_in_live),
        "manifestSha256Uyumu": sha_ok,
        "canliSha256": live_sha,
        "kalanSinifDagilimi": dict(class_counts),
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))
    if not valid:
        raise SystemExit("HATA: Faz 2C-1 dogrulama basarisiz!")


def main():
    parser = argparse.ArgumentParser(description="TASK-GRAPH-001F Faz 2C-1 Uygulama ve Dogrulama")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--dry-run", action="store_true", help="6 on-kapidan gecirerek dry-run yapar")
    group.add_argument("--uygula", action="store_true", help="637 temiz kenari atomik olarak uygular")
    group.add_argument("--dogrula", action="store_true", help="Faz 1 + Faz 2C-1 durumunu dogrular")
    args = parser.parse_args()

    if args.dry_run:
        cmd_dry_run()
    elif args.uygula:
        cmd_apply()
    elif args.dogrula:
        cmd_verify()


if __name__ == "__main__":
    main()
