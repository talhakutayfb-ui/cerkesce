#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# TASK-GRAPH-001F — Semantic Graph kontrollü uygulama betiği (TASK-GRAPH-001F-FIX-R2).

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

try:
    ROOT = Path(__file__).resolve().parent.parent
except NameError:
    ROOT = Path(r"D:\projeler\Cerkesce")

VARSAYILAN_LEX_YOL = ROOT / "public" / "data" / "linguistic" / "lexemes.json"
VARSAYILAN_FINAL_YOL = ROOT / "storage" / "graph_001e_final_siniflandirma.json"
VARSAYILAN_MANIFEST_YOL = ROOT / "storage" / "graph_001f_faz0_manifest.json"
VARSAYILAN_BACKUP_DIZIN = ROOT / "storage" / "_backups"
VARSAYILAN_ARSIV_DIZIN = ROOT / "storage" / "_archive"
VARSAYILAN_TXN_DIZIN = ROOT / "storage" / "_txn"

AYRAC = "|"
GECERLI_SINIFLAR = {
    "INVALID_SEMANTIC",
    "THEMATIC_ONLY",
    "SEMANTIC_CONFIRMED",
    "REVIEW_REQUIRED",
}


def sha256(yol: Path) -> str:
    h = hashlib.sha256()
    with open(yol, "rb") as f:
        for blok in iter(lambda: f.read(1 << 20), b""):
            h.update(blok)
    return h.hexdigest()


