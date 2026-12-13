#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# TASK-GRAPH-001F-SECURITY-R3 — İzole regresyon ve güvenlik test paketi.

import hashlib
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BETIK = ROOT / "scripts" / "task_graph_001f_apply.py"
CANLI_LEX_YOL = ROOT / "public" / "data" / "linguistic" / "lexemes.json"
CANLI_LEX_BEKLENEN_SHA256 = "dfd9d2366ca608266df879e6db7cbd4752b801e13b9dd09aef4dd1dcfb822507"


def dosya_sha256(yol: Path) -> str:
    h = hashlib.sha256()
    with open(yol, "rb") as f:
        for blok in iter(lambda: f.read(1 << 20), b""):
            h.update(blok)
    return h.hexdigest()


class TaskGraph001FSecurityR3Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        assert CANLI_LEX_YOL.exists(), "Canlı lexemes.json bulunamadı!"
        assert dosya_sha256(CANLI_LEX_YOL) == CANLI_LEX_BEKLENEN_SHA256, (
            "Test başlangıcında canlı lexemes.json SHA-256 kilidi bozulmuş!"
        )

    @classmethod
    def tearDownClass(cls):
        assert dosya_sha256(CANLI_LEX_YOL) == CANLI_LEX_BEKLENEN_SHA256, (
            "Test bitiminde canlı lexemes.json SHA-256 kilidi değişmiş!"
        )

    def _ortam_kur(self, tmpdir: Path, sarmalayici: bool = False):
        """Sentetik ancak tüm sınıfları temsil eden izole test ortamı kurar."""
        lex_yol = tmpdir / "lexemes.json"
        final_yol = tmpdir / "final.json"
        manifest_yol = tmpdir / "manifest.json"
        onayli_yol = tmpdir / "onayli_2c.json"
        backup_dizin = tmpdir / "_backups"
        arsiv_dizin = tmpdir / "_archive"
        txn_dizin = tmpdir / "_txn"

        # 637 onaylı küme temsilcileri + 637 dışındaki tüm korumalı sınıflar
        lexemeler = [
            {
                "id": "lex-onayli-1",
                "conceptId": "c-100",
                "rootId": "r-10",
                "rootIds": ["r-10", "r-11"],
                "wordFamilyId": "wf-10",
                "relatedConcepts": [
                    {
                        "conceptId": "c-101",
                        "type": "same_concept_group",
                        "via": "morph_shared_affix",
                    },
                    {
                        "conceptId": "c-102",
                        "type": "same_concept_group",
                        "via": "semantic_core",
                    },
                ],
            },
            {
                "id": "lex-onayli-2",
                "conceptId": "c-200",
                "rootId": "r-20",
                "wordFamilyId": "wf-20",
                "relatedConcepts": [
                    {
                        "conceptId": "c-201",
                        "type": "same_concept_group",
                        "via": "morph_compound",
                    }
                ],
            },
            {
                "id": "lex-korunan-anatomik",
                "conceptId": "c-300",
                "rootId": "r-30",
                "relatedConcepts": [
                    {
                        "conceptId": "c-301",
                        "type": "same_concept_group",
                        "via": "anatomical_body_part",
                    }
                ],
            },
            {
                "id": "lex-korunan-erisilemez",
                "conceptId": "c-400",
                "rootId": "r-40",
                "relatedConcepts": [
                    {
                        "conceptId": "c-401",
                        "type": "same_concept_group",
                        "via": "unreachable_orphan",
                    }
                ],
            },
            {
                "id": "lex-korunan-review",
                "conceptId": "c-500",
                "rootId": "r-50",
                "relatedConcepts": [
                    {
                        "conceptId": "c-501",
                        "type": "same_concept_group",
                        "via": "review_edge",
                    }
                ],
            },
        ]

        if sarmalayici:
            kok_veri = {
                "schemaVersion": "2.4.0",
                "generatedAt": "2026-12-13T00:00:00Z",
                "meta": {"source": "test-fixture", "locked": True},
                "lexemes": lexemeler,
                "footerNote": "korunmali-ust-duzey-alan",
            }
        else:
            kok_veri = lexemeler

        lex_yol.write_text(json.dumps(kok_veri, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        lex_sha = dosya_sha256(lex_yol)

        final_veri = {
            "kenarlar": [
                {
                    "lexemeId": "lex-onayli-1",
                    "kaynak": "c-100",
                    "hedef": "c-101",
                    "via": "morph_shared_affix",
                    "sinif": "THEMATIC_ONLY",
                    "kanit": {"morfolojik": True},
                },
                {
                    "lexemeId": "lex-onayli-2",
                    "kaynak": "c-200",
                    "hedef": "c-201",
                    "via": "morph_compound",
                    "sinif": "THEMATIC_ONLY",
                    "kanit": {"morfolojik": True},
                },
                {
                    "lexemeId": "lex-onayli-1",
                    "kaynak": "c-100",
                    "hedef": "c-102",
                    "via": "semantic_core",
                    "sinif": "SEMANTIC_CONFIRMED",
                },
                {
                    "lexemeId": "lex-korunan-anatomik",
                    "kaynak": "c-300",
                    "hedef": "c-301",
                    "via": "anatomical_body_part",
                    "sinif": "THEMATIC_ONLY",
                    "kanit": {"anatomik": True},
                },
                {
                    "lexemeId": "lex-korunan-erisilemez",
                    "kaynak": "c-400",
                    "hedef": "c-401",
                    "via": "unreachable_orphan",
                    "sinif": "THEMATIC_ONLY",
                    "kanit": {"morfolojik": True},
                },
                {
                    "lexemeId": "lex-korunan-review",
                    "kaynak": "c-500",
                    "hedef": "c-501",
                    "via": "review_edge",
                    "sinif": "REVIEW_REQUIRED",
                },
            ]
        }
        final_yol.write_text(json.dumps(final_veri, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

        onayli_veri = {
            "canliLexemesSha256": lex_sha,
            "ozet": {"kesinCikarilabilir": 2},
            "kesinCikarilabilirAnahtarlar": [
                {
                    "lexemeId": "lex-onayli-1",
                    "kaynak": "c-100",
                    "hedef": "c-101",
                    "via": "morph_shared_affix",
                },
                {
                    "lexemeId": "lex-onayli-2",
                    "kaynak": "c-200",
                    "hedef": "c-201",
                    "via": "morph_compound",
                },
            ],
        }
        onayli_yol.write_text(json.dumps(onayli_veri, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        onayli_sha = dosya_sha256(onayli_yol)

        manifest_veri = {
            "gorev": "TEST-FIXTURE",
            "dosyalar": {
                "lexemes.json": {"sha256": lex_sha, "bayt": lex_yol.stat().st_size}
            },
            "onayliArtefaktlar": {
                "2c": {"dosya": onayli_yol.name, "sha256": onayli_sha}
            },
            "uygulamaGecmisi": [],
        }
        manifest_yol.write_text(json.dumps(manifest_veri, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

        return {
            "lex_yol": lex_yol,
            "final_yol": final_yol,
            "manifest_yol": manifest_yol,
            "onayli_yol": onayli_yol,
            "onayli_sha": onayli_sha,
            "lex_sha": lex_sha,
            "backup_dizin": backup_dizin,
            "arsiv_dizin": arsiv_dizin,
            "txn_dizin": txn_dizin,
        }

    def _calistir(self, args: list[str]) -> subprocess.CompletedProcess:
        return subprocess.run(
            [sys.executable, str(BETIK), *args],
            cwd=ROOT,
            capture_output=True,
            text=True,
            encoding="utf-8",
        )

    def test_01_637_disindaki_kenarlarin_korunmasi(self):
        with tempfile.TemporaryDirectory() as td:
            env = self._ortam_kur(Path(td))
            res = self._calistir([
                "--faz", "2c",
                "--apply",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--onayli-liste-yol", str(env["onayli_yol"]),
                "--onayli-liste-sha256", env["onayli_sha"],
                "--audit2c-yol", str(Path(td) / "yok.json"),
                "--beklenen-once", "6",
                "--beklenen-sonra", "4",
                "--beklenen-degisim", "2",
                "--backup-dizin", str(env["backup_dizin"]),
                "--arsiv-dizin", str(env["arsiv_dizin"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ])
            self.assertEqual(res.returncode, 0, res.stderr)

            guncel = json.loads(env["lex_yol"].read_text(encoding="utf-8"))
            by_id = {x["id"]: x for x in guncel}

            # Onaylı 2 kenar kaldırıldı; lex-onayli-1 üzerindeki semantic_core korundu
            self.assertEqual(len(by_id["lex-onayli-1"]["relatedConcepts"]), 1)
            self.assertEqual(by_id["lex-onayli-1"]["relatedConcepts"][0]["conceptId"], "c-102")
            self.assertEqual(by_id["lex-onayli-1"]["rootIds"], ["r-10", "r-11"])
            self.assertEqual(by_id["lex-onayli-1"]["wordFamilyId"], "wf-10")
            self.assertNotIn("relatedConcepts", by_id["lex-onayli-2"])

            # Onay dışı anatomik, erişilemez ve review kenarları birebir korundu
            self.assertEqual(by_id["lex-korunan-anatomik"]["relatedConcepts"][0]["conceptId"], "c-301")
            self.assertEqual(by_id["lex-korunan-erisilemez"]["relatedConcepts"][0]["conceptId"], "c-401")
            self.assertEqual(by_id["lex-korunan-review"]["relatedConcepts"][0]["conceptId"], "c-501")

            # Faz-duyarlı doğrulama geçmeli
            dogrula_res = self._calistir([
                "--dogrula",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--onayli-liste-yol", str(env["onayli_yol"]),
            ])
            self.assertEqual(dogrula_res.returncode, 0, dogrula_res.stderr)

    def test_02_yanlis_manifestin_reddedilmesi(self):
        with tempfile.TemporaryDirectory() as td:
            env = self._ortam_kur(Path(td))
            m = json.loads(env["manifest_yol"].read_text(encoding="utf-8"))
            m["dosyalar"]["lexemes.json"]["sha256"] = "0" * 64
            env["manifest_yol"].write_text(json.dumps(m, indent=2), encoding="utf-8")

            res = self._calistir([
                "--faz", "2c",
                "--apply",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--onayli-liste-yol", str(env["onayli_yol"]),
                "--onayli-liste-sha256", env["onayli_sha"],
                "--audit2c-yol", str(Path(td) / "yok.json"),
                "--backup-dizin", str(env["backup_dizin"]),
                "--arsiv-dizin", str(env["arsiv_dizin"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ])
            self.assertNotEqual(res.returncode, 0)
            self.assertIn("Manifest SHA-256 uyuşmazlığı", res.stderr)
            self.assertEqual(dosya_sha256(env["lex_yol"]), env["lex_sha"])

    def test_03_bozuk_veya_kilitsiz_secim_artefaktinin_reddedilmesi(self):
        with tempfile.TemporaryDirectory() as td:
            env = self._ortam_kur(Path(td))

            # (a) Yanlış SHA-256 kilidi
            res_yanlis_sha = self._calistir([
                "--faz", "2c",
                "--apply",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--onayli-liste-yol", str(env["onayli_yol"]),
                "--onayli-liste-sha256", "f" * 64,
                "--audit2c-yol", str(Path(td) / "yok.json"),
                "--backup-dizin", str(env["backup_dizin"]),
                "--arsiv-dizin", str(env["arsiv_dizin"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ])
            self.assertNotEqual(res_yanlis_sha.returncode, 0)
            self.assertIn("Onaylı kenar listesi SHA-256 uyuşmazlığı", res_yanlis_sha.stderr)

            # (b) Bozuk JSON seçim artefaktı
            env["onayli_yol"].write_text("{bozuk-json", encoding="utf-8")
            res_bozuk = self._calistir([
                "--faz", "2c",
                "--apply",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--onayli-liste-yol", str(env["onayli_yol"]),
                "--onayli-liste-sha256", env["onayli_sha"],
                "--audit2c-yol", str(Path(td) / "yok.json"),
                "--backup-dizin", str(env["backup_dizin"]),
                "--arsiv-dizin", str(env["arsiv_dizin"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ])
            self.assertNotEqual(res_bozuk.returncode, 0)
            self.assertEqual(dosya_sha256(env["lex_yol"]), env["lex_sha"])

    def test_04_rollback_sonrasi_manifest_ve_veri_hash_esitligi(self):
        with tempfile.TemporaryDirectory() as td:
            env = self._ortam_kur(Path(td))
            baslangic_manifest_sha = dosya_sha256(env["manifest_yol"])

            # Senaryo A: lexemes.json yazıldıktan sonra manifest yazımı sırasında hata
            res_fail = self._calistir([
                "--faz", "2c",
                "--apply",
                "--simule-manifest-hatasi",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--onayli-liste-yol", str(env["onayli_yol"]),
                "--onayli-liste-sha256", env["onayli_sha"],
                "--audit2c-yol", str(Path(td) / "yok.json"),
                "--backup-dizin", str(env["backup_dizin"]),
                "--arsiv-dizin", str(env["arsiv_dizin"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ])
            self.assertNotEqual(res_fail.returncode, 0)
            self.assertNotEqual(dosya_sha256(env["lex_yol"]), env["lex_sha"])

            txn_dosyalar = list(env["txn_dizin"].glob("graph_001f_txn_*.json"))
            self.assertEqual(len(txn_dosyalar), 1)

            res_kurtar = self._calistir(["--kurtar", "--txn-yol", str(txn_dosyalar[0])])
            self.assertEqual(res_kurtar.returncode, 0, res_kurtar.stderr)
            kurtar_cikti = json.loads(res_kurtar.stdout)
            self.assertTrue(kurtar_cikti["tutarli"])
            self.assertEqual(dosya_sha256(env["lex_yol"]), env["lex_sha"])
            self.assertEqual(dosya_sha256(env["manifest_yol"]), baslangic_manifest_sha)

            # Senaryo B: manifest.json yazıldıktan sonra COMMITTED öncesi hata -> her iki dosya da geri alınmalı
            res_fail2 = self._calistir([
                "--faz", "2c",
                "--apply",
                "--simule-post-manifest-hatasi",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--onayli-liste-yol", str(env["onayli_yol"]),
                "--onayli-liste-sha256", env["onayli_sha"],
                "--audit2c-yol", str(Path(td) / "yok.json"),
                "--backup-dizin", str(env["backup_dizin"]),
                "--arsiv-dizin", str(env["arsiv_dizin"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ])
            self.assertNotEqual(res_fail2.returncode, 0)
            yeni_txn = [p for p in env["txn_dizin"].glob("graph_001f_txn_*.json") if p != txn_dosyalar[0]][0]

            res_kurtar2 = self._calistir(["--kurtar", "--txn-yol", str(yeni_txn)])
            self.assertEqual(res_kurtar2.returncode, 0, res_kurtar2.stderr)
            self.assertEqual(dosya_sha256(env["lex_yol"]), env["lex_sha"])
            self.assertEqual(dosya_sha256(env["manifest_yol"]), baslangic_manifest_sha)

    def test_05_ikinci_calistirmada_sifir_degisiklik_idempotency(self):
        with tempfile.TemporaryDirectory() as td:
            env = self._ortam_kur(Path(td))
            ortak_args = [
                "--faz", "2c",
                "--apply",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--onayli-liste-yol", str(env["onayli_yol"]),
                "--onayli-liste-sha256", env["onayli_sha"],
                "--audit2c-yol", str(Path(td) / "yok.json"),
                "--backup-dizin", str(env["backup_dizin"]),
                "--arsiv-dizin", str(env["arsiv_dizin"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ]
            r1 = self._calistir(ortak_args)
            self.assertEqual(r1.returncode, 0, r1.stderr)
            lex_sha_1 = dosya_sha256(env["lex_yol"])
            manifest_sha_1 = dosya_sha256(env["manifest_yol"])
            yedek_sayisi_1 = len(list(env["backup_dizin"].glob("*")))

            r2 = self._calistir(ortak_args)
            self.assertEqual(r2.returncode, 0, r2.stderr)
            self.assertIn('"durum": "NOOP"', r2.stdout)
            self.assertIn('"uygulanacak": 0', r2.stdout)
            self.assertEqual(dosya_sha256(env["lex_yol"]), lex_sha_1)
            self.assertEqual(dosya_sha256(env["manifest_yol"]), manifest_sha_1)
            self.assertEqual(len(list(env["backup_dizin"].glob("*"))), yedek_sayisi_1)

    def test_06_hatali_kaynak_eslesmesinde_fail_closed(self):
        with tempfile.TemporaryDirectory() as td:
            env = self._ortam_kur(Path(td))
            # Hedef kenarın tipini canlı veride beklenmeyen bir tipe boz
            veri = json.loads(env["lex_yol"].read_text(encoding="utf-8"))
            veri[0]["relatedConcepts"][0]["type"] = "unexpected_custom_type"
            env["lex_yol"].write_text(json.dumps(veri, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            bozuk_lex_sha = dosya_sha256(env["lex_yol"])

            onayli = json.loads(env["onayli_yol"].read_text(encoding="utf-8"))
            onayli["canliLexemesSha256"] = bozuk_lex_sha
            env["onayli_yol"].write_text(json.dumps(onayli, indent=2), encoding="utf-8")
            guncel_onayli_sha = dosya_sha256(env["onayli_yol"])

            m = json.loads(env["manifest_yol"].read_text(encoding="utf-8"))
            m["dosyalar"]["lexemes.json"]["sha256"] = bozuk_lex_sha
            m["onayliArtefaktlar"]["2c"]["sha256"] = guncel_onayli_sha
            env["manifest_yol"].write_text(json.dumps(m, indent=2), encoding="utf-8")
            manifest_sha_once = dosya_sha256(env["manifest_yol"])

            res = self._calistir([
                "--faz", "2c",
                "--apply",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--onayli-liste-yol", str(env["onayli_yol"]),
                "--onayli-liste-sha256", guncel_onayli_sha,
                "--audit2c-yol", str(Path(td) / "yok.json"),
                "--backup-dizin", str(env["backup_dizin"]),
                "--arsiv-dizin", str(env["arsiv_dizin"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ])
            self.assertNotEqual(res.returncode, 0)
            self.assertIn("beklenen durumda değil", res.stderr)
            self.assertEqual(dosya_sha256(env["lex_yol"]), bozuk_lex_sha)
            self.assertEqual(dosya_sha256(env["manifest_yol"]), manifest_sha_once)

    def test_07_sarmalayici_json_alanlarinin_korunmasi(self):
        with tempfile.TemporaryDirectory() as td:
            env = self._ortam_kur(Path(td), sarmalayici=True)
            res = self._calistir([
                "--faz", "2c",
                "--apply",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--onayli-liste-yol", str(env["onayli_yol"]),
                "--onayli-liste-sha256", env["onayli_sha"],
                "--audit2c-yol", str(Path(td) / "yok.json"),
                "--backup-dizin", str(env["backup_dizin"]),
                "--arsiv-dizin", str(env["arsiv_dizin"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ])
            self.assertEqual(res.returncode, 0, res.stderr)

            sonuc_veri = json.loads(env["lex_yol"].read_text(encoding="utf-8"))
            self.assertIsInstance(sonuc_veri, dict)
            self.assertEqual(sonuc_veri["schemaVersion"], "2.4.0")
            self.assertEqual(sonuc_veri["generatedAt"], "2026-12-13T00:00:00Z")
            self.assertEqual(sonuc_veri["meta"], {"source": "test-fixture", "locked": True})
            self.assertEqual(sonuc_veri["footerNote"], "korunmali-ust-duzey-alan")
            self.assertEqual(len(sonuc_veri["lexemes"]), 5)

    def test_08_faz_2_genis_secicisi_kaldirildi(self):
        with tempfile.TemporaryDirectory() as td:
            env = self._ortam_kur(Path(td))
            res = self._calistir([
                "--faz", "2",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
            ])
            self.assertNotEqual(res.returncode, 0)
            self.assertIn("invalid choice: '2'", res.stderr)

    def test_09_sayim_kabul_kapisi_uyusmazliginda_fail_closed(self):
        with tempfile.TemporaryDirectory() as td:
            env = self._ortam_kur(Path(td))
            res = self._calistir([
                "--faz", "2c",
                "--apply",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--onayli-liste-yol", str(env["onayli_yol"]),
                "--onayli-liste-sha256", env["onayli_sha"],
                "--audit2c-yol", str(Path(td) / "yok.json"),
                "--beklenen-sonra", "999",
                "--backup-dizin", str(env["backup_dizin"]),
                "--arsiv-dizin", str(env["arsiv_dizin"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ])
            self.assertNotEqual(res.returncode, 0)
            self.assertIn("KABUL KAPISI", res.stderr)
            self.assertEqual(dosya_sha256(env["lex_yol"]), env["lex_sha"])

    def test_10_manifest_gecmis_sifirlama_engeli(self):
        with tempfile.TemporaryDirectory() as td:
            env = self._ortam_kur(Path(td))
            # Önce Faz 2C uygula ki uygulamaGecmisi dolsun
            r1 = self._calistir([
                "--faz", "2c",
                "--apply",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--onayli-liste-yol", str(env["onayli_yol"]),
                "--onayli-liste-sha256", env["onayli_sha"],
                "--audit2c-yol", str(Path(td) / "yok.json"),
                "--backup-dizin", str(env["backup_dizin"]),
                "--arsiv-dizin", str(env["arsiv_dizin"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ])
            self.assertEqual(r1.returncode, 0, r1.stderr)
            manifest_sha_dolu = dosya_sha256(env["manifest_yol"])

            # --manifest (ve hatta --manifest-uzerine-yaz ile bile) dolu geçmişi sıfırlayamamalı
            r2 = self._calistir([
                "--manifest",
                "--manifest-uzerine-yaz",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ])
            self.assertNotEqual(r2.returncode, 0)
            self.assertIn("Geçmiş sıfırlanamaz", r2.stderr)
            self.assertEqual(dosya_sha256(env["manifest_yol"]), manifest_sha_dolu)


    def test_11_manifest_altfaz_2c1_kanonik_2c1_ve_637_arsiv_dogrulamasi(self):
        with tempfile.TemporaryDirectory() as td:
            td_path = Path(td)
            env = self._ortam_kur(td_path)
            h0 = "a" * 64
            h1 = "b" * 64

            # Önce Faz 2c1 uygula ve manifest geçmişini Faz 1 + altFaz 2C-1 (sonrakiSha256 + gerçek arşiv şeması) biçimine dönüştür
            r1 = self._calistir([
                "--faz", "2c1",
                "--apply",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--onayli-liste-yol", str(env["onayli_yol"]),
                "--onayli-liste-sha256", env["onayli_sha"],
                "--backup-dizin", str(env["backup_dizin"]),
                "--arsiv-dizin", str(env["arsiv_dizin"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ])
            self.assertEqual(r1.returncode, 0, r1.stderr)
            h2 = dosya_sha256(env["lex_yol"])

            # Gerçek Faz 2C-1 arşiv şeması ('kayitlar' + 'cikarilanSayi' + 'oncekiLexemesSha256')
            onayli_ham = json.loads(env["onayli_yol"].read_text(encoding="utf-8"))
            arsiv_kume = next(v for v in onayli_ham.values() if isinstance(v, list))
            arsiv_dosya = td_path / "graph_001f_faz2c1_uygulanan_test.json"
            arsiv_dosya.write_text(
                json.dumps(
                    {
                        "gorev": "TASK-GRAPH-001F Faz 2C-1",
                        "tarihUtc": "20261213T122939Z",
                        "oncekiLexemesSha256": h1,
                        "cikarilanSayi": len(arsiv_kume),
                        "kayitlar": arsiv_kume,
                    },
                    ensure_ascii=False,
                    indent=2,
                ),
                encoding="utf-8",
            )
            arsiv_sha = dosya_sha256(arsiv_dosya)

            manifest = json.loads(env["manifest_yol"].read_text(encoding="utf-8"))
            manifest["uygulamaGecmisi"] = [
                {
                    "faz": 1,
                    "tarih": "20261213-132930",
                    "oncekiSha256": h0,
                    "yeniSha256": h1,
                },
                {
                    "altFaz": "2C-1",
                    "tarihUtc": "20261213T122939Z",
                    "oncekiSha256": h1,
                    "sonrakiSha256": h2,
                    "cikarilanKenar": len(arsiv_kume),
                    "arsiv": str(arsiv_dosya),
                },
            ]
            env["manifest_yol"].write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

            # 1) --dogrula tek başına altFaz '2C-1' -> kanonik '2c1' çözmeli ve arşivi kullanmalı
            r_dogrula = self._calistir([
                "--dogrula",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
            ])
            self.assertEqual(r_dogrula.returncode, 0, r_dogrula.stderr)
            dogrula_json = json.loads(r_dogrula.stdout)
            self.assertTrue(dogrula_json["gecerli"])
            self.assertEqual(dogrula_json["uygulananFazlar"], ["1", "2c1"])
            self.assertEqual(dogrula_json["eksikVeyaBozukSayisi"], 0)
            self.assertEqual(dogrula_json["kaldirilmamisSayisi"], 0)

            # 2) --faz 2c1 idempotent NOOP vermeli (2c1 kaydıyla eşleşir)
            r_noop = self._calistir([
                "--faz", "2c1",
                "--apply",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--faz2c1-yol", str(arsiv_dosya),
                "--onayli-liste-sha256", arsiv_sha,
                "--backup-dizin", str(env["backup_dizin"]),
                "--arsiv-dizin", str(env["arsiv_dizin"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ])
            self.assertEqual(r_noop.returncode, 0, r_noop.stderr)
            self.assertIn('"durum": "NOOP"', r_noop.stdout)
            self.assertEqual(dosya_sha256(env["lex_yol"]), h2)

    def test_12_manifest_sha256_zincir_kopuklugu_ve_gecersiz_altfaz_reddi(self):
        with tempfile.TemporaryDirectory() as td:
            env = self._ortam_kur(Path(td))
            h0 = "a" * 64
            h1 = "b" * 64
            h_bozuk = "c" * 64
            h2 = env["lex_sha"]

            # 1) SHA-256 zincir kopukluğu (h1 != h_bozuk) -> fail-closed
            manifest = json.loads(env["manifest_yol"].read_text(encoding="utf-8"))
            manifest["uygulamaGecmisi"] = [
                {"faz": "1", "oncekiSha256": h0, "yeniSha256": h1},
                {"altFaz": "2C-1", "oncekiSha256": h_bozuk, "sonrakiSha256": h2},
            ]
            env["manifest_yol"].write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

            r_kopuk = self._calistir([
                "--faz", "2c1",
                "--apply",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--onayli-liste-yol", str(env["onayli_yol"]),
                "--onayli-liste-sha256", env["onayli_sha"],
                "--backup-dizin", str(env["backup_dizin"]),
                "--arsiv-dizin", str(env["arsiv_dizin"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ])
            self.assertNotEqual(r_kopuk.returncode, 0)
            self.assertIn("zincir kopukluğu", r_kopuk.stderr)
            self.assertEqual(dosya_sha256(env["lex_yol"]), h2)

            # 2) Geçersiz altFaz etiketi ('2B') -> fail-closed
            manifest["uygulamaGecmisi"] = [
                {"altFaz": "2B", "oncekiSha256": h0, "sonrakiSha256": h2},
            ]
            env["manifest_yol"].write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

            r_gecersiz = self._calistir([
                "--dogrula",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--onayli-liste-yol", str(env["onayli_yol"]),
            ])
            self.assertNotEqual(r_gecersiz.returncode, 0)
            self.assertIn("geçersiz faz/altFaz etiketi", r_gecersiz.stderr)

    def test_13_yanlis_faz_eslemesi_2c_vs_2c1_fail_uretir(self):
        with tempfile.TemporaryDirectory() as td:
            td_path = Path(td)
            env = self._ortam_kur(td_path)
            h0 = "a" * 64
            h1 = env["lex_sha"]

            # Senaryo: 2c havuzunda 2 kenar var ama 2c1 yalnızca 1 kenarlık alt-arşivi uyguladı
            onayli_ham = json.loads(env["onayli_yol"].read_text(encoding="utf-8"))
            liste_anahtar = next(k for k, v in onayli_ham.items() if isinstance(v, list))
            tum_2c_kume = onayli_ham[liste_anahtar]
            self.assertGreaterEqual(len(tum_2c_kume), 2)

            alt_2c1_kume = [tum_2c_kume[0]]
            arsiv_2c1_yol = td_path / "arsiv_2c1_alt.json"
            arsiv_2c1_yol.write_text(
                json.dumps(
                    {
                        "gorev": "TASK-GRAPH-001F Faz 2C-1",
                        "oncekiLexemesSha256": h1,
                        "cikarilanSayi": len(alt_2c1_kume),
                        "kayitlar": alt_2c1_kume,
                    },
                    ensure_ascii=False,
                    indent=2,
                ),
                encoding="utf-8",
            )
            arsiv_2c1_sha = dosya_sha256(arsiv_2c1_yol)

            r_apply_2c1 = self._calistir([
                "--faz", "2c1",
                "--apply",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--faz2c1-yol", str(arsiv_2c1_yol),
                "--onayli-liste-sha256", arsiv_2c1_sha,
                "--backup-dizin", str(env["backup_dizin"]),
                "--arsiv-dizin", str(env["arsiv_dizin"]),
                "--txn-dizin", str(env["txn_dizin"]),
            ])
            self.assertEqual(r_apply_2c1.returncode, 0, r_apply_2c1.stderr)
            h2 = dosya_sha256(env["lex_yol"])

            manifest = json.loads(env["manifest_yol"].read_text(encoding="utf-8"))
            manifest["uygulamaGecmisi"] = [
                {"faz": 1, "oncekiSha256": h0, "yeniSha256": h1},
                {
                    "altFaz": "2C-1",
                    "oncekiSha256": h1,
                    "sonrakiSha256": h2,
                    "arsiv": str(arsiv_2c1_yol),
                },
            ]
            env["manifest_yol"].write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

            # A) Doğru kanonik faz (["1", "2c1"]) -> PASS
            r_ok = self._calistir([
                "--dogrula",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
            ])
            self.assertEqual(r_ok.returncode, 0, r_ok.stderr)
            self.assertEqual(json.loads(r_ok.stdout)["uygulananFazlar"], ["1", "2c1"])

            # B) Yanlış faz eşlemesi (--uygulanan-fazlar 1,2c) -> FAIL (returncode != 0 ve gecerli=False)
            r_yanlis_faz = self._calistir([
                "--dogrula",
                "--uygulanan-fazlar", "1,2c",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--faz2b-yol", str(env["onayli_yol"]),
            ])
            self.assertNotEqual(r_yanlis_faz.returncode, 0)
            yanlis_json = json.loads(r_yanlis_faz.stdout)
            self.assertFalse(yanlis_json["gecerli"])
            self.assertTrue(yanlis_json["manifestUyusmazligi"])
            self.assertGreater(yanlis_json["kaldirilmamisSayisi"], 0)

            # C) 2c ve 2c1 farklı operasyonlar: 2c1 uygulandı diye --faz 2c NOOP sayılmamalı
            onayli_ham["canliLexemesSha256"] = h2
            env["onayli_yol"].write_text(json.dumps(onayli_ham, ensure_ascii=False, indent=2), encoding="utf-8")
            manifest.setdefault("onayliArtefaktlar", {})["2c"] = {
                "dosya": env["onayli_yol"].name,
                "sha256": dosya_sha256(env["onayli_yol"]),
            }
            env["manifest_yol"].write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
            r_dry_2c = self._calistir([
                "--faz", "2c",
                "--lexemes-yol", str(env["lex_yol"]),
                "--final-yol", str(env["final_yol"]),
                "--manifest-yol", str(env["manifest_yol"]),
                "--faz2b-yol", str(env["onayli_yol"]),
                "--audit2c-yol", str(td_path / "yok.json"),
            ])
            self.assertEqual(r_dry_2c.returncode, 0, r_dry_2c.stderr)
            dry_2c_json = json.loads(r_dry_2c.stdout[r_dry_2c.stdout.index("{"):])
            self.assertEqual(dry_2c_json["faz"], "2c")
            self.assertEqual(dry_2c_json["uygulanacak"], len(tum_2c_kume) - len(alt_2c1_kume))


if __name__ == "__main__":
    unittest.main(verbosity=2)