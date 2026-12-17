"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import ImportExport from "./ImportExport";
import EditForm, { type LexemeEditInitial } from "../[id]/EditForm";
import FamilyList from "../[id]/FamilyList";
import { buildLexemeEditInitial } from "@/lib/curation/buildLexemeEditInitial";

type Lexeme = { id: string; [key: string]: unknown };
type FamilyInfo = NonNullable<LexemeEditInitial["resolvedFamily"]>;

const SIZE = 50;
const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-600/20";
const buttonClass =
  "rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40";

function isObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function text(v: unknown): string {
  if (Array.isArray(v)) return v.map((x) => String(x ?? "").trim()).filter(Boolean).join(", ");
  return typeof v === "string" ? v : v != null ? String(v) : "";
}

function translations(r: Lexeme | null): Record<string, unknown> {
  return r && isObject(r.translations) ? r.translations : {};
}

function rootsText(r: Lexeme | null): string {
  if (Array.isArray(r?.rootIds)) return r.rootIds.map(text).filter(Boolean).join(", ");
  return text(r?.rootIds ?? r?.rootId);
}

function isSorunlu(r: Lexeme): boolean {
  const tr = text(translations(r).tr);
  const lit = text(r.literalMeaning);
  const cid = text(r.conceptId);
  return tr.includes("?") || lit.includes("<") || !cid;
}

function sorunNedeni(r: Lexeme): string {
  const o: string[] = [];
  if (text(translations(r).tr).includes("?")) o.push("tr'de ?");
  if (text(r.literalMeaning).includes("<")) o.push("literal'de HTML");
  if (!text(r.conceptId)) o.push("conceptId boş");
  return o.join(" - ");
}