def git_head() -> str:
    try:
        return subprocess.run(
            ["git", "rev-parse", "HEAD"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=True,
        ).stdout.strip()
    except Exception:
        return "(bilinmiyor)"


# ---- A & B: Format tespiti ve BOM koruması ----
def bicim_tespiti(raw: str):
    bom = raw.startswith("\ufeff")
    govde = raw[1:] if bom else raw
    crlf = "\r\n" in govde
    duz = govde.replace("\r\n", "\n") if crlf else govde
    son_nl = duz.endswith("\n")
    govde2 = duz[:-1] if son_nl else duz
    veri = json.loads(govde2)

    tespit_stil = "__BILINMIYOR__"
    aday_stiller = [
        ("compact", None),
        ("compact_spaced", "spaced"),
        ("indent2", 2),
        ("indent4", 4),
        ("indent8", 8),
    ]
    for ad, parametre in aday_stiller:
        if parametre is None:
            aday = json.dumps(veri, ensure_ascii=False, separators=(",", ":"))
        elif parametre == "spaced":
            aday = json.dumps(veri, ensure_ascii=False, separators=(", ", ": "))
        else:
            aday = json.dumps(veri, ensure_ascii=False, indent=parametre)
        if aday == govde2:
            tespit_stil = ad
            break

    return {
        "bom": bom,
        "crlf": crlf,
        "son_nl": son_nl,
        "stil": tespit_stil,
    }, veri


def bicim_yaz(govde: str, bicim: dict) -> str:
    out = govde
    if bicim["son_nl"]:
        out += "\n"
    if bicim["crlf"]:
        out = out.replace("\n", "\r\n")
    return ("\ufeff" if bicim["bom"] else "") + out


def json_yeniden_uret(veri, bicim: dict) -> str:
    stil = bicim.get("stil", "__BILINMIYOR__")
    if stil == "__BILINMIYOR__":
        raise SystemExit("HATA: Orijinal JSON biçimi tespit edilemedi — yazım durduruldu.")

    if stil == "compact":
        metin = json.dumps(veri, ensure_ascii=False, separators=(",", ":"))
    elif stil == "compact_spaced":
        metin = json.dumps(veri, ensure_ascii=False, separators=(", ", ": "))
    elif stil == "indent2":
        metin = json.dumps(veri, ensure_ascii=False, indent=2)
    elif stil == "indent4":
        metin = json.dumps(veri, ensure_ascii=False, indent=4)
    elif stil == "indent8":
        metin = json.dumps(veri, ensure_ascii=False, indent=8)
    else:
        raise SystemExit(f"HATA: Desteklenmeyen JSON biçimi ({stil}) — yazım durduruldu.")

    json.loads(metin)
    return metin


# ---- Yükleme ve sınıflandırma artefaktı doğrulama ----
def lexemes_yukle(lex_yol: Path):
    raw = lex_yol.read_text(encoding="utf-8")
    bicim, veri = bicim_tespiti(raw)
    if isinstance(veri, dict):
        if "lexemes" not in veri or not isinstance(veri["lexemes"], list):
            raise SystemExit("HATA: lexemes.json sözlük kökünde 'lexemes' listesi bulunamadı.")
        return veri["lexemes"], veri, bicim, True
    if not isinstance(veri, list):
        raise SystemExit("HATA: lexemes.json kök yapısı liste veya sözlük değil.")
    return veri, veri, bicim, False


def final_yukle(final_yol: Path) -> dict:
    if not final_yol.exists():
        raise SystemExit(f"HATA: Sınıflandırma artefaktı bulunamadı ({final_yol}) — işlem durduruldu.")
    try:
        final = json.loads(final_yol.read_text(encoding="utf-8"))
    except Exception as e:
        raise SystemExit(f"HATA: Sınıflandırma artefaktı JSON parse hatası ({e}) — işlem durduruldu.")

    if not isinstance(final, dict) or not isinstance(final.get("kenarlar"), list) or not final["kenarlar"]:
        raise SystemExit("HATA: Sınıflandırma artefaktında geçerli 'kenarlar' listesi yok — işlem durduruldu.")

    gorulen = set()
    zorunlu = ("lexemeId", "kaynak", "hedef", "via", "sinif")
    for idx, k in enumerate(final["kenarlar"]):
        if not isinstance(k, dict):
            raise SystemExit(f"HATA: Sınıflandırma kaydı #{idx} sözlük değil — işlem durduruldu.")
        for alan in zorunlu:
            if not isinstance(k.get(alan), str) or not k[alan].strip():
                raise SystemExit(
                    f"HATA: Sınıflandırma kaydı #{idx} içinde '{alan}' alanı eksik/geçersiz — işlem durduruldu."
                )
        if k["sinif"] not in GECERLI_SINIFLAR:
            raise SystemExit(
                f"HATA: Sınıflandırma kaydı #{idx} bilinmeyen sınıf taşıyor ({k['sinif']}) — işlem durduruldu."
            )
        ana = anahtar(k["lexemeId"], k["kaynak"], k["hedef"], k["via"])
        if ana in gorulen:
            raise SystemExit(f"HATA: Sınıflandırma artefaktında mükerrer anahtar ({ana}) — işlem durduruldu.")
        gorulen.add(ana)

    return final


def anahtar(lexeme_id, kaynak, hedef, via):
    return AYRAC.join([str(lexeme_id), str(kaynak), str(hedef), str(via)])


# ---- Canlı veri indeksi ----
def canli_indeks(lexemeler):
    indeks = {}
    cakisma = []
    toplam = 0
    for lex in lexemeler:
        lid = lex.get("id")
        kaynak = lex.get("conceptId")
        for iliski in lex.get("relatedConcepts") or []:
            toplam += 1
            k = anahtar(lid, kaynak, iliski.get("conceptId"), iliski.get("via"))
            if k in indeks:
                cakisma.append(k)
            indeks[k] = iliski
    return indeks, cakisma, toplam


# ---- Faz tanımları ----
def kenar_fazi(k: dict) -> int:
    sinif = k["sinif"]
    if sinif == "INVALID_SEMANTIC":
        return 1
    if sinif == "THEMATIC_ONLY":
        kanit = k.get("kanit") or {}
        if kanit.get("morfolojik") or kanit.get("anatomik"):
            return 2
        return 3
    if sinif == "SEMANTIC_CONFIRMED":
        return 4
    if sinif == "REVIEW_REQUIRED":
        return 5
    raise SystemExit(f"HATA: Kenar fazı belirlenemedi ({sinif})")


def faz_kumesi(final: dict, faz_no: int):
    kenarlar = final["kenarlar"]
    if faz_no == 1:
        return [k for k in kenarlar if kenar_fazi(k) == 1], "kaldir", None
    if faz_no == 2:
        return [k for k in kenarlar if kenar_fazi(k) == 2], "kaldir", None
    if faz_no == 3:
        return [k for k in kenarlar if kenar_fazi(k) == 3], "yeni_tip", "thematic_group"
    if faz_no == 4:
        return [k for k in kenarlar if kenar_fazi(k) == 4], "yeni_tip", "related"
    if faz_no == 5:
        return [k for k in kenarlar if kenar_fazi(k) == 5], "kaldir", None
    raise SystemExit(f"Geçersiz faz: {faz_no}")


FAZ_AKSIYON = {
    1: ("kaldir", None),
    2: ("kaldir", None),
    3: ("yeni_tip", "thematic_group"),
    4: ("yeni_tip", "related"),
    5: ("kaldir", None),
}

FAZ_AD = {
    1: "Faz 1 — INVALID_SEMANTIC kaldırma",
    2: "Faz 2 — morfolojik/anatomik THEMATIC ayırma (morfoloji katmanına)",
    3: "Faz 3 — tema THEMATIC -> thematic_group retype",
    4: "Faz 4 — SEMANTIC_CONFIRMED -> related (insan örneklemi onayı gerekir!)",
    5: "Faz 5 — REVIEW_REQUIRED karantina (ayrı kabul gerekir!)",
}


# ---- Faz-duyarlı doğrulama ----
def uygulanan_fazlari_coz(manifest_yol: Path, acik_fazlar: str | None) -> list[int]:
    if acik_fazlar is not None:
        parcalar = [p.strip() for p in acik_fazlar.split(",") if p.strip()]
        if not parcalar or parcalar == ["0"]:
            return []
        sonuc = []
        for p in parcalar:
            if p not in {"1", "2", "3", "4", "5"}:
                raise SystemExit(f"HATA: Geçersiz faz numarası (--uygulanan-fazlar): {p}")
            no = int(p)
            if no not in sonuc:
                sonuc.append(no)
        return sorted(sonuc)

    if manifest_yol.exists():
        try:
            manifest = json.loads(manifest_yol.read_text(encoding="utf-8"))
            gecmis = manifest.get("uygulamaGecmisi") or []
            return sorted({int(item["faz"]) for item in gecmis if "faz" in item})
        except Exception as e:
            raise SystemExit(f"HATA: Manifest okunamadı ({e}) — doğrulama durdu.")
    return []


def dogrula(
    final: dict,
    lexemeler: list,
    lex_yol: Path,
    manifest_yol: Path,
    uygulanan_fazlar: list[int],
    manifest_kontrol: bool = True,
) -> dict:
    indeks, cakisma, toplam = canli_indeks(lexemeler)
    uygulanan_set = set(uygulanan_fazlar)

    eksik_veya_bozuk = []
    kaldirilmamis = []
    hatali_tip = []
    beklenen_toplam = 0

    for k in final["kenarlar"]:
        ana = anahtar(k["lexemeId"], k["kaynak"], k["hedef"], k["via"])
        faz_no = kenar_fazi(k)
        iliski = indeks.get(ana)

        if faz_no in uygulanan_set:
            aksiyon, yeni_tip = FAZ_AKSIYON[faz_no]
            if aksiyon == "kaldir":
                if iliski is not None:
                    kaldirilmamis.append(ana)
            else:
                beklenen_toplam += 1
                if iliski is None or iliski.get("type") != yeni_tip:
                    hatali_tip.append(
                        {"anahtar": ana, "beklenenTip": yeni_tip, "bulunan": iliski}
                    )
        else:
            beklenen_toplam += 1
            if iliski is None or iliski.get("type") != "same_concept_group":
                eksik_veya_bozuk.append(
                    {"anahtar": ana, "beklenenTip": "same_concept_group", "bulunan": iliski}
                )

    final_anahtarlar = {
        anahtar(k["lexemeId"], k["kaynak"], k["hedef"], k["via"]) for k in final["kenarlar"]
    }
    fazlalik = [a for a in indeks if a not in final_anahtarlar]

    manifest_uyusmazligi = False
    manifest_detay = None
    if manifest_kontrol and manifest_yol.exists():
        try:
            manifest = json.loads(manifest_yol.read_text(encoding="utf-8"))
            beklenen_sha = manifest.get("dosyalar", {}).get("lexemes.json", {}).get("sha256")
            canli_sha = sha256(lex_yol)
            if beklenen_sha and beklenen_sha != canli_sha:
                manifest_uyusmazligi = True
                manifest_detay = {
                    "manifestSha256": beklenen_sha,
                    "canliSha256": canli_sha,
                }
        except Exception as e:
            manifest_uyusmazligi = True
            manifest_detay = {"hata": str(e)}

    gecerli = (
        len(cakisma) == 0
        and toplam == beklenen_toplam
        and len(eksik_veya_bozuk) == 0
        and len(kaldirilmamis) == 0
        and len(hatali_tip) == 0
        and len(fazlalik) == 0
        and not manifest_uyusmazligi
    )

    return {
        "gecerli": gecerli,
        "uygulananFazlar": uygulanan_fazlar,
        "beklenenToplam": beklenen_toplam,
        "canliToplam": toplam,
        "cakismaSayisi": len(cakisma),
        "eksikVeyaBozukSayisi": len(eksik_veya_bozuk),
        "eksikVeyaBozukOrnekler": eksik_veya_bozuk[:5],
        "kaldirilmamisSayisi": len(kaldirilmamis),
        "kaldirilmamisOrnekler": kaldirilmamis[:5],
        "hataliTipSayisi": len(hatali_tip),
        "hataliTipOrnekler": hatali_tip[:5],
        "canlidaOlupSiniflandirmadaOlmayan": len(fazlalik),
        "fazlalikOrnekler": fazlalik[:10],
        "manifestUyusmazligi": manifest_uyusmazligi,
        "manifestDetay": manifest_detay,
    }


# ---- C: Ön-koşul manifest ve işlem günlüğü kilidi ----
def cozulmemis_islem_kontrolu(txn_dizin: Path):
    if not txn_dizin.exists():
        return
    for yol in sorted(txn_dizin.glob("graph_001f_txn_*.json")):
        try:
            kayit = json.loads(yol.read_text(encoding="utf-8"))
        except Exception:
            continue
        if kayit.get("durum") == "FAILED" and kayit.get("uyusmazlikVar"):
            raise SystemExit(
                f"HATA: Çözülmemiş FAILED işlem tespit edildi ({yol.name})! "
                f"Önce kurtarma çalıştırın: --kurtar --txn-yol \"{yol}\""
            )


def manifest_oku_ve_dogrula(manifest_yol: Path, lex_yol: Path, txn_dizin: Path) -> tuple[dict, str]:
    cozulmemis_islem_kontrolu(txn_dizin)

    if not manifest_yol.exists():
        raise SystemExit(f"HATA: Manifest bulunamadı ({manifest_yol}) — işlem reddedildi.")
    try:
        manifest = json.loads(manifest_yol.read_text(encoding="utf-8"))
    except Exception as e:
        raise SystemExit(f"HATA: Manifest okunamadı/bozuk ({e}) — işlem reddedildi.")

    beklenen = manifest.get("dosyalar", {}).get("lexemes.json", {}).get("sha256")
    if not beklenen or not isinstance(beklenen, str):
        raise SystemExit("HATA: Manifest içinde lexemes.json SHA-256 kaydı eksik — işlem reddedildi.")

    mevcut = sha256(lex_yol)
    if mevcut != beklenen:
        raise SystemExit(
            f"HATA: Manifest SHA-256 uyuşmazlığı! Beklenen={beklenen}, Mevcut={mevcut} — işlem reddedildi."
        )
    return manifest, mevcut


def gecici_dosya_hazirla(hedef_dizin: Path, on_ek: str, icerik: str, json_dogrula: bool = True) -> tuple[Path, str]:
    hedef_dizin.mkdir(parents=True, exist_ok=True)
    tmp_yol = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="wb",
            dir=hedef_dizin,
            prefix=on_ek,
            delete=False,
        ) as tmp:
            tmp_yol = Path(tmp.name)
            tmp.write(icerik.encode("utf-8"))
            tmp.flush()
            os.fsync(tmp.fileno())

        if json_dogrula:
            disk_raw = tmp_yol.read_text(encoding="utf-8")
            disk_govde = disk_raw[1:] if disk_raw.startswith("\ufeff") else disk_raw
            json.loads(disk_govde)

        return tmp_yol, sha256(tmp_yol)
    except Exception:
        if tmp_yol is not None and tmp_yol.exists():
            try:
                tmp_yol.unlink()
            except OSError:
                pass
        raise


