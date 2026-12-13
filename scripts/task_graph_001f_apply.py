#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# TASK-GRAPH-001F — Semantic Graph kontrollü uygulama betiği (TASK-GRAPH-001F-SECURITY-R3).

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import uuid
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
VARSAYILAN_FAZ2B_YOL = ROOT / "storage" / "graph_001f_faz2b_dryrun.json"
VARSAYILAN_FAZ2C1_YOL = ROOT / "storage" / "_archive" / "graph_001f_faz2c1_uygulanan_20261213T122939Z.json"
VARSAYILAN_AUDIT2C_YOL = ROOT / "storage" / "graph_001f_808_independent_audit.json"

AYRAC = "|"
GECERLI_SINIFLAR = {
    "INVALID_SEMANTIC",
    "THEMATIC_ONLY",
    "SEMANTIC_CONFIRMED",
    "REVIEW_REQUIRED",
}
GECERLI_FAZ_ETIKETLERI = {"1", "2c", "2c1", "3", "4", "5"}
ALT_FAZ_ESLEME = {
    "1": "1",
    "2c": "2c",
    "2c1": "2c1",
    "2c-1": "2c1",
    "3": "3",
    "4": "4",
    "5": "5",
}


def _gecerli_sha256_mi(deger) -> bool:
    if not isinstance(deger, str):
        return False
    temiz = deger.strip().lower()
    return len(temiz) == 64 and all(c in "0123456789abcdef" for c in temiz)


def manifest_kayit_fazi_coz(kayit: dict, idx: int | None = None) -> str:
    """N8: Manifest uygulamaGecmisi kaydındaki 'faz' veya 'altFaz' (örn. '2C-1') etiketini normalize eder."""
    konum = f" (kayıt #{idx})" if idx is not None else ""
    if not isinstance(kayit, dict):
        raise SystemExit(f"HATA: Manifest uygulamaGecmisi kaydı{konum} sözlük değil — doğrulama durdu.")

    ham_faz = kayit.get("faz")
    ham_alt_faz = kayit.get("altFaz")

    secilen = None
    if ham_faz is not None and str(ham_faz).strip():
        secilen = str(ham_faz).strip()
    elif ham_alt_faz is not None and str(ham_alt_faz).strip():
        secilen = str(ham_alt_faz).strip()

    if not secilen:
        raise SystemExit(
            f"HATA: Manifest geçmişinde faz/altFaz etiketi eksik{konum} — doğrulama durdu."
        )

    norm = ALT_FAZ_ESLEME.get(secilen.lower())
    if norm is None or norm not in GECERLI_FAZ_ETIKETLERI:
        raise SystemExit(
            f"HATA: Manifest geçmişinde geçersiz faz/altFaz etiketi{konum}: {secilen}"
        )
    return norm


def manifest_kayit_sonraki_sha_coz(kayit: dict, idx: int | None = None) -> str:
    """N9: Manifest uygulamaGecmisi kaydındaki 'yeniSha256' veya 'sonrakiSha256' özetini çözümler."""
    konum = f" (kayıt #{idx})" if idx is not None else ""
    yeni_sha = kayit.get("yeniSha256")
    sonraki_sha = kayit.get("sonrakiSha256")

    yeni_temiz = yeni_sha.strip().lower() if isinstance(yeni_sha, str) and yeni_sha.strip() else None
    sonraki_temiz = (
        sonraki_sha.strip().lower() if isinstance(sonraki_sha, str) and sonraki_sha.strip() else None
    )

    if yeni_temiz and sonraki_temiz and yeni_temiz != sonraki_temiz:
        raise SystemExit(
            f"HATA: Manifest geçmiş kaydında{konum} yeniSha256 ve sonrakiSha256 çelişiyor — doğrulama durdu."
        )

    hedef = yeni_temiz or sonraki_temiz
    if not _gecerli_sha256_mi(hedef):
        raise SystemExit(
            f"HATA: Manifest geçmiş kaydında{konum} geçerli yeniSha256/sonrakiSha256 kilidi eksik — doğrulama durdu."
        )
    return hedef


def manifest_gecmis_zinciri_dogrula(manifest: dict, canli_lex_sha: str | None = None) -> list[str]:
    """N8 + N9: Manifest uygulamaGecmisi faz/altFaz etiketlerini ve SHA-256 kilit zincirini doğrular."""
    if not isinstance(manifest, dict):
        raise SystemExit("HATA: Manifest kök yapısı sözlük değil — doğrulama durdu.")

    dosya_sha_ham = manifest.get("dosyalar", {}).get("lexemes.json", {}).get("sha256")
    if not _gecerli_sha256_mi(dosya_sha_ham):
        raise SystemExit("HATA: Manifest içinde geçerli lexemes.json SHA-256 kaydı eksik — doğrulama durdu.")
    dosya_sha = dosya_sha_ham.strip().lower()

    if canli_lex_sha is not None and dosya_sha != canli_lex_sha.strip().lower():
        raise SystemExit(
            f"HATA: Manifest SHA-256 uyuşmazlığı! Beklenen={dosya_sha}, Mevcut={canli_lex_sha} — işlem reddedildi."
        )

    gecmis = manifest.get("uygulamaGecmisi")
    if gecmis is None:
        gecmis = []
    if not isinstance(gecmis, list):
        raise SystemExit("HATA: Manifest uygulamaGecmisi liste değil — doğrulama durdu.")

    cozulen_fazlar: list[str] = []
    onceki_zincir_sonu: str | None = None

    for idx, kayit in enumerate(gecmis):
        norm_faz = manifest_kayit_fazi_coz(kayit, idx)
        onceki_ham = kayit.get("oncekiSha256")
        if not _gecerli_sha256_mi(onceki_ham):
            raise SystemExit(
                f"HATA: Manifest geçmiş kaydında (kayıt #{idx}) geçerli oncekiSha256 eksik — doğrulama durdu."
            )
        onceki_sha = onceki_ham.strip().lower()
        sonraki_sha = manifest_kayit_sonraki_sha_coz(kayit, idx)

        if onceki_zincir_sonu is not None and onceki_sha != onceki_zincir_sonu:
            raise SystemExit(
                f"HATA: Manifest SHA-256 zincir kopukluğu (kayıt #{idx}): "
                f"oncekiSha256={onceki_sha[:16]}… != önceki kayıt sonrakiSha256={onceki_zincir_sonu[:16]}… — doğrulama durdu."
            )

        onceki_zincir_sonu = sonraki_sha
        if norm_faz not in cozulen_fazlar:
            cozulen_fazlar.append(norm_faz)

    if onceki_zincir_sonu is not None:
        if onceki_zincir_sonu != dosya_sha:
            raise SystemExit(
                f"HATA: Manifest son geçmiş kaydı ({onceki_zincir_sonu[:16]}…) "
                f"dosyalar.lexemes.json.sha256 ({dosya_sha[:16]}…) ile uyuşmuyor — doğrulama durdu."
            )
        if canli_lex_sha is not None and onceki_zincir_sonu != canli_lex_sha.strip().lower():
            raise SystemExit(
                f"HATA: Manifest son geçmiş kaydı ({onceki_zincir_sonu[:16]}…) "
                f"canlı lexemes.json SHA-256 ({canli_lex_sha[:16]}…) ile uyuşmuyor — doğrulama durdu."
            )

    return sorted(cozulen_fazlar)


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


