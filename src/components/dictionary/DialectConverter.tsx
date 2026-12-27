'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Keyboard } from 'lucide-react';
import {
  convertDialectTextDetailed,
  getDialectConverterStats,
  VERIFIED_PAIRS,
  VERIFIED_PAIR_EVIDENCE,
  type DialectConversionReliability,
} from '@/lib/dialectConverter';
import { resolveDialectVariantDisplay } from '@/lib/linguistic/dialectVariantsHelper';
import { MorphologyAnalyzer } from '@/domain/morphology/MorphologyAnalyzer';
import { SmartKeyboard } from '@/components/dictionary/SmartKeyboard';
import { ScriptConverterBar } from '@/components/dictionary/ScriptConverterBar';
import { SozlukWorkspaceShell } from '@/components/dictionary/SozlukWorkspaceShell';
import { RadixScrollArea, RadixTooltip } from '@/components/ui/radix';
import type { OrthographyDialect } from '@/lib/scriptConverter';
import { resolveCanonicalTranslation } from '@/lib/search/translationFieldResolver';

interface LexemeMatchInfo {
  id: string;
  form: string;
  meaningTr?: string;
}

const SAMPLE_PHRASES: ReadonlyArray<{ label: string; ady: string; kbd: string }> = [
  { label: 'Cümle (Gitmek)', ady: 'Тэ тыкӏуэщт мафэм', kbd: 'Дэ дыкӏуэнщ махуэм' },
  { label: 'Özgürlük', ady: 'шъхьэхуитыныгъэ', kbd: 'щхьэхуитыныгъэ' },
  { label: 'Gözyaşı', ady: 'нэпсы', kbd: 'нэпс' },
  { label: 'Tren', ady: 'мэшӏоку', kbd: 'мафӏэгу' },
  { label: 'Uçak', ady: 'къухьэлъат', kbd: 'кхъухьлъатэ' },
  { label: 'Sıcak gün', ady: 'мафэ фабэ', kbd: 'махуэ хуабэ' },
  { label: 'At yarışı', ady: 'шыгъажэ', kbd: 'шыгъажэ' },
];

const RELIABILITY_BADGES: Record<
  DialectConversionReliability,
  { label: string; badgeClass: string }