def atomik_metin_yaz(hedef_yol: Path, icerik: str, json_dogrula: bool = True) -> str:
    tmp_yol, dosya_hash = gecici_dosya_hazirla(
        hedef_yol.parent, f".tmp_{hedef_yol.name}_", icerik, json_dogrula=json_dogrula
    )
    try:
        os.replace(tmp_yol, hedef_yol)
        tmp_yol = None
        return dosya_hash
    finally:
        if tmp_yol is not None and tmp_yol.exists():
            try:
                tmp_yol.unlink()
            except OSError:
                pass


# ---- D: Tam işlem bütünlüğü (PREPARED -> COMMITTED / FAILED) ----
def faz_uygula_ve_yaz(
    final: dict,
    faz_no: int,
    apply: bool,
    lex_yol: Path,
    manifest_yol: Path,
    backup_dizin: Path,
    arsiv_dizin: Path,
    txn_dizin: Path,
    simule_hata: bool = False,
    simule_manifest_hatasi: bool = False,
):
    manifest, baslangic_hash = None, None
    if apply:
        manifest, baslangic_hash = manifest_oku_ve_dogrula(manifest_yol, lex_yol, txn_dizin)

    lexemeler, kapsayici, bicim, sarmalayici = lexemes_yukle(lex_yol)
    kume, aksiyon, yeni_tip = faz_kumesi(final, faz_no)
    indeks, cakisma, _ = canli_indeks(lexemeler)

    if cakisma:
        return {
            "hata": f"Canlı veride mükerrer anahtar: {len(cakisma)} — uygulama durdu",
            "ornekler": cakisma[:5],
        }

    uygulanacak, zaten, hatalar = [], [], []
    for k in kume:
        ana = anahtar(k["lexemeId"], k["kaynak"], k["hedef"], k["via"])
        iliski = indeks.get(ana)
        if iliski is not None and iliski.get("type") == "same_concept_group":
            uygulanacak.append(k)
        elif aksiyon == "yeni_tip" and iliski is not None and iliski.get("type") == yeni_tip:
            zaten.append(k)
        elif aksiyon == "kaldir" and iliski is None:
            zaten.append(k)
        else:
            hatalar.append({"anahtar": ana, "bulunan": iliski})

    if hatalar:
        return {
            "hata": f"{len(hatalar)} kenar kaynakta beklenen durumda değil — uygulama DURDU",
            "ornekler": hatalar[:5],
        }

    once = sum(1 for l in lexemeler for _ in l.get("relatedConcepts") or [])
    uygulanan = 0
    kaldirilan, tiplenen = 0, 0

    if uygulanacak:
        kaynak_harita = {}
        for k in uygulanacak:
            kaynak_harita.setdefault(k["lexemeId"], set()).add(
                anahtar(k["lexemeId"], k["kaynak"], k["hedef"], k["via"])
            )
        for lex in lexemeler:
            lid = lex.get("id")
            if lid not in kaynak_harita:
                continue
            hedefler = kaynak_harita[lid]
            yeni_liste = []
            for iliski in lex.get("relatedConcepts") or []:
                ana = anahtar(lid, lex.get("conceptId"), iliski.get("conceptId"), iliski.get("via"))
                if ana not in hedefler:
                    yeni_liste.append(iliski)
                elif aksiyon == "kaldir":
                    kaldirilan += 1
                else:
                    iliski["type"] = yeni_tip
                    tiplenen += 1
                    yeni_liste.append(iliski)
            if yeni_liste:
                lex["relatedConcepts"] = yeni_liste
            else:
                lex.pop("relatedConcepts", None)
            uygulanan += 1

    sonra = sum(1 for l in lexemeler for _ in l.get("relatedConcepts") or [])
    yedek_yol, arsiv_yol, txn_yol = None, None, None
    yeni_hash = baslangic_hash

    if apply and uygulanacak:
        veri = {"lexemes": lexemeler} if sarmalayici else lexemeler
        metin = json_yeniden_uret(veri, bicim)
        nihai_cikti = bicim_yaz(metin, bicim)

        zaman = time.strftime("%Y%m%d-%H%M%S")
        tmp_lex, tmp_arsiv, tmp_manifest = None, None, None
        lex_committed = False
        arsiv_committed = False
        manifest_committed = False

        try:
            tmp_lex, hedef_yeni_hash = gecici_dosya_hazirla(
                lex_yol.parent, ".tmp_lexemes_001f_", nihai_cikti, json_dogrula=True
            )

            arsiv_dizin.mkdir(parents=True, exist_ok=True)
            arsiv_yol = arsiv_dizin / f"graph_001f_faz{faz_no}_uygulanan_{zaman}.json"
            arsiv_icerik = json.dumps(
                {
                    "faz": faz_no,
                    "tarih": zaman,
                    "aksiyon": aksiyon,
                    "yeniTip": yeni_tip,
                    "kenarSayisi": len(uygulanacak),
                    "oncekiSha256": baslangic_hash,
                    "yeniSha256": hedef_yeni_hash,
                    "kenarlar": uygulanacak,
                },
                ensure_ascii=False,
                indent=2,
            )
            tmp_arsiv, _ = gecici_dosya_hazirla(
                arsiv_dizin, ".tmp_arsiv_001f_", arsiv_icerik, json_dogrula=True
            )

            backup_dizin.mkdir(parents=True, exist_ok=True)
            yedek_yol = backup_dizin / f"lexemes_001f_faz{faz_no}_{zaman}.json"

            yeni_manifest = json.loads(json.dumps(manifest))
            yeni_manifest.setdefault("dosyalar", {})["lexemes.json"] = {
                "sha256": hedef_yeni_hash,
                "bayt": tmp_lex.stat().st_size,
            }
            yeni_manifest.setdefault("uygulamaGecmisi", []).append(
                {
                    "faz": faz_no,
                    "tarih": zaman,
                    "aksiyon": aksiyon,
                    "uygulananKenar": len(uygulanacak),
                    "oncekiSha256": baslangic_hash,
                    "yeniSha256": hedef_yeni_hash,
                    "yedek": yedek_yol.name,
                    "arsiv": arsiv_yol.name,
                }
            )
            manifest_icerik = json.dumps(yeni_manifest, ensure_ascii=False, indent=2)
            tmp_manifest, _ = gecici_dosya_hazirla(
                manifest_yol.parent, ".tmp_manifest_001f_", manifest_icerik, json_dogrula=True
            )

            if sha256(lex_yol) != baslangic_hash:
                raise RuntimeError("Kaynak dosya hazırlık sırasında değişti (TOCTOU hash uyuşmazlığı)!")

            shutil.copy2(lex_yol, yedek_yol)
            if sha256(yedek_yol) != baslangic_hash:
                raise RuntimeError("Alınan yedek dosyasının SHA-256 değeri kaynakla uyuşmuyor!")

            txn_dizin.mkdir(parents=True, exist_ok=True)
            txn_yol = txn_dizin / f"graph_001f_txn_{zaman}_faz{faz_no}.json"
            txn_kaydi = {
                "durum": "PREPARED",
                "faz": faz_no,
                "tarih": zaman,
                "aksiyon": aksiyon,
                "uygulananKenar": len(uygulanacak),
                "lexemesYol": str(lex_yol),
                "manifestYol": str(manifest_yol),
                "yedekYol": str(yedek_yol),
                "arsivYol": str(arsiv_yol),
                "oncekiSha256": baslangic_hash,
                "hedefYeniSha256": hedef_yeni_hash,
                "lexemesDegisti": False,
                "arsivYazildi": False,
                "manifestYazildi": False,
                "uyusmazlikVar": False,
            }
            atomik_metin_yaz(txn_yol, json.dumps(txn_kaydi, ensure_ascii=False, indent=2))

            if simule_hata:
                raise IOError("Simüle edilmiş ön-yazım hatası (--simule-yazim-hatasi).")

            os.replace(tmp_lex, lex_yol)
            tmp_lex = None
            lex_committed = True

            os.replace(tmp_arsiv, arsiv_yol)
            tmp_arsiv = None
            arsiv_committed = True

            if simule_manifest_hatasi:
                raise IOError("Simüle edilmiş manifest yazım hatası (--simule-manifest-hatasi).")

            os.replace(tmp_manifest, manifest_yol)
            tmp_manifest = None
            manifest_committed = True

            yeni_hash = sha256(lex_yol)
            if yeni_hash != hedef_yeni_hash:
                raise RuntimeError("Commit sonrası lexemes.json SHA-256 beklenen hedefle uyuşmadı!")

            txn_kaydi.update(
                {
                    "durum": "COMMITTED",
                    "lexemesDegisti": True,
                    "arsivYazildi": True,
                    "manifestYazildi": True,
                    "uyusmazlikVar": False,
                    "gerceklesenYeniSha256": yeni_hash,
                }
            )
            atomik_metin_yaz(txn_yol, json.dumps(txn_kaydi, ensure_ascii=False, indent=2))

        except Exception as e:
            for gecici in (tmp_lex, tmp_arsiv, tmp_manifest):
                if gecici is not None and gecici.exists():
                    try:
                        gecici.unlink()
                    except OSError:
                        pass

            if not lex_committed:
                if yedek_yol is not None and yedek_yol.exists():
                    try:
                        yedek_yol.unlink()
                    except OSError:
                        pass
                if txn_yol is not None and txn_yol.exists():
                    txn_hata = {
                        "durum": "FAILED",
                        "faz": faz_no,
                        "hata": str(e),
                        "lexemesDegisti": False,
                        "arsivYazildi": False,
                        "manifestYazildi": False,
                        "uyusmazlikVar": False,
                    }
                    atomik_metin_yaz(txn_yol, json.dumps(txn_hata, ensure_ascii=False, indent=2))
                raise SystemExit(
                    f"HATA (FAILED / PRE-COMMIT): Yazım gerçekleşmedi ({e}) — kaynak dosya değişmedi."
                )

            canli_sha = sha256(lex_yol)
            manifest_sha = None
            if manifest_yol.exists():
                try:
                    m_mevcut = json.loads(manifest_yol.read_text(encoding="utf-8"))
                    manifest_sha = m_mevcut.get("dosyalar", {}).get("lexemes.json", {}).get("sha256")
                except Exception:
                    manifest_sha = "(okunamadı)"

            uyusmazlik = (not manifest_committed) or (manifest_sha != canli_sha)
            kurtarma_komutu = (
                f'python scripts/task_graph_001f_apply.py --kurtar --txn-yol "{txn_yol}"'
            )
            txn_kritik = {
                "durum": "FAILED",
                "faz": faz_no,
                "tarih": zaman,
                "hata": str(e),
                "lexemesYol": str(lex_yol),
                "manifestYol": str(manifest_yol),
                "yedekYol": str(yedek_yol) if yedek_yol else None,
                "arsivYol": str(arsiv_yol) if arsiv_committed else None,
                "oncekiSha256": baslangic_hash,
                "canliLexemesSha256": canli_sha,
                "manifestSha256": manifest_sha,
                "lexemesDegisti": True,
                "arsivYazildi": arsiv_committed,
                "manifestYazildi": manifest_committed,
                "uyusmazlikVar": uyusmazlik,
                "kurtarmaKomutu": kurtarma_komutu,
            }
            if txn_yol is not None:
                atomik_metin_yaz(txn_yol, json.dumps(txn_kritik, ensure_ascii=False, indent=2))

            raise SystemExit(
                "KRİTİK HATA (FAILED / POST-REPLACE): lexemes.json değiştirildi ancak işlem tamamlanamadı!\n"
                f"  Sebep                 : {e}\n"
                f"  Canlı lexemes SHA-256 : {canli_sha}\n"
                f"  Manifest SHA-256      : {manifest_sha}\n"
                f"  Uyuşmazlık Var mı?    : {uyusmazlik}\n"
                f"  Doğrulanmış Yedek     : {yedek_yol} (beklenen SHA-256: {baslangic_hash})\n"
                f"  Kurtarma Komutu       : {kurtarma_komutu}"
            )

    return {
        "faz": faz_no,
        "ad": FAZ_AD[faz_no],
        "aksiyon": aksiyon,
        "yeniTip": yeni_tip,
        "bicim": bicim,
        "kumeBoyutu": len(kume),
        "uygulanacak": len(uygulanacak),
        "zatenUygulanmis": len(zaten),
        "hata": 0,
        "etkilenenLexeme": uygulanan if uygulanacak else 0,
        "kaldirilanKenar": kaldirilan,
        "tiplenenKenar": tiplenen,
        "iliskiOnce": once,
        "iliskiSonra": sonra,
        "apply": apply,
        "durum": "COMMITTED" if (apply and uygulanacak) else ("NOOP" if apply else "DRY_RUN"),
        "yedek": yedek_yol.name if yedek_yol else None,
        "arsiv": arsiv_yol.name if arsiv_yol else None,
        "txn": txn_yol.name if txn_yol else None,
        "yeniSha256": yeni_hash if apply else None,
    }