# ---- Faz tanımları (--faz 2 geniş seçicisi SECURITY-R3 ile kaldırıldı) ----
def kenar_fazi(k: dict) -> str:
    sinif = k["sinif"]
    if sinif == "INVALID_SEMANTIC":
        return "1"
    if sinif == "THEMATIC_ONLY":
        kanit = k.get("kanit") or {}
        if kanit.get("morfolojik") or kanit.get("anatomik"):
            return "2_KARANTINA"
        return "3"
    if sinif == "SEMANTIC_CONFIRMED":
        return "4"
    if sinif == "REVIEW_REQUIRED":
        return "5"
    raise SystemExit(f"HATA: Kenar fazı belirlenemedi ({sinif})")


def onayli_liste_yukle(yol: Path, final: dict, faz_no: str) -> dict:
    """Onaylı kenar listesi artefaktını yükler, şema/mükerrerlik/aidiyet denetimi yapar."""
    if not yol.exists():
        raise SystemExit(f"HATA: Onaylı kenar listesi artefaktı bulunamadı ({yol}) — işlem durduruldu.")
    try:
        veri = json.loads(yol.read_text(encoding="utf-8"))
    except Exception as e:
        raise SystemExit(f"HATA: Onaylı kenar listesi JSON parse hatası ({e}) — işlem durduruldu.")

    if isinstance(veri, list):
        kume = veri
        sarmal = {"kenarlar": kume}
    elif isinstance(veri, dict):
        kume = None
        for aday_anahtar in ("kesinCikarilabilirAnahtarlar", "kenarlar", "adaylar", "candidates", "secilenKenarlar", "kayitlar"):
            if isinstance(veri.get(aday_anahtar), list):
                kume = veri[aday_anahtar]
                break
        if kume is None:
            raise SystemExit(
                "HATA: Onaylı kenar listesinde geçerli kenar listesi anahtarı bulunamadı — işlem durduruldu."
            )
        sarmal = veri
    else:
        raise SystemExit("HATA: Onaylı kenar listesi kök yapısı geçersiz — işlem durduruldu.")

    if not kume:
        raise SystemExit("HATA: Onaylı kenar listesi boş — işlem durduruldu.")

    ozet = sarmal.get("ozet") if isinstance(sarmal.get("ozet"), dict) else {}
    for ozet_alan in ("kesinCikarilabilir", "kenarSayisi", "onayliKenarSayisi", "adaySayisi", "toplam"):
        beklenen = ozet.get(ozet_alan)
        if isinstance(beklenen, int) and len(kume) != beklenen:
            raise SystemExit(
                f"HATA: Onaylı kenar listesi özetle tutarsız (liste={len(kume)}, {ozet_alan}={beklenen}) — işlem durduruldu."
            )
    ust_cikarilan = sarmal.get("cikarilanSayi")
    if isinstance(ust_cikarilan, int) and len(kume) != ust_cikarilan:
        raise SystemExit(
            f"HATA: Onaylı/arşiv kenar listesi cikarilanSayi ile tutarsız (liste={len(kume)}, cikarilanSayi={ust_cikarilan}) — işlem durduruldu."
        )

    final_harita = {
        anahtar(k["lexemeId"], k["kaynak"], k["hedef"], k["via"]): k for k in final["kenarlar"]
    }

    gorulen = set()
    for idx, k in enumerate(kume):
        if not isinstance(k, dict):
            raise SystemExit(f"HATA: Onaylı liste kaydı #{idx} sözlük değil — işlem durduruldu.")
        for alan in ("lexemeId", "kaynak", "hedef", "via"):
            if not isinstance(k.get(alan), str) or not k[alan].strip():
                raise SystemExit(f"HATA: Onaylı liste kaydı #{idx} '{alan}' alanı eksik — işlem durduruldu.")
        ana = anahtar(k["lexemeId"], k["kaynak"], k["hedef"], k["via"])
        if ana in gorulen:
            raise SystemExit(f"HATA: Onaylı kenar listesinde mükerrer anahtar ({ana}) — işlem durduruldu.")
        gorulen.add(ana)

        if ana not in final_harita:
            raise SystemExit(
                f"HATA: Onaylı liste kaydı #{idx} ({ana}) ana sınıflandırma artefaktında yok — işlem durduruldu."
            )
        if faz_no in {"2c", "2c1"} and final_harita[ana]["sinif"] != "THEMATIC_ONLY":
            raise SystemExit(
                f"HATA: Faz {faz_no.upper()} onaylı liste kaydı #{idx} ({ana}) THEMATIC_ONLY sınıfında değil "
                f"({final_harita[ana]['sinif']}) — işlem durduruldu."
            )

    return {"veri": sarmal, "kume": list(kume), "anahtarlar": gorulen}


def audit2c_yukle(yol: Path, beklenen_boyut: int) -> dict:
    """808/alt-küme bağımsız denetim artefaktını yükler (engel/uyarı sayıları için)."""
    if not yol.exists():
        raise SystemExit(f"HATA: Bağımsız denetim artefaktı bulunamadı ({yol}) — işlem durduruldu.")
    try:
        veri = json.loads(yol.read_text(encoding="utf-8"))
    except Exception as e:
        raise SystemExit(f"HATA: Bağımsız denetim artefaktı JSON parse hatası ({e}) — işlem durduruldu.")
    ozet = veri.get("ozet") or {}
    for alan in ("denetlenenKenar", "hardBlockers", "softWarnings"):
        if not isinstance(ozet.get(alan), int):
            raise SystemExit(f"HATA: Denetim artefaktında 'ozet.{alan}' eksik — işlem durduruldu.")
    if ozet["denetlenenKenar"] != beklenen_boyut:
        raise SystemExit(
            f"HATA: Denetim artefaktı ({ozet['denetlenenKenar']}) ile onaylı küme ({beklenen_boyut}) boyut olarak uyuşmuyor — işlem durduruldu."
        )
    return veri


def onayli_artefakt_sha_dogrula(
    artefakt_yol: Path,
    faz_no: str,
    apply: bool,
    cli_sha256: str | None,
    manifest: dict | None,
) -> str:
    """Düzeltme 3: Seçim/onaylı kenar listesi artefaktı için zorunlu SHA-256 kilidi doğrulaması."""
    gercek_sha = sha256(artefakt_yol).lower()

    beklenen_sha = None
    if cli_sha256 is not None:
        temiz = cli_sha256.strip().lower()
        if len(temiz) != 64 or any(c not in "0123456789abcdef" for c in temiz):
            raise SystemExit(
                f"HATA: Geçersiz --onayli-liste-sha256 biçimi ({cli_sha256}) — 64 haneli hex bekleniyor."
            )
        beklenen_sha = temiz
    elif isinstance(manifest, dict):
        kilitlemeler = manifest.get("onayliArtefaktlar")
        if isinstance(kilitlemeler, dict):
            kayit = kilitlemeler.get(faz_no) or kilitlemeler.get(artefakt_yol.name)
            if isinstance(kayit, str) and kayit.strip():
                beklenen_sha = kayit.strip().lower()
            elif isinstance(kayit, dict) and isinstance(kayit.get("sha256"), str):
                beklenen_sha = kayit["sha256"].strip().lower()

    if apply and not beklenen_sha:
        raise SystemExit(
            "HATA: Onaylı kenar listesi SHA-256 kilidi eksik! "
            "--apply için --onayli-liste-sha256 <sha256> veya manifest['onayliArtefaktlar'] kilidi zorunludur."
        )

    if beklenen_sha and gercek_sha != beklenen_sha:
        raise SystemExit(
            f"HATA: Onaylı kenar listesi SHA-256 uyuşmazlığı! "
            f"Beklenen={beklenen_sha}, Mevcut={gercek_sha} ({artefakt_yol}) — işlem reddedildi."
        )

    return gercek_sha


