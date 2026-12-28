'use client';

import React, { useRef, useState } from 'react';
import { BookOpen, Keyboard, Layers, Sparkles } from 'lucide-react';
import { SyntaxTree } from '@/components/morphology/SyntaxTree';
import { SozlukWorkspaceShell } from '@/components/dictionary/SozlukWorkspaceShell';
import { UnifiedSearchField } from '@/components/dictionary/UnifiedSearchField';
import { SmartKeyboard } from '@/components/dictionary/SmartKeyboard';
import { ScriptConverterBar } from '@/components/dictionary/ScriptConverterBar';
import { RadixSelect, RadixSwitch, RadixTooltip } from '@/components/ui/radix';
import type { OrthographyDialect } from '@/lib/scriptConverter';

export default function MorphologyPage() {
  const [word, setWord] = useState('');
  const [loading, setLoading] = useState(false);
  const [analyzeError, setAnalyzeError] = useState('');
  const [result, setResult] = useState<any>(null);
  const [scriptDialect, setScriptDialect] = useState<OrthographyDialect>('KBD');
  const [verbKeyboardOpen, setVerbKeyboardOpen] = useState(false);
  const verbInputRef = useRef<HTMLInputElement | null>(null);

  // --- Fiil Çekimi Üret (P4-B5: linguistic/InflectionHandler üretim akışına bağlandı) ---
  const [verb, setVerb] = useState('');
  const [tense, setTense] = useState('present');
  const [dialect, setDialect] = useState('kabardian');
  const [negative, setNegative] = useState(false);
  const [causative, setCausative] = useState(false);
  const [inflectResult, setInflectResult] = useState<any>(null);
  const [inflectLoading, setInflectLoading] = useState(false);
  const [inflectError, setInflectError] = useState('');

  const TENSE_LABELS: Record<string, string> = {
    infinitive: 'Mastar (-mak/-mek)',
    present: 'Şimdiki zaman',
    past: 'Geçmiş zaman',
    future: 'Gelecek zaman',
    imperative: 'Emir',
    conditional: 'Koşul',
    gerund: 'Zarf-fiil (-arak/-erek)',
  };

  const handleInflect = async () => {
    if (!verb.trim()) return;
    setInflectLoading(true);
    setInflectError('');
    try {
      const res = await fetch('/api/morphology/inflect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verb: verb.trim(), tenseOrMood: tense, dialect, negative, causative }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Çekim üretilemedi');
      setInflectResult(data);
    } catch (err: any) {
      setInflectError(err.message);
      setInflectResult(null);
    } finally {
      setInflectLoading(false);
    }
  };

  const handleAnalyze = async (targetWord?: string) => {
    const query = targetWord || word;
    if (!query.trim()) return;

    setLoading(true);
    setAnalyzeError('');
    try {
      const res = await fetch('/api/morphology/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word: query }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Analiz şu anda yapılamadı.');
      setResult(data);
    } catch (err: any) {
      setAnalyzeError(err?.message || 'Analiz sırasında bir hata oluştu. Lütfen tekrar deneyin.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const innerResult = result?.result ?? result;
  const morphemes = result?.morphemes?.length ? result.morphemes : (innerResult?.morphemes ?? []);
  const rootIndex = morphemes.findIndex((m: any) => m.type === 'root');
  const displayRoot =
    (rootIndex >= 0 ? morphemes[rootIndex].morpheme : null) ||
    innerResult?.root ||
    result?.root ||
    '-';
  const prefixCount =
    rootIndex >= 0
      ? rootIndex
      : (result?.prefixCount ?? innerResult?.prefixCount ?? 0);
  const suffixCount =
    rootIndex >= 0
      ? morphemes.slice(rootIndex + 1).filter((m: any) => m.type !== 'root').length
      : (result?.suffixCount ?? innerResult?.suffixCount ?? 0);
  const wordPos =
    result?.lemmaPos ||
    (innerResult?.source ? String(innerResult.source).toUpperCase() : 'NOUN/LEMMA');
  const confidence = result?.confidence ?? innerResult?.confidence ?? 0;
  const confidenceLevel: string = result?.confidenceLevel ?? innerResult?.confidenceLevel ?? 'UNVERIFIED';
  const isVerified: boolean = Boolean(result?.isVerified ?? innerResult?.isVerified ?? false);
  const detectedDialect: string = result?.detectedDialect ?? innerResult?.detectedDialect ?? 'UNDETERMINED';
  const evidence: Array<{ category: string; morpheme?: string; summaryTr: string; sourceRef: string }> =
    result?.evidence ?? innerResult?.evidence ?? [];
  const dictionaryEntry = result?.dictionaryEntry ?? innerResult?.dictionaryEntry;

  const CONFIDENCE_LABELS: Record<string, string> = {
    HIGH: 'Yüksek',
    MEDIUM: 'Orta',
    LOW: 'Düşük',
    UNVERIFIED: 'Doğrulanmamış',
  };
  const DIALECT_LABELS: Record<string, string> = {
    ADY: 'Adıgece (ADY)',
    KBD: 'Kabardeyce (KBD)',
    COMMON: 'Ortak (ADY/KBD)',
    UNDETERMINED: 'Belirsiz',
  };

  const formatMorpheme = (m: any, idx: number) => {
    if (m.type === 'root') return `[${m.morpheme}]`;
    if (rootIndex >= 0 && idx < rootIndex) return `${m.morpheme}-`;
    if (rootIndex >= 0 && idx > rootIndex) return `-${m.morpheme}`;
    return m.morpheme;
  };

  return (
    <SozlukWorkspaceShell
      activeTab="morphology"
      eyebrow="MORFOLOJİ & SENTAKS"
      title="Morfoloji ve Sentaks Analizi"
      description="Tekil sözcük morfolojisi, tamlama öbekleri ve cümle sentaks dizilimini (Özne-Nesne-Yüklem) ortak akıllı klavye ve Latin–Kiril dönüştürme ile otomatik çözümleyin."
      helpTitle="Morfoloji ve Sentaks Hakkında"
      helpDescription="Çözümleme kapsamı ve fiil çekim aracı"
      helpContent={
        <>
          <p>
            Tekil Çerkesçe sözcükleri, öbekleri ve cümleleri yazıp <strong>Çözümle</strong> düğmesine basarak kök/ek ve öbek yapısını inceleyebilirsiniz.
          </p>
          <p>
            <strong>Fiil Çekimi Üret</strong> aracı zaman/kip, lehçe, olumsuz ve ettirgen seçenekleriyle çekimli biçim üretir.
          </p>
          <p className="text-xs text-[var(--ds-text-muted)]">
            Not: M3 V2 morfem envanteri araştırma aşamasındadır; canlı entegrasyon bu sürümde kapalıdır (NO-GO).
          </p>
        </>
      }
    >
      {/* Unified Search Field (inline keyboard + ADY/KBD script bar) */}
      <UnifiedSearchField
        id="morphology-word-input"
        value={word}
        onChange={setWord}
        onSubmit={() => handleAnalyze()}
        placeholder="Kelime veya cümle girin (örn: сиунэ, цӀыхуныгъэ, тепӏэн, щӀалэм унэшхуэр ищӀащ)..."
        ariaLabel="Morfoloji analiz giriş kutusu"
        submitLabel="Çözümle"
        submitLoading={loading}
        submitLoadingLabel="Çözümleniyor..."
        dialect={scriptDialect}
        onDialectChange={setScriptDialect}
      />

      {analyzeError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
        >
          {analyzeError}
        </div>
      )}

      {/* Fiil Çekimi Üret — linguistic/InflectionHandler (üretici) */}
      <div className="w-full min-w-0 overflow-hidden bg-[var(--ds-surface)] border border-[var(--ds-border)] rounded-[var(--ds-radius-card)] p-4 sm:p-[var(--ds-pad-card)] shadow-sm space-y-[var(--ds-gap)]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-600" />
          <h3 className="text-sm font-bold text-[var(--ds-text)]">Fiil Çekimi Üret</h3>
        </div>
        <p className="text-xs text-[var(--ds-text-muted)]">
          Bir fiil yazın (mastar ya da gövde, örn: <span className="font-mono text-[var(--ds-text)]">кӀуэн</span>), zaman/kip ve lehçeyi seçin — çekimli biçimi üretilir.
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="inflect-verb" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Fiil</label>
            <div className="relative">
              <input
                ref={verbInputRef}
                id="inflect-verb"
                type="text"
                value={verb}
                onChange={(e) => setVerb(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleInflect();
                  if (e.key === 'Escape') setVerbKeyboardOpen(false);
                }}
                placeholder="örn: кӀуэн (gitmek)"
                className="w-full h-[var(--ds-h-search)] bg-[var(--ds-bg)] border border-[var(--ds-border)] rounded-lg px-3 pr-10 text-[var(--ds-text)] placeholder-slate-400 focus:outline-none focus:border-amber-500"
              />
              <RadixTooltip content={verbKeyboardOpen ? 'Fiil klavyesini kapat (Esc)' : 'Fiil klavyesini aç'}>
                <button
                  type="button"
                  onClick={() => setVerbKeyboardOpen((v) => !v)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && verbKeyboardOpen) {
                      e.preventDefault();
                      setVerbKeyboardOpen(false);
                    }
                  }}
                  aria-expanded={verbKeyboardOpen}
                  aria-controls="morphology-verb-smart-keyboard"
                  aria-label={verbKeyboardOpen ? 'Fiil klavyesini kapat' : 'Fiil klavyesini aç'}
                  className={`absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-lg border transition focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                    verbKeyboardOpen
                      ? 'border-amber-500 bg-amber-500 text-slate-950'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-amber-500'
                  }`}
                >
                  <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </RadixTooltip>
            </div>
          </div>
          <div>
            <label htmlFor="inflect-tense" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Zaman / Kip</label>
            <RadixSelect
              id="inflect-tense"
              value={tense}
              onValueChange={setTense}
              ariaLabel="Zaman veya kip seçimi"
              options={Object.entries(TENSE_LABELS).map(([val, label]) => ({ value: val, label }))}
            />
          </div>
          <div>
            <label htmlFor="inflect-dialect" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Lehçe</label>
            <RadixSelect
              id="inflect-dialect"
              value={dialect}
              onValueChange={(next) => {
                setDialect(next);
                setScriptDialect(next === 'adyghe' ? 'ADY' : 'KBD');
              }}
              ariaLabel="Fiil çekimi lehçe seçimi"
              options={[
                { value: 'kabardian', label: 'Kabardeyce (Doğu)' },
                { value: 'adyghe', label: 'Adıgece (Batı)' },
              ]}
            />
          </div>
          <RadixSwitch
            id="inflect-negative"
            checked={negative}
            onCheckedChange={setNegative}
            label="Olumsuz"
          />
          <RadixSwitch
            id="inflect-causative"
            checked={causative}
            onCheckedChange={setCausative}
            label="Ettirgen (yaptırmak)"
          />
          <button
            onClick={handleInflect}
            suppressHydrationWarning
            disabled={Boolean(inflectLoading || !verb.trim())}
            className="inline-flex h-[var(--ds-h-btn)] items-center justify-center bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-5 rounded-lg transition-all shadow-sm disabled:opacity-50"
          >
            {inflectLoading ? 'Üretiliyor...' : 'Çek'}
          </button>
        </div>

        <ScriptConverterBar
          value={verb}
          onConvert={setVerb}
          dialect={dialect === 'adyghe' ? 'ADY' : 'KBD'}
          onDialectChange={(d) => {
            setDialect(d === 'ADY' ? 'adyghe' : 'kabardian');
            setScriptDialect(d);
          }}
          compact
        />

        <SmartKeyboard
          open={verbKeyboardOpen}
          panelId="morphology-verb-smart-keyboard"
          inputRef={verbInputRef}
          sorgu={verb}
          setSorgu={setVerb}
          selectedLang="circassian"
          onClear={() => setVerb('')}
          onSubmit={handleInflect}
          submitLabel="Çek"
          showSubmit
        />

        {inflectError && (
          <div className="text-sm text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 rounded-lg px-3 py-2">{inflectError}</div>
        )}

        {inflectResult && (
          <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 space-y-2">
            <div className="text-2xl font-black text-slate-900 dark:text-white tracking-wide">{inflectResult.form}</div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {inflectResult.components?.map((c: string, i: number) => (
                <React.Fragment key={i}>
                  <span className="px-2 py-1 rounded-lg font-mono bg-amber-50 text-amber-800 border border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-500/40">{c}</span>
                  {i < inflectResult.components.length - 1 && <span className="text-slate-400 dark:text-slate-600 font-bold">+</span>}
                </React.Fragment>
              ))}
              <span className="text-slate-600 dark:text-slate-400 ml-2">
                {TENSE_LABELS[inflectResult.tenseOrMood] || inflectResult.tenseOrMood}
                {inflectResult.negative ? ' · olumsuz' : ''} · {inflectResult.dialect === 'adyghe' ? 'Adıgece' : 'Kabardeyce'}
              </span>
            </div>
            {inflectResult.causative && (
              <div className="text-sm text-emerald-700 dark:text-emerald-300 border-t border-slate-200 dark:border-slate-800 pt-2">
                Ettirgen biçim: <strong className="text-slate-900 dark:text-white">{inflectResult.causative.form}</strong>
                <span className="text-slate-500 text-xs ml-2">({inflectResult.causative.components?.join(' + ')})</span>
              </div>
            )}
          </div>
        )}
      </div>

      {result && (
        <div className="space-y-6">
          {/* A. ÇOKLU KELİME (ÖBEK / SENTAKS) ANALİZİ */}
          {result.isMultiWord ? (
            <div className="space-y-6">
              {result.syntax && (
                <SyntaxTree
                  sentence={result.syntax.sentence || result.word}
                  structurePattern={result.syntax.structurePattern}
                  tokens={result.syntax.tokens}
                />
              )}

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-600 dark:text-cyan-400" /> Cümle / Öbek Kelime Analiz Dizilimi
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {result.syntax?.tokens?.map((token: any, idx: number) => (
                    <div
                      key={idx}
                      className="bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-mono font-bold text-slate-500">#{idx + 1}</span>
                        <span className="bg-cyan-50 text-cyan-800 border border-cyan-200 dark:bg-cyan-500/10 dark:text-cyan-300 dark:border-cyan-500/30 text-[10px] font-bold px-2 py-0.5 rounded">
                          {token.role}
                        </span>
                      </div>
                      <div className="text-xl font-bold text-slate-900 dark:text-white">{token.word}</div>
                      <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">{token.roleTr}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800/80">
                        Kök: <b className="text-slate-900 dark:text-slate-200">{token.analysis?.root || '-'}</b>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : morphemes.length === 0 && displayRoot === '-' ? (
            <div
              role="status"
              className="rounded-2xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 p-5 text-sm text-amber-900 dark:text-amber-200"
            >
              <strong>&ldquo;{result.word}&rdquo;</strong> için doğrulanmış bir morfem veya kök ayrışımı bulunamadı. Yazımı, palochka karakterini (<code>Ӏ</code>) veya Kiril dönüşümünü kontrol edip tekrar deneyin.
            </div>
          ) : (
            /* B. TEK KELİME MORFOLOJİ ANALİZİ */
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-3 sm:flex sm:gap-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 sm:p-4 text-center sm:min-w-[110px] shadow-sm">
                  <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{prefixCount}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1">Önek Sayısı</div>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 sm:p-4 text-center sm:min-w-[140px] shadow-sm">
                  <div className="text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-400">{displayRoot}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1">Gerçek Kök Formu</div>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 sm:p-4 text-center sm:min-w-[110px] shadow-sm">
                  <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{suffixCount}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1">Sonek Sayısı</div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 tracking-wider uppercase">
                    ANALİZ EDİLEN KELİME
                  </span>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-wide">{result.word}</h2>

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium mr-2">MORFOLOJİ:</span>
                    {morphemes.map((m: any, idx: number) => {
                      const isPrefix = rootIndex >= 0 && idx < rootIndex;
                      return (
                        <React.Fragment key={idx}>
                          <span
                            title={m.glossTr || m.meaningTr || m.type}
                            className={`px-3 py-1.5 rounded-lg font-mono text-sm font-semibold shadow-sm inline-flex flex-col items-center ${
                              m.type === 'root'
                                ? 'bg-cyan-50 text-cyan-800 border border-cyan-300 dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-500/40'
                                : isPrefix
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-500/40'
                                : 'bg-amber-50 text-amber-800 border border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-500/40'
                            }`}
                          >
                            <span>{formatMorpheme(m, idx)}</span>
                            {(m.glossTr || m.type === 'root') && (
                              <span className="text-[10px] font-sans font-normal opacity-80 mt-0.5">
                                {m.type === 'root' ? 'Kök' : m.glossTr}
                              </span>
                            )}
                          </span>
                          {idx < morphemes.length - 1 && (
                            <span className="text-slate-400 dark:text-slate-600 font-bold">+</span>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>

                  {dictionaryEntry?.meaningTr && (
                    <div className="inline-flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/50 px-3 py-1.5 rounded-lg">
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Sözlük: <strong>{dictionaryEntry.meaningTr}</strong>
                      </span>
                    </div>
                  )}

                  {!isVerified && (
                    <div className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 px-3 py-2 rounded-lg">
                      Belirsiz veya kayıtsız biçim: Tahmini kök veya kanıtsız morfem üretilmedi.
                    </div>
                  )}

                  {evidence.length > 0 && (
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Kaynak Kanıtı ve Kural Dayanağı
                      </div>
                      <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                        {evidence.map((ev, i) => (
                          <li key={i} className="flex flex-wrap items-baseline gap-x-2">
                            <span>{ev.summaryTr}</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500">({ev.sourceRef})</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Gerçek Kök Formu</div>
                    <div className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{displayRoot}</div>
                    <div className="mt-2 inline-flex items-center rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                      {DIALECT_LABELS[detectedDialect] || detectedDialect}
                    </div>
                  </div>
                  <div className="flex justify-between items-end border-t border-slate-200 dark:border-slate-800 pt-3">
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Kelime Türü</div>
                      <div className="text-sm font-bold text-slate-800 dark:text-slate-200">{wordPos}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Güven Düzeyi</div>
                      <div
                        className={`text-sm font-bold ${
                          confidenceLevel === 'HIGH'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : confidenceLevel === 'MEDIUM'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {CONFIDENCE_LABELS[confidenceLevel] || confidenceLevel} (%{Math.round(confidence * 100)})
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </SozlukWorkspaceShell>
  );
}

