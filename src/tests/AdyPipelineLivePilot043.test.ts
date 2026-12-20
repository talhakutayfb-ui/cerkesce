import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import KavramlarPage from '../../app/kavramlar/page';
import { GET as searchGet } from '../../app/api/search/route';
import type { ConceptTranslationGroup } from '@/lib/concept/kavramlarModel';
import { buildLexemeIndex, normKey } from '@/lib/lexemeIndex';
import { resolveLexemeSources } from '@/lib/normalizers/lexemeProvenanceResolver';

const LING_DIR = path.join(process.cwd(), 'public', 'data', 'linguistic');

function readJson<T>(fileName: string): T {
  const raw = fs.readFileSync(path.join(LING_DIR, fileName), 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw) as T;
}

const PILOT_ITEMS: Array<[string, string, string, string, string]> = [
  ['L-ADY-CHETY', 'чэты', 'noun', 'CHICKEN', 'L-DZHED'],
  ['L-ADY-TFY', 'тфы', 'num', 'FIVE', 'L-TXU'],
  ['L-ADY-SHWOMP1EZHW', 'шъомпӀэжъ', 'noun', 'COCKROACH', 'L-FEMP1EZH'],
  ['L-ADY-THAK1YN', 'тхьакӀын', 'verb', 'WASH', 'L-THESHCH-YN'],
  ['L-ADY-K1ODYN', 'кӀодын', 'verb', 'DISAPPEAR', 'L-WIKT-KBD-28593'],
];

describe('TASK-ARCHITECTURAL-EXECUTION-043B — 5 Kayıtlı Gerçek ADY Kabul Hattı Pilotu', () => {
  const lexemes = readJson<Array<Record<string, any>>>('lexemes.json');
  const roots = readJson<Array<Record<string, any>>>('roots.json');
  const families = readJson<Array<Record<string, any>>>('families.json');
  const wordFamiliesRaw = readJson<any>('word_families.json');
  const wordFamilies: Array<Record<string, any>> = Array.isArray(wordFamiliesRaw)
    ? wordFamiliesRaw
    : wordFamiliesRaw.families ?? [];
  const morphemes = readJson<Array<Record<string, any>>>('morphemes.json');
  const conceptsRaw = readJson<any>('concepts.json');
  const conceptsList: Array<Record<string, any>> = Array.isArray(conceptsRaw)
    ? conceptsRaw
    : conceptsRaw.concepts ?? Object.values(conceptsRaw);
  const activeConcepts = conceptsList.filter(
    (c) => c && (c.status === undefined || c.status === 'active'),
  );
  const activeConceptIds = new Set(activeConcepts.map((c) => String(c.id || c.conceptId)));
  const byId = new Map(lexemes.map((l) => [String(l.id), l]));

  const pageElement = KavramlarPage();
  const explorerProps = pageElement.props.children.props as {
    groups: ConceptTranslationGroup[];
  };
  const groupsByConcept = new Map(explorerProps.groups.map((g) => [g.conceptId, g]));

  it('1) kanonik sayılar Pilot-043 hedef değerleriyle birebir eşleşir', () => {
    expect(lexemes).toHaveLength(47342);
    expect(lexemes.filter((l) => l.dialect === 'ADY')).toHaveLength(7927);
    expect(lexemes.filter((l) => l.dialect === 'KBD')).toHaveLength(33182);
    expect(lexemes.filter((l) => l.dialect === 'COMMON')).toHaveLength(6233);
    expect(activeConcepts).toHaveLength(17992);
    expect(roots).toHaveLength(4674);
    expect(families).toHaveLength(7952);
    expect(wordFamilies).toHaveLength(7952);
    expect(morphemes).toHaveLength(373);
  });

  it('2) 5 yeni ADY kaydının şeması, kaynak çözümlemesi, IPA kökeni ve kanıtsız kök/aile yasağı korunur', () => {
    const cyrRe = /[А-Яа-яЁёӀӏІі]/;
    for (const [id, form, pos, conceptId, kbdId] of PILOT_ITEMS) {
      const lx = byId.get(id);
      expect(lx).toBeDefined();
      expect(lx?.form).toBe(form);
      expect(lx?.dialect).toBe('ADY');
      expect(lx?.pos).toBe(pos);
      expect(lx?.partOfSpeech).toBe(pos);
      expect(lx?.conceptId).toBe(conceptId);
      expect(activeConceptIds.has(conceptId)).toBe(true);
      expect(lx?.ipaSource).toBe('alphabet-ady-016');
      expect(typeof lx?.ipa === 'string' && lx.ipa.length >= 3).toBe(true);
      expect(cyrRe.test(String(lx?.ipa ?? ''))).toBe(false);
      expect(Array.isArray(lx?.sources) && lx.sources.length >= 6).toBe(true);
      const resolved = resolveLexemeSources(lx?.sources);
      expect(resolved.length).toBeGreaterThanOrEqual(6);
      expect(resolved.every((r) => r.matched)).toBe(true);
      expect(lx?.senses?.[0]?.conceptId).toBe(conceptId);
      expect(lx?.rootId).toBeUndefined();
      expect(lx?.rootIds).toBeUndefined();
      expect(lx?.wordFamilyId).toBeUndefined();
      expect(lx?.derivation).toBeUndefined();
      expect(byId.get(kbdId)?.dialect).toBe('KBD');
      expect(byId.get(kbdId)?.conceptId).toBe(conceptId);
    }
  });

  it('3) buildLexemeIndex ve /api/search 5 pilot ADY biçiminin tamamını doğrudan çözümler', async () => {
    const index = buildLexemeIndex(lexemes as any);
    for (const [id, form, , conceptId] of PILOT_ITEMS) {
      expect(index.get(normKey(form))?.id).toBe(id);

      const res = await searchGet(
        new NextRequest(`http://localhost:3000/api/search?q=${encodeURIComponent(form)}&mode=tam`),
      );
      expect(res.status).toBe(200);
      const body = await res.json();
      const hit = (body.results as Array<Record<string, any>>).find((r) => r.id === id);
      expect(hit).toBeDefined();
      expect(hit?.dialect).toBe('ADY');
      expect(hit?.conceptId).toBe(conceptId);
    }
  }, 30000);

  it('4) /kavramlar projeksiyonunda 5 kavramın tamamı doğrudan ADY ve KBD üyelikleriyle görünür', () => {
    for (const [id, , , conceptId, kbdId] of PILOT_ITEMS) {
      const group = groupsByConcept.get(conceptId);
      expect(group).toBeDefined();
      expect(group?.hasBothDialects).toBe(true);
      expect(group?.adyLexemes.some((l) => l.id === id && l.provenance === 'direct')).toBe(true);
      expect(group?.kbdLexemes.some((l) => l.id === kbdId && l.provenance === 'direct')).toBe(true);
    }
  });
});