export default function SinglePage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const [lexemes, setLexemes] = useState<Lexeme[]>([]);
  const [rootsMap, setRootsMap] = useState<Map<string, string>>(() => new Map());
  const [familiesMap, setFamiliesMap] = useState<Map<string, FamilyInfo>>(() => new Map());
  const [selectedId, setSelectedId] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [queueMessage, setQueueMessage] = useState("");
  const [savedNotice, setSavedNotice] = useState("");
  const [onlyBad, setOnlyBad] = useState(false);
  const [queueOpen, setQueueOpen] = useState(true);
  const [formDirty, setFormDirty] = useState(false);
  const [saveVersion, setSaveVersion] = useState(0);

  useEffect(() => {
    const c = new AbortController();
    async function load() {
      try {
        const [lexRes, rootsRes, wfRes] = await Promise.all([
          fetch("/data/linguistic/lexemes.json", { cache: "no-store", signal: c.signal }),
          fetch("/data/linguistic/roots.json", { cache: "no-store", signal: c.signal }).catch(() => null),
          fetch("/data/linguistic/word_families.json", { cache: "no-store", signal: c.signal }).catch(() => null),
        ]);
        if (!lexRes.ok) throw new Error("Veri alınamadı (" + lexRes.status + ").");
        const raw: unknown = await lexRes.json();
        const records = Array.isArray(raw) ? raw : isObject(raw) ? raw.lexemes : undefined;
        if (!Array.isArray(records) || !records.length) throw new Error("Lexeme verisi boş veya geçersiz.");

        const seen = new Set<string>();
        const deduped: Lexeme[] = [];
        const dups: string[] = [];
        for (const r of records) {
          if (!isObject(r) || typeof r.id !== "string" || !r.id) continue;
          if (seen.has(r.id)) {
            dups.push(r.id);
            continue;
          }
          seen.add(r.id);
          deduped.push(r as Lexeme);
        }

        const nextRoots = new Map<string, string>();
        if (rootsRes && rootsRes.ok) {
          try {
            const rParsed: unknown = await rootsRes.json();
            const rList = Array.isArray(rParsed)
              ? rParsed
              : isObject(rParsed) && Array.isArray(rParsed.roots)
                ? rParsed.roots
                : [];
            for (const item of rList) {
              if (isObject(item) && typeof item.id === "string" && typeof item.form === "string") {
                nextRoots.set(item.id, item.form);
              }
            }
          } catch {
            // roots.json okunamazsa form açılmaya devam eder
          }
        }

        const nextFamilies = new Map<string, FamilyInfo>();
        if (wfRes && wfRes.ok) {
          try {
            const wfParsed: unknown = await wfRes.json();
            const wfList = Array.isArray(wfParsed)
              ? wfParsed
              : isObject(wfParsed)
                ? (Array.isArray(wfParsed.families)
                    ? wfParsed.families
                    : Array.isArray(wfParsed.wordFamilies)
                      ? wfParsed.wordFamilies
                      : [])
                : [];
            for (const item of wfList) {
              if (isObject(item) && typeof item.id === "string") {
                nextFamilies.set(item.id, {
                  id: item.id,
                  rootForm: typeof item.rootForm === "string" ? item.rootForm : "",
                  rootId: typeof item.rootId === "string" ? item.rootId : "",
                  name: typeof item.name === "string" ? item.name : "",
                  memberCount: Array.isArray(item.lexemeIds) ? item.lexemeIds.length : 0,
                });
              }
            }
          } catch {
            // word_families.json okunamazsa form açılmaya devam eder
          }
        }

        if (!c.signal.aborted) {
          setLexemes(deduped);
          setRootsMap(nextRoots);
          setFamiliesMap(nextFamilies);
          setSelectedId(deduped[0].id);
          if (dups.length) {
            setQueueMessage(
              `Uyarı: ${dups.length} tekrarlı kimlik atlandı (örn: ${dups.slice(0, 3).join(", ")}). İlk kayıt korundu.`
            );
          }
        }
      } catch (e) {
        if (!c.signal.aborted) setError(e instanceof Error ? e.message : "Veri yüklenemedi.");
      } finally {
        if (!c.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => c.abort();
  }, []);

  useEffect(() => {
    if (!formDirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [formDirty]);

  const sorunluCount = useMemo(() => lexemes.filter(isSorunlu).length, [lexemes]);

  const filtered = useMemo(() => {
    const s = query.trim().toLocaleLowerCase("tr");
    return lexemes.filter((r) => {
      if (onlyBad && !isSorunlu(r)) return false;
      if (!s) return true;
      const tr = translations(r);
      const dv = isObject(r.dialectVariants) ? r.dialectVariants : {};
      const fields = [
        r.id,
        text(r.form),
        text(dv.adyghe),
        text(dv.kabardian),
        text(r.meaning),
        text(tr.tr),
        text(tr.en),
        text(tr.ru),
        text(tr.ar),
        rootsText(r),
        text(r.wordFamilyId),
        text(r.conceptId),
      ];
      return fields.some((f) => f && f.toLocaleLowerCase("tr").includes(s));
    });
  }, [lexemes, query, onlyBad]);

  const pages = Math.max(1, Math.ceil(filtered.length / SIZE));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * SIZE, currentPage * SIZE);

  const selected = useMemo(
    () => lexemes.find((r) => r.id === selectedId) ?? null,
    [lexemes, selectedId]
  );

  const selectById = useCallback(
    (id: string) => {
      if (!id || id === selectedId) return;
      if (
        formDirty &&
        !window.confirm("Kaydedilmemiş taslak var. Taslağı bırakıp diğer kelimeye geçilsin mi?")
      ) {
        return;
      }
      setSelectedId(id);
      setFormDirty(false);
      setSavedNotice("");
      setError("");
    },
    [selectedId, formDirty]
  );

  const editInitial = useMemo(() => {
    if (!selected) return null;
    const wfId = text(selected.wordFamilyId).trim();
    const firstRootId = Array.isArray(selected.rootIds)
      ? text(selected.rootIds[0]).trim()
      : text(selected.rootId ?? selected.rootIds).split(",")[0]?.trim() ?? "";
    return buildLexemeEditInitial(selected, {
      resolvedFamily: wfId ? familiesMap.get(wfId) : undefined,
      resolvedRootForm: firstRootId ? rootsMap.get(firstRootId) : undefined,
    });
  }, [selected, familiesMap, rootsMap]);

  const selectedWfId = text(selected?.wordFamilyId).trim();
  const familyMembers = useMemo(() => {
    if (!selectedWfId) return [];
    return lexemes
      .filter((l) => text(l.wordFamilyId).trim() === selectedWfId)
      .map((l) => ({
        id: l.id,
        form: text(l.form) || l.id,
        conceptId: text(l.conceptId) || undefined,
      }))
      .sort((a, b) => a.form.localeCompare(b.form, "tr"));
  }, [lexemes, selectedWfId]);

  const handleSaved = useCallback((updatedLexeme: Record<string, any>, appliedFields: string[]) => {
    if (typeof updatedLexeme?.id === "string") {
      setLexemes((prev) =>
        prev.map((x) => (x.id === updatedLexeme.id ? (updatedLexeme as Lexeme) : x))
      );
    }
    setFormDirty(false);
    setSaveVersion((v) => v + 1);
    setSavedNotice(
      appliedFields.length > 0
        ? `Uygulandı (${updatedLexeme.id}): ${appliedFields.join(", ")} — liste güncellendi.`
        : `Kayıt güncellendi (${updatedLexeme.id}).`
    );
  }, []);

  if (!mounted) return null;

  const selectedRootList = rootsText(selected);
  const selectedDialect = text(selected?.dialect ?? selected?.lehce);
  const selectedPos = text(selected?.partOfSpeech ?? selected?.pos);
  const selectedStatus = text(selected?.status);
  const selectedEtym = text(selected?.etymologyType);
  const selectedConcept = text(selected?.conceptId);
  const selectedIpa = text(selected?.ipa);
  const selectedMeaning = text(selected?.meaning);

  return (
    <main className="min-w-0 flex-1 bg-slate-100 p-3 sm:p-4 text-slate-900">
      <details className="mb-3 rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <summary className="cursor-pointer select-none px-4 py-2.5 text-xs font-bold text-slate-700 hover:text-slate-950">
          📦 JSON / CSV — İndir / Yükle ({filtered.length.toLocaleString("tr-TR")} kayıt)
        </summary>
        <div className="border-t border-slate-100 p-3">
          <ImportExport lexemes={lexemes} filtered={filtered} onDone={() => window.location.reload()} />
        </div>
      </details>

      <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
        <aside className="flex w-full shrink-0 flex-col rounded-2xl border border-slate-200 bg-white p-3 shadow-sm xl:sticky xl:top-14 xl:h-[calc(100vh-4rem)] xl:w-80">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-black tracking-tight">
                İNCELEME KUYRUĞU{" "}
                <span className="ml-1 text-violet-700">{filtered.length.toLocaleString("tr-TR")}</span>
              </h2>
              <p className="text-[11px] text-slate-500">
                {lexemes.length.toLocaleString("tr-TR")} kelime ·{" "}
                <span className="font-bold text-red-600">{sorunluCount.toLocaleString("tr-TR")} sorunlu</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setQueueOpen((v) => !v)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 xl:hidden"
            >
              {queueOpen ? "Kuyruğu Gizle ▲" : "Kuyruğu Göster ▼"}
            </button>
          </div>

          <div className={`${queueOpen ? "flex" : "hidden"} xl:flex min-h-0 flex-1 flex-col`}>
            <div className="mt-2.5 flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setOnlyBad(false);
                  setPage(1);
                }}
                className={
                  "flex-1 rounded-full border px-2.5 py-1.5 text-xs font-bold " +
                  (!onlyBad
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-600")
                }
              >
                Tümü
              </button>
              <button
                type="button"
                onClick={() => {
                  setOnlyBad(true);
                  setPage(1);
                }}
                className={
                  "flex-1 rounded-full border px-2.5 py-1.5 text-xs font-bold " +
                  (onlyBad
                    ? "border-red-600 bg-red-600 text-white"
                    : "border-red-200 bg-red-50 text-red-700")
                }
              >
                Sorunlu ({sorunluCount})
              </button>
            </div>

            <input
              aria-label="İnceleme kuyruğunda ara"
              className={inputClass}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Kelime, anlam, kimlik ara..."
            />

            <div className="mt-2 min-h-0 flex-1 space-y-1.5 overflow-y-auto max-h-[55vh] xl:max-h-none pr-0.5">
              {visible.map((r) => {
                const active = selectedId === r.id;
                const bad = isSorunlu(r);
                const trText = text(translations(r).tr);
                return (
                  <button
                    key={r.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectById(r.id)}
                    className={`w-full rounded-xl border px-2.5 py-2 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-600 ${
                      active
                        ? "border-2 border-violet-600 bg-violet-50/70"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <strong className="truncate text-sm font-bold text-slate-900" dir="auto">
                        {text(r.form) || r.id}
                      </strong>
                      <span className="shrink-0 font-mono text-[11px] text-slate-400">{r.id}</span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <span className="truncate text-xs text-slate-600">{trText || "—"}</span>
                      {bad && (
                        <span className="shrink-0 rounded-full bg-red-100 px-1.5 py-0.2 text-[10px] font-bold text-red-700">
                          {sorunNedeni(r)}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
              {loading && (
                <p role="status" className="py-4 text-center text-xs font-medium text-slate-500">
                  Kuyruk yükleniyor...
                </p>
              )}
              {!loading && !visible.length && (
                <p className="py-4 text-center text-xs text-slate-500">Eşleşen kayıt yok.</p>
              )}
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
              <button
                type="button"
                className={buttonClass}
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                Önceki
              </button>
              <span className="text-xs font-semibold text-slate-600">
                {currentPage} / {pages}
              </span>
              <button
                type="button"
                className={buttonClass}
                disabled={currentPage === pages}
                onClick={() => setPage(currentPage + 1)}
              >
                Sonraki
              </button>
            </div>
          </div>
        </aside>

        <section className="min-w-0 flex-1 space-y-4">
          {error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}
          {queueMessage && (
            <p role="status" className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
              {queueMessage}
            </p>
          )}
          {savedNotice && (
            <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
              {savedNotice}
            </p>
          )}

          {loading ? (
            <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <p className="text-sm font-semibold text-slate-700">
                Kayıtlar, kökler ve kelime aileleri yükleniyor...
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Lütfen bekleyin, seçili kayıt birazdan tam düzenleme formuyla açılacak.
              </p>
            </section>
          ) : selected && editInitial ? (
            <>
              {/* 1 — Kimlik Özet Kartı */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <h1 className="text-2xl sm:text-3xl font-bold break-words" dir="auto">
                      {text(selected.form) || selected.id}
                    </h1>
                    {selectedIpa && (
                      <p className="mt-1 text-gray-600" dir="auto">
                        /{selectedIpa}/
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedStatus && (
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                        {selectedStatus}
                      </span>
                    )}
                    <Link
                      href={`/admin/curation/${encodeURIComponent(selected.id)}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Tam sayfada aç ↗
                    </Link>
                  </div>
                </div>
                {selectedMeaning && (
                  <p className="mt-2 text-sm text-gray-700">
                    <span className="font-semibold text-gray-500">Anlam:</span> {selectedMeaning}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="rounded bg-gray-100 px-2 py-1 font-mono">{selected.id}</span>
                  {selectedDialect && (
                    <span className="rounded bg-purple-50 px-2 py-1 text-purple-700">{selectedDialect}</span>
                  )}
                  <span className="rounded bg-gray-100 px-2 py-1">Aile: {selectedWfId || "—"}</span>
                  {selectedConcept && (
                    <span className="rounded bg-blue-50 px-2 py-1 text-blue-700">Kavram: {selectedConcept}</span>
                  )}
                  {selectedPos && <span className="rounded bg-gray-100 px-2 py-1">{selectedPos}</span>}
                  {selectedEtym && (
                    <span className="rounded bg-amber-50 px-2 py-1 text-amber-800">{selectedEtym}</span>
                  )}
                  {selectedRootList && (
                    <span className="rounded bg-gray-100 px-2 py-1">Kök: {selectedRootList}</span>
                  )}
                </div>
              </section>

              {/* 2 — Tam Alan Düzenleme Formu */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
                <EditForm
                  key={`${selected.id}:${saveVersion}`}
                  lexemeId={selected.id}
                  initial={editInitial}
                  showDraftDownload
                  onDirtyChange={setFormDirty}
                  onSaved={handleSaved}
                />
              </section>

              {/* 3 — Aile Üyeleri */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
                <h2 className="text-sm font-medium text-gray-700">
                  Aile: {selectedWfId || "—"} <span className="text-gray-400">({familyMembers.length} üye)</span>
                </h2>
                <div className="mt-3">
                  <FamilyList
                    members={familyMembers}
                    currentId={selected.id}
                    familyId={selectedWfId}
                    onSelectMember={selectById}
                  />
                </div>
              </section>
            </>
          ) : (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              Düzenlemek için soldaki kuyruktan bir kayıt seçin.
            </section>
          )}
        </section>
      </div>
    </main>
  );
}
