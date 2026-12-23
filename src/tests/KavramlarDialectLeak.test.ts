import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import KavramlarPage from '../../app/kavramlar/page';
import {
  computeHasBothDialects,
  type ConceptTranslationGroup,
} from '@/lib/concept/kavramlarModel';

function getProjectedGroups(): Map<string, ConceptTranslationGroup> {
  const pageElement = KavramlarPage();
  const explorerProps = pageElement.props.children.props as {
    groups: ConceptTranslationGroup[];
  };
  return new Map(explorerProps.groups.map((g) => [g.conceptId, g]));
}

describe('TASK-DIALECT-UI-LEAK-001 & TASK-DIALECT-VARIANT-UI-SAFETY-001 — /kavramlar Doğrulanmış Lehçe Projeksiyonu', () => {
  const groupsByConcept = getProjectedGroups();

  it('1) L-BITKI-00089 (ADY: Зэрджай) KBD sütununa sızmaz', () => {
    const viburnum = groupsByConcept.get('VIBURNUM');
    expect(viburnum).toBeDefined();

    expect(viburnum?.adyLexemes.some((l) => l.id === 'L-BITKI-00089' && l.form === 'Зэрджай')).toBe(true);
    expect(viburnum?.kbdLexemes.some((l) => l.id === 'L-BITKI-00089-kbd')).toBe(false);
    expect(viburnum?.kbdLexemes.some((l) => l.form.toLocaleLowerCase('ru') === 'зэрджай')).toBe(false);
    expect(viburnum?.kbdLexemes.some((l) => l.id === 'L-TOBYLYGHU')).toBe(true);
  });

  it('2) Doğrulanmamış sentetik dialectVariants kesin ADY/KBD karşılığı olarak sütunlara yansıtılmaz', () => {
    const viburnum = groupsByConcept.get('VIBURNUM');
    expect(viburnum).toBeDefined();
    expect(viburnum?.kbdLexemes.some((l) => l.id === 'L-ZERYDZHEY' && l.form === 'зэрыджей' && l.provenance === 'direct')).toBe(true);
    expect(viburnum?.adyLexemes.some((l) => l.id === 'L-ZERYDZHEY-ady')).toBe(false);

    const tree = groupsByConcept.get('TREE');
    expect(tree).toBeDefined();
    expect(tree?.kbdLexemes.some((l) => l.id === 'L-ZERYDZHEY')).toBe(false);
    expect(groupsByConcept.get('WILD_PEAR')?.kbdLexemes.some((l) => l.id === 'L-HAKUNOV-PLANT-212' && l.form === 'хьэкхъужьей')).toBe(true);
    expect(groupsByConcept.get('WILD_PEAR')?.adyLexemes.some((l) => l.id === 'L-HAKUNOV-PLANT-212-ady')).toBe(false);
    expect(groupsByConcept.get('PEAR_TREE')?.adyLexemes.some((l) => l.id === 'L-HAKUNOV-PLANT-159' && l.form === 'къужьчъыг' && l.provenance === 'direct')).toBe(true);

    const windowGroup = groupsByConcept.get('WINDOW');
    expect(windowGroup).toBeDefined();
    expect(windowGroup?.kbdLexemes.some((l) => l.id === 'L-SHHYEGUBZHE' && l.form === 'щхьэгъубжэ')).toBe(true);
    expect(windowGroup?.adyLexemes.some((l) => l.id === 'L-SHHYEGUBZHE-ady' || l.form === 'шъхьэгъубжэ')).toBe(false);
    expect(windowGroup?.adyLexemes.some((l) => l.id === 'L-ADY-T86-047' && l.form === 'шъхьангъупчъ' && l.provenance === 'direct')).toBe(true);
    expect(windowGroup?.hasBothDialects).toBe(true);

    const freedom = groupsByConcept.get('FREEDOM');
    expect(freedom).toBeDefined();
    expect(freedom?.adyLexemes.some((l) => l.id === 'L-SHHYEKHUIT-ady')).toBe(false);
  });

  it('3) TREE bağımsız ADY (чъыгы) ve KBD (къамышыкӀей) kayıtlarıyla ADY ↔ KBD rozetini korur; COMMON жыг kendi sütununda kalır', () => {
    const tree = groupsByConcept.get('TREE');
    expect(tree).toBeDefined();

    expect(tree?.adyLexemes.some((l) => l.id === 'L-CHYGY' && l.form === 'чъыгы' && l.provenance === 'direct')).toBe(true);
    expect(tree?.kbdLexemes.some((l) => l.id === 'L-KBD-02335' && l.form === 'къамышыкӀей' && l.provenance === 'direct')).toBe(true);
    expect(tree?.commonLexemes.some((l) => l.id === 'L-ZHYG' && l.form === 'жыг')).toBe(true);
    expect(tree?.hasBothDialects).toBe(true);
  });

  it('4) COMMON kayıtları (L-VERIFIED-00208, L-KHUZHEY, L-CHYG) aynı kartta 3 kez tekrarlanmaz', () => {
    const boil = groupsByConcept.get('BOIL');
    expect(boil).toBeDefined();
    expect(boil?.kbdLexemes.some((l) => l.id === 'L-VERIFIED-00208' && l.form === 'къэпщтын')).toBe(true);
    expect(boil?.commonLexemes.some((l) => l.id === 'L-IVYK-YN' && l.form === 'ивыкӀын')).toBe(true);
    expect(boil?.adyLexemes.some((l) => l.id.startsWith('L-VERIFIED-00208'))).toBe(false);
    expect(boil?.commonLexemes.some((l) => l.id.startsWith('L-VERIFIED-00208'))).toBe(false);

    const tree = groupsByConcept.get('TREE');
    expect(tree).toBeDefined();
    expect(groupsByConcept.get('PEAR_TREE')?.commonLexemes.some((l) => l.id === 'L-KHUZHEY' && l.form === 'кхъужьей')).toBe(true);
    expect(groupsByConcept.get('PEAR_TREE')?.adyLexemes.some((l) => l.id.startsWith('L-KHUZHEY'))).toBe(false);
    expect(groupsByConcept.get('PEAR_TREE')?.kbdLexemes.some((l) => l.id.startsWith('L-KHUZHEY'))).toBe(false);

    expect(tree?.commonLexemes.some((l) => l.id === 'L-CHYG' && l.form === 'чъыг')).toBe(true);
    expect(tree?.adyLexemes.some((l) => l.id === 'L-CHYG' || l.id.startsWith('L-CHYG-'))).toBe(false);
    expect(tree?.kbdLexemes.some((l) => l.id === 'L-CHYG' || l.id.startsWith('L-CHYG-'))).toBe(false);
  });

  it('5) Tüm kavramlarda sütun tekilliği, COMMON tek-sütun kuralı ve doğrulanmış kaynak kuralı korunur', () => {
    for (const group of groupsByConcept.values()) {
      const adyKeys = group.adyLexemes.map((l) => l.form.toLocaleLowerCase('ru'));
      const kbdKeys = group.kbdLexemes.map((l) => l.form.toLocaleLowerCase('ru'));
      const commonKeys = group.commonLexemes.map((l) => l.form.toLocaleLowerCase('ru'));

      expect(new Set(adyKeys).size).toBe(adyKeys.length);
      expect(new Set(kbdKeys).size).toBe(kbdKeys.length);
      expect(new Set(commonKeys).size).toBe(commonKeys.length);

      const commonIds = new Set(group.commonLexemes.map((c) => c.id));
      for (const lex of group.kbdLexemes) {
        expect(lex.provenance === 'direct' || lex.provenance === 'cross_dialect_verified').toBe(true);
        if (lex.sourceLexemeId) {
          expect(commonIds.has(lex.sourceLexemeId)).toBe(false);
        }
        if (lex.provenance === 'cross_dialect_verified') {
          expect(lex.form).not.toMatch(/(?:чъ|жъ|шъ|чӀ|шӀ)/i);
        }
      }
      for (const lex of group.adyLexemes) {
        expect(lex.provenance === 'direct' || lex.provenance === 'cross_dialect_verified').toBe(true);
        if (lex.sourceLexemeId) {
          expect(commonIds.has(lex.sourceLexemeId)).toBe(false);
        }
        if (lex.provenance === 'cross_dialect_verified') {
          expect(lex.form).not.toMatch(/(?:кхъ|щӀ|фӀ)/i);
        }
      }
    }
  });

  it('6) crossDialectEquivalents (L-WIKT-KBD-29303: уэсчэсей ↔ фыжьыбз) /kavramlar sütunlarına sızıntısız yansır ve ADY ↔ KBD rozeti alır', () => {
    const whiteAsSnow = groupsByConcept.get('WHITE_AS_SNOW');
    expect(whiteAsSnow).toBeDefined();
    expect(whiteAsSnow?.kbdLexemes.some((l) => l.id === 'L-WIKT-KBD-29303' && l.form === 'уэсчэсей' && l.provenance === 'direct')).toBe(true);
    expect(whiteAsSnow?.adyLexemes.some((l) => l.form === 'фыжьыбз' && l.provenance === 'cross_dialect_verified')).toBe(true);
    expect(whiteAsSnow?.hasBothDialects).toBe(true);
  });

  it('7) Kayıt sayıları tutarlıdır ve Ek/diğer (other) kökenli kayıt yoktur (Ek 0 gizlenir)', () => {
    let otherCount = 0;
    for (const group of groupsByConcept.values()) {
      const sumCols = group.adyLexemes.length + group.kbdLexemes.length + group.commonLexemes.length;
      expect(group.totalCount).toBe(sumCols);
      expect(group.uniqueLexemeCount).toBeDefined();
      expect(group.uniqueLexemeCount!).toBeGreaterThan(0);
      expect(group.uniqueLexemeCount!).toBeLessThanOrEqual(sumCols);
      expect(group.hasBothDialects).toBe(
        computeHasBothDialects(group.adyLexemes, group.kbdLexemes, group.commonLexemes),
      );
      for (const l of [...group.adyLexemes, ...group.kbdLexemes, ...group.commonLexemes]) {
        const et = (l.etymologyType || '').trim().toLowerCase();
        if (!['native', 'inherited', 'affix', 'loanword', 'borrowed', 'loan_compound', 'compound', 'derived'].includes(et)) {
          otherCount += 1;
        }
      }
    }
    expect(otherCount).toBe(0);
  });

  it('8) TASK-DIALECT-VARIANT-CANONICAL-CLEANUP-002: bozuk sentetik dialectVariants.adyghe kayıtları temizlenmiş, kabardian ve crossDialectEquivalents korunmuştur', () => {
    const lexPath = path.join(process.cwd(), 'public', 'data', 'linguistic', 'lexemes.json');
    const lexemes = JSON.parse(fs.readFileSync(lexPath, 'utf-8')) as Array<{
      id: string;
      form: string;
      dialectVariants?: { adyghe?: string; kabardian?: string };
      crossDialectEquivalents?: { adyghe?: string[]; kabardian?: string[] };
    }>;
    const byId = new Map(lexemes.map((l) => [l.id, l]));

    for (const lid of [
      'L-NESHCHKHEYAGHUE',
      'L-NEKHYBEU',
      'L-VERIFIED-01193',
      'L-OBSHCHESTVENNE',
      'L-VARENE',
      'L-XUDOZHNIK',
    ]) {
      const lx = byId.get(lid);
      expect(lx).toBeDefined();
      expect(lx?.dialectVariants?.adyghe).toBeUndefined();
      expect(lx?.dialectVariants?.kabardian).toBe(lx?.form);
    }

    const whiteAsSnow = byId.get('L-WIKT-KBD-29303');
    expect(whiteAsSnow?.crossDialectEquivalents?.adyghe).toEqual(['фыжьыбз']);
  });

  it('9) TASK-DIALECT-VARIANT-CONFLICT-RESOLUTION-004: 98 kaynaklı düzeltme uygulanmış ve homonim adayı L-KEYDESHCH-YN REVIEW olarak korunmuştur', () => {
    const lexPath = path.join(process.cwd(), 'public', 'data', 'linguistic', 'lexemes.json');
    const lexemes = JSON.parse(fs.readFileSync(lexPath, 'utf-8')) as Array<{
      id: string;
      form: string;
      dialectVariants?: { adyghe?: string; kabardian?: string };
    }>;
    const byId = new Map(lexemes.map((l) => [l.id, l]));

    const expected: Array<[string, string]> = [
      ['L-KBD-05040', 'шхыухадзэ'],
      ['L-KHUPKHAPSHCH1E', 'хъупхъапкӀэ'],
      ['L-SHCH-Y-UBNEF', 'чӀыхъумбыйнэшъу'],
      ['L-KBD-00014', 'ӀугъэкӀыжьын'],
      ['L-KBD-00057', 'ӀункӀэн'],
      ['L-KBD-02193', 'кӀыщ'],
    ];
    for (const [lid, ady] of expected) {
      const lx = byId.get(lid);
      expect(lx?.dialectVariants?.adyghe).toBe(ady);
      expect(lx?.dialectVariants?.kabardian).toBe(lx?.form);
    }

    const homonymReview = byId.get('L-KEYDESHCH-YN');
    expect(homonymReview?.dialectVariants?.adyghe).toBe('къыдэчӀын');
  });

  it('10) TASK-DIALECT-VARIANT-RISK-CURATION-008: 440 kanıtlı düzeltme uygulanmış, korunan kök/homonim/T1 kayıtları değişmemiştir', () => {
    const raw = fs.readFileSync(
      path.join(process.cwd(), 'public/data/linguistic/lexemes.json'),
      'utf8',
    );
    const lexemes = JSON.parse(raw) as Array<{
      id: string;
      form: string;
      dialectVariants?: { adyghe?: string; kabardian?: string };
    }>;
    expect(lexemes.length).toBeGreaterThanOrEqual(42157);
    const byId = new Map(lexemes.map((l) => [l.id, l]));

    const removedIds = [
      'L-XUZEBLESHYN',
      'L-XUTEKUETEN',
      'L-FETERYPSHCH-E',
      'L-VAGONZEXUE',
      'L-ZEGHEZEXUEZHYN',
      'L-KBD-00745',
    ];
    for (const lid of removedIds) {
      const lx = byId.get(lid);
      expect(lx?.dialectVariants?.adyghe).toBeUndefined();
      expect(lx?.dialectVariants?.kabardian).toBe(lx?.form);
    }

    const replaced: Array<[string, string]> = [
      ['L-GURYSHCH-E', 'гурышӀэ'],
      ['L-KBD-00818', 'гъэшӀожьын'],
      ['L-KBD-00780', 'гъэпщылӀын'],
      ['L-VARETE', 'варьете'],
    ];
    for (const [lid, ady] of replaced) {
      const lx = byId.get(lid);
      expect(lx?.dialectVariants?.adyghe).toBe(ady);
      expect(lx?.dialectVariants?.kabardian).toBe(lx?.form);
    }

    const preserved: Array<[string, string]> = [
      ['L-KUEXU', 'къуф'],
      ['L-HAKUNOV-PLANT-139', 'къэмзакъ'],
      ['L-BRATOV-025', 'кӀупхъ'],
      ['L-KBD-00079', 'Ӏурычъын'],
      ['L-VERIFIED-00122', 'шъхьа'],
    ];
    for (const [lid, ady] of preserved) {
      const lx = byId.get(lid);
      expect(lx?.dialectVariants?.adyghe).toBe(ady);
    }
  });

  it('11) TASK-DIALECT-VARIANT-XUE-SHWO-014: 57 хуэ-→шъо-, 2 эу→ао ve tekil alan düzeltmeleri korunur', () => {
    const raw = fs.readFileSync(
      path.join(process.cwd(), 'public/data/linguistic/lexemes.json'),
      'utf8',
    );
    const lexemes = JSON.parse(raw) as Array<{
      id: string;
      form: string;
      tr?: string;
      senses?: Array<{ tr?: string }>;
      dialectVariants?: { adyghe?: string; kabardian?: string; adygheAlt?: string[] };
    }>;

    const remainingXueShwo = lexemes.filter(
      (l) =>
        (l.form || '').toLowerCase().startsWith('хуэ') &&
        (l.dialectVariants?.adyghe || '').toLowerCase().startsWith('шъо'),
    );
    expect(remainingXueShwo).toHaveLength(0);

    const byId = new Map(lexemes.map((l) => [l.id, l]));
    for (const lid of [
      'L-XUE-KBD',
      'L-XUE-UXUESHCH-E',
      'L-XUEXUEBEN',
      'L-EUELHAUE',
      'L-ZYGEKHEULEIN',
      'L-TEME',
    ]) {
      const lx = byId.get(lid);
      expect(lx).toBeDefined();
      expect(lx?.dialectVariants?.adyghe).toBeUndefined();
      expect(lx?.dialectVariants?.kabardian).toBe(lx?.form);
    }
    expect(byId.get('L-EUELHAUE')?.dialectVariants?.adygheAlt).toEqual(['куохьау', 'фэжъу']);

    const seb = byId.get('L-KEEGHESEBEPYN');
    expect(seb?.tr).toBe('kullanmak, yararlanmak');
    expect(seb?.senses?.[0]?.tr).toBe('kullanmak, yararlanmak');
  });
});
