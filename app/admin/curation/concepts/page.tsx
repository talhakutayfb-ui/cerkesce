"use client";

import Link from "next/link";
import { useEffect, useState, useMemo } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Badge, Card, Flex, Text } from "@radix-ui/themes";
import ConceptGraph from "../../../kavramlar/ConceptGraph";
import { KurasyonKarti } from "@/components/dictionary/KurasyonKarti";
import { loadCefrUimap, type CefrUimap, type CefrUimapBadge } from "@/lib/linguistic/cefrUimap";

type Lexeme = { id: string; _revision: string; [key: string]: any };
type TaxoEdge = { hyponymConceptId: string; hypernymConceptId: string; evidence?: { class?: string; source?: string } };

const CONCEPTS_PER_PAGE = 60;

function text(v: any): string {
  if (v === undefined || v === null) return "";
  if (Array.isArray(v)) return v.map((x) => String(x ?? "").trim()).filter(Boolean).join(", ");
  return typeof v === "string" ? v : JSON.stringify(v);
}

function isObject(v: any) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function concept(l: Lexeme) {
  return typeof l.conceptId === "string" ? l.conceptId : "";
}

function dialectLabel(d: any) {
  const s = typeof d === "string" ? d.toLowerCase() : "";
  if (s.includes("kbd") || s.includes("kabard") || s === "kab" || s.includes("къэбэр")) {
    return { label: "KBD — Kabardey", isKbd: true, isAdy: false, isUnknown: false, color: "#14b8a6", bg: "#ccfbf1", border: "#2dd4bf" };
  }
  if (s.includes("ady") || s.includes("adig") || s.includes("адыг") || s.includes("bjed") || s.includes("shapsug") || s.includes("abzakh")) {
    return { label: `ADY — Adığce (${text(d)})`, isKbd: false, isAdy: true, isUnknown: false, color: "#6366f1", bg: "#e0e7ff", border: "#818cf8" };
  }
  if (!s) {
    return { label: "Lehçe bilinmiyor", isKbd: false, isAdy: false, isUnknown: true, color: "#94a3b8", bg: "#f1f5f9", border: "#cbd5e1" };
  }
  return { label: `Lehçe: ${text(d)}`, isKbd: false, isAdy: false, isUnknown: false, color: "#64748b", bg: "#f8fafc", border: "#e2e8f0" };
}

function sortKbdFirst(a: Lexeme, b: Lexeme) {
  const da = dialectLabel(a.dialect);
  const db = dialectLabel(b.dialect);
  if (da.isKbd && !db.isKbd) return -1;
  if (!da.isKbd && db.isKbd) return 1;
  return 0;
}

const scalarFields: [string, string][] = [
  ["form", "Form (orijinal)"],
  ["ipa", "IPA (yalnızca l.ipa varsa)"],
  ["literalMeaning", "Literal"],
  ["meaning", "Anlam"],
  ["partOfSpeech", "POS"],
  ["conceptId", "Kavram ID"],
  ["dialect", "Lehçe"],
  ["notes", "Notlar"],
];
const languageFields: [string, string][] = [
  ["tr", "Türkçe"],
  ["en", "İngilizce"],
  ["ru", "Rusça"],
  ["ar", "Arapça"],
];

function isValidConceptFormat(id: string) {
  return /^[A-Z][A-Z0-9_]*$/.test(id);
}

