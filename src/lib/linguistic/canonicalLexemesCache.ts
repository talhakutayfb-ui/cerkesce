/**
 * @file src/lib/linguistic/canonicalLexemesCache.ts
 * @description Single mtimeMs-validated in-process cache for canonical linguistic JSON files
 * (lexemes.json, concepts.json, roots.json). Eliminates redundant ~70 MB reads/parses across
 * /api/search, /api/translation, /kavramlar, /lexeme/[id], and ConceptExplorerService.
 */

import crypto from 'node:crypto';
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

export interface CanonicalWordFamilyRecord {
  id: string;
  familyId?: string;
  rootForm?: string;
  root?: string;
  headword?: string;
  form?: string;
  title?: string;
  glossTr?: string;
  meaning?: string;
  translations?: { tr?: string; en?: string; ru?: string; ar?: string };
  rootId?: string;
  rootIds?: string[];
  etymologyType?: string;
  [key: string]: unknown;
}

export interface CanonicalRootRecord {
  id: string;
  rootId?: string;
  form?: string;
  rootForm?: string;
  headword?: string;
  root?: string;
  meaning?: string;
  gloss?: string;
  translations?: { tr?: string; en?: string; ru?: string; ar?: string };
  [key: string]: unknown;
}

const DEFAULT_LING_DIR = path.join(process.cwd(), 'public', 'data', 'linguistic');
const SAMPLE_CHUNK_BYTES = 4096;

let overrideLingDir: string | null = null;
let cacheEpoch = 0;

let cachedLexemes: CanonicalLexemeRecord[] | null = null;
let cachedLexemesSig = '';
let cachedById: Map<string, CanonicalLexemeRecord> | null = null;
let cachedByConcept: Map<string, CanonicalLexemeRecord[]> | null = null;
let cachedByWordFamily: Map<string, CanonicalLexemeRecord[]> | null = null;
let cachedByRootId: Map<string, CanonicalLexemeRecord[]> | null = null;

let cachedConcepts: Map<string, CanonicalConceptRecord> | null = null;
let cachedConceptsSig = '';

let cachedRootForms: Map<string, string> | null = null;
let cachedRootsSig = '';

let cachedWordFamilies: Map<string, CanonicalWordFamilyRecord> | null = null;
let cachedWordFamiliesSig = '';

let cachedRootsMap: Map<string, CanonicalRootRecord> | null = null;
let cachedRootsMapSig = '';

let cachedConceptTr: Record<string, unknown> | null = null;
let cachedConceptTrSig = '';

let lexemeLoadCount = 0;
let conceptsLoadCount = 0;
let rootsLoadCount = 0;

export function getCanonicalCacheStats(): {
  lexemeLoadCount: number;
  conceptsLoadCount: number;
  rootsLoadCount: number;
  epoch: number;
} {
  return { lexemeLoadCount, conceptsLoadCount, rootsLoadCount, epoch: cacheEpoch };
}

export function getCanonicalDataDir(): string {
  return overrideLingDir ?? DEFAULT_LING_DIR;
}

function getLexemesPath(): string {
  return path.join(getCanonicalDataDir(), 'lexemes.json');
}

function getConceptsPath(): string {
  return path.join(getCanonicalDataDir(), 'concepts.json');
}

function getRootsPath(): string {
  return path.join(getCanonicalDataDir(), 'roots.json');
}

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

/**
 * Collision-resistant content fingerprint combining stat metadata with a fast
 * 3-point byte sample (head + middle + tail, or full file when <= 12 KB).
 * Detects same-mtimeMs and same-size content edits in < 0.15 ms even on 73 MB JSON.
 */
