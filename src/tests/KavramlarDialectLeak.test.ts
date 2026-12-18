import { describe, expect, it } from 'vitest';
import KavramlarPage from '../../app/kavramlar/page';
import type { ConceptTranslationGroup } from '@/components/dictionary/KavramlarExplorer';

function getProjectedGroups(): Map<string, ConceptTranslationGroup> {
  const pageElement = KavramlarPage();
  const explorerProps = pageElement.props.children.props as {
    groups: ConceptTranslationGroup[];
  };
  return new Map(explorerProps.groups.map((g) => [g.conceptId, g]));
}

describe('TASK-DIALECT-UI-LEAK-001 — /kavramlar ADY/KBD Karşı-Sütun Sızıntı Koruması', () => {
  const groupsByConcept = getProjectedGroups();

  it('1) L-BITKI-00089 (ADY: Зэрджай) KBD sütununa sızmaz', () => {
    const viburnum = groupsByConcept.get('VIBURNUM');
    expect(viburnum).toBeDefined();

    expect(viburnum?.adyLexemes.some((l) => l.id === 'L-BITKI-00089' && l.form === 'Зэрджай')).toBe(true);
    expect(viburnum?.kbdLexemes.some((l) => l.id === 'L-BITKI-00089-kbd')).toBe(false);
    expect(viburnum?.kbdLexemes.some((l) => l.form.toLocaleLowerCase('ru') === 'зэрджай')).toBe(false);
    expect(viburnum?.kbdLexemes.some((l) => l.id === 'L-TOBYLYGHU')).toBe(true);
  });

  it('2) L-ZERYDZHEY (KBD: зэрыджей) doğrulanmış ADY karşılığı (зэрджай) ile ADY sütununda korunur', () => {
    const tree = groupsByConcept.get('TREE');
    expect(tree).toBeDefined();

    expect(tree?.kbdLexemes.some((l) => l.id === 'L-ZERYDZHEY' && l.form === 'зэрыджей')).toBe(true);
    expect(tree?.adyLexemes.some((l) => l.id === 'L-ZERYDZHEY-ady' && l.form === 'зэрджай')).toBe(true);
  });

  it('3) L-CHYGY (ADY: чъыгы) ADY sütununda kendi kimliğiyle korunur; KBD karşılığı жыг mevcuttur', () => {
    const tree = groupsByConcept.get('TREE');
    expect(tree).toBeDefined();

    expect(tree?.adyLexemes.some((l) => l.id === 'L-CHYGY' && l.form === 'чъыгы')).toBe(true);
    expect(tree?.kbdLexemes.some((l) => l.form === 'жыг')).toBe(true);
  });

  it('4) COMMON kayıtları (L-VERIFIED-00208, L-KHUZHEY, L-CHYG) silinmez ve yeniden sınıflandırılmaz', () => {
    const boil = groupsByConcept.get('BOIL');
    expect(boil).toBeDefined();
    expect(boil?.commonLexemes.some((l) => l.id === 'L-VERIFIED-00208' && l.form === 'къэпщтын')).toBe(true);

    const tree = groupsByConcept.get('TREE');
    expect(tree).toBeDefined();
    expect(tree?.commonLexemes.some((l) => l.id === 'L-KHUZHEY' && l.form === 'кхъужьей')).toBe(true);
    expect(tree?.commonLexemes.some((l) => l.id === 'L-CHYG' && l.form === 'чъыг')).toBe(true);
  });

  it('5) Büyük/küçük harf farklılıkları aynı sütunda tekrar üretmez ve grafem uyumsuz karşı projeksiyon oluşmaz', () => {
    for (const group of groupsByConcept.values()) {
      const adyKeys = group.adyLexemes.map((l) => l.form.toLocaleLowerCase('ru'));
      const kbdKeys = group.kbdLexemes.map((l) => l.form.toLocaleLowerCase('ru'));
      const commonKeys = group.commonLexemes.map((l) => l.form.toLocaleLowerCase('ru'));

      expect(new Set(adyKeys).size).toBe(adyKeys.length);
      expect(new Set(kbdKeys).size).toBe(kbdKeys.length);
      expect(new Set(commonKeys).size).toBe(commonKeys.length);

      for (const lex of group.kbdLexemes) {
        if (lex.id.endsWith('-kbd') && !group.commonLexemes.some((c) => `${c.id}-kbd` === lex.id)) {
          expect(lex.form).not.toMatch(/(?:чъ|жъ|шъ|шӀ)/i);
        }
      }
      for (const lex of group.adyLexemes) {
        if (lex.id.endsWith('-ady') && !group.commonLexemes.some((c) => `${c.id}-ady` === lex.id)) {
          expect(lex.form).not.toMatch(/щӀ/i);
        }
      }
    }
  });

  it('6) crossDialectEquivalents (L-WIKT-KBD-29303: уэсчэсей ↔ фыжьыбз) /kavramlar sütunlarına sızıntısız yansır', () => {
    const whiteAsSnow = groupsByConcept.get('WHITE_AS_SNOW');
    expect(whiteAsSnow).toBeDefined();
    expect(whiteAsSnow?.kbdLexemes.some((l) => l.id === 'L-WIKT-KBD-29303' && l.form === 'уэсчэсей')).toBe(true);
    expect(whiteAsSnow?.adyLexemes.some((l) => l.form === 'фыжьыбз')).toBe(true);
  });

  it('7) benzersiz Lexeme ID sayımı lehçe üyelik toplamını aşmaz ve pozitif kalır', () => {
    for (const group of groupsByConcept.values()) {
      expect(group.uniqueLexemeCount).toBeDefined();
      expect(group.uniqueLexemeCount!).toBeGreaterThan(0);
      expect(group.uniqueLexemeCount!).toBeLessThanOrEqual(
        group.adyLexemes.length + group.kbdLexemes.length + group.commonLexemes.length,
      );
    }
  });
});
