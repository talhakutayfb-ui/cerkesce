// app/api/search/route.ts - Lexeme + 35 Klasik Sözlük Birleşik Çok Dilli Arama API'si
import { NextRequest, NextResponse } from 'next/server';
import { normalizeLatinToKiril } from '@/lib/latinNormalize';
import fs from 'fs';
import path from 'path';
import { normalizePalochka } from '@/domain/utils/normalizePalochka';
import { buildLexemeIndex, normKey } from '@/lib/lexemeIndex';
import { loadDictionaryData } from '@/lib/dictionaryLoader';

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

let cachedIndex: Map<string, any> | null = null;
let cachedList: any[] = [];
let cachedSourcesByHeadword: Map<string, KaynakInfo[]> | null = null;
let cachedLegacyEntries: { key: string; headword: string; meaning: string; kaynak: KaynakInfo }[] | null = null;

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
  const legacyList: { key: string; headword: string; meaning: string; kaynak: KaynakInfo }[] = [];
  const dedup = new Set<string>();

  for (const item of entries) {
    const headword = String(item.kelime || item.word || item.spelling || item.headword || '').trim();
    const meaning = extractLegacyMeaning(item);
    if (!headword || !meaning) continue;
    const k = normKey(normalizePalochka(headword).toLowerCase());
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

    legacyList.push({ key: k, headword, meaning, kaynak });
  }

  cachedSourcesByHeadword = sourcesMap;
  cachedLegacyEntries = legacyList;
  return { sourcesMap, legacyList };
}

function getIndex() {
  if (cachedIndex) return { index: cachedIndex, list: cachedList };
  const p = path.join(process.cwd(), 'public', 'data', 'linguistic', 'lexemes.json');
  const raw = JSON.parse(fs.readFileSync(p, 'utf-8'));
  const list = (Array.isArray(raw) ? raw : raw.lexemes ?? []).filter((l: any) => l?.status !== 'uncertain');
  const index = buildLexemeIndex(list);
  cachedIndex = index;
  cachedList = list;
  return { index, list };
}

function toStringList(val: any): string[] {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val.flatMap((v) => String(v || '').split(/[;,/]+/)).map((s) => s.trim()).filter(Boolean);
  }
  return String(val).split(/[;,/]+/).map((s) => s.trim()).filter(Boolean);
}

function formatField(val: any): string {
  if (!val) return '';
  if (Array.isArray(val)) return val.filter(Boolean).join(', ');
  return String(val).trim();
}

function resolveDialect(lex: any, kaynaklar: KaynakInfo[]): string {
  if (typeof lex.dialect === 'string' && lex.dialect.trim()) return lex.dialect.trim();
  const id = String(lex.id || '');
  if (id.includes('KBD')) return 'KBD';
  if (id.includes('ADY')) return 'ADY';
  if (kaynaklar[0]?.dialect) return kaynaklar[0].dialect;
  if (lex.dialectVariants?.kabardian && !lex.dialectVariants?.adyghe) return 'KBD';
  if (lex.dialectVariants?.adyghe && !lex.dialectVariants?.kabardian) return 'ADY';
  return 'COMMON';
}

