/**
 * @file src/lib/linguistic/canonicalLexemesCache.ts
 * @description Single mtimeMs-validated in-process cache for canonical linguistic JSON files
 * (lexemes.json, concepts.json, roots.json). Eliminates redundant ~70 MB reads/parses across
 * /api/search, /api/translation, /kavramlar, /lexeme/[id], and ConceptExplorerService.
 */

import fs from 'node:fs';
import path from 'node:path';

export interface CanonicalSenseRecord {
  tr?: string;
  en?: string;
  ru?: string;
  ar?: string;
  gloss?: string;
  lang?: string;
  conceptId?: string;
  conceptIds?: string[];
  translations?: { tr?: string; en?: string; ru?: string; ar?: string };
}

export interface CanonicalLexemeRecord {
  id: string;
  legacyIds?: string[];
  form: string;
  headword?: string;
  status?: string;
  isLemma?: boolean;
  dialect?: string;
  pos?: string;
  partOfSpeech?: string;
  ipa?: string;
  ipaSource?: string;
  concept?: string;
  conceptId?: string;
  rootId?: string;
  rootIds?: string[];
  wordFamilyId?: string;
  etymologyType?: string;
  donorLanguage?: string;
  meaning?: string;
  literalMeaning?: string;
  tr?: string | string[];
  en?: string | string[];
  ru?: string | string[];
  ar?: string | string[];
  translations?: {
    tr?: string | string[];
    en?: string | string[];
    ru?: string | string[];
    ar?: string | string[];
  };
  senses?: CanonicalSenseRecord[];
  dialectVariants?: { adyghe?: string; kabardian?: string; adygheAlt?: string[] };
  crossDialectEquivalents?: { adyghe?: string[]; kabardian?: string[] };
  sources?: unknown[];
  dictionaryEvidence?: { sourceCount?: number; sources?: unknown[]; meanings?: Record<string, unknown> };
  synonyms?: unknown[];
  examples?: unknown[];
  explanations?: unknown[];
  relatedConcepts?: unknown[];
  uncertain_reason?: string;
  [key: string]: unknown;
}

export interface CanonicalConceptRecord {
  id: string;
  tr?: string;
  en?: string;
  ru?: string;
  ar?: string;
  status?: string;
  [key: string]: unknown;
}

const LING_DIR = path.join(process.cwd(), 'public', 'data', 'linguistic');
const LEXEMES_PATH = path.join(LING_DIR, 'lexemes.json');
const CONCEPTS_PATH = path.join(LING_DIR, 'concepts.json');
const ROOTS_PATH = path.join(LING_DIR, 'roots.json');

let cachedLexemes: CanonicalLexemeRecord[] | null = null;
let cachedLexemesMtime = 0;
let cachedById: Map<string, CanonicalLexemeRecord> | null = null;
let cachedByConcept: Map<string, CanonicalLexemeRecord[]> | null = null;
let cachedByWordFamily: Map<string, CanonicalLexemeRecord[]> | null = null;
let cachedByRootId: Map<string, CanonicalLexemeRecord[]> | null = null;

let cachedConcepts: Map<string, CanonicalConceptRecord> | null = null;
let cachedConceptsMtime = 0;

let cachedRootForms: Map<string, string> | null = null;
let cachedRootsMtime = 0;

function readJsonFile(filePath: string): unknown {
  const raw = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '');
  return JSON.parse(raw);
}

function getFileMtime(filePath: string): number {
  try {
    return fs.statSync(filePath).mtimeMs;
  } catch {
    return 0;
  }
}

function ensureLexemesLoaded(): CanonicalLexemeRecord[] {
  const mtime = getFileMtime(LEXEMES_PATH);
  if (cachedLexemes && mtime === cachedLexemesMtime && mtime > 0) {
    return cachedLexemes;
  }
  if (mtime === 0) {
    cachedLexemes = [];
    cachedLexemesMtime = 0;
    cachedById = new Map();
    cachedByConcept = new Map();
    cachedByWordFamily = new Map();
    cachedByRootId = new Map();
    return cachedLexemes;
  }

  const parsed = readJsonFile(LEXEMES_PATH);
  const rawList: CanonicalLexemeRecord[] = Array.isArray(parsed)
    ? (parsed as CanonicalLexemeRecord[])
    : Array.isArray((parsed as { lexemes?: unknown[] })?.lexemes)
      ? ((parsed as { lexemes: CanonicalLexemeRecord[] }).lexemes)
      : [];

  cachedLexemes = rawList;
  cachedLexemesMtime = mtime;
  cachedById = null;
  cachedByConcept = null;
  cachedByWordFamily = null;
  cachedByRootId = null;
  return cachedLexemes;
}

function ensureByIdMap(): Map<string, CanonicalLexemeRecord> {
  const list = ensureLexemesLoaded();
  if (cachedById) return cachedById;
  const map = new Map<string, CanonicalLexemeRecord>();
  for (const lx of list) {
    if (!lx || typeof lx.id !== 'string') continue;
    map.set(lx.id, lx);
    if (Array.isArray(lx.legacyIds)) {
      for (const leg of lx.legacyIds) {
        if (typeof leg === 'string' && leg && !map.has(leg)) {
          map.set(leg, lx);
        }
      }
    }
  }
  cachedById = map;
  return map;
}