> = {
  verified: {
    label: 'Doğrulanmış Harita',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  lexicon: {
    label: 'Huvaj Sözlük',
    badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  },
  rule: {
    label: 'Kural Motoru (Tahmin)',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  },
  passthrough: {
    label: 'Ortak / Değişmedi',
    badgeClass: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
  },
};

const SOURCE_LABELS: Record<string, { label: string; badgeClass: string }> = {
  verb: {
    label: 'Fiil',
    badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300',
  },
  noun: {
    label: 'İsim',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  compound: {
    label: 'Bileşik',
    badgeClass: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
  },
  unknown: {
    label: 'Kök / Birim',
    badgeClass: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
  },
};

function normalizePalochka(text: string): string {
  return text
    .replace(/[\u04C0\u0406\u0456]/g, 'ӏ')
    .replace(/(?<=[а-яёА-ЯЁӏ])[1Il|]|[1Il|](?=[а-яёА-ЯЁӏ])/g, 'ӏ');
}

export function DialectConverterComponent() {
  const morphologyAnalyzer = useMemo(() => new MorphologyAnalyzer(), []);
  const [input, setInput] = useState('Тэ тыкӏуэщт мафэм');
  const [direction, setDirection] = useState<'W2E' | 'E2W'>('W2E');
  const [copied, setCopied] = useState(false);
  const [klavyeAcik, setKlavyeAcik] = useState(false);
  const [pairSearch, setPairSearch] = useState('');
  const [lexemeMatches, setLexemeMatches] = useState<Record<string, LexemeMatchInfo | null>>({});
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scriptDialect: OrthographyDialect = direction === 'W2E' ? 'ADY' : 'KBD';

  const normalizedInput = useMemo(() => normalizePalochka(input), [input]);

  const textResult = useMemo(
    () => convertDialectTextDetailed(normalizedInput, direction),
    [normalizedInput, direction]
  );
  const output = textResult.output;
  const reliabilityCounts = textResult.reliabilityCounts;

  const converterStats = useMemo(() => getDialectConverterStats(), []);

  const tokenBreakdown = useMemo(() => {
    const seen = new Set<string>();
    const uniqueTokens = [];
    for (const conversion of textResult.tokens) {
      const key = conversion.token.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      uniqueTokens.push(conversion);
      if (uniqueTokens.length >= 12) break;
    }
    return uniqueTokens.map((conversion) => {
      const w = conversion.token;
      const display = resolveDialectVariantDisplay({
        form: w,
        dialect: direction === 'W2E' ? 'western' : 'eastern',
      });
      const kbdCandidate = direction === 'W2E' ? conversion.output : w;
      const rawAnalysis = morphologyAnalyzer.analyze(w);
      const kbdAnalysis = morphologyAnalyzer.analyze(kbdCandidate);
      const morphology =
        (rawAnalysis.morphemes?.length || 0) >= (kbdAnalysis.morphemes?.length || 0)
          ? rawAnalysis
          : kbdAnalysis;

      return { token: w, conversion, display, morphology };
    });
  }, [textResult.tokens, direction, morphologyAnalyzer]);

  useEffect(() => {
    const entriesToFetch = tokenBreakdown.filter((item) => !(item.token in lexemeMatches));
    if (entriesToFetch.length === 0) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      const resolved: Record<string, LexemeMatchInfo | null> = {};
      await Promise.all(
        entriesToFetch.map(async ({ token, conversion, morphology }) => {
          const kbdForm = direction === 'W2E' ? conversion.output : token;
          const candidates = Array.from(
            new Set(
              [morphology.root, token, kbdForm]
                .filter((c): c is string => Boolean(c && c.trim()))
                .map((c) => normalizePalochka(c.trim()))
            )
          );

          let found: LexemeMatchInfo | null = null;
          for (const candidate of candidates) {
            try {
              const res = await fetch(`/api/search?q=${encodeURIComponent(candidate)}&mode=tam`);
              if (!res.ok) continue;
              const data = await res.json();
              const list = Array.isArray(data) ? data : data.results || data.items || [];
              const first = list[0];
              if (first && first.id) {
                found = {
                  id: String(first.id),
                  form: String(first.word || first.form || candidate),
                  meaningTr: resolveCanonicalTranslation(first, 'tr') || first.meaningTr || undefined,
                };
                break;
              }
            } catch {
              // Sessiz gec
            }
          }
          resolved[token] = found;
        })
      );

      if (!cancelled && Object.keys(resolved).length > 0) {
        setLexemeMatches((prev) => ({ ...prev, ...resolved }));
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [tokenBreakdown, lexemeMatches, direction]);

  const filteredPairs = useMemo(() => {
    const q = normalizePalochka(pairSearch.trim().toLowerCase());
    if (!q) return VERIFIED_PAIR_EVIDENCE;
    return VERIFIED_PAIR_EVIDENCE.filter(
      (item) =>
        normalizePalochka(item.adyghe.toLowerCase()).includes(q) ||
        normalizePalochka(item.kabardian.toLowerCase()).includes(q) ||
        item.source.toLowerCase().includes(q)
    );
  }, [pairSearch]);

  const toggleDirection = () => {
    setDirection((d) => (d === 'W2E' ? 'E2W' : 'W2E'));
    if (output) setInput(output);
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const sourceLabel = direction === 'W2E' ? 'Adıgece (Batı)' : 'Kabardeyce (Doğu)';
  const targetLabel = direction === 'W2E' ? 'Kabardeyce (Doğu)' : 'Adıgece (Batı)';

  return (
    <SozlukWorkspaceShell
      activeTab="converter"
      eyebrow="LEHÇE DÖNÜŞTÜRÜCÜ · ADR-GOV-014"
      title="Lehçe Dönüştürücü"
      description={`Adıgece ↔ Kabardeyce • Yetki sırası: Doğrulanmış Harita (${converterStats.exactCount} EXACT / ${converterStats.revCount} REV) → Huvaj Sözlüğü (${converterStats.huvajAdyToKbdCount} / ${converterStats.huvajKbdToAdyCount}) → Kural Motoru (Fallback)`}
      helpTitle="Lehçe Dönüştürücü Nasıl Çalışır?"
      helpDescription="Güvenilirlik katmanları ve eşsesli uyarısı"
      helpContent={
        <>
          <p>
            Dönüştürücü sırasıyla <strong>Doğrulanmış Harita (EXACT/REV)</strong>, <strong>Huvaj Paralel Sözlük</strong> ve son çare olarak <strong>Fonetik Kural Motoru</strong> katmanlarını uygular.
          </p>
          <p>
            <strong>Kural Motoru (Tahmin)</strong> etiketli çıktılar sözcüksel doğrulama yerine sesbilgisel yaklaşım üretir.
          </p>
          <p>
            Akıllı klavye düğmesiyle açılır ve hem metin alanından hem düğmeden <code>Esc</code> tuşuyla kapanır.
          </p>
        </>
      }
      actions={
        <>
          <Link
            href="/sozluk/alfabe"
            className="inline-flex h-[var(--ds-h-filter)] items-center px-3 rounded-lg border border-[var(--ds-border)] bg-[var(--ds-surface)] hover:border-[var(--ds-accent)] text-xs font-medium transition-colors"
          >
            Alfabe &amp; Sesletim
          </Link>
          <RadixTooltip content="Kaynak ve hedef lehçeyi yer değiştirir">
            <button
              type="button"
              onClick={toggleDirection}
              className="inline-flex h-[var(--ds-h-btn)] items-center px-4 rounded-lg bg-[var(--ds-accent)] text-white text-xs sm:text-sm font-semibold hover:bg-[var(--ds-accent-hover)] transition-colors"
            >
              ⇄ Yön: {sourceLabel} → {targetLabel}
            </button>
          </RadixTooltip>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Hızlı Örnekler:</span>
        {SAMPLE_PHRASES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => {
              setDirection('W2E');
              setInput(sample.ady);
            }}
            className="inline-flex h-[var(--ds-h-filter)] items-center gap-1 px-2.5 rounded-lg text-xs bg-[var(--ds-surface)] border border-[var(--ds-border)] hover:border-[var(--ds-accent)] transition-colors"
          >
            {sample.label}: <span className="font-mono text-emerald-700 dark:text-emerald-400">{sample.ady}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[var(--ds-gap)]">
        <div className="min-w-0 overflow-hidden bg-[var(--ds-surface)] rounded-[var(--ds-radius-card)] border border-[var(--ds-border)] p-4 sm:p-[var(--ds-pad-card)] shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="converter-source-textarea"
              className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              {sourceLabel}
            </label>
            <RadixTooltip content={klavyeAcik ? 'Akıllı klavyeyi kapat (Esc)' : 'Akıllı klavyeyi aç'}>
              <button
                type="button"
                onClick={() => setKlavyeAcik((v) => !v)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && klavyeAcik) {
                    e.preventDefault();
                    setKlavyeAcik(false);
                  }
                }}
                aria-expanded={klavyeAcik}
                aria-controls="converter-smart-keyboard"
                aria-label={klavyeAcik ? 'Akıllı klavyeyi kapat' : 'Akıllı klavyeyi aç'}
                className={`inline-flex h-[var(--ds-h-filter)] items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                  klavyeAcik
                    ? 'border-emerald-600 bg-emerald-700 text-white dark:bg-emerald-500 dark:text-slate-950'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-500'
                }`}
              >
                <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{klavyeAcik ? 'Kapat' : 'Klavye'}</span>
              </button>
            </RadixTooltip>
          </div>
          <textarea
            id="converter-source-textarea"
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && klavyeAcik) setKlavyeAcik(false);
            }}
            placeholder={direction === 'W2E' ? 'Адыгэ псалъэ е гущыӏэухыгъэ...' : 'Къэбэрдей псалъэ е псалъэуха...'}
            className="w-full h-40 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-lg sm:text-xl font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
            spellCheck={false}
          />
          <ScriptConverterBar
            value={input}
            onConvert={setInput}
            dialect={scriptDialect}
            onDialectChange={(d) => setDirection(d === 'ADY' ? 'W2E' : 'E2W')}
            compact
          />
          <SmartKeyboard
            open={klavyeAcik}
            panelId="converter-smart-keyboard"
            inputRef={textareaRef}
            sorgu={input}
            setSorgu={setInput}
            selectedLang="circassian"
            onClear={() => setInput('')}
            showSubmit={false}
          />
        </div>

        <div className="min-w-0 overflow-hidden bg-[var(--ds-surface)] rounded-[var(--ds-radius-card)] border border-[var(--ds-border)] p-4 sm:p-[var(--ds-pad-card)] shadow-sm">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {targetLabel}
          </label>
          <div className="mt-2.5 w-full h-40 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3 text-lg sm:text-xl font-mono text-emerald-700 dark:text-emerald-300 overflow-auto whitespace-pre-wrap">
            {output || <span className="text-slate-400 text-base">Çeviri burada belirecek...</span>}
          </div>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-[var(--ds-h-filter)] items-center px-3 rounded-lg bg-[var(--ds-surface-muted)] text-xs font-medium text-[var(--ds-text)] hover:opacity-85 transition-opacity"
              >
                {copied ? '✓ Kopyalandı' : 'Kopyala'}
              </button>
              <button
                type="button"
                onClick={() => setInput('')}
                className="inline-flex h-[var(--ds-h-filter)] items-center px-3 rounded-lg border border-[var(--ds-border)] bg-[var(--ds-surface)] text-xs font-medium text-[var(--ds-text-muted)] hover:border-stone-400 hover:text-[var(--ds-text)] transition-colors"
              >
                Temizle
              </button>
            </div>
            {tokenBreakdown.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                {(['verified', 'lexicon', 'rule', 'passthrough'] as const)
                  .filter((key) => reliabilityCounts[key] > 0)
                  .map((key) => (
                    <span
                      key={key}
                      className={`inline-flex h-[var(--ds-h-badge)] items-center px-2 rounded-full font-medium ${RELIABILITY_BADGES[key].badgeClass}`}
                    >
                      {RELIABILITY_BADGES[key].label}: {reliabilityCounts[key]}
                    </span>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {textResult.isSentence && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200 space-y-1">
          <div>
            <span className="font-semibold">Cümle Dönüşüm Notu:</span> Dönüşüm kelime bazlı uygulanır (
            <code>EXACT → REV → Huvaj → Kural Motoru</code>). Ergatif/fiil uyumunda ve eşsesli sözcüklerde otomatik bağlam çözümü yapılmaz;{' '}
            <span className="font-semibold">Kural Motoru (Tahmin)</span> etiketli birimler fonetik tahmindir.
          </div>
          {textResult.detectedHomonyms.length > 0 && (
            <div>
              <span className="font-semibold">Algılanan eşsesli birim:</span>{' '}
              {textResult.detectedHomonyms.map((h) => `${h.form} (${h.note})`).join(' · ')}
            </div>
          )}
        </div>
      )}

        {tokenBreakdown.length > 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Kelime Bazlı Diyalekt &amp; Morfoloji Analizi</h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">{tokenBreakdown.length} birim çözümlendi</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {tokenBreakdown.map(({ token, conversion, display, morphology }) => {
                const posMeta = SOURCE_LABELS[morphology.source] || SOURCE_LABELS.unknown;
                const reliabilityMeta = RELIABILITY_BADGES[conversion.reliability];
                const morphemes = morphology.morphemes || [];
                const effectiveRoot = morphology.root || token;
                const matchedLexeme = lexemeMatches[token] ?? undefined;
                const searchTarget = effectiveRoot !== token ? effectiveRoot : token;

                return (
                  <div
                    key={token}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-3 text-xs flex flex-col justify-between space-y-2.5"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-bold text-slate-800 dark:text-slate-100">
                          {token}
                        </span>
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          <span
                            title={`Katman: ${conversion.layer}`}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${reliabilityMeta.badgeClass}`}
                          >
                            {conversion.sourceLabel}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${posMeta.badgeClass}`}>
                            {posMeta.label}
                          </span>
                        </div>
                      </div>

                      {matchedLexeme?.meaningTr && (
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">{matchedLexeme.form}:</span>{' '}
                          {matchedLexeme.meaningTr}
                        </p>
                      )}

                      {display && (
                        <div className="space-y-1">
                          <div className="flex flex-wrap gap-1.5">
                            <span
                              className={`px-1.5 py-0.5 rounded font-mono ${
                                display.adygheSourceLayer === 'RULE'
                                  ? 'bg-amber-50 border border-amber-300 text-amber-800 dark:bg-amber-950/50 dark:border-amber-700 dark:text-amber-300'
                                  : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                              }`}
                            >
                              ADY: {display.adyghePrimary}
                              {display.adygheSourceLayer === 'RULE' ? ' (Tahmin)' : ''}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded font-mono ${
                                display.kabardianSourceLayer === 'RULE'
                                  ? 'bg-amber-50 border border-amber-300 text-amber-800 dark:bg-amber-950/50 dark:border-amber-700 dark:text-amber-300'
                                  : 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300'
                              }`}
                            >
                              KBD: {display.kabardianPrimary}
                              {display.kabardianSourceLayer === 'RULE' ? ' (Tahmin)' : ''}
                            </span>
                          </div>
                          {(display.adygheAlternatives.length > 0 || display.kabardianAlternatives.length > 0) && (
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">
                              Alternatif:{' '}
                              {[...display.adygheAlternatives, ...display.kabardianAlternatives]
                                .map((a) => `${a.form} [${a.sourceLabel}]`)
                                .join(' · ')}
                            </p>
                          )}
                        </div>
                      )}

                      <div className="pt-1.5 border-t border-slate-200/80 dark:border-slate-700/80 space-y-1">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          Kök: <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{effectiveRoot}</span>
                        </div>
                        {morphemes.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1 pt-0.5">
                            {morphemes.map((m, idx) => {
                              const isRoot = m.type === 'root';
                              return (
                                <span
                                  key={`${m.morpheme}-${idx}`}
                                  title={m.glossTr || m.meaningTr || m.type}
                                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-mono text-[11px] ${
                                    isRoot
                                      ? 'bg-emerald-600 text-white font-bold'
                                      : 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  <span>{m.morpheme}</span>
                                  {(m.glossTr || m.meaningTr) && (
                                    <span className={`text-[9px] font-sans ${isRoot ? 'text-emerald-100' : 'text-slate-400'}`}>
                                      ({m.glossTr || m.meaningTr})
                                    </span>
                                  )}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <Link
                        href={`/sozluk?q=${encodeURIComponent(searchTarget)}`}
                        className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                      >
                        🔍 Sözlükte ara ({searchTarget})
                      </Link>
                      {matchedLexeme && (
                        <Link
                          href={`/lexeme/${encodeURIComponent(matchedLexeme.id)}`}
                          className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300 font-semibold hover:bg-indigo-200 dark:hover:bg-indigo-900/70 transition-colors"
                        >
                          Madde Detayı →
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="min-w-0 bg-[var(--ds-surface)] rounded-[var(--ds-radius-card)] border border-[var(--ds-border)] overflow-hidden shadow-sm">
          <div className="px-4 sm:px-[var(--ds-pad-card)] py-3.5 border-b border-[var(--ds-border)] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold">Temel Referans Çiftleri ({filteredPairs.length} / {VERIFIED_PAIRS.length})</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Çözümleme sırası: Doğrulanmış EXACT ({converterStats.exactCount}) / REV ({converterStats.revCount}) → Huvaj Paralel Sözlük ({converterStats.huvajAdyToKbdCount} ADY→KBD, {converterStats.huvajKbdToAdyCount} KBD→ADY) → Fonetik Kural Motoru (yalnızca fallback).
              </p>
            </div>
            <input
              type="text"
              value={pairSearch}
              onChange={(e) => setPairSearch(e.target.value)}
              placeholder="Referans çiftlerinde ara..."
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <RadixScrollArea className="max-h-96" viewportClassName="max-h-96">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900 sticky top-0">
                <tr>
                  <th className="text-left px-4 py-2 font-medium text-xs uppercase text-slate-500">Adıgece</th>
                  <th className="text-left px-4 py-2 font-medium text-xs uppercase text-slate-500">Kabardeyce</th>
                  <th className="text-left px-4 py-2 font-medium text-xs uppercase text-slate-500">Kaynak / Doğrulama</th>
                  <th className="text-left px-4 py-2 font-medium text-xs uppercase text-slate-500">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {filteredPairs.map((pair) => (
                  <tr key={pair.adyghe + pair.kabardian} className="border-b border-slate-100 dark:border-slate-700 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-4 py-2 font-mono">{pair.adyghe}</td>
                    <td className="px-4 py-2 font-mono text-emerald-600 dark:text-emerald-400">{pair.kabardian}</td>
                    <td className="px-4 py-2 text-xs text-slate-600 dark:text-slate-300">
                      <span>{pair.source}</span>
                      {pair.standardAdygheNote && (
                        <span className="block text-[11px] text-slate-400 dark:text-slate-500">{pair.standardAdygheNote}</span>
                      )}
                    </td>
                    <td className="px-4 py-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDirection('W2E');
                          setInput(pair.adyghe);
                        }}
                        className="text-xs text-amber-600 dark:text-amber-400 hover:underline"
                      >
                        ADY→KBD
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        type="button"
                        onClick={() => {
                          setDirection('E2W');
                          setInput(pair.kabardian);
                        }}
                        className="text-xs text-sky-600 dark:text-sky-400 hover:underline"
                      >
                        KBD→ADY
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </RadixScrollArea>
        </div>
    </SozlukWorkspaceShell>
  );
}

export default DialectConverterComponent;