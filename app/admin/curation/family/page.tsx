"use client";
import {
  Box,
  Flex,
  Grid,
  Heading,
  Text,
  Button,
  TextField,
  TextArea,
  Select,
  Card,
  ScrollArea,
  Callout,
  Badge,
} from "@radix-ui/themes";

import { useEffect, useMemo, useState } from "react";
import { convertAdyToKbd, convertKbdToAdy } from "@/lib/dialectConverter";

type Row = Record<string, unknown> & { id: string };
type Family = {
  id: string;
  members: Row[];
  roots: string[];
  rootCounts: [string, number][];
  concepts: string[];
  missing: string[];
  /** Optimize: aile başına bir kez hesaplanan aranabilir anahtar (id, kökler,
   * kavramlar, üyelerin id/form/translations) — filtre sırasında stringify yok. */
  searchKey: string;
};
type Status = "incelenmemis" | "bekliyor" | "onaylandi" | "reddedildi";
type Review = { status: Status; note: string };
type Filter = "tumu" | "yetim" | "eksik" | Status;

const statusNames: Record<Status, string> = {
  incelenmemis: "İncelenmemiş",
  bekliyor: "Onay bekleyen",
  onaylandi: "Onaylanan",
  reddedildi: "Reddedilen",
};

const filters: { key: Filter; label: string }[] = [
  { key: "tumu", label: "Tümü" },
  { key: "yetim", label: "Yetim / WF-UNCLEAR" },
  { key: "eksik", label: "Eksik alanlı" },
  { key: "incelenmemis", label: "İncelenmemiş" },
  { key: "bekliyor", label: "Onay bekleyen" },
  { key: "onaylandi", label: "Onaylanan" },
  { key: "reddedildi", label: "Reddedilen" },
];

const field =
  "mt-2 w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-slate-900";
const action =
  "rounded-xl bg-violet-700 px-4 py-2 text-sm font-bold text-white";

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}
function strings(value: unknown): string[] {
  if (typeof value === "string") return value.trim() ? [value] : [];
  return Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string" && !!v.trim())
    : [];
}
function translation(row: Row, language: string): string {
  const trVal = object(row.translations)
    ? text(row.translations[language]).trim()
    : "";
  if (language === "ady" || language === "kbd") {
    const dv = object(row.dialectVariants) ? row.dialectVariants : {};
    const d = text(row.dialect || row.lehce).toUpperCase();
    const form = text(row.form).trim();
    const dbAdy = (
      text(dv.adyghe) ||
      text(dv.ady) ||
      trVal ||
      (d === "ADY" || d === "COMMON" ? form : "")
    ).trim();
    const dbKbd = (
      text(dv.kabardian) ||
      text(dv.kbd) ||
      trVal ||
      (d === "KBD" || d === "COMMON" ? form : "")
    ).trim();
    if (language === "ady") {
      if (dbAdy) return dbAdy;
      const conv =
        dbKbd || form ? convertKbdToAdy(dbKbd || form).trim() : "";
      return conv ? `${conv} (oto-converter)` : "";
    }
    if (language === "kbd") {
      if (dbKbd) return dbKbd;
      const conv =
        dbAdy || form ? convertAdyToKbd(dbAdy || form).trim() : "";
      return conv ? `${conv} (oto-converter)` : "";
    }
  }
  return trVal;
}
function familyIds(row: Row): string[] {
  return [
    ...new Set([
      ...strings(row.wordFamilyId),
      ...strings(row.word_family_id),
      ...strings(row.familyId),
    ]),
  ];
}
function missingFields(row: Row): string[] {
  const result: string[] = [];
  if (!text(row.form).trim()) result.push("Çerkesce yazım");
  if (!text(row.ipa).trim()) result.push("IPA");
  if (!translation(row, "tr").trim()) result.push("Türkçe karşılık");
  if (!text(row.conceptId).trim()) result.push("conceptId");
  if (!strings(row.rootIds).length) result.push("rootIds");
  return result;
}