function collectSourcesForLex(lex: any, sourcesMap: Map<string, KaynakInfo[]>): KaynakInfo[] {
  const forms = new Set<string>();
  const addForm = (f: any) => {
    if (!f || typeof f !== 'string') return;
    const k = normKey(normalizePalochka(f).toLowerCase());
    if (k) forms.add(k);
  };
  addForm(lex.form);
  addForm(lex.headword);
  addForm(lex.dialectVariants?.adyghe);
  addForm(lex.dialectVariants?.kabardian);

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
let cachedRootFormMap: Map<string, string> | null = null;
function getRootFormMap(): Map<string, string> {
  if (cachedRootFormMap) return cachedRootFormMap;
  const map = new Map<string, string>();
  try {
    const rootsPath = path.join(process.cwd(), 'public', 'data', 'linguistic', 'roots.json');
    if (fs.existsSync(rootsPath)) {
      const raw = JSON.parse(fs.readFileSync(rootsPath, 'utf-8'));
      const arr = Array.isArray(raw) ? raw : raw?.roots ?? [];
      for (const r of arr) {
        const rid = r?.id || r?.rootId;
        const rform = r?.form || r?.rootForm || r?.headword || r?.root;
        if (rid && rform) map.set(String(rid), String(rform));
      }
    }
  } catch (e) { console.error('roots.json okunamadi:', e); }
  cachedRootFormMap = map;
  return map;
}

export async function GET(request: NextRequest) {
  const start = Date.now();
  try {
    const { searchParams } = new URL(request.url);
    const rawQ = (searchParams.get('q') || '').trim();
    const mode = (searchParams.get('mode') || 'baslayan').toLowerCase();
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get('limit') || '40', 10)));

    if (!rawQ) return NextResponse.json({ success: true, results: [], total: 0, ms: 0 });

    const hasCyrillic = /[\u0400-\u04FF]/.test(rawQ);
     const q = hasCyrillic
       ? normalizePalochka(rawQ).toLowerCase()
       : normalizePalochka(normalizeLatinToKiril(rawQ)).toLowerCase();
    const qAlt = q.includes('е') ? q.replace(/е/g, 'э') : q.includes('э') ? q.replace(/э/g, 'е') : null;
    const qNoPal = qAlt ? qAlt.replace(/Ӏ(?!.*Ӏ)/, '') : q.includes('Ӏ') ? q.replace(/Ӏ(?!.*Ӏ)/, '') : null;

    const rawLower = rawQ.toLocaleLowerCase('tr-TR');
    const rawEnLower = rawQ.toLowerCase();

    const { index, list } = getIndex();
    const { sourcesMap, legacyList } = getLegacySources();

    const exact = index.get(normKey(q));
    const exactAlt = qAlt ? index.get(normKey(qAlt)) : null;
    const exactNoPal = qNoPal ? index.get(normKey(qNoPal)) : null;

    const circassianStarts: any[] = [];
    const circassianContains: any[] = [];
    const translationExact: any[] = [];
    const translationStarts: any[] = [];
    const translationContains: any[] = [];

    for (const lex of list) {
      const form = normalizePalochka(String(lex.form || lex.headword || '')).toLowerCase();

      if (form && mode !== 'tam') {
        if (form.startsWith(q) && form !== q) circassianStarts.push(lex);
        else if (qAlt && form.startsWith(qAlt) && form !== qAlt) circassianStarts.push(lex);
        else if (qNoPal && form.startsWith(qNoPal) && form !== qNoPal) circassianStarts.push(lex);
        else if (mode === 'iceren' && q.length >= 2 && form.includes(q)) circassianContains.push(lex);
      }

      const trChunks = toStringList(lex.translations?.tr);
      const otherChunks = [
        ...toStringList(lex.translations?.en),
        ...toStringList(lex.translations?.ru),
        ...toStringList(lex.translations?.ar),
        ...toStringList(lex.literalMeaning),
      ];

      let matchedRank = 0;
      for (const chunk of trChunks) {
        const c = chunk.toLocaleLowerCase('tr-TR');
        if (c === rawLower) matchedRank = Math.max(matchedRank, 3);
        else if (mode !== 'tam' && (c.startsWith(rawLower) || c.split(/\s+/).some((w) => w.startsWith(rawLower)))) matchedRank = Math.max(matchedRank, 2);
        else if (mode !== 'tam' && c.includes(rawLower)) matchedRank = Math.max(matchedRank, 1);
      }
      for (const chunk of otherChunks) {
        const c = chunk.toLowerCase();
        if (c === rawEnLower) matchedRank = Math.max(matchedRank, 3);
        else if (mode !== 'tam' && (c.startsWith(rawEnLower) || c.split(/\s+/).some((w) => w.startsWith(rawEnLower)))) matchedRank = Math.max(matchedRank, 2);
        else if (mode !== 'tam' && c.includes(rawEnLower)) matchedRank = Math.max(matchedRank, 1);
      }

      if (matchedRank === 3) translationExact.push(lex);
      else if (matchedRank === 2) translationStarts.push(lex);
      else if (matchedRank === 1 && (mode === 'iceren' || rawLower.length >= 3)) translationContains.push(lex);
    }

    const seen = new Set<string>();
    const seenForms = new Set<string>();
    const results: any[] = [];

    const pushLex = (lex: any) => {
      if (!lex || seen.has(lex.id) || results.length >= limit) return;
      seen.add(lex.id);
      const fk = normKey(normalizePalochka(String(lex.form || '')).toLowerCase());
      if (fk) seenForms.add(fk);

      const kaynaklar = collectSourcesForLex(lex, sourcesMap);
      const resolvedDialect = resolveDialect(lex, kaynaklar);

      const translations = { ...(lex.translations || {}) };
      let trText = formatField(translations.tr);
      if (!trText) {
        const trSrc = kaynaklar.find(isTurkishSource);
        if (trSrc) {
          const cleanedTr = cleanMeaningSummary(trSrc.anlam);
          if (cleanedTr) {
            trText = cleanedTr;
            translations.tr = [cleanedTr];
          }
        }
      }

      const item: any = {
        id: lex.id,
        form: lex.form,
        ipa: lex.ipa ?? null,
        partOfSpeech: lex.partOfSpeech ?? null,
        dialect: resolvedDialect,
        lehce: resolvedDialect,
        translations,
        kaynaklar,
      };

      if (trText) item.tr = trText;
      const enText = formatField(translations.en);
      if (enText) item.en = enText;
      const ruText = formatField(translations.ru);
      if (ruText) item.ru = ruText;
      const arText = formatField(translations.ar);
      if (arText) item.ar = arText;
      if (lex.literalMeaning) item.literalMeaning = String(lex.literalMeaning);
      if (lex.rootIds?.length) {
          item.rootIds = lex.rootIds;
          const rf = getRootFormMap().get(String(lex.rootIds[0]));
          if (rf) item.rootForm = rf;
        }
      if (lex.wordFamilyId) item.wordFamilyId = lex.wordFamilyId;
       if (lex.etymologyType) item.etymologyType = lex.etymologyType;
      if (lex.conceptId) item.conceptId = lex.conceptId;
      if (lex.dialectVariants) item.dialectVariants = lex.dialectVariants;

      results.push(item);
    };

    const rankTranslationMatch = (a: any, b: any) => {
      const aLemma = a.isLemma ? 1 : 0;
      const bLemma = b.isLemma ? 1 : 0;
      if (bLemma !== aLemma) return bLemma - aLemma;
      const lenDiff = String(a.form || '').length - String(b.form || '').length;
      if (lenDiff !== 0) return lenDiff;
      return String(a.id || '').localeCompare(String(b.id || ''));
    };

    translationExact.sort(rankTranslationMatch);
    translationStarts.sort(rankTranslationMatch);
    translationContains.sort(rankTranslationMatch);

    if (exact) pushLex(exact);
    if (exactAlt) pushLex(exactAlt);
    if (exactNoPal) pushLex(exactNoPal);
    for (const lex of translationExact) pushLex(lex);
    for (const lex of circassianStarts) pushLex(lex);
    for (const lex of translationStarts) pushLex(lex);
    for (const lex of circassianContains) pushLex(lex);
    for (const lex of translationContains) pushLex(lex);

    if (results.length < limit) {
      const groupedLegacy = new Map<string, { headword: string; kaynaklar: KaynakInfo[] }>();
      for (const leg of legacyList) {
        if (seenForms.has(leg.key)) continue;
        const hwNorm = normalizePalochka(leg.headword).toLowerCase();
        const mTr = leg.meaning.toLocaleLowerCase('tr-TR');
        const mEn = leg.meaning.toLowerCase();

        const isCircMatch =
          hwNorm === q || (qAlt && hwNorm === qAlt) ||
          (mode !== 'tam' && (hwNorm.startsWith(q) || (qAlt && hwNorm.startsWith(qAlt)) || (mode === 'iceren' && q.length >= 2 && hwNorm.includes(q))));

        const isMeaningMatch =
          mTr === rawLower || mEn === rawEnLower ||
          (mode !== 'tam' && (mTr.startsWith(rawLower) || mEn.startsWith(rawEnLower) || ((mode === 'iceren' || rawLower.length >= 3) && (mTr.includes(rawLower) || mEn.includes(rawEnLower)))));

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
        });
      }
    }

    const ms = Date.now() - start;
    if (ms > 500) console.warn(`[search] YAVAS: ${rawQ} ${ms}ms`);
    return NextResponse.json({ success: true, results, total: results.length, ms });
  } catch (e: any) {
    console.error('[search] Hata:', e);
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
