/**
 * @file src/lib/governance/canonicalIntegrityGuard.ts
 * @description TASK-CANONICAL-INTEGRITY-GUARD-046
 * Pure, STRICT READ-ONLY canonical invariant validator and change-impact classifier.
 * Never mutates files or canonical JSON; evaluates all 10 linguistic/morphological/provenance
 * invariants and classifies git-diff changes into SAFE / REVIEW / BLOCK.
 */

import fs from 'node:fs';
import path from 'node:path';
import { resolveLexemeSources } from '../normalizers/lexemeProvenanceResolver';

export type GuardVerdict = 'SAFE' | 'REVIEW' | 'BLOCK';

export interface IntegrityViolation {
  code: string;
  severity: 'BLOCK' | 'REVIEW';
  lexemeId?: string;
  field?: string;
  message: string;
}

export interface LexemeChangeRecord {
  id: string;
  changeKind: 'added' | 'removed' | 'modified';
  oldConceptId?: string;
  newConceptId?: string;
  oldPos?: string;
  newPos?: string;
  oldDialect?: string;
  newDialect?: string;
  oldRootIds?: string[];
  newRootIds?: string[];
  oldWordFamilyId?: string;
  newWordFamilyId?: string;
  changedFields: string[];
  affectedTests: string[];
  verdict: GuardVerdict;
  reasons: string[];
}

export interface ChangeImpactSummary {
  baseLexemeCount: number;
  nextLexemeCount: number;
  addedCount: number;
  removedCount: number;
  modifiedCount: number;
  safeCount: number;
  reviewCount: number;
  blockCount: number;
  invariantViolationCount: number;
  affectedTestFiles: string[];
}

export interface ChangeImpactReport {
  readOnly: true;
  verdict: GuardVerdict;
  summary: ChangeImpactSummary;
  violations: IntegrityViolation[];
  changes: LexemeChangeRecord[];
}

export interface CanonicalSnapshot {
  lexemes: Array<Record<string, any>>;
  concepts: Array<Record<string, any>>;
  roots?: Array<Record<string, any>>;
  families?: Array<Record<string, any>>;
  wordFamilies?: Array<Record<string, any>>;
}

const ALLOWED_POS = new Set([
  'noun', 'verb', 'adj', 'adv', 'phrase', 'propn', 'interj',
  'num', 'part', 'pron', 'prefix', 'adp', 'symbol', 'conj',
]);
const ALLOWED_DIALECTS = new Set(['KBD', 'ADY', 'COMMON']);
const KBD_ONLY_RE = /(?:кхъ|щӀ|фӀ)/i;
const CYRILLIC_IPA_RE = /[А-Яа-яЁёӀӏІі]/;
const FORBIDDEN_FREQ_KEYS = ['corpusFrequency', 'frequency', 'freq', 'corpusFrequencyKbd', 'corpusFrequencyAdy'];
const RULE_BASED_IPA_SOURCES = new Set(['alphabet-ady-016', 'form-derived', 'root-derived', 'phonemic-ady']);

const SEMANTIC_REVIEW_FIELDS = new Set([
  'conceptId',
  'concept',
  'conceptIds',
  'pos',
  'partOfSpeech',
  'dialect',
  'rootId',
  'rootIds',
  'wordFamilyId',
  'senses',
  'form',
  'tr',
  'en',
  'ru',
  'meaning',
  'translations',
  'etymologyType',
  'donorLanguage',
]);

function setsEqual(aSet: Set<string>, arr: unknown): boolean {
  const bSet = new Set(Array.isArray(arr) ? arr.map(String) : []);
  if (aSet.size !== bSet.size) return false;
  for (const item of aSet) {
    if (!bSet.has(item)) return false;
  }
  return true;
}

function normalizeRootIds(lx?: Record<string, any>): string[] {
  if (!lx) return [];
  if (Array.isArray(lx.rootIds) && lx.rootIds.length > 0) return lx.rootIds.map(String);
  if (typeof lx.rootId === 'string' && lx.rootId) return [lx.rootId];
  return [];
}