# ---- Kurtarma mekanizması (yedek + SHA-256 doğrulamalı geri alma) ----
def kurtar_txn(txn_yol: Path) -> dict:
    if not txn_yol.exists():
        raise SystemExit(f"HATA: İşlem günlüğü bulunamadı ({txn_yol}) — kurtarma durduruldu.")

    txn = json.loads(txn_yol.read_text(encoding="utf-8"))
    if txn.get("durum") != "FAILED":
        raise SystemExit(f"HATA: İşlem durumu FAILED değil ({txn.get('durum')}) — kurtarma gerekmiyor.")
    if not txn.get("lexemesDegisti"):
        raise SystemExit("HATA: Bu FAILED işlemde lexemes.json değiştirilmemiş (pre-commit hata) — kurtarma gerekmiyor.")

    lex_yol = Path(txn["lexemesYol"])
    manifest_yol = Path(txn["manifestYol"])
    yedek_yol = Path(txn["yedekYol"])
    beklenen_onceki_sha = txn["oncekiSha256"]

    if not yedek_yol.exists():
        raise SystemExit(f"HATA: Yedek dosyası bulunamadı ({yedek_yol}) — kurtarma durduruldu.")

    yedek_sha = sha256(yedek_yol)
    if yedek_sha != beklenen_onceki_sha:
        raise SystemExit(
            f"HATA: Yedek SHA-256 uyuşmazlığı! Beklenen={beklenen_onceki_sha}, Yedek={yedek_sha}"
        )

    tmp_geri = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="wb",
            dir=lex_yol.parent,
            prefix=".tmp_kurtar_001f_",
            delete=False,
        ) as tmp:
            tmp_geri = Path(tmp.name)
            tmp.write(yedek_yol.read_bytes())
            tmp.flush()
            os.fsync(tmp.fileno())

        disk_raw = tmp_geri.read_text(encoding="utf-8")
        json.loads(disk_raw[1:] if disk_raw.startswith("\ufeff") else disk_raw)

        os.replace(tmp_geri, lex_yol)
        tmp_geri = None
    finally:
        if tmp_geri is not None and tmp_geri.exists():
            try:
                tmp_geri.unlink()
            except OSError:
                pass

    geri_sha = sha256(lex_yol)
    if geri_sha != beklenen_onceki_sha:
        raise SystemExit("HATA: Geri yükleme sonrası SHA-256 doğrulaması başarısız!")

    arsiv_str = txn.get("arsivYol")
    if arsiv_str and Path(arsiv_str).exists() and not txn.get("manifestYazildi"):
        try:
            Path(arsiv_str).unlink()
        except OSError:
            pass

    manifest_sha = None
    if manifest_yol.exists():
        m = json.loads(manifest_yol.read_text(encoding="utf-8"))
        manifest_sha = m.get("dosyalar", {}).get("lexemes.json", {}).get("sha256")
        if manifest_sha != geri_sha:
            raise SystemExit(
                f"HATA: Geri yükleme sonrası manifest SHA-256 hâlâ farklı ({manifest_sha} != {geri_sha})."
            )

    txn["durum"] = "ROLLED_BACK"
    txn["uyusmazlikVar"] = False
    txn["geriYuklenenSha256"] = geri_sha
    txn["kurtarmaTarihi"] = time.strftime("%Y%m%d-%H%M%S")
    atomik_metin_yaz(txn_yol, json.dumps(txn, ensure_ascii=False, indent=2))

    return {
        "durum": "ROLLED_BACK",
        "lexemesYol": str(lex_yol),
        "geriYuklenenSha256": geri_sha,
        "manifestSha256": manifest_sha,
        "tutarli": geri_sha == manifest_sha,
    }


