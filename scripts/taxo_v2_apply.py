# -*- coding: utf-8 -*-
"""TASK-TAXO-V2-IMPLEMENT — Taksonomi V2 kontrollü uygulama betiği.

Güvenlik modeli (TASK-GRAPH-001F R2/R3 desenleri):
- Varsayılan DRY-RUN: hedefe yazmaz, uygulanacak içeriği ve kontrolleri raporlar.
- Canlı yazım YALNIZCA --apply bayrağıyla ve ayrı Baş Mimar onayı sonrası.
- Uygulama öncesi bağımsız yapısal denetim (validator'ın Python ikizi):
  kirik referans / self-link / mükerrer / döngü / kanıtsız kenar = 0 olmalı.
- Hedef SHA-256 kaydı, varsa yedek, os.replace atomik yazım, fsync,
  manifest (storage/graph_taxo_v2_manifest.json) ile idempotensi.

Girdi : storage/taxonomy_v2_staging.json
Hedef : public/data/linguistic/taxonomy_v2.json (YENİ dosya — mevcut canlı
        lexemes.json / concepts.json / taxonomy.json (v1) ASLA değiştirilmez)
"""
import argparse
import datetime
import hashlib
import json
import os
import sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STAGING_YOL = os.path.join(KOK, "storage", "taxonomy_v2_staging.json")
HEDEF_YOL = os.path.join(KOK, "public", "data", "linguistic", "taxonomy_v2.json")
CONCEPTS_YOL = os.path.join(KOK, "public", "data", "linguistic", "concepts.json")
MANIFEST_YOL = os.path.join(KOK, "storage", "graph_taxo_v2_manifest.json")


def sha256_dosya(yol):
    h = hashlib.sha256()
    with open(yol, "rb") as f:
        for blok in iter(lambda: f.read(1 << 20), b""):
            h.update(blok)
    return h.hexdigest()


def sha256_metin(metin):
    return hashlib.sha256(metin.encode("utf-8")).hexdigest()


def json_oku(yol):
    with open(yol, "r", encoding="utf-8-sig") as f:
        return json.load(f)


def yapisal_denetim(kenarlar, concept_id_seti):
    """Validator'ın bağımsız ikizi —apply öncesi zorunlu kapı."""
    hatalar = {"kirikReferans": [], "selfLink": [], "mukerrer": [], "kanitsiz": []}
    gorulen = set()
    for k in kenarlar:
        alt = (k.get("hyponymConceptId") or "").strip()
        ust = (k.get("hypernymConceptId") or "").strip()
        if not alt or not ust or alt not in concept_id_seti or ust not in concept_id_seti:
            hatalar["kirikReferans"].append(f"{alt}->{ust}")
            continue
        if alt == ust:
            hatalar["selfLink"].append(alt)
        anahtar = (alt, ust)
        if anahtar in gorulen:
            hatalar["mukerrer"].append(f"{alt}->{ust}")
        gorulen.add(anahtar)
        ev = k.get("evidence") or {}
        if not (ev.get("class") and ev.get("source")):
            hatalar["kanitsiz"].append(f"{alt}->{ust}")
    # döngü: üst→alt kenarlarını eklemeden alt'tan üst'e yol var mı (DFS)
    cocuklar = {}
    for (alt, ust) in gorulen:
        cocuklar.setdefault(ust, set()).add(alt)

    def ulas(bas, hedef, giris):
        if bas == hedef:
            return True
        giris.add(bas)
        return any(ulas(c, hedef, giris) for c in cocuklar.get(bas, ()) if c not in giris)

    dongu = []
    for (alt, ust) in gorulen:
        cocuklar[ust].discard(alt)
        if ulas(alt, ust, set()):
            dongu.append(f"{alt}->{ust}")
        cocuklar[ust].add(alt)
    return hatalar, dongu, gorulen