function diffKeys(baseObj: Record<string, any>, nextObj: Record<string, any>): string[] {
  const keys = new Set([...Object.keys(baseObj), ...Object.keys(nextObj)]);
  const changed: string[] = [];
  for (const k of keys) {
    if (JSON.stringify(baseObj[k]) !== JSON.stringify(nextObj[k])) {
      changed.push(k);
    }
  }
  return changed.sort();
}

export function validateCanonicalSnapshot(snapshot: CanonicalSnapshot): IntegrityViolation[] {
  const violations: IntegrityViolation[] = [];
  const { lexemes, concepts, roots, families, wordFamilies } = snapshot;

  const activeConceptIds = new Set<string>();
  const allConceptIds = new Set<string>();
  for (const c of concepts) {
    const cid = typeof c?.id === 'string' ? c.id.trim() : '';
    if (!cid) continue;
    allConceptIds.add(cid);
    if (c.status === undefined || c.status === 'active') activeConceptIds.add(cid);
  }

  const rootIdSet = Array.isArray(roots) ? new Set(roots.map((r) => String(r?.id ?? ''))) : null;
  const famIdSet = Array.isArray(families) ? new Set(families.map((f) => String(f?.id ?? ''))) : null;
  const famOwnedIds = Array.isArray(families)
    ? new Set(
        families
          .filter((f) => Boolean(f?.rootId) || (Array.isArray(f?.rootIds) && f.rootIds.length > 0))
          .map((f) => String(f?.id ?? '')),
      )
    : null;
  const wfIdSet = Array.isArray(wordFamilies) ? new Set(wordFamilies.map((f) => String(f?.id ?? ''))) : null;

  const seenIds = new Set<string>();
  const lexemeIdsByRoot = new Map<string, Set<string>>();
  const lexemeIdsByWf = new Map<string, Set<string>>();
  const conceptsByWf = new Map<string, Set<string>>();
  const rootsByWf = new Map<string, Set<string>>();
  const dialectsByWf = new Map<string, Map<string, number>>();

  // Pass 1: collect active IDs & check per-lexeme invariants
  for (const lx of lexemes) {
    const id = typeof lx?.id === 'string' ? lx.id.trim() : '';
    if (!id) {
      violations.push({ code: 'MISSING_LEXEME_ID', severity: 'BLOCK', field: 'id', message: 'Lexeme is missing id' });
      continue;
    }
    if (seenIds.has(id)) {
      violations.push({ code: 'DUPLICATE_LEXEME_ID', severity: 'BLOCK', lexemeId: id, field: 'id', message: `Duplicate lexeme id: ${id}` });
    }
    seenIds.add(id);

    for (const fk of FORBIDDEN_FREQ_KEYS) {
      if (Object.prototype.hasOwnProperty.call(lx, fk)) {
        violations.push({ code: 'FORBIDDEN_FREQUENCY_FIELD', severity: 'BLOCK', lexemeId: id, field: fk, message: `Forbidden frequency field: ${fk}` });
      }
    }

    // Concept invariants (distinguish RETIRED_CONCEPT_REF vs unknown/missing INVALID_CONCEPT_REF)
    const cid = typeof lx.conceptId === 'string' ? lx.conceptId.trim() : '';
    if (!cid || !activeConceptIds.has(cid)) {
      const isRetired = Boolean(cid && allConceptIds.has(cid));
      violations.push({
        code: isRetired ? 'RETIRED_CONCEPT_REF' : 'INVALID_CONCEPT_REF',
        severity: 'BLOCK',
        lexemeId: id,
        field: 'conceptId',
        message: !cid
          ? 'Missing conceptId'
          : isRetired
            ? `Inactive/retired conceptId: ${cid}`
            : `Unknown conceptId: ${cid}`,
      });
    }

    // Sense invariants (legitimate polysemy with multiple active concepts incl. top conceptId passes cleanly)
    const senses = Array.isArray(lx.senses) ? lx.senses : [];
    const senseCids: string[] = [];
    for (let si = 0; si < senses.length; si++) {
      const s = senses[si];
      if (!s || typeof s !== 'object') continue;
      const sc = typeof s.conceptId === 'string' ? s.conceptId.trim() : '';
      if (sc) {
        senseCids.push(sc);
        if (!activeConceptIds.has(sc)) {
          const isRetired = allConceptIds.has(sc);
          violations.push({
            code: isRetired ? 'RETIRED_CONCEPT_REF' : 'INVALID_SENSE_CONCEPT_REF',
            severity: 'BLOCK',
            lexemeId: id,
            field: `senses[${si}].conceptId`,
            message: isRetired
              ? `Sense references inactive/retired conceptId: ${sc}`
              : `Sense references unknown conceptId: ${sc}`,
          });
        }
      }
      if (Array.isArray(s.conceptIds)) {
        const arr = s.conceptIds.map((v: unknown) => String(v || '').trim()).filter(Boolean);
        for (const sc2 of arr) {
          if (!activeConceptIds.has(sc2)) {
            const isRetired = allConceptIds.has(sc2);
            violations.push({
              code: isRetired ? 'RETIRED_CONCEPT_REF' : 'INVALID_SENSE_CONCEPT_REF',
              severity: 'BLOCK',
              lexemeId: id,
              field: `senses[${si}].conceptIds`,
              message: isRetired
                ? `Sense conceptIds[] references inactive/retired conceptId: ${sc2}`
                : `Sense conceptIds[] references unknown conceptId: ${sc2}`,
            });
          }
        }
        if (sc && arr.length > 0 && arr[0] !== sc) {
          violations.push({
            code: 'SENSE_CONCEPT_IDS_MISMATCH',
            severity: 'BLOCK',
            lexemeId: id,
            field: `senses[${si}].conceptIds`,
            message: `Sense conceptId (${sc}) != conceptIds[0] (${arr[0]})`,
          });
        }
      }
    }
    if (senses.length === 1 && senseCids.length === 1 && cid && senseCids[0] !== cid) {
      violations.push({
        code: 'SINGLE_SENSE_CONCEPT_MISMATCH',
        severity: 'BLOCK',
        lexemeId: id,
        field: 'senses[0].conceptId',
        message: `Single-sense conceptId (${senseCids[0]}) != top conceptId (${cid})`,
      });
    }
    if (senses.length > 1 && senseCids.length > 0 && cid && !senseCids.includes(cid)) {
      violations.push({
        code: 'MULTI_SENSE_TOP_CONCEPT_MISSING',
        severity: 'BLOCK',
        lexemeId: id,
        field: 'conceptId',
        message: `Polysemous lexeme top conceptId (${cid}) is absent from senses[].conceptId (${senseCids.join(', ')})`,
      });
    }

    // POS invariants
    const pos = lx.pos;
    const partOfSpeech = lx.partOfSpeech;
    if (!pos || !ALLOWED_POS.has(pos)) {
      violations.push({ code: 'INVALID_POS', severity: 'BLOCK', lexemeId: id, field: 'pos', message: `Invalid pos: ${String(pos)}` });
    }
    if (pos !== partOfSpeech) {
      violations.push({ code: 'POS_MISMATCH', severity: 'BLOCK', lexemeId: id, field: 'partOfSpeech', message: `pos (${String(pos)}) != partOfSpeech (${String(partOfSpeech)})` });
    }

    // Dialect & synthetic variant guard
    const dialect = lx.dialect;
    if (!ALLOWED_DIALECTS.has(dialect)) {
      violations.push({ code: 'INVALID_DIALECT', severity: 'BLOCK', lexemeId: id, field: 'dialect', message: `Invalid dialect: ${String(dialect)}` });
    }
    if (dialect === 'ADY' && typeof lx.form === 'string' && KBD_ONLY_RE.test(lx.form)) {
      violations.push({
        code: 'ADY_KBD_GRAPHEME_MISMATCH',
        severity: 'BLOCK',
        lexemeId: id,
        field: 'form',
        message: `ADY lexeme contains KBD-exclusive grapheme: ${lx.form}`,
      });
    }
    if (
      (lx.provenance === 'synthetic' || lx.syntheticVariant === true || (lx.status === 'SYNTHETIC' && lx.isExempt !== true)) &&
      dialect === 'ADY'
    ) {
      violations.push({
        code: 'SYNTHETIC_DIRECT_ADY',
        severity: 'BLOCK',
        lexemeId: id,
        field: 'provenance',
        message: 'Synthetic variant must not be counted as a direct ADY lexeme',
      });
    }

    // IPA & provenance invariants
    if (typeof lx.ipa === 'string' && lx.ipa.trim() && CYRILLIC_IPA_RE.test(lx.ipa)) {
      violations.push({
        code: 'IPA_CYRILLIC_LEAK',
        severity: 'BLOCK',
        lexemeId: id,
        field: 'ipa',
        message: `IPA contains Cyrillic characters: ${lx.ipa}`,
      });
    }
    if (
      typeof lx.ipaSource === 'string' &&
      RULE_BASED_IPA_SOURCES.has(lx.ipaSource.trim().toLowerCase()) &&
      lx.ipaAttestation === 'dictionary'
    ) {
      violations.push({
        code: 'IPA_PROVENANCE_CONFLICT',
        severity: 'BLOCK',
        lexemeId: id,
        field: 'ipaSource',
        message: `Rule-based ipaSource (${lx.ipaSource}) cannot be claimed as dictionary-attested`,
      });
    }

    // Root / WF invariants
    const rid = typeof lx.rootId === 'string' ? lx.rootId : '';
    const rids = Array.isArray(lx.rootIds) ? lx.rootIds.map(String) : [];
    if (rids.length > 0 && (!rid || rid !== rids[0])) {
      violations.push({ code: 'ROOT_ID_MISMATCH', severity: 'BLOCK', lexemeId: id, field: 'rootId', message: `rootId (${rid}) != rootIds[0] (${rids[0]})` });
    }
    if (rootIdSet) {
      for (const r of new Set([rid, ...rids].filter(Boolean))) {
        if (!rootIdSet.has(r)) {
          violations.push({ code: 'BROKEN_ROOT_REF', severity: 'BLOCK', lexemeId: id, field: 'rootId', message: `Unknown rootId: ${r}` });
        }
      }
    }
    if (rid) {
      if (!lexemeIdsByRoot.has(rid)) lexemeIdsByRoot.set(rid, new Set());
      lexemeIdsByRoot.get(rid)!.add(id);
    }

    const wfid = typeof lx.wordFamilyId === 'string' ? lx.wordFamilyId : '';
    if (wfid) {
      if (famIdSet && !famIdSet.has(wfid)) {
        violations.push({ code: 'BROKEN_WF_REF', severity: 'BLOCK', lexemeId: id, field: 'wordFamilyId', message: `Unknown wordFamilyId in families.json: ${wfid}` });
      }
      if (wfIdSet && !wfIdSet.has(wfid)) {
        violations.push({ code: 'BROKEN_WF_REF', severity: 'BLOCK', lexemeId: id, field: 'wordFamilyId', message: `Unknown wordFamilyId in word_families.json: ${wfid}` });
      }
      if (famOwnedIds && famOwnedIds.has(wfid) && !rid && rids.length === 0) {
        violations.push({ code: 'OWNED_WF_ROOTLESS', severity: 'BLOCK', lexemeId: id, field: 'wordFamilyId', message: `Lexeme belongs to owned WF (${wfid}) without rootId` });
      }
      if (!lexemeIdsByWf.has(wfid)) lexemeIdsByWf.set(wfid, new Set());
      lexemeIdsByWf.get(wfid)!.add(id);
      if (cid) {
        if (!conceptsByWf.has(wfid)) conceptsByWf.set(wfid, new Set());
        conceptsByWf.get(wfid)!.add(cid);
      }
      if (!rootsByWf.has(wfid)) rootsByWf.set(wfid, new Set());
      for (const r of new Set([rid, ...rids].filter(Boolean))) {
        if (!rootIdSet || rootIdSet.has(r)) rootsByWf.get(wfid)!.add(r);
      }
      if (dialect) {
        if (!dialectsByWf.has(wfid)) dialectsByWf.set(wfid, new Map());
        const dMap = dialectsByWf.get(wfid)!;
        dMap.set(dialect, (dMap.get(dialect) ?? 0) + 1);
      }
    }
  }

  // Pass 2: legacyIds collision against active IDs
  for (const lx of lexemes) {
    if (!lx || !Array.isArray(lx.legacyIds)) continue;
    for (const leg of lx.legacyIds) {
      if (typeof leg === 'string' && leg !== lx.id && seenIds.has(leg)) {
        violations.push({
          code: 'LEGACY_ID_COLLISION',
          severity: 'BLOCK',
          lexemeId: String(lx.id),
          field: 'legacyIds',
          message: `legacyId ${leg} collides with an active lexeme id`,
        });
      }
    }
  }

  // Pass 3: ADR-GOV-018 cache drift checks (roots.json, families.json, word_families.json)
  if (Array.isArray(roots)) {
    for (const r of roots) {
      const expected = lexemeIdsByRoot.get(String(r.id)) ?? new Set<string>();
      if (Array.isArray(r.lexemeIds) && !setsEqual(expected, r.lexemeIds)) {
        violations.push({
          code: 'MORPH_CACHE_DRIFT',
          severity: 'BLOCK',
          field: `roots[${r.id}].lexemeIds`,
          message: `ADR-GOV-018 drift: roots.json ${r.id} lexemeIds out of sync with lexemes.json`,
        });
      }
    }
  }
  if (Array.isArray(families)) {
    for (const f of families) {
      const fid = String(f.id);
      const expected = lexemeIdsByWf.get(fid) ?? new Set<string>();
      const expectedConcepts = conceptsByWf.get(fid) ?? new Set<string>();
      const expectedRoots = rootsByWf.get(fid) ?? new Set<string>();
      if (
        (Array.isArray(f.lexemeIds) && !setsEqual(expected, f.lexemeIds)) ||
        (typeof f.lexemeCount === 'number' && f.lexemeCount !== expected.size) ||
        (Array.isArray(f.conceptIds) && !setsEqual(expectedConcepts, f.conceptIds)) ||
        (Array.isArray(f.rootIds) && !setsEqual(expectedRoots, f.rootIds))
      ) {
        violations.push({
          code: 'MORPH_CACHE_DRIFT',
          severity: 'BLOCK',
          field: `families[${fid}]`,
          message: `ADR-GOV-018 drift: families.json ${fid} out of sync with lexemes.json`,
        });
      }
    }
  }
  if (Array.isArray(wordFamilies)) {
    for (const f of wordFamilies) {
      const fid = String(f.id);
      const expected = lexemeIdsByWf.get(fid) ?? new Set<string>();
      const expectedConcepts = conceptsByWf.get(fid) ?? new Set<string>();
      if (
        (Array.isArray(f.lexemeIds) && !setsEqual(expected, f.lexemeIds)) ||
        (Array.isArray(f.conceptIds) && !setsEqual(expectedConcepts, f.conceptIds)) ||
        (typeof f.productivity?.totalLexemes === 'number' && f.productivity.totalLexemes !== expected.size)
      ) {
        violations.push({
          code: 'MORPH_CACHE_DRIFT',
          severity: 'BLOCK',
          field: `word_families[${fid}]`,
          message: `ADR-GOV-018 drift: word_families.json ${fid} out of sync with lexemes.json`,
        });
      }
    }
  }

  return violations;
}