export function getFileSignature(filePath: string): string {
  let stat: fs.Stats;
  try {
    stat = fs.statSync(filePath);
  } catch {
    return 'missing';
  }
  const size = stat.size;
  const hash = crypto.createHash('sha1');
  const fd = fs.openSync(filePath, 'r');
  try {
    if (size <= SAMPLE_CHUNK_BYTES * 3) {
      const buf = Buffer.allocUnsafe(size);
      if (size > 0) fs.readSync(fd, buf, 0, size, 0);
      hash.update(buf);
    } else {
      const buf = Buffer.allocUnsafe(SAMPLE_CHUNK_BYTES);
      fs.readSync(fd, buf, 0, SAMPLE_CHUNK_BYTES, 0);
      hash.update(buf);
      const midPos = Math.floor((size - SAMPLE_CHUNK_BYTES) / 2);
      fs.readSync(fd, buf, 0, SAMPLE_CHUNK_BYTES, midPos);
      hash.update(buf);
      fs.readSync(fd, buf, 0, SAMPLE_CHUNK_BYTES, size - SAMPLE_CHUNK_BYTES);
      hash.update(buf);
    }
  } finally {
    fs.closeSync(fd);
  }
  return `${size}:${stat.mtimeMs}:${stat.ctimeMs}:${stat.ino}:${hash.digest('hex').slice(0, 16)}`;
}

export function getCanonicalCacheVersion(): string {
  const lexSig = getFileSignature(getLexemesPath());
  const conceptsSig = getFileSignature(getConceptsPath());
  return `${cacheEpoch}|${lexSig}|${conceptsSig}`;
}

export function setCanonicalDataDirForTesting(dir: string | null): void {
  overrideLingDir = dir;
  clearCanonicalLexemesCache();
}

function ensureLexemesLoaded(): CanonicalLexemeRecord[] {
  const lexPath = getLexemesPath();
  const sig = getFileSignature(lexPath);
  if (cachedLexemes && sig === cachedLexemesSig && sig !== 'missing') {
    return cachedLexemes;
  }
  if (sig === 'missing') {
    cachedLexemes = [];
    cachedLexemesSig = 'missing';
    cachedById = new Map();
    cachedByConcept = new Map();
    cachedByWordFamily = new Map();
    cachedByRootId = new Map();
    return cachedLexemes;
  }

  const parsed = readJsonFile(lexPath);
  lexemeLoadCount += 1;
  const rawList: CanonicalLexemeRecord[] = Array.isArray(parsed)
    ? (parsed as CanonicalLexemeRecord[])
    : Array.isArray((parsed as { lexemes?: unknown[] })?.lexemes)
      ? ((parsed as { lexemes: CanonicalLexemeRecord[] }).lexemes)
      : [];

  cachedLexemes = rawList;
  cachedLexemesSig = sig;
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
  return getFileMtime(getLexemesPath());
}

export function getCanonicalLexemeById(id: string): CanonicalLexemeRecord | undefined {
  if (!id) return undefined;
  return ensureByIdMap().get(id);
}

export function getCanonicalLexemesByConcept(conceptId: string): CanonicalLexemeRecord[] {
  if (!conceptId) return [];
  return ensureByConceptMap().get(conceptId) ?? [];
}