def faz_kumesi(
    final: dict,
    faz_no: str,
    faz2b_yol: Path = VARSAYILAN_FAZ2B_YOL,
    faz2c1_yol: Path = VARSAYILAN_FAZ2C1_YOL,
    onayli_liste_yol: Path | None = None,
):
    if faz_no == "2" or faz_no not in GECERLI_FAZ_ETIKETLERI:
        raise SystemExit(
            f"HATA: Geçersiz veya güvenlik kararıyla kaldırılmış faz seçicisi (--faz {faz_no}). "
            "İzin verilen fazlar: 1, 2c, 2c1, 3, 4, 5."
        )

    if onayli_liste_yol is not None:
        yuklenen = onayli_liste_yukle(onayli_liste_yol, final, faz_no)
        aksiyon, yeni_tip = FAZ_AKSIYON[faz_no]
        if faz_no in {"1", "3", "4", "5"}:
            for idx, k in enumerate(yuklenen["kume"]):
                ana = anahtar(k["lexemeId"], k["kaynak"], k["hedef"], k["via"])
                f_kayit = next(
                    x
                    for x in final["kenarlar"]
                    if anahtar(x["lexemeId"], x["kaynak"], x["hedef"], x["via"]) == ana
                )
                if kenar_fazi(f_kayit) != faz_no:
                    raise SystemExit(
                        f"HATA: Onaylı liste kaydı #{idx} ({ana}) Faz {faz_no} sınıfına ait değil — işlem durduruldu."
                    )
        return yuklenen["kume"], aksiyon, yeni_tip, yuklenen["veri"], onayli_liste_yol

    kenarlar = final["kenarlar"]
    if faz_no == "1":
        return [k for k in kenarlar if kenar_fazi(k) == "1"], "kaldir", None, final, None
    if faz_no == "2c":
        yuklenen = onayli_liste_yukle(faz2b_yol, final, "2c")
        if not isinstance(yuklenen["veri"].get("canliLexemesSha256"), str) or not yuklenen["veri"]["canliLexemesSha256"].strip():
            raise SystemExit("HATA: Faz 2B/2C artefaktında canliLexemesSha256 kaydı yok — işlem durduruldu.")
        return yuklenen["kume"], "kaldir", None, yuklenen["veri"], faz2b_yol
    if faz_no == "2c1":
        yuklenen = onayli_liste_yukle(faz2c1_yol, final, "2c1")
        kilit_sha = yuklenen["veri"].get("canliLexemesSha256") or yuklenen["veri"].get("oncekiLexemesSha256")
        if not isinstance(kilit_sha, str) or not kilit_sha.strip():
            raise SystemExit("HATA: Faz 2C-1 artefaktında canliLexemesSha256/oncekiLexemesSha256 kaydı yok — işlem durduruldu.")
        return yuklenen["kume"], "kaldir", None, yuklenen["veri"], faz2c1_yol
    if faz_no == "3":
        return [k for k in kenarlar if kenar_fazi(k) == "3"], "yeni_tip", "thematic_group", final, None
    if faz_no == "4":
        return [k for k in kenarlar if kenar_fazi(k) == "4"], "yeni_tip", "related", final, None
    if faz_no == "5":
        return [k for k in kenarlar if kenar_fazi(k) == "5"], "kaldir", None, final, None
    raise SystemExit(f"Geçersiz faz: {faz_no}")


FAZ_AKSIYON = {
    "1": ("kaldir", None),
    "2c": ("kaldir", None),
    "2c1": ("kaldir", None),
    "3": ("yeni_tip", "thematic_group"),
    "4": ("yeni_tip", "related"),
    "5": ("kaldir", None),
}

FAZ_AD = {
    "1": "Faz 1 — INVALID_SEMANTIC kaldırma",
    "2c": "Faz 2C — Onaylı SAFE_EXTRACT ayrımı (morfoloji katmanına)",
    "2c1": "Faz 2C-1 — Onaylı 637 SAFE_EXTRACT ayrımı (morfoloji katmanına)",
    "3": "Faz 3 — tema THEMATIC -> thematic_group retype",
    "4": "Faz 4 — SEMANTIC_CONFIRMED -> related (insan örneklemi onayı gerekir!)",
    "5": "Faz 5 — REVIEW_REQUIRED karantina (ayrı kabul gerekir!)",
}


# ---- Faz-duyarlı doğrulama ----
def uygulanan_fazlari_coz(manifest_yol: Path, acik_fazlar: str | None) -> list[str]:
    if acik_fazlar is not None:
        parcalar = [p.strip() for p in acik_fazlar.split(",") if p.strip()]
        if not parcalar or parcalar == ["0"]:
            return []
        sonuc = []
        for p in parcalar:
            if p not in GECERLI_FAZ_ETIKETLERI:
                raise SystemExit(f"HATA: Geçersiz veya kaldırılmış faz etiketi (--uygulanan-fazlar): {p}")
            if p not in sonuc:
                sonuc.append(p)
        return sorted(sonuc)

    if manifest_yol.exists():
        try:
            manifest = json.loads(manifest_yol.read_text(encoding="utf-8"))
            return manifest_gecmis_zinciri_dogrula(manifest)
        except SystemExit:
            raise
        except Exception as e:
            raise SystemExit(f"HATA: Manifest okunamadı ({e}) — doğrulama durdu.")
    return []


def manifest_2c1_arsiv_yolu_coz(manifest_yol: Path, varsayilan_yol: Path) -> Path:
    """Manifest uygulamaGecmisi içindeki 2c1 kaydından gerçek uygulama arşivi yolunu çözer."""
    if manifest_yol.exists():
        try:
            manifest = json.loads(manifest_yol.read_text(encoding="utf-8"))
            for idx, kayit in enumerate(manifest.get("uygulamaGecmisi") or []):
                if manifest_kayit_fazi_coz(kayit, idx) == "2c1":
                    arsiv_deger = kayit.get("arsiv")
                    if isinstance(arsiv_deger, str) and arsiv_deger.strip():
                        ham_yol = Path(arsiv_deger.strip().replace(chr(92), "/"))
                        adaylar = [
                            ham_yol if ham_yol.is_absolute() else (ROOT / ham_yol),
                            manifest_yol.parent / "_archive" / ham_yol.name,
                            VARSAYILAN_ARSIV_DIZIN / ham_yol.name,
                        ]
                        for aday in adaylar:
                            if aday.exists():
                                return aday
        except Exception:
            pass
    return varsayilan_yol