export default function ConceptsGraphPage() {
  const [rows, setRows] = useState<Lexeme[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const [activeLexemeId, setActiveLexemeId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [conceptPage, setConceptPage] = useState(1);
  const [listOpen, setListOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<Lexeme | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [editor, setEditor] = useState("");
  const [reason, setReason] = useState("");
  const [limit, setLimit] = useState(40);

  async function load() {
    setLoading(true);
    setError("");
    try {
      let data: any = null;
      let lastErr = "";
      try {
        const r = await fetch("/api/curation/lexemes", { cache: "no-store" });
        const j = await r.json();
        if (r.ok) {
          data = Array.isArray(j) ? j : j.lexemes || j.data || j.items || null;
          if (!data) lastErr = j.error || "API boş döndü";
        } else {
          lastErr = j.error || "API " + r.status;
        }
      } catch (e) {
        lastErr = "API erişilemedi: " + (e instanceof Error ? e.message : String(e));
      }
      if (!data || !data.length) {
        try {
          const r2 = await fetch("/data/linguistic/lexemes.json", { cache: "no-store" });
          if (r2.ok) {
            const j2 = await r2.json();
            const arr = Array.isArray(j2) ? j2 : j2.lexemes || j2.data || [];
            if (arr.length) {
              data = arr;
              lastErr = "";
            }
          }
        } catch {}
      }
      if (!data || !data.length) throw new Error(lastErr || "Veri yüklenemedi. /api/curation/lexemes boş.");
      setRows(data);
      setEditing(null);
      setCurrent((prev) =>
        prev !== null && data.some((l: Lexeme) => concept(l) === prev)
          ? prev
          : data.length
            ? concept(data[0])
            : null
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  // TASK-TAXO-UI-002: Kürasyon Kartı (staging) — kanıtlı V2 is_a kenarları
  // taxonomy_v2.json'dan istemcide çözümlenir; kart canlı JSON'a yazmaz.
  const [taxoEdges, setTaxoEdges] = useState<TaxoEdge[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch("/data/linguistic/taxonomy_v2.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled) setTaxoEdges(Array.isArray(d?.edges) ? d.edges : null);
      })
      .catch(() => {
        if (!cancelled) setTaxoEdges(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const hierarchy = useMemo(() => {
    if (!taxoEdges || !current) return null;
    const hypernyms: { conceptId: string; source?: string; evidenceClass?: string }[] = [];
    const hyponyms: { conceptId: string; source?: string; evidenceClass?: string }[] = [];
    for (const e of taxoEdges) {
      if (e.hyponymConceptId === current) {
        hypernyms.push({ conceptId: e.hypernymConceptId, source: e.evidence?.source, evidenceClass: e.evidence?.class });
      }
      if (e.hypernymConceptId === current) {
        hyponyms.push({ conceptId: e.hyponymConceptId, source: e.evidence?.source, evidenceClass: e.evidence?.class });
      }
    }
    return hypernyms.length || hyponyms.length ? { hypernyms, hyponyms } : null;
  }, [taxoEdges, current]);

  // TASK-CEFR-UI-006: CEFR pedagojik kanıtları — SALT-OKUNUR
  const [cefrMap, setCefrMap] = useState<CefrUimap | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadCefrUimap().then((m) => {
      if (!cancelled) setCefrMap(m);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const cefrRecords: CefrUimapBadge[] | null = useMemo(
    () => (current && cefrMap ? cefrMap[current] ?? null : null),
    [cefrMap, current]
  );

  const validConcepts = useMemo(() => {
    const s = new Set<string>();
    for (const l of rows) {
      const c = concept(l);
      if (c) s.add(c);
    }
    return s;
  }, [rows]);

  const groups = useMemo(() => {
    const res: Record<string, Lexeme[]> = Object.create(null);
    for (const l of rows) (res[concept(l)] ||= []).push(l);
    for (const k of Object.keys(res)) res[k].sort(sortKbdFirst);
    return res;
  }, [rows]);

  const keys = useMemo(() => Object.keys(groups).sort((a, b) => a.localeCompare(b)), [groups]);

  const filteredKeys = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return keys;
    return keys.filter(
      (k) =>
        k.toLowerCase().includes(s) ||
        groups[k].some((l) =>
          [l.id, l.form, text(l.translations?.tr), l.dialect].some(
            (v) => typeof v === "string" && v.toLowerCase().includes(s)
          )
        )
    );
  }, [q, keys, groups]);

  const totalConceptPages = Math.max(1, Math.ceil(filteredKeys.length / CONCEPTS_PER_PAGE));
  const safeConceptPage = Math.min(conceptPage, totalConceptPages);
  const visibleKeys = useMemo(
    () => filteredKeys.slice((safeConceptPage - 1) * CONCEPTS_PER_PAGE, safeConceptPage * CONCEPTS_PER_PAGE),
    [filteredKeys, safeConceptPage]
  );

  const selected = useMemo(() => (current === null ? [] : groups[current] || []), [current, groups]);

  const activeLexeme = useMemo(
    () => selected.find((l) => l.id === activeLexemeId) ?? selected[0] ?? null,
    [selected, activeLexemeId]
  );

  function startEdit(l: Lexeme) {
    const v: Record<string, string> = {};
    for (const [k] of scalarFields) v[k] = text(l[k]);
    for (const [lang] of languageFields) v["translations." + lang] = text(l.translations?.[lang]);
    setDraft(v);
    setActiveLexemeId(l.id);
    setEditing(l);
    setEditor("");
    setReason("");
    setError("");
    setNotice("");
  }

  function writable(key: string) {
    if (!editing) return false;
    if (key.startsWith("translations.")) {
      if (editing.translations != null && !isObject(editing.translations)) return false;
      const lang = key.split(".")[1];
      const vv = editing.translations?.[lang];
      return vv == null || typeof vv === "string";
    }
    return editing[key] == null || typeof editing[key] === "string";
  }

  async function save() {
    if (!editing || busy) return;
    if (!editor.trim()) {
      setError("Editör adı zorunlu");
      return;
    }
    if (!reason.trim()) {
      setError("Gerekçe zorunlu");
      return;
    }
    const cid = (draft["conceptId"] || "").trim();
    if (cid) {
      if (!/^[A-Z][A-Z0-9_]*$/.test(cid)) {
        setError(`Geçersiz Kavram ID: "${cid}".`);
        return;
      }
      if (!validConcepts.has(cid)) {
        const ok = window.confirm(
          `"${cid}" kavramı henüz tanımlı değil.\n\nBu kavramı YENİ olarak oluşturup kelimeyi ona bağlayayım mı?\n\nEvet = Yeni kavram oluştur + kaydet\nHayır = Vazgeç`
        );
        if (!ok) {
          setError(`Vazgeçildi: "${cid}" kavramı oluşturulmadı.`);
          return;
        }
        try {
          const cr = await fetch("/api/curation/concepts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: cid,
              label: draft["meaning"] || draft["translations.tr"] || cid,
              editor: editor.trim(),
              reason: reason.trim() || "Yeni kavram",
            }),
          });
          if (!cr.ok) setNotice(`Not: /api/curation/concepts yok (${cr.status}), kavram kelime ile birlikte kaydedilecek.`);
        } catch {
          setNotice("Not: Kavram API erişilemedi, kavram kelime ile birlikte kaydedilecek.");
        }
      }
    }
    const original = editing;
    const changes: Record<string, any> = {};
    for (const [k] of scalarFields) {
      if (writable(k) && draft[k] !== text(original[k])) changes[k] = draft[k];
    }
    const translations: Record<string, string> = {};
    for (const [lang] of languageFields) {
      const k = "translations." + lang;
      if (writable(k) && draft[k] !== text(original.translations?.[lang])) translations[lang] = draft[k];
    }
    if (Object.keys(translations).length) changes.translations = translations;
    if (!Object.keys(changes).length) {
      setNotice("Değişiklik yok");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");
    try {
      const payload = {
        id: original.id,
        expectedRevision: original._revision,
        changes,
        editor: editor.trim(),
        reason: reason.trim(),
      };
      async function request(mode: string) {
        const r = await fetch("/api/curation/lexemes/update", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, mode }),
        });
        const res = await r.json();
        if (!r.ok || !res.ok) throw new Error(res.error || "İşlem başarısız");
        return res;
      }
      const preview = await request("dry-run");
      if (preview.noChange) {
        setNotice("Değişiklik yok");
        return;
      }
      if (
        !window.confirm(
          "Yalnızca bu kelime değişecek: " +
            original.id +
            "\nEditör: " +
            editor +
            "\nGerekçe: " +
            reason +
            "\n\n" +
            JSON.stringify(preview.diff, null, 2) +
            "\n\nKaydedilsin mi?"
        )
      ) {
        return;
      }
      const result = await request("apply");
      if (!result.applied) throw new Error("Kayıt uygulanmadı");

      const updatedRows = rows.map((l) => (l.id === original.id ? result.lexeme : l));
      setRows(updatedRows);
      setCurrent(concept(result.lexeme));
      setLimit(40);
      setNotice("Kaydedildi: " + original.id + " • doğrulanıyor...");

      try {
        const verify = await fetch("/api/curation/lexemes", { cache: "no-store" });
        const vj = await verify.json();
        const varr = Array.isArray(vj) ? vj : vj.lexemes || vj.data || [];
        const found = varr.find((l: any) => l.id === original.id);
        if (!found) {
          setError("Kayıt API'ye ulaşmadı - tekrar dene.");
          setEditing(original);
          return;
        }
        if (found._revision === original._revision) {
          setError("Kayıt yazılmadı - revision değişmedi.");
          setEditing(original);
          return;
        }
        setRows(varr);
        const grp = varr.filter((l: any) => concept(l) === concept(result.lexeme)).sort(sortKbdFirst);
        const idx2 = grp.findIndex((l: any) => l.id === original.id);
        const nxt = grp[idx2 + 1] || null;
        if (nxt) {
          setActiveLexemeId(nxt.id);
          startEdit(nxt);
          setNotice("Kaydedildi ✓: " + original.id + " → Sonraki kelime: " + text(nxt.form));
        } else {
          const allKeys = Object.keys(groups).sort((a, b) => a.localeCompare(b));
          const ci = allKeys.indexOf(concept(result.lexeme));
          const nextConcept = allKeys[ci + 1];
          if (nextConcept) {
            setCurrent(nextConcept);
            setActiveLexemeId(null);
            setEditing(null);
            setNotice("Kaydedildi ✓: " + original.id + " → Sonraki kavram: " + nextConcept);
          } else {
            setEditing(null);
            setNotice("Kaydedildi ✓: " + original.id + " • Son kelimeydi");
          }
        }
      } catch (verErr) {
        setError("Kayıt gönderildi ama doğrulanamadı: " + (verErr instanceof Error ? verErr.message : String(verErr)));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  function selectGroup(k: string) {
    if (editing && !window.confirm("Düzenleme iptal edilsin mi?")) return;
    setCurrent(k);
    setActiveLexemeId(null);
    setEditing(null);
    setLimit(40);
  }

  function handleNextWord() {
    if (!activeLexeme) return;
    const idx = selected.findIndex((x) => x.id === activeLexeme.id);
    const nxt = selected[idx + 1];
    if (nxt) {
      setActiveLexemeId(nxt.id);
      setEditing(null);
      return;
    }
    const ci = keys.indexOf(current || "");
    if (ci >= 0 && keys[ci + 1]) {
      setCurrent(keys[ci + 1]);
      setActiveLexemeId(null);
      setEditing(null);
      setLimit(40);
    }
  }

  function exportCsv() {
    const csv = [
      "id,form,tr,en,dialect,concept,ipa",
      ...selected.map(
        (l) =>
          `${l.id},"${text(l.form)}","${text(l.translations?.tr)}","${text(l.translations?.en)}",${l.dialect || ""},${concept(l)},"${text(l.ipa)}"`
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${current || "lexemes"}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportJson() {
    const json = JSON.stringify(selected, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${current || "lexemes"}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const activeDialectLab = activeLexeme ? dialectLabel(activeLexeme.dialect) : null;
  const activeHasIpa = activeLexeme ? !!text(activeLexeme.ipa) : false;

  return (
    <div className="min-w-0 flex-1 bg-slate-100 text-slate-900">
      {/* Üst araç çubuğu */}
      <div className="border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-sky-400 bg-sky-100 text-sky-900">
              ◬
            </div>
            <h1 className="text-lg sm:text-xl font-black tracking-tight">Kavram Grafiği &amp; Kürasyon</h1>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-800">
              {loading ? "yükleniyor..." : `${rows.length.toLocaleString("tr-TR")} lexeme`}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              ⬇ CSV
            </button>
            <button
              type="button"
              onClick={exportJson}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              ⬇ JSON
            </button>
            <Link
              href="/admin/curation/single"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              ← Tekli Editör
            </Link>
          </div>
        </div>
      </div>

      {/* İki sütunlu duyarlı yerleşim */}
      <div className="flex flex-col gap-4 p-3 sm:p-4 xl:flex-row xl:items-start">
        {/* Sol: Sayfalı Kavram Listesi */}
        <aside className="flex w-full shrink-0 flex-col rounded-2xl border border-slate-200 bg-white p-3 shadow-sm xl:sticky xl:top-14 xl:h-[calc(100vh-4rem)] xl:w-72">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-sm font-black tracking-tight">KAVRAM → KELİME</div>
              <div className="text-[11px] text-slate-500">
                {filteredKeys.length.toLocaleString("tr-TR")} / {keys.length.toLocaleString("tr-TR")} kavram
              </div>
            </div>
            <button
              type="button"
              onClick={() => setListOpen((v) => !v)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 xl:hidden"
            >
              {listOpen ? "Gizle ▲" : "Göster ▼"}
            </button>
          </div>

          <div className={`${listOpen ? "flex" : "hidden"} xl:flex min-h-0 flex-1 flex-col`}>
            <button
              type="button"
              onClick={() => {
                const nid = window.prompt("Yeni Kavram ID (BÜYÜK HARF, örn: ROTTEN, JOY):");
                if (!nid) return;
                const id = nid.trim().toUpperCase();
                if (!isValidConceptFormat(id)) {
                  alert("Format yanlış: sadece A-Z, 0-9, _ kullanın");
                  return;
                }
                if (validConcepts.has(id)) {
                  setCurrent(id);
                  setActiveLexemeId(null);
                  return;
                }
                const label = window.prompt("Kavram adı / anlamı (örn: çürük):") || id;
                fetch("/api/curation/concepts", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ id, label }),
                }).finally(() => {
                  setRows((prev) => [...prev]);
                  setCurrent(id);
                  setActiveLexemeId(null);
                  setNotice("Yeni kavram oluşturuldu: " + id);
                });
              }}
              className="mt-2.5 w-full rounded-xl bg-violet-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-violet-700 cursor-pointer"
            >
              + Yeni Kavram Oluştur
            </button>

            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setConceptPage(1);
              }}
              placeholder="Kavram veya kelime ara..."
              className="mt-2.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-600/20"
            />

            {loading ? (
              <div className="py-6 text-center text-xs text-slate-500">Yükleniyor...</div>
            ) : error && rows.length === 0 ? (
              <div className="mt-3 rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-900">
                <b>Veri gelmedi:</b>
                <br />
                {error}
                <br />
                <button
                  type="button"
                  onClick={() => void load()}
                  className="mt-2 rounded-lg bg-red-600 px-3 py-1.5 text-white font-bold cursor-pointer"
                >
                  ↻ Tekrar Dene
                </button>
              </div>
            ) : rows.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">0 lexeme — API boş</div>
            ) : (
              <>
                <div className="mt-2 min-h-0 flex-1 space-y-1 overflow-y-auto max-h-[45vh] xl:max-h-none pr-0.5">
                  {visibleKeys.map((k) => {
                    const isActive = k === current;
                    return (
                      <button
                        key={k}
                        type="button"
                        disabled={busy}
                        onClick={() => selectGroup(k)}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? "bg-blue-600 text-white font-extrabold shadow-xs"
                            : "bg-slate-50 text-slate-800 hover:bg-slate-100"
                        }`}
                      >
                        <span className="truncate">{k || "(Kavramı yok)"}</span>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] ${
                            isActive ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {groups[k].length}
                        </span>
                      </button>
                    );
                  })}
                  {visibleKeys.length === 0 && (
                    <p className="py-4 text-center text-xs text-slate-500">Eşleşen kavram yok.</p>
                  )}
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
                  <button
                    type="button"
                    disabled={safeConceptPage <= 1}
                    onClick={() => setConceptPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Önceki
                  </button>
                  <span className="text-xs font-semibold text-slate-600">
                    {safeConceptPage} / {totalConceptPages}
                  </span>
                  <button
                    type="button"
                    disabled={safeConceptPage >= totalConceptPages}
                    onClick={() => setConceptPage((p) => Math.min(totalConceptPages, p + 1))}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Sonraki
                  </button>
                </div>
              </>
            )}

            <div className="mt-2 text-[11px] text-slate-500">
              ConceptRegistry: {validConcepts.size.toLocaleString("tr-TR")} aktif kavram
            </div>
          </div>
        </aside>

        {/* Sağ: Grafik + Kürasyon Kartları + Çok Dilli Form */}
        <section className="min-w-0 flex-1 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="text-base sm:text-lg font-black">Graph • Gerçek Çerkesçe</span>
                <span className="rounded-full border border-blue-300 px-2 py-0.5 text-xs font-semibold text-blue-600">
                  Çerkesçe görünür
                </span>
                {activeLexeme && (
                  <span className="text-xs sm:text-sm text-slate-600 break-words">
                    «{text(activeLexeme.form)}» — {text(activeLexeme.translations?.tr) || ""} • {selected.length} form
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {error && <span className="rounded-md bg-red-50 px-2 py-1 text-xs font-semibold text-red-800">{error}</span>}
                {notice && <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800">{notice}</span>}
              </div>
            </div>

            <div className="mt-2">
              <b className="text-sm">Dil Formları • 3×2 • Gerçek Çerkesçe Önce</b>
              <div className="text-xs text-slate-500">
                6 dil için form ve çeviri kartları • KBD önce sıralı • Lehçe kontrollü • IPA yalnızca l.ipa varsa
              </div>
            </div>

            {/* TASK-TAXO-UI-002 — Kürasyon Kartı (staging): kanıtlı V2 is_a kenarları */}
            {current && hierarchy && (
              <div className="mt-4">
                <KurasyonKarti
                  conceptId={current}
                  labelTr={text(activeLexeme?.translations?.tr) || current}
                  hypernyms={hierarchy.hypernyms}
                  hyponyms={hierarchy.hyponyms}
                  lexemes={selected.slice(0, 12).map((l) => ({
                    id: l.id,
                    lemma: text(l.form),
                    conceptId: current,
                    dialects: l.dialect ? [String(l.dialect).toUpperCase()] : [],
                  }))}
                />
              </div>
            )}

            {/* TASK-CEFR-UI-006 — CEFR Pedagojik Kanıtları (SALT-OKUNUR) */}
            {current && cefrRecords && cefrRecords.length > 0 && (
              <Card size="2" variant="surface" mt="4" style={{ borderTop: "4px solid var(--grass-8)" }}>
                <Flex direction="column" gap="2">
                  <Flex justify="between" align="center" wrap="wrap" gap="2">
                    <Text size="3" weight="bold">
                      CEFR Pedagojik Kanıtları
                    </Text>
                    <Badge color="grass" variant="soft">
                      salt-okunur · {cefrRecords.length} kayıt
                    </Badge>
                  </Flex>
                  <Text size="1" color="gray" style={{ fontFamily: "var(--code-font-family)" }}>
                    Kanonik conceptId: {current}
                  </Text>
                  {cefrRecords.map((rec, i) => {
                    const levelColor = rec.level.startsWith("A") ? "green" : rec.level.startsWith("B") ? "blue" : "purple";
                    const linked = rec.taxonomyStatus === "LINKED";
                    const REASON_TR: Record<string, string> = {
                      pronoun_or_interrogative: "zamir · soru sözcüğü",
                      conjunction_adposition_or_discourse_adverb: "bağlaç · edat · söylem zarfı",
                      adjective_quantifier_or_phrase_modifier: "sıfat · niceleyici · ifade değiştirici",
                    };
                    return (
                      <Flex key={`${rec.level}-${rec.cefrId ?? i}`} direction="column" gap="1" style={{ borderLeft: "3px solid var(--gray-5)", paddingLeft: 10 }}>
                        <Flex gap="2" align="center" wrap="wrap">
                          <Badge color={levelColor} variant="soft">
                            {rec.level}
                          </Badge>
                          {rec.cefrId && (
                            <Text size="1" style={{ fontFamily: "var(--code-font-family)" }}>
                              kayıt: {rec.cefrId}
                            </Text>
                          )}
                          {rec.isCrossLevelRepeat && (
                            <Badge color="amber" variant="soft" size="1">
                              cross-level tekrar
                            </Badge>
                          )}
                          {rec.firstAppearedLevel && rec.firstAppearedLevel !== rec.level && (
                            <Text size="1" color="gray">
                              ilk görülme: {rec.firstAppearedLevel}
                            </Text>
                          )}
                        </Flex>
                        <Text size="1" color="gray">
                          Tema/bölüm: {rec.section || "—"}
                        </Text>
                        <Flex gap="2" align="center" wrap="wrap">
                          <Badge color={linked ? "green" : "gray"} variant="outline" size="1">
                            {rec.taxonomyStatus || "durum yok"}
                          </Badge>
                          {!linked && rec.taxonomyExclusionReason && (
                            <Text size="1" color="gray">
                              dışlama gerekçesi: {REASON_TR[rec.taxonomyExclusionReason] ?? rec.taxonomyExclusionReason}
                            </Text>
                          )}
                        </Flex>
                      </Flex>
                    );
                  })}
                  <Text size="1" color="gray">
                    Kaynak: storage/cefr_a1_c2_master.json (cefr_uimap türevi) · CEFR pedagojik katmandır, taksonomik IS-A kaynağı değildir.
                    Bu kanıtlar düzenlenemez; kabul/red/inceleme kararları CEFR verilerini değiştirmez.
                  </Text>
                </Flex>
              </Card>
            )}

            {activeLexeme && activeDialectLab ? (
              <div key={activeLexeme.id} className="mt-4 space-y-4">
                {/* 6 Dil Form & Çeviri Kartı (Duyarlı) */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                  <div
                    className="min-w-0 rounded-2xl border-2 p-3.5 shadow-2xs"
                    style={{ borderColor: activeDialectLab.border, background: activeDialectLab.bg }}
                  >
                    <div
                      className="inline-block rounded-md px-2 py-0.5 text-[11px] font-black text-white"
                      style={{ background: activeDialectLab.color }}
                    >
                      {activeDialectLab.isKbd ? "KBD" : activeDialectLab.isAdy ? "ADY" : "UNK"}
                    </div>
                    <div className="mt-2 text-xs text-slate-600">
                      {activeDialectLab.isKbd ? "Kabardian" : "Lehçe"}
                      <br />
                      <span className="text-teal-700 font-semibold">Çerkesçe Form • Gerçek</span>
                    </div>
                    <div className="mt-1.5 font-serif text-2xl font-black break-words" dir="auto">
                      {text(activeLexeme.form) || "—"}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500 break-words">
                      IPA: {activeHasIpa ? `[${text(activeLexeme.ipa)}]` : "—"} • {selected.length} form bu kavramda
                    </div>
                  </div>

                  <div className="min-w-0 rounded-2xl border-2 border-sky-400 bg-blue-100 p-3.5">
                    <div className="inline-block rounded-md bg-blue-600 px-2 py-0.5 text-[11px] font-black text-white">TR</div>
                    <div className="mt-2 text-xs">
                      Türkçe
                      <br />
                      <span className="text-blue-700 font-semibold">Gerçek çeviri</span>
                    </div>
                    <div className="mt-1.5 text-lg font-extrabold break-words">
                      {text(activeLexeme.translations?.tr) || "—"}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-600 break-words">{text(activeLexeme.meaning) || "—"}</div>
                  </div>

                  <div className="min-w-0 rounded-2xl border-2 border-green-500 bg-green-100 p-3.5">
                    <div className="inline-block rounded-md bg-green-600 px-2 py-0.5 text-[11px] font-black text-white">EN</div>
                    <div className="mt-2 text-xs">
                      English
                      <br />
                      <span className="text-green-700 font-semibold">Real translation</span>
                    </div>
                    <div className="mt-1.5 font-extrabold break-words">{text(activeLexeme.translations?.en) || "—"}</div>
                    <div className="mt-1 text-[11px] text-slate-600 break-words">{text(activeLexeme.literalMeaning) || ""}</div>
                  </div>

                  <div className="min-w-0 rounded-2xl border-2 border-red-500 bg-red-100 p-3.5">
                    <div className="inline-block rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-black text-white">RU</div>
                    <div className="mt-2 text-xs">
                      Русский
                      <br />
                      <span className="text-red-700 font-semibold">Форма</span>
                    </div>
                    <div className="mt-1.5 text-lg font-extrabold break-words">
                      {text(activeLexeme.translations?.ru) || "—"}
                    </div>
                    <div className="mt-1 text-[11px] text-red-900">Rusça çeviri</div>
                  </div>

                  <div className="min-w-0 rounded-2xl border-2 border-violet-500 bg-violet-100 p-3.5">
                    <div className="inline-block rounded-md bg-violet-800 px-2 py-0.5 text-[11px] font-black text-white">
                      CE / IPA • Gerçek
                    </div>
                    <div className="mt-2 text-xs">
                      Cherkess / IPA
                      <br />
                      <span className="text-violet-700 font-semibold">Phonetic gerçek</span>
                    </div>
                    <div className="mt-1.5 font-mono text-base sm:text-lg font-extrabold break-all" dir="auto">
                      {activeHasIpa ? `${text(activeLexeme.form)} / [${text(activeLexeme.ipa)}]` : `${text(activeLexeme.form)} / —`}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-600 break-words">
                      Circassian — {activeDialectLab.label}
                    </div>
                  </div>

                  <div
                    className="min-w-0 rounded-2xl border-2 border-amber-500 p-3.5"
                    style={{ background: "linear-gradient(135deg, #fef3c7 0%, #e9d5ff 100%)" }}
                  >
                    <div className="inline-block rounded-md bg-violet-600 px-2 py-0.5 text-[11px] font-black text-white">
                      AR العربية
                    </div>
                    <div className="mt-2 text-right text-xs">الشكل الحقيقي</div>
                    <div dir="rtl" className="mt-1.5 text-right text-lg font-extrabold break-words">
                      {text(activeLexeme.translations?.ar) || "—"}
                    </div>
                    <div className="mt-1 text-right text-[11px] text-slate-600 break-words">
                      {text(activeLexeme.meaning) || ""}
                    </div>
                  </div>
                </div>

                {/* Aile Grafı + Tıklanabilir Form Düğümleri */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 sm:p-4">
                  <div className="mb-2 text-sm font-black">
                    Aile Grafı — {current} • {selected.length} gerçek form
                  </div>

                  {current && (
                    <ConceptGraph
                      conceptId={current}
                      lemma={activeLexeme.form ?? current}
                      selectedLexemeId={activeLexeme.id}
                      onSelectLexeme={(id) => {
                        setActiveLexemeId(id);
                        setEditing(null);
                      }}
                      lexemes={selected.map((l: any) => ({
                        id: l.id,
                        form: l.form ?? l.word ?? l.lemma ?? "",
                        rootIds: l.rootIds,
                        conceptId: l.conceptId,
                        translations: l.translations,
                      }))}
                    />
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    {selected.slice(0, limit).map((lex) => {
                      const dl = dialectLabel(lex.dialect);
                      const isSel = lex.id === activeLexeme.id;
                      return (
                        <button
                          key={lex.id}
                          type="button"
                          onClick={() => {
                            setActiveLexemeId(lex.id);
                            setEditing(null);
                          }}
                          title={`${text(lex.form)} — ${text(lex.translations?.tr) || lex.id}`}
                          className={`group flex flex-col items-center rounded-xl p-1.5 transition-all cursor-pointer ${
                            isSel ? "bg-sky-100/80 ring-2 ring-sky-600" : "hover:bg-white"
                          }`}
                        >
                          <div
                            className="grid h-14 w-14 place-items-center rounded-full text-xs font-black"
                            style={{ background: dl.bg, border: `2px solid ${dl.border}` }}
                          >
                            {text(lex.form).slice(0, 4) || "?"}
                          </div>
                          <div className="mt-1 max-w-[76px] truncate text-[11px] font-semibold text-slate-800">
                            {text(lex.form)}
                          </div>
                          <div
                            className="mt-0.5 inline-block rounded px-1.5 py-0.2 text-[10px] font-bold text-white"
                            style={{ background: dl.color }}
                          >
                            {dl.isKbd ? "KBD" : dl.isAdy ? "ADY" : "?"}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {selected.length > limit && (
                    <button
                      type="button"
                      onClick={() => setLimit((n) => n + 40)}
                      className="mt-3 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      +{Math.min(40, selected.length - limit)} kelime daha göster ({selected.length - limit} kaldı)
                    </button>
                  )}

                  {selected.length > 1 && (
                    <div className="mt-2 text-[11px] text-slate-500">
                      ConceptRegistry: {current} → {selected.length} form, KBD önce sıralı • Tıklayarak kelime seçebilirsin
                    </div>
                  )}
                </div>

                {/* Hızlı Düzenleme & Tam Form Bağlantısı */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-black text-sm">Edit Mode • POS &amp; Notes • Export var</div>
                    <div className="text-[11px] text-slate-500 break-all">
                      ID: {activeLexeme.id} • Rev: {activeLexeme._revision?.slice(0, 8)} • {activeDialectLab.label}
                    </div>
                  </div>

                  {editing?.id !== activeLexeme.id ? (
                    <>
                      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="rounded-xl border border-teal-400 p-3">
                          <div className="text-[11px] font-extrabold text-slate-700">POS (Dilbilgisi)</div>
                          <div className="mt-1.5 text-xs leading-relaxed">
                            POS: {text(activeLexeme.partOfSpeech) || "—"}
                            <br />
                            Dialect: {activeDialectLab.label}
                            <br />
                            Stem: {text(activeLexeme.form)}-
                          </div>
                        </div>
                        <div className="rounded-xl border border-violet-400 p-3">
                          <div className="text-[11px] font-extrabold text-slate-700">Notes</div>
                          <div className="mt-1.5 whitespace-pre-wrap break-words text-xs">
                            {text(activeLexeme.notes) || "—"}
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            if (!editing || window.confirm("Diğer düzenleme iptal edilsin mi?")) startEdit(activeLexeme);
                          }}
                          className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                        >
                          ✏ Düzenle • Gerçek kelime
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={handleNextWord}
                          className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer"
                        >
                          Sonraki Kelime →
                        </button>
                        <Link
                          href={`/admin/curation/${encodeURIComponent(activeLexeme.id)}`}
                          className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
                        >
                          Tam Formda Aç ↗
                        </Link>
                      </div>
                    </>
                  ) : (
                    <fieldset disabled={busy} style={{ border: 0, padding: 0, marginTop: 12, opacity: busy ? 0.6 : 1 }}>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {scalarFields.map(([key, label]) => {
                          if (key === "partOfSpeech") {
                            const curPos = draft[key] ?? "";
                            const posSecenekleri = [
                              { val: "", label: "— Seçiniz —" },
                              { val: "noun", label: "noun — isim" },
                              { val: "verb", label: "verb — fiil" },
                              { val: "adverb", label: "adverb — zarf" },
                              { val: "adjective", label: "adjective — sıfat" },
                              { val: "interjection", label: "interjection — ünlem" },
                              { val: "numeral", label: "numeral — sayı" },
                              { val: "pronoun", label: "pronoun — zamir" },
                              { val: "particle", label: "particle — edatçık" },
                              { val: "conjunction", label: "conjunction — bağlaç" },
                              { val: "postposition", label: "postposition — edat" },
                              { val: "prefix", label: "prefix — ön ek" },
                              { val: "phrase", label: "phrase — ifade" },
                              { val: "proper_name", label: "proper_name — özel isim" },
                              { val: "transitive_verb", label: "transitive_verb — geçişli fiil" },
                            ];
                            const bulunanPos = posSecenekleri.find((s) => s.val === curPos);
                            return (
                              <label key={key} className="block">
                                <div className="text-[11px] font-bold">{label}</div>
                                <DropdownMenu.Root>
                                  <DropdownMenu.Trigger asChild>
                                    <button
                                      type="button"
                                      disabled={busy}
                                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-left text-xs cursor-pointer"
                                    >
                                      {bulunanPos ? bulunanPos.label : curPos || "Seçiniz..."}{" "}
                                      <span className="float-right text-slate-400">▾</span>
                                    </button>
                                  </DropdownMenu.Trigger>
                                  <DropdownMenu.Portal>
                                    <DropdownMenu.Content
                                      style={{
                                        background: "#fff",
                                        border: "1px solid #cbd5e1",
                                        borderRadius: 8,
                                        boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
                                        padding: 4,
                                        minWidth: 200,
                                        zIndex: 1000,
                                      }}
                                    >
                                      <DropdownMenu.RadioGroup
                                        value={curPos}
                                        onValueChange={(v) => setDraft((p) => ({ ...p, [key]: v }))}
                                      >
                                        {posSecenekleri.map((s) => (
                                          <DropdownMenu.RadioItem
                                            key={s.val || "_"}
                                            value={s.val}
                                            style={{ padding: "8px 10px", borderRadius: 6, cursor: "pointer", fontSize: 13, outline: "none" }}
                                          >
                                            <DropdownMenu.ItemIndicator style={{ marginRight: 6 }}>✓</DropdownMenu.ItemIndicator>
                                            {s.label}
                                          </DropdownMenu.RadioItem>
                                        ))}
                                      </DropdownMenu.RadioGroup>
                                    </DropdownMenu.Content>
                                  </DropdownMenu.Portal>
                                </DropdownMenu.Root>
                              </label>
                            );
                          }
                          if (key === "dialect") {
                            const cur = draft[key] ?? "";
                            const secenekler = [
                              { val: "", label: "Belirtilmemiş" },
                              { val: "kbd", label: "Kabardeyce (Doğu)" },
                              { val: "ady", label: "Adığece (Batı)" },
                            ];
                            const bulunan = secenekler.find((s) => s.val === cur);
                            return (
                              <label key={key} className="block">
                                <div className="text-[11px] font-bold">{label}</div>
                                <DropdownMenu.Root>
                                  <DropdownMenu.Trigger asChild>
                                    <button
                                      type="button"
                                      disabled={busy}
                                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-left text-xs cursor-pointer"
                                    >
                                      {bulunan ? bulunan.label : cur || "Seçiniz..."}{" "}
                                      <span className="float-right text-slate-400">▾</span>
                                    </button>
                                  </DropdownMenu.Trigger>
                                  <DropdownMenu.Portal>
                                    <DropdownMenu.Content
                                      style={{
                                        background: "#fff",
                                        border: "1px solid #cbd5e1",
                                        borderRadius: 8,
                                        boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
                                        padding: 4,
                                        minWidth: 200,
                                        zIndex: 1000,
                                      }}
                                    >
                                      <DropdownMenu.RadioGroup
                                        value={cur}
                                        onValueChange={(v) => setDraft((p) => ({ ...p, [key]: v }))}
                                      >
                                        {secenekler.map((s) => (
                                          <DropdownMenu.RadioItem
                                            key={s.val || "_"}
                                            value={s.val}
                                            style={{ padding: "8px 10px", borderRadius: 6, cursor: "pointer", fontSize: 13, outline: "none" }}
                                          >
                                            <DropdownMenu.ItemIndicator style={{ marginRight: 6 }}>✓</DropdownMenu.ItemIndicator>
                                            {s.label}
                                          </DropdownMenu.RadioItem>
                                        ))}
                                      </DropdownMenu.RadioGroup>
                                    </DropdownMenu.Content>
                                  </DropdownMenu.Portal>
                                </DropdownMenu.Root>
                              </label>
                            );
                          }
                          return (
                            <label key={key} className="block">
                              <div className="text-[11px] font-bold">
                                {label}{" "}
                                {key === "conceptId" && (
                                  <span className="font-normal text-slate-500">(Yoksa otomatik oluşturulur)</span>
                                )}
                              </div>
                              <textarea
                                value={draft[key] ?? ""}
                                onChange={(e) => setDraft((p) => ({ ...p, [key]: e.target.value }))}
                                rows={["meaning", "notes"].includes(key) ? 2 : 1}
                                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-xs"
                              />
                            </label>
                          );
                        })}
                        {languageFields.map(([lang, label]) => {
                          const k = "translations." + lang;
                          return (
                            <label key={k} className="block">
                              <div className="text-[11px] font-bold">{label}</div>
                              <textarea
                                value={draft[k] ?? ""}
                                dir="auto"
                                onChange={(e) => setDraft((p) => ({ ...p, [k]: e.target.value }))}
                                rows={2}
                                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-xs"
                              />
                            </label>
                          );
                        })}
                      </div>
                      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                        <label className="block">
                          <div className="text-[11px] font-bold">Editör (zorunlu)</div>
                          <input
                            value={editor}
                            onChange={(e) => setEditor(e.target.value)}
                            placeholder="Adınız"
                            className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-xs"
                          />
                        </label>
                        <label className="block">
                          <div className="text-[11px] font-bold">Gerekçe (zorunlu)</div>
                          <input
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Neden?"
                            className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-xs"
                          />
                        </label>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void save()}
                          className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-violet-700 disabled:bg-slate-400 cursor-pointer"
                        >
                          {busy ? "Kaydediliyor…" : "✓ Kontrol Et ve Kaydet"}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setEditing(null)}
                          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          İptal
                        </button>
                      </div>
                    </fieldset>
                  )}
                </div>
              </div>
            ) : (
              !loading &&
              !error && <div className="mt-6 text-sm text-slate-500">Bu kavramda gösterilecek kelime bulunamadı.</div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