def manifest_yaz(final: dict, lexemeler: list, lex_yol: Path, manifest_yol: Path):
    kontrol = dogrula(final, lexemeler, lex_yol, manifest_yol, uygulanan_fazlar=[], manifest_kontrol=False)
    if not kontrol["gecerli"]:
        raise SystemExit(
            f"HATA: Kaynak veri doğrulamadan geçmedi — manifest yazılmadı:\n{json.dumps(kontrol, ensure_ascii=False, indent=2)}"
        )
    dosyalar = {}
    for ad in ["lexemes.json", "concepts.json", "word_families.json", "families.json", "roots.json"]:
        yol = lex_yol if ad == "lexemes.json" else (lex_yol.parent / ad)
        if yol.exists():
            dosyalar[ad] = {"sha256": sha256(yol), "bayt": yol.stat().st_size}
    manifest = {
        "gorev": "TASK-GRAPH-001F Faz 0 — kaynak veri hash kaydı",
        "tarih": time.strftime("%Y-%m-%d"),
        "gitHead": git_head(),
        "dosyalar": dosyalar,
        "birebirKontrol": kontrol,
        "uygulamaGecmisi": [],
        "not": "Uygulama öncesi durum kilidi: --apply öncesinde bu hash'ler doğrulanmalıdır.",
    }
    atomik_metin_yaz(
        manifest_yol,
        json.dumps(manifest, ensure_ascii=False, indent=2),
        json_dogrula=True,
    )
    print(f"Manifest yazildi: {manifest_yol}")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))