def dogrula(
    final: dict,
    lexemeler: list,
    lex_yol: Path,
    manifest_yol: Path,
    uygulanan_fazlar: list[str],
    manifest_kontrol: bool = True,
    faz2b_yol: Path = VARSAYILAN_FAZ2B_YOL,
    faz2c1_yol: Path = VARSAYILAN_FAZ2C1_YOL,
    onayli_liste_yol: Path | None = None,
) -> dict:
    indeks, cakisma, toplam = canli_indeks(lexemeler)
    uygulanan_set = set(uygulanan_fazlar)

    safe_set_2c = None
    if "2c" in uygulanan_set:
        kaynak_2c = onayli_liste_yol if onayli_liste_yol is not None else faz2b_yol
        yuklenen_2c = onayli_liste_yukle(kaynak_2c, final, "2c")
        safe_set_2c = yuklenen_2c["anahtarlar"]

    safe_set_2c1 = None
    if "2c1" in uygulanan_set:
        if onayli_liste_yol is not None:
            kaynak_2c1 = onayli_liste_yol
        else:
            kaynak_2c1 = manifest_2c1_arsiv_yolu_coz(manifest_yol, faz2c1_yol)
        yuklenen_2c1 = onayli_liste_yukle(kaynak_2c1, final, "2c1")
        safe_set_2c1 = yuklenen_2c1["anahtarlar"]

    eksik_veya_bozuk = []
    kaldirilmamis = []
    hatali_tip = []
    beklenen_toplam = 0

    for k in final["kenarlar"]:
        ana = anahtar(k["lexemeId"], k["kaynak"], k["hedef"], k["via"])
        if safe_set_2c1 is not None and ana in safe_set_2c1:
            faz_no = "2c1"
        elif safe_set_2c is not None and ana in safe_set_2c:
            faz_no = "2c"
        else:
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
        canli_sha = sha256(lex_yol)
        try:
            manifest = json.loads(manifest_yol.read_text(encoding="utf-8"))
            manifest_fazlar = manifest_gecmis_zinciri_dogrula(manifest, canli_lex_sha=canli_sha)
            if sorted(uygulanan_fazlar) != manifest_fazlar:
                manifest_uyusmazligi = True
                manifest_detay = {
                    "hata": (
                        f"Doğrulanan faz kümesi ({sorted(uygulanan_fazlar)}) ile "
                        f"manifest uygulamaGecmisi fazları ({manifest_fazlar}) uyuşmuyor."
                    ),
                    "manifestFazlar": manifest_fazlar,
                    "uygulananFazlar": sorted(uygulanan_fazlar),
                    "canliSha256": canli_sha,
                }
        except (Exception, SystemExit) as e:
            manifest_uyusmazligi = True
            manifest_detay = {"hata": str(e), "canliSha256": canli_sha}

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
        except Exception as e:
            raise SystemExit(
                f"HATA: Bozuk işlem günlüğü tespit edildi ({yol.name}: {e}) — işlem durduruldu."
            )
        durum = kayit.get("durum")
        if durum == "PREPARED":
            raise SystemExit(
                f"HATA: Tamamlanmamış PREPARED işlem tespit edildi ({yol.name})! "
                f"Önce kurtarma çalıştırın: --kurtar --txn-yol \"{yol}\""
            )
        if durum == "FAILED" and (
            kayit.get("uyusmazlikVar") or kayit.get("lexemesDegisti") or kayit.get("manifestYazildi")
        ):
            raise SystemExit(
                f"HATA: Çözülmemiş FAILED işlem tespit edildi ({yol.name})! "
                f"Önce kurtarma çalıştırın: --kurtar --txn-yol \"{yol}\""
            )


def manifest_oku_ve_dogrula(manifest_yol: Path, lex_yol: Path, txn_dizin: Path) -> tuple[dict, str, str]:
    cozulmemis_islem_kontrolu(txn_dizin)

    if not manifest_yol.exists():
        raise SystemExit(f"HATA: Manifest bulunamadı ({manifest_yol}) — işlem reddedildi.")
    try:
        manifest = json.loads(manifest_yol.read_text(encoding="utf-8"))
    except Exception as e:
        raise SystemExit(f"HATA: Manifest okunamadı/bozuk ({e}) — işlem reddedildi.")

    if not isinstance(manifest, dict):
        raise SystemExit("HATA: Manifest kök yapısı sözlük değil — işlem reddedildi.")

    mevcut = sha256(lex_yol)
    manifest_gecmis_zinciri_dogrula(manifest, canli_lex_sha=mevcut)
    return manifest, mevcut, sha256(manifest_yol)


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