export function scanTestContractReferences(testsDir: string): Map<string, string[]> {
  const index = new Map<string, Set<string>>();
  const tokenRe = /['"`](L-[A-Z0-9_-]{2,}|[A-Z][A-Z0-9_]{2,})['"`]/g;

  const walk = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!entry.name.endsWith('.test.ts')) continue;
      const rel = path.relative(process.cwd(), full).replace(/\\/g, '/');
      const content = fs.readFileSync(full, 'utf-8');
      let m: RegExpExecArray | null;
      tokenRe.lastIndex = 0;
      while ((m = tokenRe.exec(content)) !== null) {
        const tok = m[1];
        if (!index.has(tok)) index.set(tok, new Set());
        index.get(tok)!.add(rel);
      }
    }
  };

  walk(testsDir);
  const out = new Map<string, string[]>();
  for (const [k, s] of index.entries()) {
    out.set(k, Array.from(s).sort());
  }
  return out;
}

export interface CrossDialectDivergenceEntry {
  conceptId: string;
  adyPos: string[];
  kbdPos: string[];
  adyIds: string[];
  kbdIds: string[];
}

/**
 * TASK-048: Strictly read-only audit reporting Concepts where ADY and KBD
 * members share zero overlapping POS values (candidate cross-dialect semantic merge).
 * Never mutates ambiguous records automatically.
 */