def main():
    p = argparse.ArgumentParser(description="TASK-GRAPH-001F kontrollü uygulama")
    p.add_argument("--faz", type=int, choices=[1, 2, 3, 4, 5])
    p.add_argument("--apply", action="store_true", help="Gerçek uygulama (varsayılan dry-run)")
    p.add_argument("--dogrula", action="store_true", help="Faz-duyarlı birebir eşleşme kontrolü")
    p.add_argument(
        "--uygulanan-fazlar",
        type=str,
        default=None,
        help="Doğrulama için beklenen uygulanmış fazlar (örn: '0' veya '1' veya '1,2')",
    )
    p.add_argument("--manifest", action="store_true", help="Hash manifesti üret (Faz 0)")
    p.add_argument("--kurtar", action="store_true", help="FAILED işlem günlüğünden yedekle geri yükle")
    p.add_argument("--txn-yol", type=Path, default=None, help="Kurtarma için işlem günlüğü yolu")
    p.add_argument("--lexemes-yol", type=Path, default=VARSAYILAN_LEX_YOL)
    p.add_argument("--final-yol", type=Path, default=VARSAYILAN_FINAL_YOL)
    p.add_argument("--manifest-yol", type=Path, default=VARSAYILAN_MANIFEST_YOL)
    p.add_argument("--backup-dizin", type=Path, default=VARSAYILAN_BACKUP_DIZIN)
    p.add_argument("--arsiv-dizin", type=Path, default=VARSAYILAN_ARSIV_DIZIN)
    p.add_argument("--txn-dizin", type=Path, default=VARSAYILAN_TXN_DIZIN)
    p.add_argument("--simule-yazim-hatasi", action="store_true", help="Test: pre-replace yazım hatası simüle eder")
    p.add_argument(
        "--simule-manifest-hatasi",
        action="store_true",
        help="Test: os.replace() sonrası manifest yazım hatası simüle eder",
    )
    args = p.parse_args()

    if args.kurtar:
        if args.txn_yol is None:
            raise SystemExit("HATA: --kurtar için --txn-yol parametresi zorunludur.")
        sonuc = kurtar_txn(args.txn_yol)
        print(json.dumps(sonuc, ensure_ascii=False, indent=2))
        return

    final = final_yukle(args.final_yol)

    if args.manifest:
        lexemeler, _, _, _ = lexemes_yukle(args.lexemes_yol)
        manifest_yaz(final, lexemeler, args.lexemes_yol, args.manifest_yol)
        return

    if args.dogrula or args.faz is None:
        lexemeler, _, _, _ = lexemes_yukle(args.lexemes_yol)
        uygulanan = uygulanan_fazlari_coz(args.manifest_yol, args.uygulanan_fazlar)
        sonuc = dogrula(final, lexemeler, args.lexemes_yol, args.manifest_yol, uygulanan)
        print(json.dumps(sonuc, ensure_ascii=False, indent=2))
        if not sonuc["gecerli"]:
            sys.exit(1)
        return

    print(f"== {FAZ_AD[args.faz]} | mod: {'APPLY' if args.apply else 'DRY-RUN'} ==")
    sonuc = faz_uygula_ve_yaz(
        final=final,
        faz_no=args.faz,
        apply=args.apply,
        lex_yol=args.lexemes_yol,
        manifest_yol=args.manifest_yol,
        backup_dizin=args.backup_dizin,
        arsiv_dizin=args.arsiv_dizin,
        txn_dizin=args.txn_dizin,
        simule_hata=args.simule_yazim_hatasi,
        simule_manifest_hatasi=args.simule_manifest_hatasi,
    )
    print(json.dumps(sonuc, ensure_ascii=False, indent=2))
    if "hata" in sonuc and isinstance(sonuc["hata"], str):
        sys.exit(1)

    if args.apply and sonuc.get("uygulanacak", 0) > 0:
        print(f"\nlexemes.json yazıldı (format korunmuş). Yedek: {args.backup_dizin}/{sonuc['yedek']}")
        print(f"Arşiv: {args.arsiv_dizin}/{sonuc['arsiv']}")
        print(f"İşlem günlüğü: {args.txn_dizin}/{sonuc['txn']} (COMMITTED)")
        print("KAPILAR: npx tsc --noEmit && npm run build && npm test && npm run validate:data — hepsi geçmeden commit atılmaz.")


if __name__ == "__main__":
    main()