export function getCanonicalLexemesByWordFamily(wordFamilyId: string): CanonicalLexemeRecord[] {
  if (!wordFamilyId) return [];
  return ensureMorphLookupMaps().byWordFamily.get(wordFamilyId) ?? [];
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
  const conceptsPath = getConceptsPath();
  const sig = getFileSignature(conceptsPath);
  if (cachedConcepts && sig === cachedConceptsSig && sig !== 'missing') {
    return cachedConcepts;
  }
  const map = new Map<string, CanonicalConceptRecord>();
  if (sig !== 'missing') {
    const parsed = readJsonFile(conceptsPath);
    conceptsLoadCount += 1;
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
  cachedConceptsSig = sig;
  return map;
}

export function getCanonicalRootFormMap(): Map<string, string> {
  const rootsPath = getRootsPath();
  const sig = getFileSignature(rootsPath);
  if (cachedRootForms && sig === cachedRootsSig && sig !== 'missing') {
    return cachedRootForms;
  }
  const map = new Map<string, string>();
  if (sig !== 'missing') {
    try {
      const parsed = readJsonFile(rootsPath);
      rootsLoadCount += 1;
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
  cachedRootsSig = sig;
  return map;
}

export function getCanonicalWordFamiliesMap(): Map<string, CanonicalWordFamilyRecord> {
  const wfPath = path.join(getCanonicalDataDir(), 'word_families.json');
  const sig = getFileSignature(wfPath);
  if (cachedWordFamilies && sig === cachedWordFamiliesSig && sig !== 'missing') {
    return cachedWordFamilies;
  }
  const map = new Map<string, CanonicalWordFamilyRecord>();
  if (sig !== 'missing') {
    try {
      const parsed = readJsonFile(wfPath);
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray((parsed as { wordFamilies?: unknown[] })?.wordFamilies)
          ? (parsed as { wordFamilies: unknown[] }).wordFamilies
          : Array.isArray((parsed as { families?: unknown[] })?.families)
            ? (parsed as { families: unknown[] }).families
            : [];
      for (const raw of list) {
        if (!raw || typeof raw !== 'object') continue;
        const f = raw as Record<string, unknown>;
        const id = typeof f.id === 'string' && f.id ? f.id : typeof f.familyId === 'string' ? f.familyId : '';
        if (!id) continue;
        const rec = { ...f, id } as CanonicalWordFamilyRecord;
        map.set(id, rec);
        if (typeof f.familyId === 'string' && f.familyId && f.familyId !== id && !map.has(f.familyId)) {
          map.set(f.familyId, rec);
        }
      }
    } catch {
      // Keep empty map on corrupt/missing word_families.json
    }
  }
  cachedWordFamilies = map;
  cachedWordFamiliesSig = sig;
  return map;
}

export function getCanonicalRootsMap(): Map<string, CanonicalRootRecord> {
  const rootsPath = getRootsPath();
  const sig = getFileSignature(rootsPath);
  if (cachedRootsMap && sig === cachedRootsMapSig && sig !== 'missing') {
    return cachedRootsMap;
  }
  const map = new Map<string, CanonicalRootRecord>();
  if (sig !== 'missing') {
    try {
      const parsed = readJsonFile(rootsPath);
      const arr = Array.isArray(parsed)
        ? parsed
        : Array.isArray((parsed as { roots?: unknown[] })?.roots)
          ? (parsed as { roots: unknown[] }).roots
          : [];
      for (const r of arr) {
        if (!r || typeof r !== 'object') continue;
        const rec = r as Record<string, unknown>;
        const rid = typeof rec.id === 'string' && rec.id ? rec.id : typeof rec.rootId === 'string' ? rec.rootId : '';
        if (!rid) continue;
        const entry = { ...rec, id: rid } as CanonicalRootRecord;
        map.set(rid, entry);
        if (typeof rec.rootId === 'string' && rec.rootId && rec.rootId !== rid && !map.has(rec.rootId)) {
          map.set(rec.rootId, entry);
        }
      }
    } catch {
      // Keep empty map on corrupt/missing roots.json
    }
  }
  cachedRootsMap = map;
  cachedRootsMapSig = sig;
  return map;
}

export function getCanonicalConceptTrMap(): Record<string, unknown> {
  const conceptTrPath = path.join(getCanonicalDataDir(), 'concept-tr.json');
  const sig = getFileSignature(conceptTrPath);
  if (cachedConceptTr && sig === cachedConceptTrSig && sig !== 'missing') {
    return cachedConceptTr;
  }
  let map: Record<string, unknown> = {};
  if (sig !== 'missing') {
    try {
      const parsed = readJsonFile(conceptTrPath);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        map = parsed as Record<string, unknown>;
      }
    } catch {
      // Keep empty map on corrupt/missing concept-tr.json
    }
  }
  cachedConceptTr = map;
  cachedConceptTrSig = sig;
  return map;
}

export function clearCanonicalLexemesCache(): void {
  cacheEpoch += 1;
  cachedLexemes = null;
  cachedLexemesSig = '';
  cachedById = null;
  cachedByConcept = null;
  cachedByWordFamily = null;
  cachedByRootId = null;
  cachedConcepts = null;
  cachedConceptsSig = '';
  cachedRootForms = null;
  cachedRootsSig = '';
  cachedWordFamilies = null;
  cachedWordFamiliesSig = '';
  cachedRootsMap = null;
  cachedRootsMapSig = '';
  cachedConceptTr = null;
  cachedConceptTrSig = '';
}