function ensureByConceptMap(): Map<string, CanonicalLexemeRecord[]> {
  const list = ensureLexemesLoaded();
  if (cachedByConcept) return cachedByConcept;
  const map = new Map<string, CanonicalLexemeRecord[]>();
  for (const lx of list) {
    const cid = typeof lx?.conceptId === 'string' ? lx.conceptId.trim() : '';
    if (!cid) continue;
    const bucket = map.get(cid);
    if (bucket) bucket.push(lx);
    else map.set(cid, [lx]);
  }
  cachedByConcept = map;
  return map;
}

function ensureMorphLookupMaps(): {
  byWordFamily: Map<string, CanonicalLexemeRecord[]>;
  byRootId: Map<string, CanonicalLexemeRecord[]>;
} {
  const list = ensureLexemesLoaded();
  if (cachedByWordFamily && cachedByRootId) {
    return { byWordFamily: cachedByWordFamily, byRootId: cachedByRootId };
  }
  const byWf = new Map<string, CanonicalLexemeRecord[]>();
  const byRoot = new Map<string, CanonicalLexemeRecord[]>();
  for (const lx of list) {
    if (!lx || lx.status === 'uncertain' || !lx.form) continue;
    if (typeof lx.wordFamilyId === 'string' && lx.wordFamilyId) {
      const arr = byWf.get(lx.wordFamilyId);
      if (arr) arr.push(lx);
      else byWf.set(lx.wordFamilyId, [lx]);
    }
    if (Array.isArray(lx.rootIds)) {
      for (const rid of lx.rootIds) {
        if (typeof rid !== 'string' || !rid) continue;
        const arr = byRoot.get(rid);
        if (arr) arr.push(lx);
        else byRoot.set(rid, [lx]);
      }
    }
  }
  cachedByWordFamily = byWf;
  cachedByRootId = byRoot;
  return { byWordFamily: byWf, byRootId: byRoot };
}

export function getCanonicalLexemes(): CanonicalLexemeRecord[] {
  return ensureLexemesLoaded();
}

export function getCanonicalLexemesMtime(): number {
  return getFileMtime(LEXEMES_PATH);
}

export function getCanonicalLexemeById(id: string): CanonicalLexemeRecord | undefined {
  if (!id) return undefined;
  return ensureByIdMap().get(id);
}

export function getCanonicalLexemesByConcept(conceptId: string): CanonicalLexemeRecord[] {
  if (!conceptId) return [];
  return ensureByConceptMap().get(conceptId) ?? [];
}

export function getCanonicalRelatedLexemes(
  lex: Pick<CanonicalLexemeRecord, 'id' | 'wordFamilyId' | 'rootIds'>,
  limit = 10,
): CanonicalLexemeRecord[] {
  const { byWordFamily, byRootId } = ensureMorphLookupMaps();
  const seen = new Set<string>([lex.id]);
  const out: CanonicalLexemeRecord[] = [];

  if (lex.wordFamilyId) {
    for (const item of byWordFamily.get(lex.wordFamilyId) ?? []) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      out.push(item);
      if (out.length >= limit) return out;
    }
  }
  if (Array.isArray(lex.rootIds)) {
    for (const rid of lex.rootIds) {
      for (const item of byRootId.get(rid) ?? []) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        out.push(item);
        if (out.length >= limit) return out;
      }
    }
  }
  return out;
}

export function getCanonicalConceptsMap(): Map<string, CanonicalConceptRecord> {
  const mtime = getFileMtime(CONCEPTS_PATH);
  if (cachedConcepts && mtime === cachedConceptsMtime && mtime > 0) {
    return cachedConcepts;
  }
  const map = new Map<string, CanonicalConceptRecord>();
  if (mtime > 0) {
    const parsed = readJsonFile(CONCEPTS_PATH);
    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray((parsed as { concepts?: unknown[] })?.concepts)
        ? (parsed as { concepts: unknown[] }).concepts
        : [];
    for (const raw of list) {
      if (!raw || typeof raw !== 'object') continue;
      const c = raw as Record<string, unknown>;
      const id = typeof c.id === 'string' ? c.id : typeof c.conceptId === 'string' ? c.conceptId : '';
      if (!id) continue;
      map.set(id, { ...c, id } as CanonicalConceptRecord);
    }
  }
  cachedConcepts = map;
  cachedConceptsMtime = mtime;
  return map;
}

export function getCanonicalRootFormMap(): Map<string, string> {
  const mtime = getFileMtime(ROOTS_PATH);
  if (cachedRootForms && mtime === cachedRootsMtime && mtime > 0) {
    return cachedRootForms;
  }
  const map = new Map<string, string>();
  if (mtime > 0) {
    try {
      const parsed = readJsonFile(ROOTS_PATH);
      const arr = Array.isArray(parsed)
        ? parsed
        : Array.isArray((parsed as { roots?: unknown[] })?.roots)
          ? (parsed as { roots: unknown[] }).roots
          : [];
      for (const r of arr) {
        if (!r || typeof r !== 'object') continue;
        const rec = r as Record<string, unknown>;
        const rid = rec.id || rec.rootId;
        const rform = rec.form || rec.rootForm || rec.headword || rec.root;
        if (rid && rform) map.set(String(rid), String(rform));
      }
    } catch {
      // Keep empty map on corrupt/missing roots.json
    }
  }
  cachedRootForms = map;
  cachedRootsMtime = mtime;
  return map;
}

export function clearCanonicalLexemesCache(): void {
  cachedLexemes = null;
  cachedLexemesMtime = 0;
  cachedById = null;
  cachedByConcept = null;
  cachedByWordFamily = null;
  cachedByRootId = null;
  cachedConcepts = null;
  cachedConceptsMtime = 0;
  cachedRootForms = null;
  cachedRootsMtime = 0;
}
