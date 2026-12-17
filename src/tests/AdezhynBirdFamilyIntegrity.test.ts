import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const LINGUISTIC_DIR = path.join(process.cwd(), 'public', 'data', 'linguistic');

function readJson<T>(fileName: string): T {
  const raw = fs.readFileSync(path.join(LINGUISTIC_DIR, fileName), 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw) as T;
}

describe('TASK-LEX-BRATOV-BIRD-001 — адэжын Kök ve Aile Ayrıştırması', () => {
  const BIRD_IDS = ['L-VERIFIED-00750', 'L-BRATOV-BIRD-001', 'L-BRATOV-027'] as const;
  const KINSHIP_IDS = [
    'L-ADE',
    'L-DADE',
    'L-SHYQHUADE',
    'L-ADEM',
    'L-ADEZH',
    'L-ADEZHXER',
    'L-ADE-ANE',
    'L-APAZHEV-P1-038',
    'L-APAZHEV-P3-041',
  ] as const;

  it('1) Üç kuş kaydı R-ADEZHYN / WF-ADEZHYN ve semanticDomain="zoology" altında korunur', () => {
    const lexemes = readJson<Array<Record<string, unknown>>>('lexemes.json');
    const byId = new Map(lexemes.map((lx) => [String(lx.id), lx]));

    const corncrake = byId.get('L-VERIFIED-00750');
    expect(corncrake).toBeDefined();
    expect(corncrake?.form).toBe('адэжынэ');
    expect(corncrake?.rootId).toBe('R-ADEZHYN');
    expect(corncrake?.rootIds).toEqual(['R-ADEZHYN']);
    expect(corncrake?.wordFamilyId).toBe('WF-ADEZHYN');
    expect(corncrake?.conceptId).toBe('CORNCRAKE');
    expect(corncrake?.semanticDomain).toBe('zoology');
    expect(corncrake?.pos).toBe('noun');
    expect(corncrake?.dialect).toBe('COMMON');
    expect(corncrake?.ipa).toBe("/ɐdɐ'ᶎǝnɐ/");

    const partridge = byId.get('L-BRATOV-BIRD-001');
    expect(partridge).toBeDefined();
    expect(partridge?.form).toBe('адэжынэцӀыкӀу');
    expect(partridge?.rootId).toBe('R-ADEZHYN');
    expect(partridge?.rootIds).toEqual(['R-ADEZHYN']);
    expect(partridge?.wordFamilyId).toBe('WF-ADEZHYN');
    expect(partridge?.conceptId).toBe('PARTRIDGE');
    expect(partridge?.semanticDomain).toBe('zoology');
    expect(partridge?.scientificName).toBe('Perdix daurica');
    expect(partridge?.dialect).toBe('KBD');
    expect(partridge?.ipa).toBe('/aːdɐʒənɐtsʼəkʷʼ/');

    const ptarmigan = byId.get('L-BRATOV-027');
    expect(ptarmigan).toBeDefined();
    expect(ptarmigan?.form).toBe('адэжынэхужь');
    expect(ptarmigan?.rootId).toBe('R-ADEZHYN');
    expect(ptarmigan?.rootIds).toEqual(['R-ADEZHYN']);
    expect(ptarmigan?.wordFamilyId).toBe('WF-ADEZHYN');
    expect(ptarmigan?.conceptId).toBe('WILLOW_PTARMIGAN');
    expect(ptarmigan?.semanticDomain).toBe('zoology');
    expect(ptarmigan?.dialect).toBe('KBD');
    expect(ptarmigan?.ipa).toBe('/aːdaʒənaxʷʐ/');
  });

  it('2) R-ADA ve WF-ADA içinde kuş kaydı kalmaz; 9 akrabalık kaydı korunur', () => {
    const lexemes = readJson<Array<Record<string, unknown>>>('lexemes.json');
    const roots = readJson<Array<Record<string, unknown>>>('roots.json');
    const families = readJson<Array<Record<string, unknown>>>('families.json');
    const wordFamilies = readJson<Array<Record<string, unknown>>>('word_families.json');

    const adaMembers = lexemes.filter((lx) => lx.wordFamilyId === 'WF-ADA').map((lx) => String(lx.id));
    expect(adaMembers).toHaveLength(9);
    for (const birdId of BIRD_IDS) {
      expect(adaMembers).not.toContain(birdId);
    }
    for (const kinId of KINSHIP_IDS) {
      expect(adaMembers).toContain(kinId);
    }

    const rAda = roots.find((r) => r.id === 'R-ADA');
    expect(rAda).toBeDefined();
    expect(rAda?.lexemeIds).toEqual(['L-DADE', 'L-SHYQHUADE', 'L-ADEM', 'L-APAZHEV-P1-038']);

    const fAda = families.find((f) => f.id === 'WF-ADA');
    expect(fAda?.lexemeCount).toBe(9);
    for (const birdId of BIRD_IDS) {
      expect(fAda?.lexemeIds).not.toContain(birdId);
    }

    const wfAda = wordFamilies.find((w) => w.id === 'WF-ADA');
    for (const birdId of BIRD_IDS) {
      expect(wfAda?.lexemeIds).not.toContain(birdId);
    }
  });

  it('3) R-ADEZHYN ve WF-ADEZHYN ters referans indeksleri üç indeks dosyasında da tutarlıdır', () => {
    const roots = readJson<Array<Record<string, unknown>>>('roots.json');
    const families = readJson<Array<Record<string, unknown>>>('families.json');
    const wordFamilies = readJson<Array<Record<string, unknown>>>('word_families.json');

    const rAdezhyn = roots.find((r) => r.id === 'R-ADEZHYN');
    expect(rAdezhyn).toBeDefined();
    expect(rAdezhyn?.form).toBe('адэжын');
    expect(rAdezhyn?.lexemeIds).toEqual([...BIRD_IDS]);

    const fAdezhyn = families.find((f) => f.id === 'WF-ADEZHYN');
    expect(fAdezhyn).toBeDefined();
    expect(fAdezhyn?.rootIds).toEqual(['R-ADEZHYN']);
    expect(fAdezhyn?.lexemeCount).toBe(3);
    expect(fAdezhyn?.lexemeIds).toEqual([...BIRD_IDS]);

    const wfAdezhyn = wordFamilies.find((w) => w.id === 'WF-ADEZHYN');
    expect(wfAdezhyn).toBeDefined();
    expect(wfAdezhyn?.rootId).toBe('R-ADEZHYN');
    expect(wfAdezhyn?.rootForm).toBe('адэжын');
    expect(wfAdezhyn?.lexemeIds).toEqual([...BIRD_IDS]);
  });
});
