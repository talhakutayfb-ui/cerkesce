#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TASK-GRAPH-001F — mekanizma kanıt testi (gerçek lexemes.json'a DOKUNMAZ).

"Mekanizmaların varlığı doğru çalıştıklarının kanıtı değildir" ilkesine cevap:
betiğin tüm güvenlik sözleşmesi (R2 + paralel oturumun sertleştirmeleri:
onaylı liste SHA-256 kilidi, manifest zincirli idempotensi), lexemes.json'un
GEÇİCİ KOPYASI üzerinde adım adım kanıtlanır:

  1.  manifest üretimi (birebir kontrol dahil)
  2.  Faz 1 gerçek uygulama: 805 kenar kalkar, txn COMMITTED, yedek+arşiv doğrulanmış
  3.  İdempotens: ikinci koşu NOOP (0 uygulanacak, 805 zaten)
  4.  Format koruma: yazım sonrası biçim (stil/BOM/CRLF/trailing NL) birebir
  5.  Faz-duyarlı --dogrula: faz 1 sonrası beklenen durum gecerli=True
  6.  Faz 2C dry-run: 808 SAFE_EXTRACT, 2.823 -> 2.015, denetim özeti
  7.  Engel kapısı: sert engel varken --engelleri-kabul olmadan apply reddi
  8.  Simüle ön-yazım hatası: kaynak dosya DEĞİŞMEZ, yetim yedek kalmaz
  9.  Simüle manifest hatası: POST-REPLACE FAILED + kurtarma komutu üretilir
  10. --kurtar: yedekten SHA-256 doğrulamalı geri yükleme, manifest tutarlı
  11. Faz 2C gerçek uygulama (geçici kopyada, engeller kabul edilerek)
  12. İdempotens + dogrula(['1','2c']) gecerli

