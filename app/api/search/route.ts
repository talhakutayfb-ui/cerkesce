// app/api/search/route.ts - Concept-mediated multilingual cross-dialect search + legacy fallback API
import { NextRequest, NextResponse } from 'next/server';
import { normalizeLatinToKiril } from '@/lib/latinNormalize';
import { normalizePalochka } from '@/domain/utils/normalizePalochka';
import { normKey } from '@/lib/lexemeIndex';
import { loadDictionaryData } from '@/lib/dictionaryLoader';
import {
  getCanonicalConceptsMap,
  getCanonicalRootFormMap,
  type CanonicalLexemeRecord,
} from '@/lib/linguistic/canonicalLexemesCache';
import {
  collectCanonicalSourceLabels,
  extractStructuredSenses,
  resolveCanonicalLexemeSources,
  searchMultilingualCrossDialect,
  toLowerTr,
} from '@/lib/search/multilingualSearchEngine';
import type { ResolvedLexemeSource } from '@/lib/normalizers/lexemeProvenanceResolver';

export interface KaynakInfo {
  kelime: string;
  sözlük: string;
  anlam: string;
  author?: string;
  year?: string | number;
  dialect?: string;
  sourceFile?: string;
  sourceLanguage?: string;
  targetLanguage?: string;
}

interface IndexedLegacyEntry {
  key: string;
  headword: string;
  hwNorm: string;
  meaning: string;
  mTr: string;
  mEn: string;
  kaynak: KaynakInfo;
}

let cachedSourcesByHeadword: Map<string, KaynakInfo[]> | null = null;
let cachedLegacyEntries: IndexedLegacyEntry[] | null = null;

function isTurkishSource(k: KaynakInfo): boolean {
  const tl = String(k.targetLanguage || '').toLowerCase();
  const sf = String(k.sourceFile || '').toLowerCase();
  const sn = String(k.sözlük || '').toLowerCase();
  return tl === 'tr' || tl === 'tur' || sf.includes('-tur') || sf.includes('-tu') || sn.includes('türkçe');
}

function cleanMeaningSummary(raw: string): string {
  if (!raw) return '';
  let text = String(raw)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
  text = text.replace(/^(I+|1\)|1\.|[а-яА-ЯӀӏ\s/]+–)\s*/u, '').trim();
  if (text.length > 140) {
    const cut = text.split(/[;·•]/)[0].trim();
    text = cut.length > 140 ? cut.slice(0, 137) + '...' : cut;
  }
  return text;
}

