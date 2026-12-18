import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const LING_DIR = path.join(process.cwd(), 'public', 'data', 'linguistic');

function readJson<T>(fileName: string): T {
  const raw = fs.readFileSync(path.join(LING_DIR, fileName), 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw) as T;
}

function sameSet(actual: unknown, expected: Set<string>): boolean {
  if (!Array.isArray(actual)) return false;
  if (actual.length !== expected.size) return false;
  const seen = new Set<string>();
  for (const item of actual) {
    if (typeof item !== 'string' || !expected.has(item) || seen.has(item)) return false;
    seen.add(item);
  }
  return seen.size === expected.size;
}

describe('TASK-MORPH-CACHE-INTEGRITY-002 — Morfolojik Önbellek Bütünlüğü', () => {
  const lexemes = readJson<Array<Record<string, any>>>('lexemes.json');
  const roots = readJson<Array<Record<string, any>>>('roots.json');
  const families = readJson<Array<Record<string, any>>>('families.json');
  const wordFamilies = readJson<Array<Record<string, any>>>('word_families.json');

  const rootIdSet = new Set(roots.map((r) => String(r.id)));
  const membersByWf = new Map<string, Array<Record<string, any>>>();
  const primaryByRoot = new Map<string, Array<Record<string, any>>>();

  for (const lx of lexemes) {
    if (typeof lx.wordFamilyId === 'string' && lx.wordFamilyId) {
      const list = membersByWf.get(lx.wordFamilyId) ?? [];
      list.push(lx);
      membersByWf.set(lx.wordFamilyId, list);
    }
    if (typeof lx.rootId === 'string' && lx.rootId) {
      const list = primaryByRoot.get(lx.rootId) ?? [];
      list.push(lx);
      primaryByRoot.set(lx.rootId, list);
    }
  }

  it('1) kanonik kayıt sayıları korunur (41.722 lexeme, 4.674 root, 7.952 family/WF)', () => {
    expect(lexemes).toHaveLength(41722);
    expect(roots).toHaveLength(4674);
    expect(families).toHaveLength(7952);
    expect(wordFamilies).toHaveLength(7952);
  });

  it('2) families.json türetilmiş alanları (lexemeCount, dialects, conceptIds, rootIds, rootCount) eksiksiz eşleşir', () => {
    for (const f of families) {
      const members = membersByWf.get(String(f.id)) ?? [];
      expect(f.lexemeCount).toBe(members.length);

      const expectedDialects: Record<string, number> = {};
      const expectedConcepts = new Set<string>();
      const expectedRoots = new Set<string>();

      for (const m of members) {
        if (typeof m.dialect === 'string' && m.dialect) {
          expectedDialects[m.dialect] = (expectedDialects[m.dialect] ?? 0) + 1;
        }
        if (typeof m.conceptId === 'string' && m.conceptId.trim()) {
          expectedConcepts.add(m.conceptId.trim());
        }
        const rids = Array.isArray(m.rootIds) ? m.rootIds : [];
        if (rids.length > 0) {
          for (const rid of rids) {
            if (typeof rid === 'string' && rootIdSet.has(rid)) expectedRoots.add(rid);
          }
        } else if (typeof m.rootId === 'string' && rootIdSet.has(m.rootId)) {
          expectedRoots.add(m.rootId);
        }
      }

      expect(f.dialects).toEqual(expectedDialects);
      expect(sameSet(f.conceptIds, expectedConcepts)).toBe(true);
      expect(sameSet(f.rootIds, expectedRoots)).toBe(true);
      expect(f.rootCount).toBe(expectedRoots.size);
    }
  });

  it('3) word_families.json türetilmiş alanları ve 5 şema hijyeni kaydı uyumludur', () => {
    const FORBIDDEN_WF_KEYS = ['kind', 'rootCount', 'lexemeCount', 'corpusFrequency', 'dialects'];
    const normalizedIds = ['WF-KHU', 'WF-IWO', 'WF-GHU', 'WF-E', 'WF-HHERF'];
    const wfById = new Map(wordFamilies.map((w) => [String(w.id), w]));

    for (const wf of wordFamilies) {
      for (const k of FORBIDDEN_WF_KEYS) {
        expect(k in wf).toBe(false);
      }
      const members = membersByWf.get(String(wf.id)) ?? [];
      const expectedConcepts = new Set(
        members.map((m) => (typeof m.conceptId === 'string' ? m.conceptId.trim() : '')).filter(Boolean),
      );
      expect(sameSet(wf.conceptIds, expectedConcepts)).toBe(true);

      if (wf.productivity && typeof wf.productivity === 'object' && !Array.isArray(wf.productivity)) {
        if ('totalLexemes' in wf.productivity) {
          expect(wf.productivity.totalLexemes).toBe(members.length);
        }
        if ('lemmaCount' in wf.productivity) {
          const expectedLemmas = members.filter((m) => m.isLemma === true).length;
          expect(wf.productivity.lemmaCount).toBe(expectedLemmas);
        }
      }
    }

    for (const id of normalizedIds) {
      const wf = wfById.get(id);
      expect(wf).toBeDefined();
      expect(wf?.productivity && typeof wf.productivity === 'object').toBe(true);
      expect(typeof wf?.productivity?.totalLexemes).toBe('number');
    }
  });

  it('4) roots.json wordFamily önbellekleri birincil rootId üyeliğine göre eşleşir', () => {
    for (const r of roots) {
      if (!r.wordFamily || typeof r.wordFamily !== 'object' || Array.isArray(r.wordFamily)) continue;
      const primaryMembers = primaryByRoot.get(String(r.id)) ?? [];
      const expectedConcepts = new Set(
        primaryMembers.map((m) => (typeof m.conceptId === 'string' ? m.conceptId.trim() : '')).filter(Boolean),
      );
      expect(sameSet(r.wordFamily.conceptIds, expectedConcepts)).toBe(true);

      if (
        r.wordFamily.productivity &&
        typeof r.wordFamily.productivity === 'object' &&
        'totalLexemes' in r.wordFamily.productivity
      ) {
        expect(r.wordFamily.productivity.totalLexemes).toBe(primaryMembers.length);
      }
    }
  });

  it('5) WF-BYULLYETYEN boş aile olarak korunur ve homonim frekansları değiştirilmez', () => {
    const fByull = families.find((f) => f.id === 'WF-BYULLYETYEN');
    const wfByull = wordFamilies.find((w) => w.id === 'WF-BYULLYETYEN');
    const rByull = roots.find((r) => r.id === 'R-BYULLYETYEN');

    expect(fByull).toMatchObject({
      id: 'WF-BYULLYETYEN',
      lexemeCount: 0,
      dialects: {},
      conceptIds: [],
      rootIds: [],
      rootCount: 0,
      lexemeIds: [],
    });
    expect(wfByull).toMatchObject({
      id: 'WF-BYULLYETYEN',
      conceptIds: [],
      lexemeIds: [],
      productivity: { totalLexemes: 0, corpusFrequency: 0 },
    });
    expect(rByull).toBeDefined();
    expect(rByull?.wordFamily?.conceptIds).toEqual([]);

    const lPlha = lexemes.find((l) => l.id === 'L-PLHA');
    const lPlhaLook = lexemes.find((l) => l.id === 'L-PLHA-LOOK');
    expect(lPlha?.corpusFrequency).toBe(8);
    expect(lPlhaLook?.corpusFrequency).toBe(8);
    expect(families.find((f) => f.id === 'WF-PLHY_HEAT')?.corpusFrequency).toBe(8);
    expect(families.find((f) => f.id === 'WF-PLHA')?.corpusFrequency).toBe(737);
  });
});
