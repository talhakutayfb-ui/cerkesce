import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import KavramlarPage from '../../app/kavramlar/page';
import type { ConceptTranslationGroup } from '@/lib/concept/kavramlarModel';
import { buildLexemeIndex, normKey } from '@/lib/lexemeIndex';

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

describe('TASK-INDEPENDENT-ADY-PILOT-028 — Bağımsız ADY Lexeme Pilotu', () => {
  const lexemes = readJson<Array<Record<string, any>>>('lexemes.json');
  const roots = readJson<Array<Record<string, any>>>('roots.json');
  const families = readJson<Array<Record<string, any>>>('families.json');
  const wordFamilies = readJson<Array<Record<string, any>>>('word_families.json');
  const conceptsRaw = readJson<any>('concepts.json');
  const conceptsList: Array<Record<string, any>> = Array.isArray(conceptsRaw)
    ? conceptsRaw
    : conceptsRaw.concepts ?? Object.values(conceptsRaw);
  const activeConcepts = conceptsList.filter(
    (c) => c && (c.status === undefined || c.status === 'active'),
  );

  const byId = new Map(lexemes.map((l) => [String(l.id), l]));
  const groupsByConcept = getProjectedGroups();

  it('1) kanonik sayılar ve lehçe dağılımı hedef değerlerle birebir eşleşir', () => {
    expect(lexemes).toHaveLength(42298);
    expect(lexemes.filter((l) => l.dialect === 'ADY')).toHaveLength(2883);
    expect(lexemes.filter((l) => l.dialect === 'KBD')).toHaveLength(33182);
    expect(lexemes.filter((l) => l.dialect === 'COMMON')).toHaveLength(6233);
    expect(roots).toHaveLength(4674);
    expect(families).toHaveLength(7952);
    expect(wordFamilies).toHaveLength(7952);
    expect(activeConcepts).toHaveLength(17991);
  });

  it('2) 3 yeni bağımsız ADY kaydı geçerli Concept ve kaynaklarla eklendi; kanıtsız Root/WordFamily bağlanmadı', () => {
    const expectedNew: Array<[string, string, string]> = [
      ['L-ADY-CH1Y', 'чӀы', 'EARTH'],
      ['L-ADY-LHAKO', 'лъакъо', 'LEG_FOOT'],
      ['L-ADY-GUPSHYSE', 'гупшысэ', 'THOUGHT'],
    ];

    for (const [id, form, conceptId] of expectedNew) {
      const lx = byId.get(id);
      expect(lx).toBeDefined();
      expect(lx?.form).toBe(form);
      expect(lx?.dialect).toBe('ADY');
      expect(lx?.pos).toBe('noun');
      expect(lx?.partOfSpeech).toBe('noun');
      expect(lx?.conceptId).toBe(conceptId);
      expect(Array.isArray(lx?.senses) && lx.senses.length > 0).toBe(true);
      expect(Array.isArray(lx?.sources) && lx.sources.length > 0).toBe(true);

      expect(lx?.rootId).toBeUndefined();
      expect(lx?.rootIds).toBeUndefined();
      expect(lx?.wordFamilyId).toBeUndefined();
      expect(lx?.root).toBeUndefined();
      expect(lx?.rootForm).toBeUndefined();
      expect(lx?.derivation).toBeUndefined();
    }
  });

  it('3) arama indeksi (buildLexemeIndex) 5 pilot ADY biçimini bağımsız ADY kayıtlarına çözümler', () => {
    const index = buildLexemeIndex(lexemes as any);

    const expected: Array<[string, string]> = [
      ['чӀы', 'L-ADY-CH1Y'],
      ['лъакъо', 'L-ADY-LHAKO'],
      ['гупшысэ', 'L-ADY-GUPSHYSE'],
      ['Ӏапэ', 'L-APE-ADY'],
      ['адрычӀ', 'L-ADY-HUVAJ-001'],
    ];

    for (const [form, id] of expected) {
      const hit = index.get(normKey(form));
      expect(hit?.id).toBe(id);
    }
  });

  it('4) /kavramlar projeksiyonunda 5 pilot kavram doğrudan ADY üyeliği ve ADY ↔ KBD rozeti taşır; L-LHAKUE ve L-1EPE KBD sütunundadır', () => {
    const expectedDirectAdy: Array<[string, string]> = [
      ['EARTH', 'L-ADY-CH1Y'],
      ['LEG_FOOT', 'L-ADY-LHAKO'],
      ['FINGER', 'L-APE-ADY'],
      ['THOUGHT', 'L-ADY-GUPSHYSE'],
      ['OTHER_SIDE', 'L-ADY-HUVAJ-001'],
    ];

    for (const [conceptId, adyId] of expectedDirectAdy) {
      const group = groupsByConcept.get(conceptId);
      expect(group).toBeDefined();
      expect(group?.hasBothDialects).toBe(true);
      expect(group?.adyLexemes.some((l) => l.id === adyId && l.provenance === 'direct')).toBe(true);
    }

    const legFoot = groupsByConcept.get('LEG_FOOT');
    expect(legFoot?.kbdLexemes.some((l) => l.id === 'L-LHAKUE')).toBe(true);
    expect(legFoot?.commonLexemes.some((l) => l.id === 'L-LHAKUE')).toBe(false);

    const finger = groupsByConcept.get('FINGER');
    expect(finger?.kbdLexemes.some((l) => l.id === 'L-1EPE')).toBe(true);
    expect(finger?.commonLexemes.some((l) => l.id === 'L-1EPE')).toBe(false);
  });

  it('5) eşlik eden onarımlar (L-LHAKUE, L-1EPE, L-APE-ADY) ve korunan kayıtlar (L-ADY-HUVAJ-001, L-GUPSHYS) tutarlıdır', () => {
    expect(byId.get('L-LHAKUE')?.dialect).toBe('KBD');
    expect(byId.get('L-1EPE')?.dialect).toBe('KBD');

    const apeAdy = byId.get('L-APE-ADY');
    expect(apeAdy).toBeDefined();
    expect(apeAdy?.rootId).toBe('R-1E');
    expect(apeAdy?.rootIds).toEqual(['R-1E']);
    expect(apeAdy?.wordFamilyId).toBe('WF-1E');
    expect(apeAdy?.root).toBe('Ӏэ');
    expect(apeAdy?.rootForm).toBe('Ӏэ');
    expect(apeAdy?.dialectVariants?.kabardian).toBe('Ӏэпэ');
    expect(Array.isArray(apeAdy?.sources) && apeAdy.sources.length > 0).toBe(true);

    expect(byId.get('L-ADY-HUVAJ-001')?.dialect).toBe('ADY');
    expect(byId.get('L-ADY-HUVAJ-001')?.conceptId).toBe('OTHER_SIDE');
    expect(byId.get('L-GUPSHYS')?.dialect).toBe('ADY');
    expect(byId.get('L-GUPSHYS')?.conceptId).toBe('THOUGHT');
  });
});