export function auditCrossDialectSenseDivergence(snapshot: CanonicalSnapshot): CrossDialectDivergenceEntry[] {
  const byConcept = new Map<string, Array<Record<string, any>>>();
  for (const lx of snapshot.lexemes) {
    const cid = typeof lx?.conceptId === 'string' ? lx.conceptId.trim() : '';
    if (!cid) continue;
    if (!byConcept.has(cid)) byConcept.set(cid, []);
    byConcept.get(cid)!.push(lx);
  }
  const out: CrossDialectDivergenceEntry[] = [];
  for (const [cid, members] of byConcept.entries()) {
    const adyMembers = members.filter((m) => m.dialect === 'ADY' && m.pos);
    const kbdMembers = members.filter((m) => m.dialect === 'KBD' && m.pos);
    if (adyMembers.length === 0 || kbdMembers.length === 0) continue;
    const adyPos = new Set(adyMembers.map((m) => String(m.pos)));
    const kbdPos = new Set(kbdMembers.map((m) => String(m.pos)));
    const overlap = Array.from(adyPos).some((p) => kbdPos.has(p));
    if (!overlap) {
      out.push({
        conceptId: cid,
        adyPos: Array.from(adyPos).sort(),
        kbdPos: Array.from(kbdPos).sort(),
        adyIds: adyMembers.map((m) => String(m.id)).sort(),
        kbdIds: kbdMembers.map((m) => String(m.id)).sort(),
      });
    }
  }
  return out.sort((a, b) => a.conceptId.localeCompare(b.conceptId));
}