export default function FamilyPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("tumu");
  const [canonicalFamilyIds, setCanonicalFamilyIds] = useState<Set<string> | null>(
    null
  );
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("filter") === "yetim"
    )
      setFilter("yetim");
  }, []);
  const [selected, setSelected] = useState("");
  const [reviews, setReviews] = useState<Record<string, Review>>({});
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<{
    original: Row;
    familyId: string;
    removeOnly: boolean;
  } | null>(null);
  useEffect(() => {
    if (!editing) return;
    const frame = requestAnimationFrame(() => {
      document
        .getElementById("family-member-editor")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [editing]);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const [response, famResponse] = await Promise.all([
          fetch("/data/linguistic/lexemes.json", {
            cache: "no-store",
            signal: controller.signal,
          }),
          fetch("/data/linguistic/word_families.json", {
            cache: "no-store",
            signal: controller.signal,
          }).catch(() => null),
        ]);
        if (!response.ok)
          throw new Error(`Kaynak okunamadı (${response.status}).`);
        const raw: unknown = await response.json();
        const list = Array.isArray(raw)
          ? raw
          : object(raw)
            ? raw.lexemes
            : undefined;
        if (!Array.isArray(list) || !list.length)
          throw new Error("Lexeme kaynağı boş veya geçersiz.");
        const ids = new Set<string>();
        for (const row of list) {
          if (
            !object(row) ||
            typeof row.id !== "string" ||
            !row.id ||
            ids.has(row.id)
          )
            throw new Error(
              "Kaynakta geçersiz veya tekrarlanan lexeme kimliği var."
            );
          ids.add(row.id);
        }
        let parsedFamIds: Set<string> | null = null;
        if (famResponse && famResponse.ok) {
          const famRaw: unknown = await famResponse.json().catch(() => null);
          const famList = Array.isArray(famRaw)
            ? famRaw
            : object(famRaw)
              ? famRaw.families
              : undefined;
          if (Array.isArray(famList))
            parsedFamIds = new Set(
              famList
                .map((item) => (object(item) ? text(item.id).trim() : ""))
                .filter(Boolean)
            );
        }
        if (!controller.signal.aborted) {
          setCanonicalFamilyIds(parsedFamIds);
          setRows(list as Row[]);
        }
      } catch (cause) {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error ? cause.message : "Yükleme hatası."
          );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, []);
  const families = useMemo(() => {
    const groups = new Map<string, Row[]>();
    for (const row of rows)
      for (const id of familyIds(row)) {
        const members = groups.get(id) ?? [];
        members.push(row);
        groups.set(id, members);
      }
    return [...groups.entries()]
      .map(([id, members]): Family => {
        const counts = new Map<string, number>();
        for (const row of members)
          for (const r of strings(row.rootIds))
            counts.set(r, (counts.get(r) ?? 0) + 1);
        const rootCounts = [...counts.entries()].sort(
          (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
        );
        const concepts = [
          ...new Set(members.flatMap((row) => strings(row.conceptId))),
        ];
        return {
          id,
          members,
          roots: rootCounts.map(([r]) => r),
          rootCounts,
          concepts,
          missing: [...new Set(members.flatMap(missingFields))],
          searchKey: JSON.stringify([
            id,
            rootCounts.map(([r]) => r),
            concepts,
            members.map((row) => [row.id, row.form, row.translations]),
          ]).toLocaleLowerCase("tr"),
        };
      })
      .sort((a, b) => a.id.localeCompare(b.id));
  }, [rows]);
  // Optimize: satır istatistikleri tek geçişte (her render'da 4 tam tarama yerine).
  const rowStats = useMemo(() => {
    let unlinked = 0;
    let conflicts = 0;
    let wfUnclear = 0;
    for (const row of rows) {
      const ids = familyIds(row);
      if (ids.length === 0) unlinked++;
      else if (ids.length > 1) conflicts++;
      if (ids.includes("WF-UNCLEAR")) wfUnclear++;
    }
    return { unlinked, conflicts, wfUnclear };
  }, [rows]);
  const unlinked = rowStats.unlinked;
  const conflicts = rowStats.conflicts;
  // Optimize: id → aile haritası (current ve download için O(1)).
  const familiesById = useMemo(
    () => new Map(families.map((family) => [family.id, family])),
    [families]
  );
  const current = familiesById.get(selected);
  const currentReview = reviews[selected] ?? {
    status: "incelenmemis",
    note: "",
  };
  const isOrphanOrUnclear = (familyId: string) =>
    familyId === "WF-UNCLEAR" ||
    (canonicalFamilyIds !== null && !canonicalFamilyIds.has(familyId));
  const wfUnclearCount = rowStats.wfUnclear;
  const orphanFamilyCount = canonicalFamilyIds
    ? families.filter(
        (f) => f.id !== "WF-UNCLEAR" && !canonicalFamilyIds.has(f.id)
      ).length
    : 0;
  function matches(family: Family, value: Filter): boolean {
    if (value === "tumu") return true;
    if (value === "yetim") return isOrphanOrUnclear(family.id);
    if (value === "eksik") return family.missing.length > 0;
    return (reviews[family.id]?.status ?? "incelenmemis") === value;
  }
  // Optimize: görünür liste ve filtre sayaçları memo'lu — her render'da 7948 aile
  // üzerinden stringify + 7 tam tarama yerine yalnızca bağımlılık değişince hesap.
  const visible = useMemo(
    () => {
      const needle = query.trim().toLocaleLowerCase("tr");
      return families.filter(
        (family) =>
          matches(family, filter) &&
          (needle === "" || family.searchKey.includes(needle))
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [families, filter, query, reviews, canonicalFamilyIds]
  );
  const filterCounts = useMemo(() => {
    const counts = {} as Record<Filter, number>;
    for (const item of filters) counts[item.key] = 0;
    for (const family of families) {
      for (const item of filters) {
        if (item.key === "tumu") counts.tumu++;
        else if (matches(family, item.key)) counts[item.key]++;
      }
    }
    return counts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [families, reviews, canonicalFamilyIds]);
  useEffect(() => {
    if (!selected && families.length) setSelected(families[0].id);
  }, [families, selected]);
  const dirty = Object.keys(reviews).length > 0 || editing !== null;
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function changeReview(patch: Partial<Review>) {
    if (!current) return;
    setReviews((previous) => ({
      ...previous,
      [current.id]: {
        ...(previous[current.id] ?? { status: "incelenmemis", note: "" }),
        ...patch,
      },
    }));
    setMessage("İnceleme taslağı değişti. Kaynak dosyaya yazılmadı.");
  }
  function download() {
    const entries = Object.entries(reviews).map(([id, review]) => {
      const family = familiesById.get(id);
      return {
        familyId: id,
        ...review,
        observedLexemeIds: family?.members.map((row) => row.id) ?? [],
        observedRootIds: family?.roots ?? [],
        observedConceptIds: family?.concepts ?? [],
      };
    });

    const payload = {
      kind: "family-curation-review-draft",
      serverWrite: false,
      source: "lexemes.json",
      createdAt: new Date().toISOString(),
      note: "Durumlar ekran inceleme kararlarıdır; kanonik aile onayı değildir.",
      entries,
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json;charset=utf-8",
      })
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "aile-inceleme-taslagi.json";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage(
      "Taslak indirme başlatıldı. Kaynak dosyalar değiştirilmedi."
    );
  }
  function downloadEksikCsv() {
    const eksikAileler = families.filter((f) => f.missing.length > 0);
    const satirlar: string[] = [];
    satirlar.push("aileId;lexemeId;form;eksikAlanlar;tr;ipa;conceptId;rootIds");
    for (const aile of eksikAileler) {
      for (const lex of aile.members) {
        const eksik = missingFields(lex);
        if (!eksik.length) continue;
        const temiz = (v: string) => (v || "").replace(/;/g, ",").replace(/\n/g, " ");
        satirlar.push([
          aile.id,
          String(lex.id || ""),
          temiz(text(lex.form)),
          temiz(eksik.join(",")),
          temiz(translation(lex, "tr")),
          temiz(text(lex.ipa)),
          temiz(text(lex.conceptId)),
          temiz(strings(lex.rootIds).join(",")),
        ].join(";"));
      }
    }
    const blob = new Blob(["\uFEFF" + satirlar.join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "eksik-alanli-aileler.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage(`${eksikAileler.length} eksik alanlı aile CSV olarak indirildi.`);
  }

  const PAGE_SIZE = 50;
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageItems = visible.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );
  useEffect(() => {
    setPage(1);
  }, [query, filter, visible.length]);

  return (
    <Flex
      direction="column"
      style={{
        height: "100dvh",
        overflow: "hidden",
        background: "var(--gray-2)",
      }}
    >
      {/* ÜST BAŞLIK — sabit */}
      <Box
        style={{
          flexShrink: 0,
          borderBottom: "1px solid var(--gray-6)",
          background: "var(--color-background)",
          padding: "16px 16px 12px",
        }}
      >
        <Heading size="6" weight="bold">
          Aile Kürasyonu
        </Heading>
        <Text size="2" color="gray" as="p" mt="1">
          Gerçek lexeme bağlantıları • İnceleme kuyruğu • Uydurma aile veya kök
          yok
        </Text>

        <Flex gap="2" mt="2" style={{ overflowX: "auto", paddingBottom: 4 }}>
          {filters.map((item) => (
            <Button
              key={item.key}
              variant={filter === item.key ? "solid" : "outline"}
              color={filter === item.key ? "violet" : "gray"}
              size="2"
              style={{ flexShrink: 0, whiteSpace: "nowrap" }}
              onClick={() => setFilter(item.key)}
            >
              {item.label} · {filterCounts[item.key]}
            </Button>
          ))}
        </Flex>

        <Text size="1" color="gray" as="p" mt="1" truncate>
          Aile bağlantısı olmayan kelime: {unlinked} · Çelişen: {conflicts} ·
          WF-UNCLEAR: {wfUnclearCount === 0 ? "0 (Temiz ✓)" : wfUnclearCount} ·
          Yetim aile: {orphanFamilyCount}
        </Text>

        {error && (
          <Callout.Root color="red" mt="2">
            <Callout.Text>{error}</Callout.Text>
          </Callout.Root>
        )}
        {message && (
          <Callout.Root color="green" mt="2">
            <Callout.Text>{message}</Callout.Text>
          </Callout.Root>
        )}
      </Box>

      {/* ÇALIŞMA ALANI — 3 SÜTUN, HER ZAMAN YAN YANA */}
      <Grid
        style={{
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          gridTemplateColumns: "320px minmax(0,1fr) 360px",
          overflow: "hidden",
        }}
      >
        {/* SOL: AİLE KUYRUĞU */}
        <Flex
          direction="column"
          style={{
            minHeight: 0,
            minWidth: 0,
            borderRight: "1px solid var(--gray-6)",
            background: "var(--color-background)",
            padding: 12,
            overflow: "hidden",
          }}
        >
          <Heading size="3" weight="bold" style={{ flexShrink: 0 }}>
            AİLE KUYRUĞU · {visible.length}/{families.length}
          </Heading>

          <TextField.Root
            mt="2"
            placeholder="Aile, kök, kavram veya kelime ara…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flexShrink: 0 }}
          />

          <Box
            style={{
              flex: 1,
              minHeight: 0,
              marginTop: 8,
              overflow: "hidden",
            }}
          >
            <ScrollArea
              type="auto"
              scrollbars="vertical"
              style={{ height: "100%" }}
            >
              <Flex direction="column" gap="2" pr="2">
                {pageItems.map((family) => {
                  const first = family.members[0];
                  const displayName =
                    (first ? String(first.form ?? "") : "") || family.id;
                  const displayTR = first ? translation(first, "tr") : "";
                  const isSelected = selected === family.id;
                  return (
                    <Card
                      key={family.id}
                      asChild
                      variant={isSelected ? "surface" : "classic"}
                      style={{
                        cursor: "pointer",
                        border: isSelected
                          ? "2px solid var(--blue-8)"
                          : "1px solid var(--gray-6)",
                        background: isSelected ? "var(--blue-2)" : undefined,
                        flexShrink: 0,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            editing &&
                            !window.confirm(
                              "Açık kelime taslağı bırakılsın mı?"
                            )
                          )
                            return;
                          setEditing(null);
                          setSelected(family.id);
                        }}
                      >
                        <Text
                          weight="bold"
                          size="3"
                          as="p"
                          style={{ wordBreak: "break-word" }}
                        >
                          {displayName}
                        </Text>
                        <Text
                          size="1"
                          color="gray"
                          as="p"
                          style={{
                            fontFamily: "monospace",
                            wordBreak: "break-all",
                          }}
                        >
                          {family.id}
                        </Text>
                        {displayTR && (
                          <Text
                            size="1"
                            color="gray"
                            as="p"
                            style={{ wordBreak: "break-word" }}
                          >
                            {displayTR}
                          </Text>
                        )}
                        <Text size="1" as="p" mt="1">
                          {family.members.length} kelime ·{" "}
                          {family.concepts.length} benzersiz conceptId
                        </Text>
                        <Text size="1" color="violet" as="p">
                          Taslak:{" "}
                          {
                            statusNames[
                              reviews[family.id]?.status ?? "incelenmemis"
                            ]
                          }
                        </Text>
                        {!!family.missing.length && (
                          <Text size="1" color="amber" as="p">
                            Eksik alan içeren kelimeler var
                          </Text>
                        )}
                      </button>
                    </Card>
                  );
                })}
                {loading && <Text color="gray">Yükleniyor…</Text>}
                {!loading && !pageItems.length && (
                  <Text>Bu filtrede aile bulunamadı.</Text>
                )}
              </Flex>
            </ScrollArea>
          </Box>

          <Flex
            align="center"
            justify="between"
            gap="2"
            style={{
              flexShrink: 0,
              borderTop: "1px solid var(--gray-6)",
              paddingTop: 8,
              marginTop: 8,
            }}
          >
            <Button
              variant="outline"
              size="1"
              disabled={safePage <= 1}
              onClick={() => setPage(safePage - 1)}
            >
              ‹ Önceki
            </Button>
            <Text weight="bold" size="2">
              {safePage} / {pageCount}
            </Text>
            <Button
              variant="outline"
              size="1"
              disabled={safePage >= pageCount}
              onClick={() => setPage(safePage + 1)}
            >
              Sonraki ›
            </Button>
          </Flex>
        </Flex>

        {/* ORTA: SEÇİLEN AİLE */}
        <Box
          style={{
            minHeight: 0,
            minWidth: 0,
            overflow: "hidden",
            background: "var(--color-background)",
            borderRight: "1px solid var(--gray-6)",
          }}
        >
          <ScrollArea
            type="auto"
            scrollbars="vertical"
            style={{ height: "100%" }}
          >
            <Box p="4">
              {current ? (
                <>
                  <Heading
                    size="7"
                    weight="bold"
                    style={{ wordBreak: "break-word" }}
                  >
                    {current.id}
                  </Heading>
                  {current.members[0] && (
                    <Text
                      size="4"
                      color="gray"
                      as="p"
                      mt="1"
                      style={{ wordBreak: "break-word" }}
                    >
                      {String(current.members[0].form ?? "")}
                      {translation(current.members[0], "tr")
                        ? ` — ${translation(current.members[0], "tr")}`
                        : ""}
                    </Text>
                  )}
                  {!visible.some((family) => family.id === current.id) && (
                    <Callout.Root color="amber" mt="2">
                      <Callout.Text>
                        Seçili aile mevcut filtre dışında; başka bir aile
                        seçene kadar açık tutuluyor.
                      </Callout.Text>
                    </Callout.Root>
                  )}

                  <Grid
                    mt="3"
                    gap="3"
                    style={{
                      gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
                    }}
                  >
                    <Box
                      p="4"
                      style={{
                        borderRadius: 16,
                        border: "2px solid var(--green-8)",
                        background: "var(--green-2)",
                      }}
                    >
                      <Heading size="2">🌱 KÖK BAĞLANTILARI</Heading>
                      {current.rootCounts.length === 0 ? (
                        <Text as="p" mt="2">
                          rootIds bağlantısı yok
                        </Text>
                      ) : (
                        <>
                          <Flex gap="1" mt="2" wrap="wrap">
                            {current.rootCounts.slice(0, 12).map(([r, c]) => (
                              <Badge
                                key={r}
                                variant="soft"
                                color="green"
                                title={`${r} — ${c} kelimede`}
                              >
                                {r} × {c}
                              </Badge>
                            ))}
                          </Flex>
                          <Text size="1" as="p" mt="2">
                            {current.rootCounts.length} farklı kök • en sık:{" "}
                            {current.rootCounts[0][0]} ({current.rootCounts[0][1]}{" "}
                            kelime)
                          </Text>
                        </>
                      )}
                      <Text size="1" color="gray" as="p" mt="2">
                        Lexemelerden gözlenen kimlikler; kök varlığı ayrıca
                        doğrulanmalı.
                      </Text>
                    </Box>

                    <Box
                      p="4"
                      style={{
                        borderRadius: 16,
                        border: "2px solid var(--blue-8)",
                        background: "var(--blue-2)",
                      }}
                    >
                      <Heading size="2">👨‍👩‍👧‍👦 AİLE KİMLİĞİ</Heading>
                      <Text as="p" mt="2" style={{ wordBreak: "break-word" }}>
                        {current.id}
                      </Text>
                      <Text size="1" color="gray" as="p" mt="2">
                        Salt okunur. Kimlik, aile adı veya çeviri değildir.
                      </Text>
                    </Box>

                    <Box
                      p="4"
                      style={{
                        borderRadius: 16,
                        border: "2px solid var(--gray-6)",
                      }}
                    >
                      <Heading size="2">📊 GERÇEK SAYILAR</Heading>
                      <Text as="p" mt="2">
                        {current.members.length} bağlı kelime
                      </Text>
                      <Text as="p">
                        {current.concepts.length} benzersiz conceptId değeri
                      </Text>
                      <Text size="1" color="gray" as="p" mt="2">
                        Değerlerin geçerliliği ayrıca incelenmeli.
                      </Text>
                    </Box>
                  </Grid>

                  <Heading size="5" mt="4" style={{ wordBreak: "break-word" }}>
                    🏔 BAĞLI ÇERKESÇE KELİMELER / IPA
                  </Heading>

                  <Flex direction="column" gap="4" mt="3">
                    {current.members.map((row) => (
                      <Box
                        key={row.id}
                        p="4"
                        style={{
                          borderRadius: 16,
                          border: "2px solid var(--violet-4)",
                          overflow: "hidden",
                        }}
                      >
                        <Text
                          size="7"
                          weight="bold"
                          as="p"
                          color="violet"
                          style={{ wordBreak: "break-word" }}
                        >
                          {text(row.form) || "Yazım boş"}
                        </Text>
                        <Text
                          size="3"
                          color="violet"
                          as="p"
                          mt="1"
                          style={{ wordBreak: "break-word" }}
                        >
                          {text(row.ipa) || "IPA boş"}
                        </Text>
                        <Text
                          size="1"
                          as="p"
                          mt="2"
                          style={{
                            fontFamily: "monospace",
                            wordBreak: "break-all",
                          }}
                        >
                          {row.id}
                        </Text>
                        <Text size="2" as="p" mt="2">
                          conceptId: {JSON.stringify(row.conceptId) ?? "yok"} ·{" "}
                          rootIds: {JSON.stringify(row.rootIds) ?? "yok"}
                        </Text>
                        {familyIds(row).length > 1 && (
                          <Text size="2" color="red" as="p" mt="2">
                            Çelişen aile alanları: {familyIds(row).join(", ")}
                          </Text>
                        )}
                        {!!missingFields(row).length && (
                          <Text size="2" color="amber" as="p" mt="2">
                            Boş: {missingFields(row).join(", ")}
                          </Text>
                        )}

                        <Grid
                          mt="3"
                          gap="3"
                          style={{
                            gridTemplateColumns:
                              "repeat(auto-fit,minmax(180px,1fr))",
                          }}
                        >
                          {[
                            {
                              key: "tr",
                              label: "🇹🇷 TÜRKÇE",
                              color: "var(--blue-4)",
                              bg: "var(--blue-2)",
                            },
                            {
                              key: "en",
                              label: "🇬🇧 İNGİLİZCE",
                              color: "var(--green-7)",
                              bg: "var(--green-2)",
                            },
                            {
                              key: "ru",
                              label: "🇷🇺 RUSÇA",
                              color: "var(--red-7)",
                              bg: "var(--red-2)",
                            },
                            {
                              key: "kbd",
                              label: "🏔 KABARDEY — kbd",
                              color: "var(--teal-7)",
                              bg: "var(--teal-2)",
                            },
                            {
                              key: "ady",
                              label: "ADY ADIGECE -ady",
                              color: "var(--violet-7)",
                              bg: "var(--violet-2)",
                            },
                            {
                              key: "ar",
                              label: "🌙 ARAPÇA",
                              color: "var(--amber-7)",
                              bg: "var(--amber-2)",
                            },
                          ].map((language) => (
                            <Box
                              key={language.key}
                              p="3"
                              style={{
                                borderRadius: 12,
                                border: `2px solid ${language.color}`,
                                background: language.bg,
                              }}
                            >
                              <Text size="1" weight="bold" as="p">
                                {language.label}
                              </Text>
                              <Text
                                as="p"
                                mt="2"
                                dir={language.key === "ar" ? "rtl" : "ltr"}
                                style={{ wordBreak: "break-word" }}
                              >
                                {translation(row, language.key) ||
                                  "Kaynakta metin karşılığı yok"}
                              </Text>
                            </Box>
                          ))}
                        </Grid>

                        <details
                          style={{ marginTop: 12, fontSize: 13 }}
                        >
                          <summary style={{ cursor: "pointer" }}>
                            Özgün kaydın tüm alanları
                          </summary>
                          <pre
                            style={{
                              marginTop: 8,
                              overflow: "auto",
                              whiteSpace: "pre-wrap",
                              wordBreak: "break-all",
                              fontSize: 11,
                            }}
                          >
                            {JSON.stringify(row, null, 2)}
                          </pre>
                        </details>
                      </Box>
                    ))}
                  </Flex>
                </>
              ) : (
                <Text>
                  {loading ? "Kaynak yükleniyor…" : "İncelemek için bir aile seç."}
                </Text>
              )}
            </Box>
          </ScrollArea>
        </Box>

        {/* SAĞ: İNCELEME + DÜZENLEME */}
        <Box
          style={{
            minHeight: 0,
            minWidth: 0,
            overflow: "hidden",
            background: "var(--color-background)",
          }}
        >
          <ScrollArea
            type="auto"
            scrollbars="vertical"
            style={{ height: "100%" }}
          >
            <Box p="4">
              {current ? (
                <>
                  <Heading size="5" weight="bold">
                    İNCELEME + DÜZENLEME
                  </Heading>
                  <Text
                    size="1"
                    color="gray"
                    as="p"
                    mt="1"
                    style={{ fontFamily: "monospace", wordBreak: "break-all" }}
                  >
                    {current.id}
                  </Text>

                  <Box
                    mt="3"
                    p="4"
                    style={{
                      borderRadius: 16,
                      border: "2px solid var(--violet-8)",
                      background: "var(--violet-2)",
                    }}
                  >
                    <Heading size="2">İNCELEME KARARI — EKRAN TASLAĞI</Heading>
                    <Text as="p" mt="3" size="2" weight="bold">
                      Durum
                    </Text>
                    <Select.Root
                      value={currentReview.status}
                      onValueChange={(value) =>
                        changeReview({ status: value as Status })
                      }
                    >
                      <Select.Trigger style={{ width: "100%", marginTop: 4 }} />
                      <Select.Content>
                        {Object.entries(statusNames).map(([value, label]) => (
                          <Select.Item key={value} value={value}>
                            {label}
                          </Select.Item>
                        ))}
                      </Select.Content>
                    </Select.Root>
                    <Text size="1" color="violet" as="p" mt="2">
                      İncelenmemiş: karar yok. Onay bekleyen: başka inceleme
                      gerekli. Onaylanan: senin inceleme kararın. Reddedilen:
                      itiraz. Hiçbiri kaynak bağlantılarını otomatik
                      değiştirmez.
                    </Text>
                    <Text as="p" mt="3" size="2" weight="bold">
                      İnceleme notu / kanıt
                    </Text>
                    <TextArea
                      mt="1"
                      rows={3}
                      value={currentReview.note}
                      onChange={(event) =>
                        changeReview({ note: event.target.value })
                      }
                      placeholder="Hangi kayıt, hangi sorun? Kaynak veya gerekçe belirt…"
                    />
                    <Button
                      variant="ghost"
                      mt="3"
                      onClick={() =>
                        setReviews((previous) => {
                          const next = { ...previous };
                          delete next[current.id];
                          return next;
                        })
                      }
                    >
                      Bu ailenin taslak kararını geri al
                    </Button>
                  </Box>

                  <Box
                    mt="3"
                    p="4"
                    style={{
                      borderRadius: 16,
                      border: "1px solid var(--gray-6)",
                    }}
                  >
                    <Heading size="2">KELİME İŞLEMLERİ</Heading>
                    <Text size="1" color="gray" as="p" mt="1">
                      Bir kelimeyi ortadaki listeden seçmeden düzenleme
                      açılmaz. Ortadaki karttaki butonlar burayı açar.
                    </Text>
                    {editing ? (
                      <Text as="p" mt="2" size="2">
                        Düzenlenen:{" "}
                        <span style={{ fontFamily: "monospace", fontSize: 11 }}>
                          {editing.original.id}
                        </span>{" "}
                        — aşağıda editör açık.
                      </Text>
                    ) : (
                      <Text size="2" color="gray" as="p" mt="2">
                        Henüz açık düzenleme yok.
                      </Text>
                    )}
                    <Button
                      mt="3"
                      style={{ width: "100%" }}
                      onClick={download}
                    >
                      İnceleme taslağını indir
                    </Button>
                    <Text size="2" color="gray" as="p" mt="2">
                      {Object.keys(reviews).length} aile için taslak karar ·
                      Kaynak dosyalara yazılmaz
                    </Text>
                  </Box>
                  <Button
                    mt="2"
                    style={{ width: "100%" }}
                    variant="soft"
                    color="green"
                    onClick={downloadEksikCsv}
                  >
                    Eksik Alanlı CSV İndir · {filterCounts["eksik"]}
                  </Button>
                  {editing && (
                    <FamilyMemberEditor
                      key={
                        editing.original.id + ":" + editing.removeOnly
                      }
                      original={editing.original}
                      familyId={editing.familyId}
                      removeOnly={editing.removeOnly}
                      onClose={() => setEditing(null)}
                      onSaved={(saved, notice) => {
                        setRows((previous) =>
                          previous.map((row) =>
                            row.id === saved.id ? saved : row
                          )
                        );
                        setReviews((previous) => {
                          const next = { ...previous };
                          for (const id of new Set([
                            ...familyIds(editing.original),
                            ...familyIds(saved),
                          ])) {
                            if (next[id])
                              next[id] = {
                                ...next[id],
                                status: "bekliyor",
                                note:
                                  next[id].note +
                                  "\nGrup üyeliği/kelime bilgisi değişti; yeniden incele: " +
                                  saved.id,
                              };
                          }
                          return next;
                        });
                        setMessage(notice);
                        setEditing(null);
                      }}
                    />
                  )}

                  <Flex direction="column" gap="2" mt="3">
                    {current.members.map((row) => (
                      <Box
                        key={row.id}
                        p="3"
                        style={{
                          borderRadius: 12,
                          border: "1px solid var(--gray-6)",
                        }}
                      >
                        <Text weight="bold" as="p">
                          {text(row.form) || "Yazım boş"}
                        </Text>
                        <Text
                          size="1"
                          color="gray"
                          as="p"
                          style={{
                            fontFamily: "monospace",
                            wordBreak: "break-all",
                          }}
                        >
                          {row.id}
                        </Text>
                        <Flex gap="2" mt="2" wrap="wrap">
                          <Button
                            size="2"
                            onClick={() => {
                              if (
                                editing &&
                                !window.confirm(
                                  "Açık kelime taslağı bırakılsın mı?"
                                )
                              )
                                return;
                              setEditing({
                                original: row,
                                familyId: current.id,
                                removeOnly: false,
                              });
                            }}
                          >
                            Bilgileri düzenle
                          </Button>
                          <Button
                            size="2"
                            variant="soft"
                            color="red"
                            onClick={() => {
                              if (
                                editing &&
                                !window.confirm(
                                  "Açık kelime taslağı bırakılsın mı?"
                                )
                              )
                                return;
                              setEditing({
                                original: row,
                                familyId: current.id,
                                removeOnly: true,
                              });
                            }}
                          >
                            Bu aileden çıkar
                          </Button>
                        </Flex>
                      </Box>
                    ))}
                  </Flex>
                </>
              ) : (
                <Text>
                  {loading ? "Kaynak yükleniyor…" : "İncelemek için bir aile seç."}
                </Text>
              )}
            </Box>
          </ScrollArea>
        </Box>
      </Grid>
    </Flex>
  );
}

function FamilyMemberEditor({
  original,
  familyId,
  removeOnly,
  onSaved,
  onClose,
}: {
  original: Row;
  familyId: string;
  removeOnly: boolean;
  onSaved: (row: Row, message: string) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<Row>({ ...original });
  const [roots, setRoots] = useState(strings(original.rootIds).join("\n"));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  function update(key: string, value: string) {
    if (saving) return;
    setDraft((previous) =>
      key === "tr"
        ? {
            ...previous,
            translations: {
              ...(object(previous.translations)
                ? previous.translations
                : {}),
              tr: value,
            },
          }
        : { ...previous, [key]: value }
    );
  }
  const aliasLinks = [
    ...strings(original.word_family_id),
    ...strings(original.familyId),
  ];
  const removalBlocked =
    aliasLinks.includes(familyId) || original.wordFamilyId !== familyId;
  async function commit() {
    if (saving) return;
    const patch: Record<string, unknown> = {};
    if (removeOnly) {
      if (removalBlocked) {
        setError(
          "Bu aile bağlantısı eski familyId/word_family_id alanında veya kanonik olmayan biçimde tutuluyor. Mevcut API bu alanları yazamaz; bağlantı değiştirilmedi."
        );
        return;
      }
      patch.wordFamilyId = "";
    } else {
      for (const key of [
        "form",
        "ipa",
        "translations",
        "conceptId",
        "wordFamilyId",
      ]) {
        if (JSON.stringify(original[key]) !== JSON.stringify(draft[key]))
          patch[key] = draft[key];
      }
      const nextRoots = roots
        .split(/\r?\n/)
        .map((value) => value.trim())
        .filter(Boolean);
      if (
        JSON.stringify(nextRoots) !== JSON.stringify(strings(original.rootIds))
      )
        patch.rootIds = nextRoots;
    }
    if (!Object.keys(patch).length) {
      setError("Kaydedilecek değişiklik yok.");
      return;
    }
    if (
      !window.confirm(
        (removeOnly
          ? "Kelime sözlükten silinmeyecek. Yalnız bu aile bağlantısı kaldırılacak."
          : "Yalnız bu kelimenin gösterilen alanları değiştirilecek.") +
          "\nÖnce yedek alınacak.\n\n" +
          original.id +
          "\n\n" +
          JSON.stringify(patch, null, 2)
      )
    )
      return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/curation/lexemes", {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: original.id,
          expected: original,
          patch,
        }),
      });
      const result: unknown = await response.json();
      if (!response.ok)
        throw new Error(
          object(result) && typeof result.error === "string"
            ? result.error
            : `Kayıt başarısız (${response.status}).`
        );
      if (
        !object(result) ||
        result.ok !== true ||
        !object(result.record) ||
        result.record.id !== original.id
      )
        throw new Error("Geçerli kayıt doğrulaması alınamadı.");
      onSaved(
        result.record as Row,
        (removeOnly ? "Aile bağlantısı kaldırıldı." : "Kelime kaydedildi.") +
          " Yedek: " +
          text(result.backup) +
          " · SHA256: " +
          text(result.sha256)
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kayıt hatası.");
    } finally {
      setSaving(false);
    }
  }
  const rootList = roots
    .split(/\r?\n/)
    .map((value) => value.trim())
    .filter(Boolean);
  const duplicateRoots = rootList.length !== new Set(rootList).size;
  return (
    <Box
      id="family-member-editor"
      mt="4"
      p="4"
      style={{
        borderRadius: 16,
        border: "2px solid var(--blue-8)",
        background: "var(--blue-2)",
      }}
    >
      <Heading size="4">
        {removeOnly ? "Bu aileden çıkar" : "Kelime bilgilerini düzenle"}
      </Heading>
      <Text
        size="1"
        as="p"
        mt="2"
        style={{ fontFamily: "monospace", wordBreak: "break-all" }}
      >
        {original.id} · Aile: {familyId}
      </Text>
      {error && (
        <Callout.Root color="red" mt="3">
          <Callout.Text>{error}</Callout.Text>
        </Callout.Root>
      )}
      <fieldset
        disabled={saving}
        style={{ marginTop: 12, minWidth: 0, border: 0, padding: 0 }}
      >
        {removeOnly ? (
          <Box
            p="3"
            style={{
              borderRadius: 12,
              background: "var(--amber-2)",
              color: "var(--amber-11)",
            }}
          >
            <Text size="2" as="p">
              Kelime, çeviriler, IPA, kök ve kavram bağlantıları korunur.
              Sadece seçili aileye ait wordFamilyId bağlantısı boşaltılır.
            </Text>
            {removalBlocked && (
              <Text size="2" weight="bold" as="p" mt="2">
                Bu kayıtta eski/kanonik olmayan aile bağlantısı var. Mevcut API
                ile çıkarma yapılamaz; sahte başarı gösterilmez.
              </Text>
            )}
          </Box>
        ) : (
          <>
            <Grid
              gap="3"
              style={{ gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))" }}
            >
              <Box>
                <Text size="2" weight="bold" as="p">
                  🏔 Çerkesce yazım
                </Text>
                <input
                  className={field}
                  value={text(draft.form)}
                  onChange={(event) => update("form", event.target.value)}
                />
                <Text size="1" color="gray" as="p" mt="1">
                  Kaynağa uygun yazımı ve özel harfleri koru.
                </Text>
              </Box>
              <Box>
                <Text size="2" weight="bold" as="p">
                  IPA
                </Text>
                <input
                  className={field}
                  value={text(draft.ipa)}
                  onChange={(event) => update("ipa", event.target.value)}
                />
                <Text size="1" color="gray" as="p" mt="1">
                  Yalnız doğrulanmış fonetik gösterim.
                </Text>
              </Box>
              <Box>
                <Text size="2" weight="bold" as="p">
                  🇹🇷 Türkçe kelime karşılığı
                </Text>
                <input
                  className={field}
                  value={translation(draft, "tr")}
                  onChange={(event) => update("tr", event.target.value)}
                />
                <Text size="1" color="gray" as="p" mt="1">
                  Kelimenin anlamı; aile adı veya kayıt kimliği değil.
                </Text>
              </Box>
              <Box>
                <Text size="2" weight="bold" as="p">
                  Kavram bağlantısı — conceptId
                </Text>
                <input
                  className={field}
                  value={text(draft.conceptId)}
                  onChange={(event) => update("conceptId", event.target.value)}
                />
                <Button
                  variant="ghost"
                  size="1"
                  mt="2"
                  onClick={() =>
                    setDraft((previous) => ({ ...previous, conceptId: null }))
                  }
                >
                  Kavram bağlantısını null yap
                </Button>
                <Text size="1" as="p" mt="1">
                  Bilinmiyorsa kavram uydurma. Taslak değer:{" "}
                  {JSON.stringify(draft.conceptId) ?? "alan yok"}
                </Text>
              </Box>
              <Box>
                <Text size="2" weight="bold" as="p">
                  Kök bağlantıları — her satıra bir kimlik
                </Text>
                <textarea
                  className={field}
                  rows={3}
                  value={roots}
                  onChange={(event) => setRoots(event.target.value)}
                />
                <Text size="1" color="gray" as="p" mt="1">
                  Örnek biçim: R-1E. Bu örnek kökün doğruluğunu kanıtlamaz. Boş
                  bırakırsan tüm rootIds bağlantıları kaldırılır.
                </Text>
                {duplicateRoots && (
                  <Text size="1" color="amber" as="p" mt="2">
                    Tekrarlanan kök kimliği var. Doğruysa tekrarını elle kaldır;
                    otomatik temizleme yapılmaz.
                  </Text>
                )}
              </Box>
              <Box>
                <Text size="2" weight="bold" as="p">
                  Kanonik aile bağlantısı — wordFamilyId
                </Text>
                <input
                  className={field}
                  value={text(draft.wordFamilyId)}
                  onChange={(event) =>
                    update("wordFamilyId", event.target.value)
                  }
                />
                <Text size="1" color="gray" as="p" mt="1">
                  Doğrulanmış aile kimliğini gir. Boş metin bu alanın
                  bağlantısını kaldırır. Diğer aile alanları otomatik
                  değiştirilmez.
                </Text>
              </Box>
            </Grid>
            {!!aliasLinks.length && (
              <Box
                mt="3"
                p="3"
                style={{
                  borderRadius: 12,
                  background: "var(--amber-2)",
                  color: "var(--amber-11)",
                }}
              >
                <Text size="2" as="p">
                  Eski aile alanları da mevcut: {aliasLinks.join(", ")}.
                  wordFamilyId değişse bile bu eski bağlantılar korunur.
                </Text>
              </Box>
            )}
            <details style={{ marginTop: 12, fontSize: 13 }}>
              <summary style={{ cursor: "pointer" }}>Özgün kayıt</summary>
              <pre
                style={{
                  marginTop: 8,
                  overflow: "auto",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-all",
                  fontSize: 11,
                }}
              >
                {JSON.stringify(original, null, 2)}
              </pre>
            </details>
          </>
        )}
        <Flex gap="3" mt="4" wrap="wrap">
          <Button
            disabled={saving || (removeOnly && removalBlocked)}
            onClick={() => void commit()}
          >
            {saving
              ? "Kaydediliyor…"
              : removeOnly
                ? "Aileden çıkarmayı onayla"
                : "Değişiklikleri kaydet"}
          </Button>
          <Button variant="ghost" disabled={saving} onClick={onClose}>
            Vazgeç
          </Button>
        </Flex>
      </fieldset>
    </Box>
  );
}