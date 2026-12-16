import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getConceptExplorer } from '../domain/concept/ConceptExplorerService';
import { FileBasedConceptGraphRepository } from '../repository/FileBasedConceptGraphRepository';
import { DiscoveryFacade } from '../domain/discovery/services/DiscoveryFacade';
import { ConceptGraphAdapter } from '../domain/discovery/adapters/ConceptGraphAdapter';

const LINGUISTIC_DIR = path.join(process.cwd(), 'public', 'data', 'linguistic');

function readJson<T>(fileName: string): T {
  const raw = fs.readFileSync(path.join(LINGUISTIC_DIR, fileName), 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw) as T;
}

describe('TASK-CONCEPT-LETTER-INTEGRITY-002 — Kabul Testleri', () => {
  it('1) /kavram/LETTER: mektup, zarf, postacı ve edinme kayıtları görünmez; kendi kavramlarında yer alır', () => {
    const letter = getConceptExplorer('LETTER');
    const letterLexemeIds = new Set(letter.lexemes.map((lx) => lx.id));

    expect(letterLexemeIds.has('L-PISMO')).toBe(false);
    expect(letterLexemeIds.has('L-PAKET')).toBe(false);
    expect(letterLexemeIds.has('L-POCHTALON')).toBe(false);
    expect(letterLexemeIds.has('L-WIKT-KBD-32039')).toBe(false);

    expect(getConceptExplorer('MAIL_LETTER').lexemes.some((lx) => lx.id === 'L-PISMO')).toBe(true);
    expect(getConceptExplorer('THE_ENVELOPE').lexemes.some((lx) => lx.id === 'L-PAKET')).toBe(true);
    expect(getConceptExplorer('POSTACI').lexemes.some((lx) => lx.id === 'L-POCHTALON')).toBe(true);
    expect(getConceptExplorer('RECEIVE').lexemes.some((lx) => lx.id === 'L-WIKT-KBD-32039')).toBe(true);

    const lexemes = readJson<Array<Record<string, unknown>>>('lexemes.json');
    const eLetter = lexemes.find((lx) => lx.id === 'L-E-LETTER');
    expect(eLetter).toBeDefined();
    expect(eLetter?.dialectVariants).toEqual({ adyghe: 'э', kabardian: 'э' });
    expect(JSON.stringify(eLetter)).not.toContain('anlatӀlarӀnda');
  });

  it('2) /kavram-agi/letter: лъэгу, лъэбакъуэ, пэ ile sahte ortak kök/aile kenarları bulunmaz', async () => {
    const letter = getConceptExplorer('LETTER');
    const forbiddenIds = new Set([
      'R-LHE', 'R-LHEGW', 'WF-LHE',
      'R-P', 'R-PE', 'WF-P',
      'R-B', 'WF-B',
      'R-T', 'WF-T',
      'R-CH', 'WF-CH',
      'R-SH', 'WF-SH',
      'R-SHCH', 'WF-SHCH',
      'R-F', 'WF-F',
      'WF-HAE', 'WF-GUSCH',
      'R-ZERYB', 'WF-ZERYB',
    ]);

    for (const node of letter.graph.nodes) {
      expect(forbiddenIds.has(node.id)).toBe(false);
    }
    for (const edge of letter.graph.edges) {
      expect(forbiddenIds.has(edge.source)).toBe(false);
      expect(forbiddenIds.has(edge.target)).toBe(false);
    }
    for (const r of letter.roots) {
      expect(forbiddenIds.has(r.id)).toBe(false);
    }
    for (const f of letter.families) {
      expect(forbiddenIds.has(f.id)).toBe(false);
    }

    const lexemes = readJson<Array<Record<string, unknown>>>('lexemes.json');
    const letterPrimaryRoots = new Set<string>();
    const letterFamilies = new Set<string>();
    for (const lx of lexemes) {
      if (lx.conceptId !== 'LETTER') continue;
      if (typeof lx.rootId === 'string') letterPrimaryRoots.add(lx.rootId);
      if (typeof lx.wordFamilyId === 'string') letterFamilies.add(lx.wordFamilyId);
    }

    const unrelatedForms = new Set(['лъэгу', 'лъэбакъуэ', 'лъэпс', 'лъакъуэ', 'пэ', 'Ӏэпэ']);
    const unrelatedConceptIds = new Set<string>();
    for (const lx of lexemes) {
      if (typeof lx.form !== 'string' || !unrelatedForms.has(lx.form)) continue;
      if (typeof lx.conceptId === 'string') unrelatedConceptIds.add(lx.conceptId);
      const rids = [
        ...(typeof lx.rootId === 'string' ? [lx.rootId] : []),
        ...(Array.isArray(lx.rootIds) ? lx.rootIds.filter((r): r is string => typeof r === 'string') : []),
      ];
      for (const rid of rids) {
        expect(letterPrimaryRoots.has(rid)).toBe(false);
      }
      if (typeof lx.wordFamilyId === 'string') {
        expect(letterFamilies.has(lx.wordFamilyId)).toBe(false);
      }
    }

    const facade = new DiscoveryFacade(new FileBasedConceptGraphRepository());
    const discoveryResult = await facade.explore('LETTER', { maxDepth: 2 });
    const network = ConceptGraphAdapter.toCanonicalNetwork(discoveryResult);
    for (const node of network.nodes) {
      expect(unrelatedConceptIds.has(node.id)).toBe(false);
    }
    for (const edge of network.edges) {
      expect(unrelatedConceptIds.has(edge.source)).toBe(false);
      expect(unrelatedConceptIds.has(edge.target)).toBe(false);
    }
  });

  it('3) L-PAKET paket/koli anlamını korur ve WF-ALPHABET sınıflandırma grubu olarak işaretlidir', () => {
    const lexemes = readJson<Array<Record<string, unknown>>>('lexemes.json');
    const paket = lexemes.find((lx) => lx.id === 'L-PAKET');
    expect(paket).toBeDefined();
    expect(paket?.conceptId).toBe('THE_ENVELOPE');
    expect(String(paket?.tr)).toContain('paket, koli');
    expect(String(paket?.meaning)).toContain('paket, koli');
    expect(String(paket?.en)).toContain('package, parcel');
    expect(paket?.ru).toBe('пачка');
    expect(Array.isArray(paket?.relatedConcepts)).toBe(true);
    expect(
      (paket?.relatedConcepts as Array<{ conceptId?: string }>).some((r) => r.conceptId === 'PACKAGE'),
    ).toBe(true);

    const symbols = lexemes.filter((lx) => lx.pos === 'symbol');
    expect(symbols.length).toBe(28);
    for (const sym of symbols) {
      expect(sym.wordFamilyId).toBe('WF-ALPHABET');
    }

    const families = readJson<Array<Record<string, unknown>>>('families.json');
    const wfFamily = families.find((f) => f.id === 'WF-ALPHABET');
    expect(wfFamily?.kind).toBe('alphabet');
    expect(wfFamily?.isClassificationGroup).toBe(true);
    expect(wfFamily?.rootIds).toEqual([]);

    const wordFamilies = readJson<Array<Record<string, unknown>>>('word_families.json');
    const wfLegacy = wordFamilies.find((f) => f.id === 'WF-ALPHABET');
    expect(wfLegacy?.kind).toBe('alphabet');
    expect(wfLegacy?.isClassificationGroup).toBe(true);
    expect(wfLegacy?.rootIds).toEqual([]);
  });
});