function collectSourceLabelsForGuard(lx: Record<string, any>): string[] {
  const out: string[] = [];
  if (Array.isArray(lx?.sources)) {
    for (const s of lx.sources) {
      if (typeof s === 'string' && s.trim()) out.push(s.trim());
    }
  }
  if (Array.isArray(lx?.dictionaryEvidence?.sources)) {
    for (const s of lx.dictionaryEvidence.sources) {
      if (typeof s === 'string' && s.trim()) out.push(s.trim());
    }
  }
  return out;
}

export function analyzeCanonicalChangeImpact(
  baseSnapshot: CanonicalSnapshot,
  nextSnapshot: CanonicalSnapshot,
  options?: { testContractIndex?: Map<string, string[]> },
): ChangeImpactReport {
  const baseById = new Map(baseSnapshot.lexemes.map((l) => [String(l.id), l]));
  const nextById = new Map(nextSnapshot.lexemes.map((l) => [String(l.id), l]));
  const testIdx = options?.testContractIndex ?? new Map<string, string[]>();

  const baseDivergenceConcepts = new Set(auditCrossDialectSenseDivergence(baseSnapshot).map((d) => d.conceptId));
  const nextDivergenceMap = new Map(auditCrossDialectSenseDivergence(nextSnapshot).map((d) => [d.conceptId, d]));
  const newDivergenceConcepts = new Set(
    Array.from(nextDivergenceMap.keys()).filter((cid) => !baseDivergenceConcepts.has(cid)),
  );

  const violations = validateCanonicalSnapshot(nextSnapshot);
  const baseViolations = validateCanonicalSnapshot(baseSnapshot);
  const baseSigSet = new Set(baseViolations.map((v) => `${v.code}|${v.lexemeId ?? ''}|${v.field ?? ''}`));
  const newViolations = violations.filter((v) => !baseSigSet.has(`${v.code}|${v.lexemeId ?? ''}|${v.field ?? ''}`));

  const violationsByLexId = new Map<string, IntegrityViolation[]>();
  const globalBlockViolations: IntegrityViolation[] = [];
  for (const v of newViolations) {
    if (v.lexemeId) {
      if (!violationsByLexId.has(v.lexemeId)) violationsByLexId.set(v.lexemeId, []);
      violationsByLexId.get(v.lexemeId)!.push(v);
    } else if (v.severity === 'BLOCK') {
      globalBlockViolations.push(v);
    }
  }

  const collectAffectedTests = (tokens: Array<string | undefined>): string[] => {
    const out = new Set<string>();
    for (const tok of tokens) {
      if (!tok) continue;
      for (const f of testIdx.get(tok) ?? []) out.add(f);
    }
    return Array.from(out).sort();
  };

  const changes: LexemeChangeRecord[] = [];
  const allAffectedTests = new Set<string>();

  for (const [id, nextLx] of nextById.entries()) {
    const baseLx = baseById.get(id);
    if (!baseLx) {
      const affectedTests = collectAffectedTests([id, nextLx.conceptId]);
      affectedTests.forEach((f) => allAffectedTests.add(f));
      const lexViolations = violationsByLexId.get(id) ?? [];
      const reasons: string[] = [];
      let verdict: GuardVerdict = 'REVIEW';
      if (lexViolations.some((v) => v.severity === 'BLOCK') || globalBlockViolations.length > 0) {
        verdict = 'BLOCK';
        reasons.push(...lexViolations.map((v) => `${v.code}: ${v.message}`));
        reasons.push(...globalBlockViolations.map((v) => `${v.code}: ${v.message}`));
      } else {
        reasons.push('New lexeme added (requires source & semantic verification)');
        if (nextLx.conceptId && newDivergenceConcepts.has(nextLx.conceptId)) {
          reasons.push(`CROSS_DIALECT_POS_DIVERGENCE: new disjoint ADY/KBD POS pairing under ${nextLx.conceptId}`);
        }
        const srcLabels = collectSourceLabelsForGuard(nextLx);
        if (srcLabels.length > 0) {
          const incomplete = resolveLexemeSources(srcLabels).filter((r) => r.metadataStatus === 'REVIEW');
          if (incomplete.length > 0) {
            reasons.push(`SOURCE_METADATA_REVIEW: ${incomplete.map((r) => r.rawLabel).join(', ')}`);
          }
        }
        if (affectedTests.length > 0) reasons.push(`Touches ${affectedTests.length} test contract file(s)`);
      }
      changes.push({
        id,
        changeKind: 'added',
        newConceptId: nextLx.conceptId,
        newPos: nextLx.pos,
        newDialect: nextLx.dialect,
        newRootIds: normalizeRootIds(nextLx),
        newWordFamilyId: nextLx.wordFamilyId,
        changedFields: Object.keys(nextLx).sort(),
        affectedTests,
        verdict,
        reasons,
      });
      continue;
    }

    const changedFields = diffKeys(baseLx, nextLx);
    if (changedFields.length === 0) continue;

    const affectedTests = collectAffectedTests([id, baseLx.conceptId, nextLx.conceptId]);
    affectedTests.forEach((f) => allAffectedTests.add(f));
    const lexViolations = violationsByLexId.get(id) ?? [];
    const reasons: string[] = [];
    let verdict: GuardVerdict = 'SAFE';

    const semanticChanged = changedFields.filter((f) => SEMANTIC_REVIEW_FIELDS.has(f));
    const hasNewDivergence = Boolean(nextLx.conceptId && newDivergenceConcepts.has(nextLx.conceptId));
    const nextSenseCids = Array.isArray(nextLx.senses)
      ? nextLx.senses.map((s: Record<string, any>) => (typeof s?.conceptId === 'string' ? s.conceptId.trim() : '')).filter(Boolean)
      : [];
    const movedConceptWithOldSense = Boolean(
      baseLx.conceptId &&
      nextLx.conceptId &&
      baseLx.conceptId !== nextLx.conceptId &&
      nextSenseCids.includes(baseLx.conceptId),
    );
    const sourcesChanged = changedFields.includes('sources') || changedFields.includes('dictionaryEvidence');
    const sourceReviewItems = sourcesChanged
      ? resolveLexemeSources(collectSourceLabelsForGuard(nextLx)).filter((r) => r.metadataStatus === 'REVIEW')
      : [];
    if (lexViolations.some((v) => v.severity === 'BLOCK') || globalBlockViolations.length > 0) {
      verdict = 'BLOCK';
      reasons.push(...lexViolations.map((v) => `${v.code}: ${v.message}`));
      reasons.push(...globalBlockViolations.map((v) => `${v.code}: ${v.message}`));
    } else if (
      semanticChanged.length > 0 ||
      affectedTests.length > 0 ||
      hasNewDivergence ||
      movedConceptWithOldSense ||
      sourceReviewItems.length > 0
    ) {
      verdict = 'REVIEW';
      if (semanticChanged.length > 0) {
        reasons.push(`Semantic/morphological fields changed: ${semanticChanged.join(', ')}`);
      }
      if (movedConceptWithOldSense) {
        reasons.push(`STALE_SENSE_AFTER_CONCEPT_MOVE: senses[] still retains previous conceptId (${baseLx.conceptId}) alongside ${nextLx.conceptId}`);
      }
      if (hasNewDivergence) {
        reasons.push(`CROSS_DIALECT_POS_DIVERGENCE: new disjoint ADY/KBD POS pairing under ${nextLx.conceptId}`);
      }
      if (sourceReviewItems.length > 0) {
        reasons.push(`SOURCE_METADATA_REVIEW: ${sourceReviewItems.map((r) => r.rawLabel).join(', ')}`);
      }
      if (affectedTests.length > 0) {
        reasons.push(`Touches ${affectedTests.length} test contract file(s)`);
      }
    } else {
      reasons.push(`Non-semantic metadata update only: ${changedFields.join(', ')}`);
    }

    changes.push({
      id,
      changeKind: 'modified',
      oldConceptId: baseLx.conceptId,
      newConceptId: nextLx.conceptId,
      oldPos: baseLx.pos,
      newPos: nextLx.pos,
      oldDialect: baseLx.dialect,
      newDialect: nextLx.dialect,
      oldRootIds: normalizeRootIds(baseLx),
      newRootIds: normalizeRootIds(nextLx),
      oldWordFamilyId: baseLx.wordFamilyId,
      newWordFamilyId: nextLx.wordFamilyId,
      changedFields,
      affectedTests,
      verdict,
      reasons,
    });
  }

  for (const [id, baseLx] of baseById.entries()) {
    if (nextById.has(id)) continue;
    const affectedTests = collectAffectedTests([id, baseLx.conceptId]);
    affectedTests.forEach((f) => allAffectedTests.add(f));
    changes.push({
      id,
      changeKind: 'removed',
      oldConceptId: baseLx.conceptId,
      oldPos: baseLx.pos,
      oldDialect: baseLx.dialect,
      oldRootIds: normalizeRootIds(baseLx),
      oldWordFamilyId: baseLx.wordFamilyId,
      changedFields: ['*removed*'],
      affectedTests,
      verdict: 'BLOCK',
      reasons: ['Hard deletion of canonical lexeme is forbidden'],
    });
  }

  const safeCount = changes.filter((c) => c.verdict === 'SAFE').length;
  const reviewCount = changes.filter((c) => c.verdict === 'REVIEW').length;
  const blockCount = changes.filter((c) => c.verdict === 'BLOCK').length;

  const overallVerdict: GuardVerdict =
    blockCount > 0 || globalBlockViolations.length > 0 || newViolations.some((v) => v.severity === 'BLOCK')
      ? 'BLOCK'
      : reviewCount > 0
        ? 'REVIEW'
        : 'SAFE';

  return {
    readOnly: true,
    verdict: overallVerdict,
    summary: {
      baseLexemeCount: baseSnapshot.lexemes.length,
      nextLexemeCount: nextSnapshot.lexemes.length,
      addedCount: changes.filter((c) => c.changeKind === 'added').length,
      removedCount: changes.filter((c) => c.changeKind === 'removed').length,
      modifiedCount: changes.filter((c) => c.changeKind === 'modified').length,
      safeCount,
      reviewCount,
      blockCount,
      invariantViolationCount: newViolations.length,
      affectedTestFiles: Array.from(allAffectedTests).sort(),
    },
    violations: newViolations,
    changes,
  };
}