Çıkış: tüm adımlar PASS ise exit 0 ve "SELFTEST PASS".
"""
import importlib.util
import json
import shutil
import sys
import tempfile
import traceback
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BETIK = ROOT / "scripts" / "task_graph_001f_apply.py"

spec = importlib.util.spec_from_file_location("f001f", BETIK)
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)


def adim(no, ad):
    print(f"[{no}] {ad}")


def kontrol(kosul, mesaj):
    if not kosul:
        raise AssertionError(mesaj)
    print(f"    OK — {mesaj}")


def kaynak_sec() -> Path:
    """Test kaynağını seç: argüman > canlı veri (faz-öncesi ise) > en yeni Faz 1 yedeği.

    Faz 1 gerçek hayatta uygulanmış olduğundan canlı veri faz-sonrası durumdadır;
    tam zincir testi için pre-state (yedek) kullanılır.
    """
    if len(sys.argv) > 1:
        return Path(sys.argv[1])
    final = mod.final_yukle(mod.VARSAYILAN_FINAL_YOL)
    lexemeler, _, _, _ = mod.lexemes_yukle(mod.VARSAYILAN_LEX_YOL)
    indeks, _, _ = mod.canli_indeks(lexemeler)
    kume = mod.faz_kumesi(final, "1")[0]
    hazir = sum(
        1 for k in kume
        if mod.anahtar(k["lexemeId"], k["kaynak"], k["hedef"], k["via"]) in indeks
    )
    if hazir == len(kume):
        return mod.VARSAYILAN_LEX_YOL  # canlı veri henüz faz-öncesi durumda
    yedekler = sorted(mod.VARSAYILAN_BACKUP_DIZIN.glob("lexemes_001f_faz1_*.json"))
    if not yedekler:
        raise SystemExit(
            "HATA: canlı veri faz-1 sonrası ve pre-state yedeği bulunamadı — "
            "kaynak dosya yolunu argüman olarak verin"
        )
    return yedekler[-1]


def main():
    tmp = Path(tempfile.mkdtemp(prefix="001f_selftest_"))
    try:
        kaynak = kaynak_sec()
        print(f"Test kaynağı: {kaynak}")
        lex = tmp / "lexemes.json"
        manifest = tmp / "manifest.json"
        backup_d = tmp / "_backups"
        arsiv_d = tmp / "_archive"
        txn_d = tmp / "_txn"
        shutil.copy2(kaynak, lex)

        final = mod.final_yukle(mod.VARSAYILAN_FINAL_YOL)
        FINAL_SHA = mod.sha256(mod.VARSAYILAN_FINAL_YOL)
        FAZ2B_SHA = mod.sha256(mod.VARSAYILAN_FAZ2B_YOL)

        # 1) manifest üretimi
        adim(1, "manifest üretimi (birebir kontrol dahil)")
        lexemeler0, _, bicim0, sarmalayici0 = mod.lexemes_yukle(lex)
        mod.manifest_yaz(final, lexemeler0, lex, manifest)
        kontrol(manifest.exists(), "manifest yazıldı")

        # 2) Faz 1 gerçek uygulama
        adim(2, "Faz 1 --apply (geçici kopyada)")
        sonuc = mod.faz_uygula_ve_yaz(final, "1", True, lex, manifest, backup_d, arsiv_d, txn_d, onayli_liste_sha256=FINAL_SHA)
        kontrol(sonuc["hata"] == 0, "hata yok")
        kontrol(sonuc["kaldirilanKenar"] == 805, f"805 kenar kaldırıldı (bulunan: {sonuc['kaldirilanKenar']})")
        kontrol(sonuc["iliskiSonra"] == 2823, f"ilişki sayısı 3.628 -> 2.823 (bulunan: {sonuc['iliskiSonra']})")
        kontrol(sonuc["durum"] == "COMMITTED", "durum COMMITTED")
        txnler = list(txn_d.glob("graph_001f_txn_*.json"))
        kontrol(len(txnler) == 1, "bir txn günlüğü var")
        kayit = json.loads(txnler[0].read_text(encoding="utf-8"))
        kontrol(kayit["durum"] == "COMMITTED", "txn durumu COMMITTED")
        kontrol(mod.sha256(lex) == kayit["gerceklesenYeniSha256"], "commit sonrası SHA-256 txn kaydıyla aynı")
        yedekler = list(backup_d.glob("lexemes_001f_faz1_*.json"))
        kontrol(len(yedekler) == 1 and mod.sha256(yedekler[0]) == kayit["oncekiSha256"], "yedek SHA-256 doğrulanmış")
        arsivler = list(arsiv_d.glob("graph_001f_faz1_uygulanan_*.json"))
        kontrol(len(arsivler) == 1 and json.loads(arsivler[0].read_text(encoding="utf-8"))["kenarSayisi"] == 805, "arşiv 805 kenar içeriyor")

        # 3) idempotens
        adim(3, "Faz 1 ikinci koşu (idempotens)")
        sonuc2 = mod.faz_uygula_ve_yaz(final, "1", True, lex, manifest, backup_d, arsiv_d, txn_d, onayli_liste_sha256=FINAL_SHA)
        kontrol(sonuc2["uygulanacak"] == 0 and sonuc2["zatenUygulanmis"] == 805, "0 uygulanacak / 805 zaten")
        kontrol(sonuc2["durum"] == "NOOP", "durum NOOP")
        kontrol(len(list(backup_d.glob("lexemes_001f_faz1_*.json"))) == 1, "yeni yedek üretilmedi")

        # 4) format koruma
        adim(4, "format koruma")
        bicim1, _ = mod.bicim_tespiti(lex.read_text(encoding="utf-8"))
        kontrol(bicim1 == bicim0, f"biçim birebir korundu ({bicim0})")

        # 5) faz-duyarlı doğrulama
        adim(5, "faz-duyarlı --dogrula (faz 1 sonrası)")
        lexemeler1, _, _, _ = mod.lexemes_yukle(lex)
        d = mod.dogrula(final, lexemeler1, lex, manifest, ["1"])
        kontrol(d["gecerli"], "gecerli=True")
        d0 = mod.dogrula(final, mod.lexemes_yukle(lex)[0], lex, manifest, [])
        kontrol(
            not d0["gecerli"] and d0["eksikVeyaBozukSayisi"] == 805,
            "faz-0 beklentisiyle karşılaştırma 805 sapma bulur (faz-duyarlılık kanıtı)",
        )

        # 6) Faz 2C dry-run (808 SAFE_EXTRACT)
        adim(6, "Faz 2C dry-run (808 SAFE_EXTRACT)")
        kontrol(mod.sha256(lex).startswith("bcb736c0"), "geçici kopya 2B artefaktının kilitlediği duruma eş (bcb736c0…)")
        d2 = mod.faz_uygula_ve_yaz(final, "2c", False, lex, manifest, backup_d, arsiv_d, txn_d)
        kontrol(d2["hata"] == 0 and d2["uygulanacak"] == 808, f"808 kenar uygulanabilir (bulunan: {d2.get('uygulanacak')})")
        kontrol(d2["iliskiSonra"] == 2015, f"ilişki sayısı 2.823 -> 2.015 (bulunan: {d2.get('iliskiSonra')})")
        kontrol(d2.get("denetim", {}).get("hardBlockers") == 91, "denetim özeti: 91 sert engel raporlanıyor")

        # 7) engel kapısı: --engelleri-kabul olmadan apply reddedilir
        adim(7, "2C engel kapısı (sert engel varken apply reddi)")
        try:
            mod.faz_uygula_ve_yaz(final, "2c", True, lex, manifest, backup_d, arsiv_d, txn_d, onayli_liste_sha256=FAZ2B_SHA)
            raise AssertionError("SystemExit bekleniyordu (engel kapısı)")
        except SystemExit as e:
            kontrol("engelleri-kabul" in str(e), "kapı: --engelleri-kabul istendi")
        kontrol(mod.sha256(lex).startswith("bcb736c0"), "kaynak dosya değişmedi")

        # 8) simüle ön-yazım hatası (2C, pre-commit)
        adim(8, "simüle ön-yazım hatası (Faz 2C, pre-commit)")
        hash_onceki = mod.sha256(lex)
        try:
            mod.faz_uygula_ve_yaz(final, "2c", True, lex, manifest, backup_d, arsiv_d, txn_d,
                                  simule_hata=True, engelleri_kabul=True, onayli_liste_sha256=FAZ2B_SHA)
            raise AssertionError("SystemExit bekleniyordu")
        except SystemExit as e:
            kontrol("PRE-COMMIT" in str(e), "PRE-COMMIT hatası raporlandı")
        kontrol(mod.sha256(lex) == hash_onceki, "kaynak dosya değişmedi")
        kontrol(len(list(backup_d.glob("lexemes_001f_faz2c_*.json"))) == 0, "yetim yedek kalmadı")
        kontrol(len(list(arsiv_d.glob("graph_001f_faz2c_*.json"))) == 0, "yetim arşiv kalmadı")

        # 9) simüle manifest hatası (2C, post-replace) + kurtarma
        adim(9, "simüle manifest hatası (Faz 2C, post-replace)")
        try:
            mod.faz_uygula_ve_yaz(final, "2c", True, lex, manifest, backup_d, arsiv_d, txn_d,
                                  simule_manifest_hatasi=True, engelleri_kabul=True, onayli_liste_sha256=FAZ2B_SHA)
            raise AssertionError("SystemExit bekleniyordu")
        except SystemExit as e:
            kontrol("POST-REPLACE" in str(e) and "kurtar" in str(e), "POST-REPLACE + kurtarma komutu üretildi")
        kontrol(mod.sha256(lex) != hash_onceki, "lexemes değişti (commit gerçekleşti) — tutarsızlık senaryosu canlı")
        kritik = [
            json.loads(t.read_text(encoding="utf-8"))
            for t in txn_d.glob("graph_001f_txn_*faz2c.json")
            if json.loads(t.read_text(encoding="utf-8")).get("durum") == "FAILED"
            and json.loads(t.read_text(encoding="utf-8")).get("uyusmazlikVar")
        ]
        kontrol(len(kritik) == 1, "uyusmazlıklı FAILED txn kaydı var")
        try:
            mod.manifest_oku_ve_dogrula(manifest, lex, txn_d)
            raise AssertionError("SystemExit bekleniyordu (FAILED kilidi)")
        except SystemExit as e:
            kontrol("FAILED" in str(e), "çözülmemiş FAILED işlem yeni uygulamayı bloklar")

        adim(10, "--kurtar (yedekten SHA-256 doğrulamalı geri yükleme)")
        kritik_txn_yolu = [
            t for t in txn_d.glob("graph_001f_txn_*faz2c.json")
            if json.loads(t.read_text(encoding="utf-8")).get("durum") == "FAILED"
            and json.loads(t.read_text(encoding="utf-8")).get("uyusmazlikVar")
        ][0]
        k = mod.kurtar_txn(kritik_txn_yolu)
        kontrol(k["durum"] == "ROLLED_BACK", "durum ROLLED_BACK")
        kontrol(mod.sha256(lex) == hash_onceki, "dosya faz-1 sonrası duruma SHA-256 eş geri döndü")
        kontrol(k["tutarli"], "manifest tutarlı")

        # 11) gerçek 2C uygulaması (engeller kabul edilerek)
        adim(11, "Faz 2C --apply --engelleri-kabul (geçici kopyada)")
        s2 = mod.faz_uygula_ve_yaz(final, "2c", True, lex, manifest, backup_d, arsiv_d, txn_d,
                                   engelleri_kabul=True, onayli_liste_sha256=FAZ2B_SHA)
        kontrol(s2["hata"] == 0 and s2["kaldirilanKenar"] == 808, f"808 kenar kaldırıldı (bulunan: {s2.get('kaldirilanKenar')})")
        kontrol(s2["iliskiSonra"] == 2015, f"ilişki sayısı 2.015 (bulunan: {s2.get('iliskiSonra')})")
        kontrol(s2["durum"] == "COMMITTED", "durum COMMITTED")

        # 12) idempotens + faz-duyarlı doğrulama
        adim(12, "2C ikinci koşu (idempotens) + faz-duyarlı doğrulama")
        s2b = mod.faz_uygula_ve_yaz(final, "2c", True, lex, manifest, backup_d, arsiv_d, txn_d,
                                    engelleri_kabul=True, onayli_liste_sha256=FAZ2B_SHA)
        kontrol(s2b["uygulanacak"] == 0 and s2b["zatenUygulanmis"] == 808, "0 uygulanacak / 805+808 zaten")
        kontrol(s2b["durum"] == "NOOP", "durum NOOP")
        kontrol(mod.dogrula(final, mod.lexemes_yukle(lex)[0], lex, manifest, ["1", "2c"])["gecerli"],
                "dogrula(['1','2c']) gecerli")
        d1only = mod.dogrula(final, mod.lexemes_yukle(lex)[0], lex, manifest, ["1"])
        kontrol(not d1only["gecerli"] and d1only["eksikVeyaBozukSayisi"] == 808,
                "dogrula(['1']) 808 sapma bulur (2C farkı görünür)")

        print("\n=== SELFTEST PASS — güvenlik sözleşmesinin tamamı (R2 + sertleştirme) kanıtlandı ===")
        print(f"(test ortamı: {tmp})")
        return 0
    except Exception:
        print("\n=== SELFTEST FAIL ===")
        traceback.print_exc()
        return 1
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
