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

describe('TASK-CONCEPT-IDENTITY-RESOLUTION-033 — Kavram Kimliği, Homonim Ayrımı ve POS Kapanışı', () => {
  const lexemes = readJson<Array<Record<string, any>>>('lexemes.json');
  const concepts = readJson<Array<Record<string, any>>>('concepts.json');
  const conceptTr = readJson<Record<string, string>>('concept-tr.json');
  const conceptMapping = readJson<Record<string, string>>('concept_mapping.json');
  const roots = readJson<Array<Record<string, any>>>('roots.json');
  const families = readJson<Array<Record<string, any>>>('families.json');
  const wordFamiliesRaw = readJson<any>('word_families.json');
  const wordFamilies: Array<Record<string, any>> = Array.isArray(wordFamiliesRaw)
    ? wordFamiliesRaw
    : wordFamiliesRaw.families ?? [];
  const morphemes = readJson<Array<Record<string, any>>>('morphemes.json');

  const byId = new Map(lexemes.map((l) => [String(l.id), l]));
  const conceptById = new Map(concepts.map((c) => [String(c.id), c]));
  const groupsByConcept = getProjectedGroups();

  it('1) kanonik sayılar Task-033 hedef değerleriyle birebir eşleşir', () => {
    expect(lexemes).toHaveLength(47676);
    expect(lexemes.filter((l) => l.dialect === 'ADY')).toHaveLength(8257);
    expect(lexemes.filter((l) => l.dialect === 'KBD')).toHaveLength(33185);
    expect(lexemes.filter((l) => l.dialect === 'COMMON')).toHaveLength(6234);
    expect(concepts).toHaveLength(17959);
    expect(concepts.every((c) => c.status === 'active')).toBe(true);
    expect(roots).toHaveLength(4674);
    expect(families).toHaveLength(7952);
    expect(wordFamilies).toHaveLength(7952);
    expect(morphemes).toHaveLength(373);
  });

  it('2) Paket A: VILLIAN emekli edildi; L-WIKT-KBD-30310 ve L-ADY-BZEDZHASH1E aktif VILLAIN altında', () => {
    expect(conceptById.has('VILLIAN')).toBe(false);
    expect(conceptTr['VILLIAN']).toBeUndefined();
    expect(conceptMapping['villian']).toBe('VILLAIN');

    const villain = conceptById.get('VILLAIN');
    expect(villain).toBeDefined();
    expect(villain?.status).toBe('active');
    expect(villain?.tr).toBe('alçak, kötü adam, cani');
    expect(villain?.en).toBeTruthy();
    expect(villain?.ru).toBeTruthy();
    expect(villain?.ar).toBeTruthy();

    const kbd = byId.get('L-WIKT-KBD-30310');
    const ady = byId.get('L-ADY-BZEDZHASH1E');
    expect(kbd?.conceptId).toBe('VILLAIN');
    expect(kbd?.concept).toBe('VILLAIN');
    expect(kbd?.form).toBe('бзаджащӀэ');
    expect(kbd?.dialect).toBe('KBD');
    expect(kbd?.rootId).toBe('R-BZAJ');
    expect(kbd?.rootIds).toEqual(['R-BZAJ', 'R-SH1Y']);
    expect(kbd?.wordFamilyId).toBe('WF-BZAJ');

    expect(ady?.conceptId).toBe('VILLAIN');
    expect(ady?.concept).toBe('VILLAIN');
    expect(ady?.form).toBe('бзэджашӀэ');
    expect(ady?.dialect).toBe('ADY');
    expect(ady?.senses?.[0]?.conceptId).toBe('VILLAIN');
    expect(ady?.senses?.[0]?.conceptIds).toEqual(['VILLAIN']);
    expect(ady?.rootId).toBeUndefined();
    expect(ady?.wordFamilyId).toBeUndefined();

    expect(lexemes.filter((l) => l.conceptId === 'VILLIAN' || l.concept === 'VILLIAN')).toHaveLength(0);
    expect(roots.some((r) => JSON.stringify(r).includes('VILLIAN'))).toBe(false);
    expect(families.some((f) => JSON.stringify(f).includes('VILLIAN'))).toBe(false);
    expect(wordFamilies.some((w) => JSON.stringify(w).includes('VILLIAN'))).toBe(false);

    const group = groupsByConcept.get('VILLAIN');
    expect(group).toBeDefined();
    expect(group?.hasBothDialects).toBe(true);
    expect(group?.adyLexemes.some((e) => e.id === 'L-ADY-BZEDZHASH1E' && e.provenance === 'direct')).toBe(true);
    expect(group?.kbdLexemes.some((e) => e.id === 'L-WIKT-KBD-30310' && e.provenance === 'direct')).toBe(true);
  });

  it('3) Paket B: AXLEPIN_CART_AXLE_WHICH emekli edildi; AXLE_PIN aktif ve AXLE ile ayrı', () => {
    expect(conceptById.has('AXLEPIN_CART_AXLE_WHICH')).toBe(false);
    expect(conceptTr['AXLEPIN_CART_AXLE_WHICH']).toBeUndefined();

    const axlePin = conceptById.get('AXLE_PIN');
    expect(axlePin).toBeDefined();
    expect(axlePin?.status).toBe('active');
    expect(axlePin?.tr).toBe('dingil pimi, tekerlek çivisi');
    expect(axlePin?.en).toBe('linchpin, axle pin');
    expect(axlePin?.ru).toBe('чека (на оси телеги)');
    expect(axlePin?.ar).toBe('مسمار المحور، مسمار مثبت العجلة');
    expect(conceptTr['AXLE_PIN']).toBe('dingil pimi, tekerlek çivisi');

    const kbd = byId.get('L-WIKT-KBD-30357');
    const ady = byId.get('L-ADY-KUPE1UN');
    expect(kbd?.conceptId).toBe('AXLE_PIN');
    expect(kbd?.concept).toBe('AXLE_PIN');
    expect(kbd?.form).toBe('гупэӀунэ');
    expect(kbd?.dialect).toBe('KBD');
    expect(kbd?.rootId).toBe('R-GU');
    expect(kbd?.rootIds).toEqual(['R-GU', 'R-N', 'R-P']);
    expect(kbd?.wordFamilyId).toBe('WF-GU');

    expect(ady?.conceptId).toBe('AXLE_PIN');
    expect(ady?.concept).toBe('AXLE_PIN');
    expect(ady?.form).toBe('купэӀун');
    expect(ady?.dialect).toBe('ADY');
    expect(ady?.senses?.[0]?.conceptId).toBe('AXLE_PIN');
    expect(ady?.senses?.[0]?.conceptIds).toEqual(['AXLE_PIN']);
    expect(ady?.rootId).toBeUndefined();
    expect(ady?.wordFamilyId).toBeUndefined();

    const axleMembers = lexemes.filter((l) => l.conceptId === 'AXLE');
    expect(conceptById.has('AXLE')).toBe(true);
    expect(axleMembers).toHaveLength(4);
    expect(axleMembers.some((l) => l.id === 'L-WIKT-KBD-30357' || l.id === 'L-ADY-KUPE1UN')).toBe(false);

    expect(lexemes.filter((l) => l.conceptId === 'AXLEPIN_CART_AXLE_WHICH' || l.concept === 'AXLEPIN_CART_AXLE_WHICH')).toHaveLength(0);
    expect(roots.some((r) => JSON.stringify(r).includes('AXLEPIN_CART_AXLE_WHICH'))).toBe(false);
    expect(families.some((f) => JSON.stringify(f).includes('AXLEPIN_CART_AXLE_WHICH'))).toBe(false);
    expect(wordFamilies.some((w) => JSON.stringify(w).includes('AXLEPIN_CART_AXLE_WHICH'))).toBe(false);

    const group = groupsByConcept.get('AXLE_PIN');
    expect(group).toBeDefined();
    expect(group?.hasBothDialects).toBe(true);
    expect(group?.adyLexemes.some((e) => e.id === 'L-ADY-KUPE1UN' && e.provenance === 'direct')).toBe(true);
    expect(group?.kbdLexemes.some((e) => e.id === 'L-WIKT-KBD-30357' && e.provenance === 'direct')).toBe(true);
  });

  it('4) Paket C: L-VERIFIED-02530 (фэигъу) POS=adj ve Rusça anlamı Tharkaho ile hizalandı', () => {
    const lx = byId.get('L-VERIFIED-02530');
    expect(lx).toBeDefined();
    expect(lx?.form).toBe('фэигъу');
    expect(lx?.dialect).toBe('ADY');
    expect(lx?.conceptId).toBe('PLUMP');
    expect(lx?.pos).toBe('adj');
    expect(lx?.partOfSpeech).toBe('adj');
    expect(lx?.ru).toBe('упитанный, полнотелый');
    expect(lx?.translations?.ru).toBe('упитанный, полнотелый');
    expect(lx?.senses?.[0]?.ru).toBe('упитанный, полнотелый');
    expect(lx?.rootId).toBe('R-FE');
    expect(lx?.rootIds).toEqual(['R-FE']);
    expect(lx?.wordFamilyId).toBe('WF-FA');
  });
});