# ---- D: Tam işlem bütünlüğü (PREPARED -> COMMITTED / FAILED -> ROLLED_BACK) ----
def faz_uygula_ve_yaz(
    final: dict,
    faz_no: str,
    apply: bool,
    lex_yol: Path,
    manifest_yol: Path,
    backup_dizin: Path,
    arsiv_dizin: Path,
    txn_dizin: Path,
    final_yol: Path = VARSAYILAN_FINAL_YOL,
    faz2b_yol: Path = VARSAYILAN_FAZ2B_YOL,
    faz2c1_yol: Path = VARSAYILAN_FAZ2C1_YOL,
    audit2c_yol: Path | None = VARSAYILAN_AUDIT2C_YOL,
    onayli_liste_yol: Path | None = None,
    onayli_liste_sha256: str | None = None,
    beklenen_once: int | None = None,
    beklenen_sonra: int | None = None,
    beklenen_degisim: int | None = None,
    simule_hata: bool = False,
    simule_manifest_hatasi: bool = False,
    simule_post_manifest_hatasi: bool = False,
    engelleri_kabul: bool = False,
):
    manifest, baslangic_hash, baslangic_manifest_hash = None, None, None
    if apply:
        manifest, baslangic_hash, baslangic_manifest_hash = manifest_oku_ve_dogrula(
            manifest_yol, lex_yol, txn_dizin
        )
    elif manifest_yol.exists():
        try:
            manifest = json.loads(manifest_yol.read_text(encoding="utf-8"))
        except Exception:
            manifest = None

    lexemeler, kapsayici, bicim, sarmalayici = lexemes_yukle(lex_yol)
    kume, aksiyon, yeni_tip, secim_veri, aktif_secim_yol = faz_kumesi(
        final, faz_no, faz2b_yol=faz2b_yol, faz2c1_yol=faz2c1_yol, onayli_liste_yol=onayli_liste_yol
    )

    # Düzeltme 3: Onaylı kenar listesi / seçim artefaktı SHA-256 kilidi
    kilitleme_yolu = aktif_secim_yol if aktif_secim_yol is not None else final_yol
    artefakt_sha256 = onayli_artefakt_sha_dogrula(
        artefakt_yol=kilitleme_yolu,
        faz_no=faz_no,
        apply=apply,
        cli_sha256=onayli_liste_sha256,
        manifest=manifest,
    )

    indeks, cakisma, _ = canli_indeks(lexemeler)

    # Seçim artefaktı canlı lexemes.json SHA-256 kilidi taşıyorsa kontrol et (idempotent NOOP durumu dahil)
    kilitli_lex_sha = (
        (secim_veri.get("canliLexemesSha256") or secim_veri.get("oncekiLexemesSha256"))
        if isinstance(secim_veri, dict)
        else None
    )
    if isinstance(kilitli_lex_sha, str) and kilitli_lex_sha.strip():
        gercek_sha = sha256(lex_yol)
        idempotent_uygulandi = False
        if isinstance(manifest, dict):
            manifest_gecmis_zinciri_dogrula(manifest, canli_lex_sha=gercek_sha)
            for idx, kayit in enumerate(manifest.get("uygulamaGecmisi") or []):
                kayit_fazi = manifest_kayit_fazi_coz(kayit, idx)
                kayit_sonraki_sha = manifest_kayit_sonraki_sha_coz(kayit, idx)
                if (
                    kayit_fazi == faz_no
                    and str(kayit.get("oncekiSha256", "")).strip().lower() == kilitli_lex_sha.strip().lower()
                    and kayit_sonraki_sha == gercek_sha.lower()
                ):
                    idempotent_uygulandi = True
                    break
        if kilitli_lex_sha.strip() != gercek_sha and not idempotent_uygulandi:
            raise SystemExit(
                "HATA (KİLİT SAPMASI): Seçim artefaktının kilitlediği lexemes.json "
                f"hash'i ({kilitli_lex_sha[:16]}…) mevcut durumdan ({gercek_sha[:16]}…) farklı — işlem durduruldu."
            )

    # Faz 2C bağımsız denetim engelleri (audit2c_yol verildiyse kontrol edilir)
    audit = None
    if faz_no == "2c" and audit2c_yol is not None and audit2c_yol.exists():
        audit = audit2c_yukle(audit2c_yol, len(kume))
        hard = audit["ozet"]["hardBlockers"]
        if apply and hard > 0 and not engelleri_kabul:
            raise SystemExit(
                f"HATA: {len(kume)} kümesinde {hard} sert engel (REGISTRY_MEMBERSHIP_GAP — morfoloji "
                "katmanında yeniden erişilebilirlik kaydı eksik) var. Uygulama için mimar "
                "onayı gereklidir: --engelleri-kabul"
            )

    if cakisma:
        raise SystemExit(f"HATA: Canlı veride mükerrer anahtar ({len(cakisma)}) — işlem durduruldu.")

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
        raise SystemExit(
            f"HATA: {len(hatalar)} kenar kaynakta beklenen durumda değil — uygulama DURDU "
            f"(örnek: {hatalar[0]['anahtar']})."
        )

    once = sum(1 for l in lexemeler for _ in l.get("relatedConcepts") or [])

    # Düzeltme 4: Ön-mutasyon ilişki sayısı kabul kapıları
    if beklenen_once is not None and once != beklenen_once:
        raise SystemExit(
            f"HATA (KABUL KAPISI): Uygulama öncesi ilişki sayısı uyuşmuyor "
            f"(beklenen={beklenen_once}, mevcut={once}) — işlem durduruldu."
        )
    if beklenen_degisim is not None and len(uygulanacak) != beklenen_degisim:
        raise SystemExit(
            f"HATA (KABUL KAPISI): Uygulanacak kenar sayısı uyuşmuyor "
            f"(beklenen={beklenen_degisim}, mevcut={len(uygulanacak)}) — işlem durduruldu."
        )

    # Hedef-dışı kenarların ve sarmalayıcı üst-düzey anahtarların mutasyon öncesi anlık görüntüsü
    hedef_anahtarlar = {
        anahtar(k["lexemeId"], k["kaynak"], k["hedef"], k["via"]) for k in uygulanacak
    }
    korunan_kenar_goruntusu = {
        ana: json.dumps(iliski, ensure_ascii=False, sort_keys=True)
        for ana, iliski in indeks.items()
        if ana not in hedef_anahtarlar
    }
    sarmalayici_ek_alanlar_once = (
        {
            k: json.dumps(v, ensure_ascii=False, sort_keys=True)
            for k, v in kapsayici.items()
            if k != "lexemes"
        }
        if sarmalayici
        else None
    )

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

    # Düzeltme 4: Son-mutasyon bellek-içi kabul kapıları (disk yazımı öncesi)
    if aksiyon == "kaldir":
        if kaldirilan != len(uygulanacak) or sonra != once - len(uygulanacak):
            raise SystemExit(
                f"HATA (KABUL KAPISI): Kaldırma sayım tutarsızlığı "
                f"(once={once}, sonra={sonra}, kaldirilan={kaldirilan}, hedef={len(uygulanacak)}) — yazım durduruldu."
            )
    else:
        if tiplenen != len(uygulanacak) or sonra != once:
            raise SystemExit(
                f"HATA (KABUL KAPISI): Tip güncelleme sayım tutarsızlığı "
                f"(once={once}, sonra={sonra}, tiplenen={tiplenen}, hedef={len(uygulanacak)}) — yazım durduruldu."
            )

    if beklenen_sonra is not None and sonra != beklenen_sonra:
        raise SystemExit(
            f"HATA (KABUL KAPISI): Uygulama sonrası ilişki sayısı uyuşmuyor "
            f"(beklenen={beklenen_sonra}, mevcut={sonra}) — yazım durduruldu."
        )

    # Hedef-dışı kenarların birebir korunduğunu doğrula
    sonraki_indeks, sonraki_cakisma, _ = canli_indeks(lexemeler)
    if sonraki_cakisma:
        raise SystemExit("HATA (KABUL KAPISI): Mutasyon sonrası mükerrer anahtar oluştu — yazım durduruldu.")
    for ana, beklenen_json in korunan_kenar_goruntusu.items():
        yeni_iliski = sonraki_indeks.get(ana)
        if yeni_iliski is None or json.dumps(yeni_iliski, ensure_ascii=False, sort_keys=True) != beklenen_json:
            raise SystemExit(
                f"HATA (KABUL KAPISI): Hedef-dışı kenar değişikliğe uğradı ({ana}) — yazım durduruldu."
            )

    yedek_yol, manifest_yedek_yol, arsiv_yol, txn_yol = None, None, None, None
    yeni_hash = baslangic_hash

    if apply and uygulanacak:
        # Düzeltme 1: JSON sarmalayıcı ek alanlarının korunması
        if sarmalayici:
            kapsayici["lexemes"] = lexemeler
            sarmalayici_ek_alanlar_sonra = {
                k: json.dumps(v, ensure_ascii=False, sort_keys=True)
                for k, v in kapsayici.items()
                if k != "lexemes"
            }
            if sarmalayici_ek_alanlar_sonra != sarmalayici_ek_alanlar_once:
                raise SystemExit("HATA: JSON sarmalayıcı ek alanları korunamadı — yazım durduruldu.")
            veri = kapsayici
        else:
            veri = lexemeler

        metin = json_yeniden_uret(veri, bicim)
        nihai_cikti = bicim_yaz(metin, bicim)

        zaman = f"{time.strftime('%Y%m%d-%H%M%S')}_{os.getpid()}_{uuid.uuid4().hex[:6]}"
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
                    "artefaktSha256": artefakt_sha256,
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
            manifest_yedek_yol = backup_dizin / f"manifest_001f_faz{faz_no}_{zaman}.json"

            yeni_manifest = json.loads(json.dumps(manifest))
            yeni_manifest.setdefault("dosyalar", {})["lexemes.json"] = {
                "sha256": hedef_yeni_hash,
                "bayt": tmp_lex.stat().st_size,
            }
            yeni_manifest.setdefault("onayliArtefaktlar", {})[faz_no] = {
                "dosya": kilitleme_yolu.name,
                "sha256": artefakt_sha256,
            }
            yeni_manifest.setdefault("uygulamaGecmisi", []).append(
                {
                    "faz": faz_no,
                    "tarih": zaman,
                    "aksiyon": aksiyon,
                    "uygulananKenar": len(uygulanacak),
                    "iliskiOnce": once,
                    "iliskiSonra": sonra,
                    "artefaktSha256": artefakt_sha256,
                    "oncekiSha256": baslangic_hash,
                    "yeniSha256": hedef_yeni_hash,
                    "yedek": yedek_yol.name,
                    "manifestYedek": manifest_yedek_yol.name,
                    "arsiv": arsiv_yol.name,
                }
            )
            manifest_icerik = json.dumps(yeni_manifest, ensure_ascii=False, indent=2)
            tmp_manifest, hedef_manifest_hash = gecici_dosya_hazirla(
                manifest_yol.parent, ".tmp_manifest_001f_", manifest_icerik, json_dogrula=True
            )

            if sha256(lex_yol) != baslangic_hash:
                raise RuntimeError("Kaynak dosya hazırlık sırasında değişti (TOCTOU hash uyuşmazlığı)!")
            if sha256(manifest_yol) != baslangic_manifest_hash:
                raise RuntimeError("Manifest dosyası hazırlık sırasında değişti (TOCTOU hash uyuşmazlığı)!")

            shutil.copy2(lex_yol, yedek_yol)
            if sha256(yedek_yol) != baslangic_hash:
                raise RuntimeError("Alınan lexemes yedek dosyasının SHA-256 değeri kaynakla uyuşmuyor!")

            shutil.copy2(manifest_yol, manifest_yedek_yol)
            if sha256(manifest_yedek_yol) != baslangic_manifest_hash:
                raise RuntimeError("Alınan manifest yedek dosyasının SHA-256 değeri kaynakla uyuşmuyor!")

            txn_dizin.mkdir(parents=True, exist_ok=True)
            txn_yol = txn_dizin / f"graph_001f_txn_{zaman}_faz{faz_no}.json"
            txn_kaydi = {
                "durum": "PREPARED",
                "faz": faz_no,
                "tarih": zaman,
                "aksiyon": aksiyon,
                "uygulananKenar": len(uygulanacak),
                "iliskiOnce": once,
                "iliskiSonra": sonra,
                "artefaktSha256": artefakt_sha256,
                "lexemesYol": str(lex_yol),
                "manifestYol": str(manifest_yol),
                "yedekYol": str(yedek_yol),
                "manifestYedekYol": str(manifest_yedek_yol),
                "arsivYol": str(arsiv_yol),
                "oncekiSha256": baslangic_hash,
                "oncekiManifestSha256": baslangic_manifest_hash,
                "hedefYeniSha256": hedef_yeni_hash,
                "hedefYeniManifestSha256": hedef_manifest_hash,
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

            if simule_post_manifest_hatasi:
                raise IOError("Simüle edilmiş post-manifest hatası (--simule-post-manifest-hatasi).")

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
                    "gerceklesenYeniManifestSha256": sha256(manifest_yol),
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
                for ydk in (yedek_yol, manifest_yedek_yol):
                    if ydk is not None and ydk.exists():
                        try:
                            ydk.unlink()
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
            manifest_dosya_sha = sha256(manifest_yol) if manifest_yol.exists() else None
            if manifest_yol.exists():
                try:
                    m_mevcut = json.loads(manifest_yol.read_text(encoding="utf-8"))
                    manifest_sha = m_mevcut.get("dosyalar", {}).get("lexemes.json", {}).get("sha256")
                except Exception:
                    manifest_sha = "(okunamadı)"

            uyusmazlik = (
                (not manifest_committed)
                or (manifest_sha != canli_sha)
                or simule_post_manifest_hatasi
            )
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
                "manifestYedekYol": str(manifest_yedek_yol) if manifest_yedek_yol else None,
                "arsivYol": str(arsiv_yol) if arsiv_committed else None,
                "oncekiSha256": baslangic_hash,
                "oncekiManifestSha256": baslangic_manifest_hash,
                "canliLexemesSha256": canli_sha,
                "manifestLexemesSha256": manifest_sha,
                "manifestDosyaSha256": manifest_dosya_sha,
                "lexemesDegisti": True,
                "arsivYazildi": arsiv_committed,
                "manifestYazildi": manifest_committed,
                "uyusmazlikVar": uyusmazlik,
                "kurtarmaKomutu": kurtarma_komutu,
            }
            if txn_yol is not None:
                atomik_metin_yaz(txn_yol, json.dumps(txn_kritik, ensure_ascii=False, indent=2))

            raise SystemExit(
                "KRİTİK HATA (FAILED / POST-REPLACE): işlem yarıda kaldı!\n"
                f"  Sebep                 : {e}\n"
                f"  Canlı lexemes SHA-256 : {canli_sha}\n"
                f"  Manifest içi SHA-256  : {manifest_sha}\n"
                f"  Uyuşmazlık Var mı?    : {uyusmazlik}\n"
                f"  Doğrulanmış Yedek     : {yedek_yol} (beklenen SHA-256: {baslangic_hash})\n"
                f"  Manifest Yedeği       : {manifest_yedek_yol} (beklenen SHA-256: {baslangic_manifest_hash})\n"
                f"  Kurtarma Komutu       : {kurtarma_komutu}"
            )

    sonuc = {
        "faz": faz_no,
        "ad": FAZ_AD[faz_no],
        "aksiyon": aksiyon,
        "yeniTip": yeni_tip,
        "bicim": bicim,
        "sarmalayici": sarmalayici,
        "artefaktSha256": artefakt_sha256,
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
        "manifestYedek": manifest_yedek_yol.name if manifest_yedek_yol else None,
        "arsiv": arsiv_yol.name if arsiv_yol else None,
        "txn": txn_yol.name if txn_yol else None,
        "yeniSha256": yeni_hash if apply else None,
    }
    if audit is not None:
        sonuc["denetim"] = {
            "hardBlockers": audit["ozet"]["hardBlockers"],
            "softWarnings": audit["ozet"]["softWarnings"],
            "tamamenTemizKenar": audit["ozet"].get("tamamenTemizKenar"),
            "sifirIliskiyeDusenLexeme": audit["ozet"].get("sifirIliskiyeDusenLexeme"),
            "engelleriKabul": engelleri_kabul,
        }
    return sonuc