function extractLegacyMeaning(item: any): string {
  const firstDef =
    Array.isArray(item.definitions) && item.definitions.length > 0
      ? item.definitions[0]?.meaning || item.definitions[0]?.tanim || item.definitions[0]?.text
      : '';
  const rawHtml = item.full_definition_in_html
    ? String(item.full_definition_in_html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
    : '';
  return String(
    item.anlam ?? item.translation ?? item.definition ?? item.meaning ?? firstDef ?? rawHtml ?? ''
  ).trim();
}

function getLegacySources() {
  if (cachedSourcesByHeadword && cachedLegacyEntries) {
    return { sourcesMap: cachedSourcesByHeadword, legacyList: cachedLegacyEntries };
  }
  const { entries } = loadDictionaryData();
  const sourcesMap = new Map<string, KaynakInfo[]>();
  const legacyList: IndexedLegacyEntry[] = [];
  const dedup = new Set<string>();

  for (const item of entries) {
    const headword = String(item.kelime || item.word || item.spelling || item.headword || '').trim();
    const meaning = extractLegacyMeaning(item);
    if (!headword || !meaning) continue;
    const hwNorm = normalizePalochka(headword).toLowerCase();
    const k = normKey(hwNorm);
    if (!k) continue;

    const kaynak: KaynakInfo = {
      kelime: headword,
      sözlük: String(item.dictionaryName || item.sourceFile || 'Sözlük'),
      anlam: meaning,
      author: item.author || undefined,
      year: item.year || undefined,
      dialect: item.dialect || undefined,
      sourceFile: item.sourceFile || undefined,
      sourceLanguage: item.sourceLanguage || undefined,
      targetLanguage: item.targetLanguage || undefined,
    };

    const sig = `${k}|${kaynak.sourceFile}|${kaynak.anlam.slice(0, 80)}`;
    if (dedup.has(sig)) continue;
    dedup.add(sig);

    const arr = sourcesMap.get(k);
    if (arr) arr.push(kaynak);
    else sourcesMap.set(k, [kaynak]);

    legacyList.push({
      key: k,
      headword,
      hwNorm,
      meaning,
      mTr: toLowerTr(meaning),
      mEn: meaning.toLowerCase(),
      kaynak,
    });
  }

  cachedSourcesByHeadword = sourcesMap;
  cachedLegacyEntries = legacyList;
  return { sourcesMap, legacyList };
}

function formatField(val: unknown): string {
  if (!val) return '';
  if (Array.isArray(val)) return val.filter(Boolean).join(', ');
  return String(val).trim();
}

function resolveDialect(lex: CanonicalLexemeRecord, kaynaklar: KaynakInfo[]): string {
  if (typeof lex.dialect === 'string' && lex.dialect.trim()) return lex.dialect.trim();
  const id = String(lex.id || '');
  if (id.includes('KBD')) return 'KBD';
  if (id.includes('ADY')) return 'ADY';
  if (kaynaklar[0]?.dialect) return kaynaklar[0].dialect;
  return 'COMMON';
}

function collectSourcesForLex(lex: CanonicalLexemeRecord, sourcesMap: Map<string, KaynakInfo[]>): KaynakInfo[] {
  // Match strictly against attested canonical headword/form — NEVER unverified synthetic dialectVariants
  const forms = new Set<string>();
  const addForm = (f: unknown) => {
    if (!f || typeof f !== 'string') return;
    const k = normKey(normalizePalochka(f).toLowerCase());
    if (k) forms.add(k);
  };
  addForm(lex.form);
  addForm(lex.headword);

  const collected: KaynakInfo[] = [];
  const seenSrc = new Set<string>();
  for (const fk of forms) {
    const list = sourcesMap.get(fk);
    if (!list) continue;
    for (const s of list) {
      const id = `${s.sourceFile}|${s.kelime}|${s.anlam.slice(0, 60)}`;
      if (seenSrc.has(id)) continue;
      seenSrc.add(id);
      collected.push(s);
    }
  }
  collected.sort((a, b) => (isTurkishSource(b) ? 1 : 0) - (isTurkishSource(a) ? 1 : 0));
  return collected;
}

function pickOptionalGloss(transVal: unknown, topVal: unknown): string {
  if (typeof transVal === 'string' || Array.isArray(transVal)) {
    return formatField(transVal);
  }
  return formatField(topVal);
}

function mapResolvedSourceToKaynak(
  src: ResolvedLexemeSource,
  form: string,
  glosses: { tr: string; en: string; ru: string; ar: string },
): KaynakInfo {
  const targetLang = (src.targetLanguage || '').toLowerCase();
  let anlam = '';
  if (targetLang === 'tr') anlam = glosses.tr;
  else if (targetLang === 'en') anlam = glosses.en;
  else if (targetLang === 'ru') anlam = glosses.ru;
  else if (targetLang === 'ar') anlam = glosses.ar;

  return {
    kelime: form,
    sözlük: src.title || src.rawLabel,
    anlam,
    author: src.author,
    year: src.year,
    dialect: src.dialectLabel,
    sourceFile: src.file,
    ...(src.sourceLanguage ? { sourceLanguage: src.sourceLanguage } : {}),
    ...(src.targetLanguage ? { targetLanguage: src.targetLanguage } : {}),
  };
}

export async function GET(request: NextRequest) {
  const start = Date.now();
  try {
    const { searchParams } = new URL(request.url);
    const rawQ = (searchParams.get('q') || '').trim();
    const rawMode = (searchParams.get('mode') || 'baslayan').toLowerCase();
    const mode: 'tam' | 'baslayan' | 'iceren' =
      rawMode === 'tam' || rawMode === 'iceren' ? rawMode : 'baslayan';
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get('limit') || '40', 10)));
    const suggestMode = searchParams.get('suggest') === '1';

    if (!rawQ) {
      return NextResponse.json({ success: true, results: [], conceptMatches: [], total: 0, ms: 0 });
    }

    const searchRes = searchMultilingualCrossDialect(rawQ, { mode, limit });

    // CLIENT-LIGHTWEIGHT-INDEX-001: minimal autocomplete projection over the exact same engine output
    if (suggestMode) {
      const seenSuggest = new Set<string>();
      const suggestResults: Record<string, unknown>[] = [];
      for (const lex of searchRes.lexemeMatches) {
        if (!lex || seenSuggest.has(lex.id) || suggestResults.length >= limit) continue;
        seenSuggest.add(lex.id);
        const translations = lex.translations || {};
        const trText = formatField(translations.tr ?? lex.tr ?? lex.meaning);
        const enText = formatField(translations.en ?? lex.en);
        const ruText = formatField(translations.ru ?? lex.ru);
        const matchMeta = searchRes.lexemeMatchMeta.get(lex.id);
        const dialect = resolveDialect(lex, []);
        const item: Record<string, unknown> = {
          id: lex.id,
          form: lex.form,
          dialect,
          ...(lex.conceptId ? { conceptId: lex.conceptId } : {}),
          ...(trText ? { tr: trText } : {}),
          ...(enText ? { en: enText } : {}),
          ...(ruText ? { ru: ruText } : {}),
          matchType: matchMeta?.matchType ?? 'concept_counterpart',
          confidence: matchMeta?.confidence ?? 'low',
        };
        suggestResults.push(item);
      }
      const compactConcepts = searchRes.conceptMatches.slice(0, 5).map((c) => ({
        conceptId: c.conceptId,
        labelTr: c.labelTr,
        labelEn: c.labelEn,
        labelRu: c.labelRu,
        uniqueLexemeCount: c.uniqueLexemeCount,
      }));
      return NextResponse.json({
        success: true,
        results: suggestResults,
        conceptMatches: compactConcepts,
        total: suggestResults.length,
        ms: Date.now() - start,
      });
    }

    const rootFormMap = getCanonicalRootFormMap();
    const conceptsMap = getCanonicalConceptsMap();

    const seen = new Set<string>();
    const seenForms = new Set<string>();
    const results: Record<string, unknown>[] = [];

    for (const lex of searchRes.lexemeMatches) {
      if (!lex || seen.has(lex.id) || results.length >= limit) continue;
      seen.add(lex.id);
      const fk = normKey(normalizePalochka(String(lex.form || '')).toLowerCase());
      if (fk) seenForms.add(fk);

      const sourceLabels = collectCanonicalSourceLabels(lex);
      const resolvedSources = resolveCanonicalLexemeSources(lex);
      const translations = { ...(lex.translations || {}) };
      let trText = formatField(translations.tr ?? lex.tr ?? lex.meaning);
      const enText = pickOptionalGloss(translations.en, lex.en);
      const ruText = pickOptionalGloss(translations.ru, lex.ru);
      const arText = pickOptionalGloss(translations.ar, lex.ar);

      let kaynaklar: KaynakInfo[] = resolvedSources.map((s) =>
        mapResolvedSourceToKaynak(s, lex.form, {
          tr: trText,
          en: enText,
          ru: ruText,
          ar: arText,
        }),
      );

      // Load legacy dictionary index lazily ONLY if canonical record lacks glosses and resolved sources
      if (!trText && !enText && !ruText && kaynaklar.length === 0) {
        const { sourcesMap } = getLegacySources();
        kaynaklar = collectSourcesForLex(lex, sourcesMap);
        const trSrc = kaynaklar.find(isTurkishSource);
        if (trSrc) {
          const cleanedTr = cleanMeaningSummary(trSrc.anlam);
          if (cleanedTr) {
            trText = cleanedTr;
            translations.tr = [cleanedTr];
          }
        }
      }

      const resolvedDialect = resolveDialect(lex, kaynaklar);
      const senses = extractStructuredSenses(lex);
      const matchMeta = searchRes.lexemeMatchMeta.get(lex.id);

      const item: Record<string, unknown> = {
        id: lex.id,
        form: lex.form,
        ipa: lex.ipa ?? null,
        ...(lex.ipaSource ? { ipaSource: lex.ipaSource } : {}),
        partOfSpeech: lex.partOfSpeech ?? lex.pos ?? null,
        dialect: resolvedDialect,
        lehce: resolvedDialect,
        translations,
        kaynaklar,
        ...(sourceLabels.length > 0 ? { sources: sourceLabels } : {}),
        resolvedSources,
        matchType: matchMeta?.matchType ?? 'concept_counterpart',
        confidence: matchMeta?.confidence ?? 'low',
        matchedSense: matchMeta?.matchedSense ?? null,
        provenance: matchMeta?.provenance ?? 'direct',
      };

      if (trText) item.tr = trText;
      if (enText) item.en = enText;
      if (ruText) item.ru = ruText;
      if (arText) item.ar = arText;
      if (senses.length > 0) item.senses = senses;
      if (lex.literalMeaning) item.literalMeaning = String(lex.literalMeaning);
      if (lex.rootIds?.length) {
        item.rootIds = lex.rootIds;
        const rf = rootFormMap.get(String(lex.rootIds[0]));
        if (rf) item.rootForm = rf;
      }
      if (lex.wordFamilyId) item.wordFamilyId = lex.wordFamilyId;
      if (lex.etymologyType) item.etymologyType = lex.etymologyType;
      if (lex.conceptId) {
        item.conceptId = lex.conceptId;
        const cRec = conceptsMap.get(String(lex.conceptId).trim().toUpperCase()) || conceptsMap.get(String(lex.conceptId));
        if (cRec?.tr) item.conceptLabelTr = String(cRec.tr);
      }
      if (Array.isArray(lex.examples) && lex.examples.length > 0) {
        item.examples = lex.examples;
      }
      if (lex.derivation && typeof lex.derivation === 'object') {
        item.derivation = lex.derivation;
      }
      if (lex.dialectVariants) item.dialectVariants = lex.dialectVariants;

      results.push(item);
    }

    // Only load the 34 raw legacy dictionaries on genuine canonical misses (0 canonical hits)
    if (results.length === 0) {
      const hasCyrillic = /[\u0400-\u04FF]/.test(rawQ);
      const q = hasCyrillic
        ? normalizePalochka(rawQ).toLowerCase()
        : normalizePalochka(normalizeLatinToKiril(rawQ)).toLowerCase();
      const qAlt = q.includes('е') ? q.replace(/е/g, 'э') : q.includes('э') ? q.replace(/э/g, 'е') : null;
      const rawLower = toLowerTr(rawQ);
      const rawEnLower = rawQ.toLowerCase();
      const allowContains = mode === 'iceren' || rawLower.length >= 3;
      const allowCircContains = mode === 'iceren' && q.length >= 2;

      const { legacyList } = getLegacySources();
      const groupedLegacy = new Map<string, { headword: string; kaynaklar: KaynakInfo[] }>();
      for (const leg of legacyList) {
        if (seenForms.has(leg.key)) continue;

        const isCircMatch =
          leg.hwNorm === q || (qAlt && leg.hwNorm === qAlt) ||
          (mode !== 'tam' && (leg.hwNorm.startsWith(q) || (qAlt && leg.hwNorm.startsWith(qAlt)) || (allowCircContains && leg.hwNorm.includes(q))));

        const isMeaningMatch =
          leg.mTr === rawLower || leg.mEn === rawEnLower ||
          (mode !== 'tam' && (leg.mTr.startsWith(rawLower) || leg.mEn.startsWith(rawEnLower) || (allowContains && (leg.mTr.includes(rawLower) || leg.mEn.includes(rawEnLower)))));

        if (!isCircMatch && !isMeaningMatch) continue;

        const grp = groupedLegacy.get(leg.key);
        if (grp) grp.kaynaklar.push(leg.kaynak);
        else groupedLegacy.set(leg.key, { headword: leg.headword, kaynaklar: [leg.kaynak] });
      }

      for (const [k, grp] of groupedLegacy.entries()) {
        if (results.length >= limit) break;
        seenForms.add(k);
        grp.kaynaklar.sort((a, b) => (isTurkishSource(b) ? 1 : 0) - (isTurkishSource(a) ? 1 : 0));
        const first = grp.kaynaklar[0];
        const d = first?.dialect || 'COMMON';
        const trSrc = grp.kaynaklar.find(isTurkishSource);
        const trSummary = trSrc ? cleanMeaningSummary(trSrc.anlam) : '';
        results.push({
          id: `DICT-${k}`,
          form: grp.headword,
          tr: trSummary || undefined,
          anlam: trSummary || first?.anlam || '',
          dialect: d,
          lehce: d,
          kaynaklar: grp.kaynaklar,
          matchType: 'legacy_fallback',
          confidence: 'low',
          matchedSense: null,
          provenance: 'legacy_dictionary',
        });
      }
    }

    const ms = Date.now() - start;
    if (ms > 500) console.warn(`[search] YAVAS: ${rawQ} ${ms}ms`);
    return NextResponse.json({
      success: true,
      results,
      conceptMatches: searchRes.conceptMatches,
      total: results.length,
      ms,
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    console.error('[search] Hata:', e);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
