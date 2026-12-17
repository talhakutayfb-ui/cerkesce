"use client";
import { useEffect, useMemo, useState } from "react";

type Lex = {
  id: string;
  form: string;
  rootIds?: string[];
  conceptId?: string;
  translations?: Record<string, string>;
};

function polar(cx: number, cy: number, r: number, angle: number) {
  return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

export default function ConceptGraph({
  conceptId,
  lemma,
  lexemes,
  selectedLexemeId,
  onSelectLexeme,
}: {
  conceptId: string;
  lemma: string;
  lexemes: Lex[];
  selectedLexemeId?: string;
  onSelectLexeme?: (lexemeId: string) => void;
}) {
  const [selectedRoot, setSelectedRoot] = useState<string | null>(null);

  useEffect(() => {
    setSelectedRoot(null);
  }, [conceptId]);

  const roots = useMemo(() => {
    const map = new Map<string, Lex[]>();
    for (const l of lexemes) {
      const r = (l.rootIds ?? [])[0] ?? "KÖKSÜZ";
      if (!map.has(r)) map.set(r, []);
      map.get(r)!.push(l);
    }
    return [...map.entries()]
      .map(([root, items]) => ({ root, items }))
      .sort((a, b) => b.items.length - a.items.length);
  }, [lexemes]);

  const CX = 450;
  const CY = 310;
  const R_ROOT = 155;
  const R_WORD = 105;

  const visibleRoots = roots.slice(0, 10);
  const selected = roots.find((r) => r.root === selectedRoot) ?? null;
  // Seçili kök yoksa ilk kökü seçili göster ki grafik boş kalmasın
  const active = selected ?? visibleRoots[0] ?? roots[0] ?? null;
  const activeItems = (active?.items ?? []).slice(0, 12);

  // Kök düğüm konumları — merkez çevresinde daire üzerinde
  const rootPos = visibleRoots.map((_, i) => {
    const angle = (i / Math.max(visibleRoots.length, 1)) * Math.PI * 2 - Math.PI / 2;
    return polar(CX, CY, R_ROOT, angle);
  });

  // Seçili kökün kelimeleri — merkezden dışarı doğru yelpaze yayı (merkezle çakışmaz)
  const activeRootIdx = active ? visibleRoots.findIndex((r) => r.root === active.root) : -1;
  const activeRootCenter = activeRootIdx >= 0 ? rootPos[activeRootIdx] : { x: CX, y: CY };
  const outwardAngle =
    activeRootIdx >= 0
      ? Math.atan2(activeRootCenter.y - CY, activeRootCenter.x - CX)
      : -Math.PI / 2;

  const activePos = active
    ? activeItems.map((_, i) => {
        const count = activeItems.length;
        let angle = outwardAngle;
        if (count > 1) {
          const halfSpan = (105 * Math.PI) / 180;
          const t = i / (count - 1); // 0 .. 1
          angle = outwardAngle - halfSpan + t * (2 * halfSpan);
        }
        const pt = polar(activeRootCenter.x, activeRootCenter.y, R_WORD, angle);
        return {
          x: clamp(pt.x, 40, 860),
          y: clamp(pt.y, 40, 580),
        };
      })
    : [];

  const conceptFontSize =
    conceptId.length > 14 ? 10 : conceptId.length > 10 ? 12 : 14;
  const conceptLabel =
    conceptId.length > 16 ? conceptId.slice(0, 16) + "…" : conceptId;

  return (
    <div>
      <svg
        viewBox="0 0 900 620"
        className="h-auto max-h-[520px] w-full rounded-2xl border border-slate-200 bg-white"
      >
        {/* Kenarlar: merkez -> kök */}
        {visibleRoots.map((r, i) => (
          <line
            key={"e-" + r.root}
            x1={CX}
            y1={CY}
            x2={rootPos[i].x}
            y2={rootPos[i].y}
            stroke={active?.root === r.root ? "#7c3aed" : "#cbd5e1"}
            strokeWidth={active?.root === r.root ? 3 : 1.5}
          />
        ))}

        {/* Kenarlar: kök -> kelime (sadece seçili kök) */}
        {active &&
          activeItems.map((l, i) => (
            <line
              key={"el-" + l.id}
              x1={activeRootCenter.x}
              y1={activeRootCenter.y}
              x2={activePos[i].x}
              y2={activePos[i].y}
              stroke={selectedLexemeId === l.id ? "#0284c7" : "#ddd6fe"}
              strokeWidth={selectedLexemeId === l.id ? 2.5 : 1.5}
            />
          ))}

        {/* Kök düğümleri */}
        {visibleRoots.map((r, i) => {
          const shortRoot = r.root.length > 10 ? r.root.slice(0, 10) + "…" : r.root;
          const isRootActive = active?.root === r.root;
          return (
            <g
              key={r.root}
              onClick={() => setSelectedRoot(r.root)}
              style={{ cursor: "pointer" }}
            >
              <circle
                cx={rootPos[i].x}
                cy={rootPos[i].y}
                r={30}
                fill={isRootActive ? "#7c3aed" : "#fff"}
                stroke="#7c3aed"
                strokeWidth={2}
              />
              <text
                x={rootPos[i].x}
                y={rootPos[i].y - 2}
                textAnchor="middle"
                fontSize={10.5}
                fontWeight={700}
                fill={isRootActive ? "#fff" : "#1e293b"}
              >
                {shortRoot}
              </text>
              <text
                x={rootPos[i].x}
                y={rootPos[i].y + 13}
                textAnchor="middle"
                fontSize={10}
                fill={isRootActive ? "#fff" : "#64748b"}
              >
                {r.items.length}
              </text>
              <title>
                {r.root} ({r.items.length} form)
              </title>
            </g>
          );
        })}

        {/* Kelime düğümleri (seçili kök) */}
        {active &&
          activeItems.map((l, i) => {
            const isSelectedWord = selectedLexemeId === l.id;
            return (
              <g
                key={l.id}
                onClick={onSelectLexeme ? () => onSelectLexeme(l.id) : undefined}
                style={{ cursor: onSelectLexeme ? "pointer" : "default" }}
              >
                <circle
                  cx={activePos[i].x}
                  cy={activePos[i].y}
                  r={24}
                  fill={isSelectedWord ? "#e0f2fe" : "#ecfeff"}
                  stroke={isSelectedWord ? "#0284c7" : "#0e7490"}
                  strokeWidth={isSelectedWord ? 2.5 : 1.5}
                />
                <text
                  x={activePos[i].x}
                  y={activePos[i].y + 4}
                  textAnchor="middle"
                  fontSize={10}
                  fontWeight={isSelectedWord ? 800 : 600}
                  fill={isSelectedWord ? "#0c4a6e" : "#164e63"}
                >
                  {l.form.length > 8 ? l.form.slice(0, 8) + "…" : l.form}
                </text>
                <title>
                  {l.form} — {l.translations?.tr ?? l.conceptId ?? l.id}
                </title>
              </g>
            );
          })}

        {/* Merkez düğüm */}
        <g>
          <circle cx={CX} cy={CY} r={58} fill="#7c3aed" stroke="#fff" strokeWidth={3} />
          <text
            x={CX}
            y={CY - 8}
            textAnchor="middle"
            fontSize={conceptFontSize}
            fontWeight={900}
            fill="#fff"
          >
            {conceptLabel}
          </text>
          <text x={CX} y={CY + 13} textAnchor="middle" fontSize={12} fill="#fff" opacity={0.9}>
            {lemma.length > 12 ? lemma.slice(0, 12) + "…" : lemma}
          </text>
          <text x={CX} y={CY + 29} textAnchor="middle" fontSize={10} fill="#fff" opacity={0.8}>
            {lexemes.length} form • {roots.length} kök
          </text>
          <title>{conceptId}</title>
        </g>
      </svg>

      <p className="mt-2 text-xs text-slate-500">
        Bir kök düğümüne tıkla — o kökten gelen kelimeler dışa doğru açılır.
        {onSelectLexeme && " Kelime düğümüne tıklayarak doğrudan seçebilirsin."}
        {roots.length > 10 && ` İlk 10 kök gösteriliyor, toplam ${roots.length} kök.`}
      </p>
      {active && (
        <p className="mt-1 text-sm">
          <b>{active.root}</b> — {active.items.length} form
          {active.items.length > 12 && " (grafikte ilk 12'si)"}
        </p>
      )}
    </div>
  );
}