def _atomik_dosyadan_geri_yukle(yedek_yol: Path, hedef_yol: Path, beklenen_sha: str, etiket: str) -> str:
    if not yedek_yol.exists():
        raise SystemExit(f"HATA: {etiket} yedek dosyası bulunamadı ({yedek_yol}) — kurtarma durduruldu.")
    yedek_sha = sha256(yedek_yol)
    if yedek_sha != beklenen_sha:
        raise SystemExit(
            f"HATA: {etiket} yedek SHA-256 uyuşmazlığı! Beklenen={beklenen_sha}, Yedek={yedek_sha}"
        )

    tmp_geri = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="wb",
            dir=hedef_yol.parent,
            prefix=f".tmp_kurtar_{hedef_yol.name}_",
            delete=False,
        ) as tmp:
            tmp_geri = Path(tmp.name)
            tmp.write(yedek_yol.read_bytes())
            tmp.flush()
            os.fsync(tmp.fileno())

        disk_raw = tmp_geri.read_text(encoding="utf-8")
        json.loads(disk_raw[1:] if disk_raw.startswith("\ufeff") else disk_raw)

        os.replace(tmp_geri, hedef_yol)
        tmp_geri = None
    finally:
        if tmp_geri is not None and tmp_geri.exists():
            try:
                tmp_geri.unlink()
            except OSError:
                pass

    geri_sha = sha256(hedef_yol)
    if geri_sha != beklenen_sha:
        raise SystemExit(f"HATA: {etiket} geri yükleme sonrası SHA-256 doğrulaması başarısız!")
    return geri_sha