def main():
    ap = argparse.ArgumentParser(description="Taksonomi V2 staging -> canlı uygulama (dry-run varsayılan)")
    ap.add_argument("--apply", action="store_true", help="Canlı yazımı gerçekleştirir (Baş Mimar onayı sonrası)")
    ap.add_argument("--engelleri-kabul", action="store_true",
                    help="Yapısal denetim hatası varken bile uygulamayı zorla kabul eder (yasak önerilir)")
    args = ap.parse_args()

    if not os.path.exists(STAGING_YOL):
        print(f"[BLOKER] Staging dosyası yok: {STAGING_YOL}")
        sys.exit(2)

    staging = json_oku(STAGING_YOL)
    kenarlar = staging.get("edges") or []
    staging_sha = sha256_dosya(STAGING_YOL)
    concept_id_seti = {c["id"] for c in json_oku(CONCEPTS_YOL) if isinstance(c, dict) and c.get("id")}

    hatalar, dongu, _ = yapisal_denetim(kenarlar, concept_id_seti)
    toplam_hata = sum(len(v) for v in hatalar.values()) + len(dongu)

    print("=" * 64)
    print("TASK-TAXO-V2-IMPLEMENT — DRY-RUN" if not args.apply else "TASK-TAXO-V2-IMPLEMENT — APPLY")
    print("=" * 64)
    print(f"Staging            : {os.path.relpath(STAGING_YOL, KOK)}")
    print(f"Staging SHA-256    : {staging_sha}")
    print(f"Kenar sayısı       : {len(kenarlar)}")
    print(f"Hedef              : {os.path.relpath(HEDEF_YOL, KOK)}"
          + (" (YENİ dosya)" if not os.path.exists(HEDEF_YOL) else f" (mevcut SHA-256: {sha256_dosya(HEDEF_YOL)})"))
    print("-" * 64)
    for ad, liste in hatalar.items():
        print(f"  {ad}: {len(liste)}" + (f" -> {liste[:5]}" if liste else ""))
    print(f"  dongu: {len(dongu)}" + (f" -> {dongu[:5]}" if dongu else ""))

    if toplam_hata > 0 and not args.engelleri_kabul:
        print("\n[RED] Yapısal denetim hatalı — uygulama engellendi.")
        sys.exit(1)

    # idempotensi: aynı staging SHA zaten uygulandıysa
    manifest = json_oku(MANIFEST_YOL) if os.path.exists(MANIFEST_YOL) else {"uygulamalar": []}
    son = manifest["uygulamalar"][-1] if manifest["uygulamalar"] else None
    if son and son.get("stagingSha256") == staging_sha and son.get("durum") == "COMMITTED":
        zaten_uyumlu = os.path.exists(HEDEF_YOL) and sha256_dosya(HEDEF_YOL) == son.get("hedefSha256")
        if zaten_uyumlu:
            print("\n[IDEMPOTENT] Bu staging zaten uygulanmış ve hedef doğrulanmış — işlem yok.")
            sys.exit(0)
        print("\n[UYARI] Manifest bu staging'i COMMITTED gösteriyor ama hedef sapmış — yeniden yazılacak.")

    canli = {
        "schemaVersion": "2.0.0",
        "canonicalDirection": "HYPONYM_TO_HYPERNYM",
        "kanitSozlesmesi": "K8 — TASK_TAXO_002N_HIERARCHY_EVIDENCE_CONTRACT",
        "kaynakStaging": "storage/taxonomy_v2_staging.json",
        "kaynakStagingSha256": staging_sha,
        "edges": kenarlar,
    }
    icerik = json.dumps(canli, ensure_ascii=False, indent=1) + "\n"
    print(f"\nYazılacak kenarlar:")
    for k in kenarlar:
        print(f"  {k['hyponymConceptId']} -> {k['hypernymConceptId']} | {k['evidence'].get('source')}")

    if not args.apply:
        print("\n[DRY-RUN] Canlıya yazılmadı. Uygulamak için: python scripts/taxo_v2_apply.py --apply")
        sys.exit(0)

    # --- canlı yazım ---
    os.makedirs(os.path.dirname(HEDEF_YOL), exist_ok=True)
    yedek_yolu = None
    if os.path.exists(HEDEF_YOL):
        zaman = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
        yedek_yolu = HEDEF_YOL + ".bak_" + zaman
        # TOCTOU: yazım öncesi hedef hash'ini doğrula
        mevcut_sha = sha256_dosya(HEDEF_YOL)
        with open(HEDEF_YOL, "rb") as f:
            yedek_veri = f.read()
        with open(yedek_yolu, "wb") as f:
            f.write(yedek_veri)
            f.flush()
            os.fsync(f.fileno())
        print(f"[YEDEK] {os.path.relpath(yedek_yolu, KOK)} (önceki SHA-256: {mevcut_sha})")

    gecici = HEDEF_YOL + ".tmp"
    with open(gecici, "w", encoding="utf-8", newline="\n") as f:
        f.write(icerik)
        f.flush()
        os.fsync(f.fileno())
    os.replace(gecici, HEDEF_YOL)

    hedef_sha = sha256_dosya(HEDEF_YOL)
    manifest["uygulamalar"].append({
        "zaman": datetime.datetime.now().isoformat(timespec="seconds"),
        "gorev": "TASK-TAXO-V2-IMPLEMENT",
        "stagingSha256": staging_sha,
        "hedef": os.path.relpath(HEDEF_YOL, KOK).replace("\\", "/"),
        "hedefSha256": hedef_sha,
        "kenarSayisi": len(kenarlar),
        "yedek": os.path.relpath(yedek_yolu, KOK).replace("\\", "/") if yedek_yolu else None,
        "durum": "COMMITTED",
    })
    with open(MANIFEST_YOL, "w", encoding="utf-8", newline="\n") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1)
        f.flush()
        os.fsync(f.fileno())

    print(f"\n[COMMITTED] {os.path.relpath(HEDEF_YOL, KOK)} yazıldı (SHA-256: {hedef_sha[:16]}...)")
    print("[SONRAKI ADIM] npm run validate:data && npm test")


if __name__ == "__main__":
    main()
