import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import KavramlarPage from '../../app/kavramlar/page';
import type { ConceptTranslationGroup } from '@/lib/concept/kavramlarModel';

const LING_DIR = path.join(process.cwd(), 'public', 'data', 'linguistic');

function readJson<T>(fileName: string): T {
  const raw = fs.readFileSync(path.join(LING_DIR, fileName), 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw) as T;
}

function getProjectedGroups(): Map<string, ConceptTranslationGroup> {
  const pageElement = KavramlarPage();
  const explorerProps = pageElement.props.children.props as {
    groups: ConceptTranslationGroup[];
  };
  return new Map(explorerProps.groups.map((g) => [g.conceptId, g]));
}

describe('TASK-WAVE-3B-036 — POS, Homonim ve Rusça Parser Kalitesi', () => {
  const lexemes = readJson<Array<Record<string, any>>>('lexemes.json');
  const roots = readJson<Array<Record<string, any>>>('roots.json');
  const families = readJson<Array<Record<string, any>>>('families.json');
  const wordFamiliesRaw = readJson<any>('word_families.json');
  const wordFamilies: Array<Record<string, any>> = Array.isArray(wordFamiliesRaw)
    ? wordFamiliesRaw
    : wordFamiliesRaw.families ?? [];
  const morphemes = readJson<Array<Record<string, any>>>('morphemes.json');
  const concepts = readJson<Array<Record<string, any>>>('concepts.json');

  const byId = new Map(lexemes.map((l) => [String(l.id), l]));
  const groupsByConcept = getProjectedGroups();

  it('1) kanonik sayılar değişmeden korunur', () => {
    expect(lexemes).toHaveLength(47601);
    expect(lexemes.filter((l) => l.dialect === 'ADY')).toHaveLength(8183);
    expect(lexemes.filter((l) => l.dialect === 'KBD')).toHaveLength(33184);
    expect(lexemes.filter((l) => l.dialect === 'COMMON')).toHaveLength(6234);
    expect(concepts.filter((c) => c.status === 'active')).toHaveLength(18009);
    expect(roots).toHaveLength(4674);
    expect(families).toHaveLength(7952);
    expect(wordFamilies).toHaveLength(7952);
    expect(morphemes).toHaveLength(373);
  });

  it('2) öncelikli 6 kayıt düzeltmesi ve KEEP kararları doğrulanır', () => {
    const v = byId.get('L-VERIFIED-02530');
    expect(v?.tr).toBe('tıkız');
    expect(v?.meaning).toBe('tıkız');
    expect(v?.senses?.[0]?.tr).toBe('tıkız');
    expect(v?.pos).toBe('adj');

    const m = byId.get('L-MASHCH-ESHCH');
    expect(m?.pos).toBe('adv');
    expect(m?.partOfSpeech).toBe('adv');

    const izu = byId.get('L-IZU-2');
    expect(izu?.pos).toBe('adv');
    expect(izu?.partOfSpeech).toBe('adv');
    expect(izu?.senses?.[0]?.ru).toBe('полностью, целиком');

    const shekKbd = byId.get('L-WIKT-KBD-28012');
    const shekAdy = byId.get('L-ADY-SHEK1Y');
    expect(shekKbd?.conceptId).toBe('FABRIC');
    expect(shekKbd?.concept).toBe('FABRIC');
    expect(shekAdy?.conceptId).toBe('FABRIC');
    expect(shekAdy?.concept).toBe('FABRIC');
    expect(shekAdy?.senses?.[0]?.conceptId).toBe('FABRIC');
    expect(shekAdy?.senses?.[0]?.conceptIds).toEqual(['FABRIC']);

    const fabricGroup = groupsByConcept.get('FABRIC');
    expect(fabricGroup?.hasBothDialects).toBe(true);
    expect(fabricGroup?.adyLexemes.some((e) => e.id === 'L-ADY-SHEK1Y')).toBe(true);
    expect(fabricGroup?.kbdLexemes.some((e) => e.id === 'L-WIKT-KBD-28012')).toBe(true);

    expect(byId.get('L-ADY-GHESH1ON')?.conceptId).toBe('NURTURE');
    expect(byId.get('L-ADY-ZEON')?.conceptId).toBe('WAR_BATTLE');
  });

  it('3) senses[].ru içinde Type: ... Definitions: parser artığı 0 olarak kalır', () => {
    const typeDefRe = /Type:\s*[a-zA-Z]+\s*Definitions:/;
    const bad = lexemes.filter((l) =>
      (l.senses ?? []).some((s: Record<string, any>) => typeDefRe.test(String(s?.ru ?? ''))),
    );
    expect(bad).toHaveLength(0);
  });

  it('4) doğrulanmış POS ve Rusça parser temizlikleri korunur', () => {
    expect(byId.get('L-MAXUEM')?.pos).toBe('adv');
    expect(byId.get('L-NEGHESA')?.pos).toBe('adj');
    expect(byId.get('L-APXUEDESHCH')?.pos).toBe('pron');
    expect(byId.get('L-MASHINNE')?.pos).toBe('adj');
    expect(byId.get('L-INYSHXUEZH')?.pos).toBe('adj');

    expect(byId.get('L-KBD-01613')?.ru).toBe('быть непримиримым друг к другу.');
    expect(byId.get('L-KBD-02181')?.ru).toBe('быть бесхитростным.');
    expect(byId.get('L-KBD-04828')?.ru).toBe('быть расстроенным, удручённым.');
    expect(String(byId.get('L-PSHCH-ENU')?.ru ?? '')).not.toMatch(/см\./i);
    expect(byId.get('L-KHYEN')?.ru).toBe('сысын; колебаться');
    expect(byId.get('L-PASHCHHE')?.ru).toBe('место, пространство перед кем-чем-л.');
  });

  it('5) Expansion-035 kayıtlarına kök/aile eklenmediği doğrulanır', () => {
    const exp35 = lexemes.slice(42348, 42424);
    expect(exp35).toHaveLength(76);
    for (const lx of exp35) {
      expect(lx.dialect).toBe('ADY');
      expect(lx.rootId).toBeUndefined();
      expect(lx.wordFamilyId).toBeUndefined();
    }
  });
});