# ---- Düzeltme 2: Kurtarma mekanizması (veri + manifest atomik geri alma ve hash eşitliği) ----
def kurtar_txn(txn_yol: Path) -> dict:
    if not txn_yol.exists():
        raise SystemExit(f"HATA: İşlem günlüğü bulunamadı ({txn_yol}) — kurtarma durduruldu.")

    txn = json.loads(txn_yol.read_text(encoding="utf-8"))
    durum = txn.get("durum")
    if durum not in {"FAILED", "PREPARED"}:
        raise SystemExit(f"HATA: İşlem durumu kurtarılabilir değil ({durum}) — kurtarma gerekmiyor.")

    lex_yol = Path(txn["lexemesYol"])
    manifest_yol = Path(txn["manifestYol"])
    yedek_yol = Path(txn["yedekYol"]) if txn.get("yedekYol") else None
    manifest_yedek_yol = Path(txn["manifestYedekYol"]) if txn.get("manifestYedekYol") else None
    beklenen_onceki_sha = txn["oncekiSha256"]
    beklenen_manifest_sha = txn.get("oncekiManifestSha256")

    lex_degisti_diskte = (not lex_yol.exists()) or (sha256(lex_yol) != beklenen_onceki_sha)
    manifest_degisti_diskte = (
        beklenen_manifest_sha is not None
        and ((not manifest_yol.exists()) or (sha256(manifest_yol) != beklenen_manifest_sha))
    )

    if not txn.get("lexemesDegisti") and not lex_degisti_diskte and not manifest_degisti_diskte:
        raise SystemExit(
            "HATA: Bu işlemde lexemes.json ve manifest.json değişmemiş (pre-commit hata) — kurtarma gerekmiyor."
        )

    if lex_degisti_diskte:
        if yedek_yol is None:
            raise SystemExit("HATA: İşlem günlüğünde lexemes yedek yolu eksik — kurtarma durduruldu.")
        geri_sha = _atomik_dosyadan_geri_yukle(
            yedek_yol, lex_yol, beklenen_onceki_sha, "lexemes.json"
        )
    else:
        geri_sha = sha256(lex_yol)

    if manifest_degisti_diskte:
        if manifest_yedek_yol is None:
            raise SystemExit("HATA: İşlem günlüğünde manifest yedek yolu eksik — kurtarma durduruldu.")
        geri_manifest_sha = _atomik_dosyadan_geri_yukle(
            manifest_yedek_yol, manifest_yol, beklenen_manifest_sha, "manifest.json"
        )
    else:
        geri_manifest_sha = sha256(manifest_yol) if manifest_yol.exists() else None

    arsiv_str = txn.get("arsivYol")
    if arsiv_str and Path(arsiv_str).exists():
        try:
            Path(arsiv_str).unlink()
        except OSError:
            pass

    manifest_lex_sha = None
    if manifest_yol.exists():
        m = json.loads(manifest_yol.read_text(encoding="utf-8"))
        manifest_lex_sha = m.get("dosyalar", {}).get("lexemes.json", {}).get("sha256")
        if manifest_lex_sha != geri_sha:
            raise SystemExit(
                f"HATA: Geri yükleme sonrası manifest içi lexemes SHA-256 hâlâ farklı ({manifest_lex_sha} != {geri_sha})."
            )

    txn["durum"] = "ROLLED_BACK"
    txn["uyusmazlikVar"] = False
    txn["geriYuklenenSha256"] = geri_sha
    txn["geriYuklenenManifestSha256"] = geri_manifest_sha
    txn["kurtarmaTarihi"] = time.strftime("%Y%m%d-%H%M%S")
    atomik_metin_yaz(txn_yol, json.dumps(txn, ensure_ascii=False, indent=2))

    return {
        "durum": "ROLLED_BACK",
        "lexemesYol": str(lex_yol),
        "manifestYol": str(manifest_yol),
        "geriYuklenenSha256": geri_sha,
        "geriYuklenenManifestSha256": geri_manifest_sha,
        "manifestLexemesSha256": manifest_lex_sha,
        "tutarli": (geri_sha == manifest_lex_sha),
    }


# ---- Düzeltme 6: --manifest geçmiş sıfırlama hatasının giderilmesi ----
def manifest_yaz(
    final: dict,
    lexemeler: list,
    lex_yol: Path,
    manifest_yol: Path,
    txn_dizin: Path = VARSAYILAN_TXN_DIZIN,
    uzerine_yaz: bool = False,
    onayli_liste_yol: Path | None = None,
    faz_etiketi: str | None = None,
):
    cozulmemis_islem_kontrolu(txn_dizin)

    if manifest_yol.exists():
        try:
            mevcut_manifest = json.loads(manifest_yol.read_text(encoding="utf-8"))
        except Exception as e:
            raise SystemExit(f"HATA: Mevcut manifest okunamadı ({e}) — üzerine yazım reddedildi.")
        gecmis = mevcut_manifest.get("uygulamaGecmisi") or []
        if gecmis:
            raise SystemExit(
                f"HATA: Mevcut manifestte {len(gecmis)} adet uygulama geçmişi kaydı bulunuyor! "
                "Geçmiş sıfırlanamaz — --manifest işlemi reddedildi."
            )
        if not uzerine_yaz:
            raise SystemExit(
                f"HATA: Manifest dosyası zaten mevcut ({manifest_yol}). "
                "Boş geçmişli manifesti yenilemek için açıkça --manifest-uzerine-yaz belirtilmelidir."
            )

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

    onayli_artefaktlar = {}
    if onayli_liste_yol is not None:
        if not onayli_liste_yol.exists():
            raise SystemExit(f"HATA: Onaylı kenar listesi bulunamadı ({onayli_liste_yol}) — manifest yazılmadı.")
        anahtar_ad = faz_etiketi if faz_etiketi else onayli_liste_yol.name
        onayli_artefaktlar[anahtar_ad] = {
            "dosya": onayli_liste_yol.name,
            "sha256": sha256(onayli_liste_yol),
        }

    manifest = {
        "gorev": "TASK-GRAPH-001F Faz 0 — kaynak veri hash kaydı",
        "tarih": time.strftime("%Y-%m-%d"),
        "gitHead": git_head(),
        "dosyalar": dosyalar,
        "onayliArtefaktlar": onayli_artefaktlar,
        "birebirKontrol": kontrol,
        "uygulamaGecmisi": [],
        "not": "Uygulama öncesi durum kilidi: --apply öncesinde veri ve onaylı artefakt hash'leri doğrulanmalıdır.",
    }
    atomik_metin_yaz(
        manifest_yol,
        json.dumps(manifest, ensure_ascii=False, indent=2),
        json_dogrula=True,
    )
    print(f"Manifest yazildi: {manifest_yol}")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))


def main():
    p = argparse.ArgumentParser(description="TASK-GRAPH-001F kontrollü uygulama (SECURITY-R3)")
    p.add_argument("--faz", type=str, choices=["1", "2c", "2c1", "3", "4", "5"])
    p.add_argument("--apply", action="store_true", help="Gerçek uygulama (varsayılan dry-run)")
    p.add_argument("--dogrula", action="store_true", help="Faz-duyarlı birebir eşleşme kontrolü")
    p.add_argument(
        "--uygulanan-fazlar",
        type=str,
        default=None,
        help="Doğrulama için beklenen uygulanmış fazlar (örn: '0', '1', '2c')",
    )
    p.add_argument("--manifest", action="store_true", help="Hash manifesti üret (Faz 0)")
    p.add_argument(
        "--manifest-uzerine-yaz",
        action="store_true",
        help="Boş geçmişli mevcut manifestin üzerine yazmaya açık izin verir (dolu geçmiş asla sıfırlanamaz)",
    )
    p.add_argument("--kurtar", action="store_true", help="FAILED/PREPARED işlem günlüğünden yedekle geri yükle")
    p.add_argument("--txn-yol", type=Path, default=None, help="Kurtarma için işlem günlüğü yolu")
    p.add_argument("--lexemes-yol", type=Path, default=VARSAYILAN_LEX_YOL)
    p.add_argument("--final-yol", type=Path, default=VARSAYILAN_FINAL_YOL)
    p.add_argument("--manifest-yol", type=Path, default=VARSAYILAN_MANIFEST_YOL)
    p.add_argument("--faz2b-yol", type=Path, default=VARSAYILAN_FAZ2B_YOL)
    p.add_argument("--faz2c1-yol", type=Path, default=VARSAYILAN_FAZ2C1_YOL)
    p.add_argument("--audit2c-yol", type=Path, default=VARSAYILAN_AUDIT2C_YOL)
    p.add_argument("--onayli-liste-yol", type=Path, default=None, help="Onaylı kenar listesi artefakt yolu")
    p.add_argument(
        "--onayli-liste-sha256",
        type=str,
        default=None,
        help="Onaylı kenar listesi artefaktı için beklenen SHA-256 kilidi",
    )
    p.add_argument("--beklenen-once", type=int, default=None, help="Kabul kapısı: uygulama öncesi ilişki sayısı")
    p.add_argument("--beklenen-sonra", type=int, default=None, help="Kabul kapısı: uygulama sonrası ilişki sayısı")
    p.add_argument("--beklenen-degisim", type=int, default=None, help="Kabul kapısı: değişecek kenar sayısı")
    p.add_argument("--backup-dizin", type=Path, default=VARSAYILAN_BACKUP_DIZIN)
    p.add_argument("--arsiv-dizin", type=Path, default=VARSAYILAN_ARSIV_DIZIN)
    p.add_argument("--txn-dizin", type=Path, default=VARSAYILAN_TXN_DIZIN)
    p.add_argument("--simule-yazim-hatasi", action="store_true", help="Test: pre-replace yazım hatası simüle eder")
    p.add_argument(
        "--simule-manifest-hatasi",
        action="store_true",
        help="Test: os.replace() sonrası manifest yazım hatası simüle eder",
    )
    p.add_argument(
        "--simule-post-manifest-hatasi",
        action="store_true",
        help="Test: manifest os.replace() sonrası COMMITTED öncesi hata simüle eder",
    )
    p.add_argument(
        "--engelleri-kabul",
        action="store_true",
        help="Faz 2C: bağımsız denetimdeki sert engelleri mimar onayıyla kabul ederek uygulamayı açar",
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
        manifest_yaz(
            final=final,
            lexemeler=lexemeler,
            lex_yol=args.lexemes_yol,
            manifest_yol=args.manifest_yol,
            txn_dizin=args.txn_dizin,
            uzerine_yaz=args.manifest_uzerine_yaz,
            onayli_liste_yol=args.onayli_liste_yol,
            faz_etiketi=args.faz,
        )
        return

    if args.dogrula or args.faz is None:
        lexemeler, _, _, _ = lexemes_yukle(args.lexemes_yol)
        uygulanan = uygulanan_fazlari_coz(args.manifest_yol, args.uygulanan_fazlar)
        sonuc = dogrula(
            final=final,
            lexemeler=lexemeler,
            lex_yol=args.lexemes_yol,
            manifest_yol=args.manifest_yol,
            uygulanan_fazlar=uygulanan,
            faz2b_yol=args.faz2b_yol,
            faz2c1_yol=args.faz2c1_yol,
            onayli_liste_yol=args.onayli_liste_yol,
        )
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
        final_yol=args.final_yol,
        faz2b_yol=args.faz2b_yol,
        faz2c1_yol=args.faz2c1_yol,
        audit2c_yol=args.audit2c_yol,
        onayli_liste_yol=args.onayli_liste_yol,
        onayli_liste_sha256=args.onayli_liste_sha256,
        beklenen_once=args.beklenen_once,
        beklenen_sonra=args.beklenen_sonra,
        beklenen_degisim=args.beklenen_degisim,
        simule_hata=args.simule_yazim_hatasi,
        simule_manifest_hatasi=args.simule_manifest_hatasi,
        simule_post_manifest_hatasi=args.simule_post_manifest_hatasi,
        engelleri_kabul=args.engelleri_kabul,
    )
    print(json.dumps(sonuc, ensure_ascii=False, indent=2))
    if "hata" in sonuc and isinstance(sonuc["hata"], str):
        sys.exit(1)

    if args.apply and sonuc.get("uygulanacak", 0) > 0:
        print(f"\nlexemes.json yazıldı (format ve sarmalayıcı korunmuş). Yedek: {args.backup_dizin}/{sonuc['yedek']}")
        print(f"Manifest yedeği: {args.backup_dizin}/{sonuc['manifestYedek']}")
        print(f"Arşiv: {args.arsiv_dizin}/{sonuc['arsiv']}")
        print(f"İşlem günlüğü: {args.txn_dizin}/{sonuc['txn']} (COMMITTED)")
        print("KAPILAR: npx tsc --noEmit && npm run build && npm test && npm run validate:data — hepsi geçmeden commit atılmaz.")


if __name__ == "__main__":
    main()
