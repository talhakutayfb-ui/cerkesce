import { describe, expect, it } from 'vitest';
import {
  computeHasBothDialects,
  computeUniqueLexemeCount,
  isNonWordOrigin,
  matchesOriginFilter,
  projectConceptGroupByOrigin,
  projectConceptGroupByStructure,
  type ConceptTranslationGroup,
} from '@/components/dictionary/KavramlarExplorer';

const baseTranslations = { tr: ['test'], en: ['test'], ru: ['тест'], ar: [] };

function makeGroup(overrides: Partial<ConceptTranslationGroup>): ConceptTranslationGroup {
  return {
    conceptId: 'TEST',
    titleCircassian: 'тест',
    titleTr: 'test',
    subtitleEn: 'test',
    subtitleRu: 'тест',
    adyLexemes: [],
    kbdLexemes: [],
    commonLexemes: [],
    totalCount: 0,
    hasBothDialects: false,
    isBroadBucket: false,
    searchBlob: 'test',
    ...overrides,
  };
}

describe('TASK-CONCEPT-ORIGIN-FILTER-001 & TASK-CONCEPT-DIALECT-BADGE-001', () => {
  it('matchesOriginFilter 5 köken kategorisini doğru sınıflandırır', () => {
    expect(matchesOriginFilter('native', 'native')).toBe(true);
    expect(matchesOriginFilter('loanword', 'native')).toBe(false);
    expect(matchesOriginFilter('borrowed', 'native')).toBe(false);
    expect(matchesOriginFilter('loan_compound', 'native')).toBe(false);

    expect(matchesOriginFilter('loanword', 'loan')).toBe(true);
    expect(matchesOriginFilter('borrowed', 'loan')).toBe(true);
    expect(matchesOriginFilter('loan_compound', 'loan')).toBe(false);

    expect(matchesOriginFilter('loan_compound', 'loan_compound')).toBe(true);
    expect(matchesOriginFilter('loanword', 'loan_compound')).toBe(false);

    expect(matchesOriginFilter('compound', 'compound')).toBe(true);
    expect(matchesOriginFilter('derived', 'derived')).toBe(true);
    expect(matchesOriginFilter('native', 'compound')).toBe(false);
    expect(matchesOriginFilter('compound', 'derived')).toBe(false);

    // "Diğer" yalnızca varyant / ek / hibrit / ifade / belirsiz türleri kapsar
    // (TASK-KAVRAMLAR-ORIGIN-OTHER-001: birleşik ve türetilmiş kendi filtrelerine taşındı).
    expect(matchesOriginFilter('compound', 'other')).toBe(false);
    expect(matchesOriginFilter('derived', 'other')).toBe(false);
    expect(matchesOriginFilter('variant', 'other')).toBe(true);
    expect(matchesOriginFilter('affix', 'other')).toBe(true);
    expect(matchesOriginFilter('unknown', 'other')).toBe(true);
    expect(matchesOriginFilter(undefined, 'other')).toBe(true);
    expect(matchesOriginFilter('', 'other')).toBe(true);

    expect(matchesOriginFilter(undefined, 'ALL')).toBe(true);
    expect(matchesOriginFilter('loanword', 'ALL')).toBe(true);
  });

  it('TASK-KAVRAMLAR-ORIGIN-OTHER-001: isNonWordOrigin yalnızca ek ve belirsiz türleri sözcük kartlarından ayırır', () => {
    expect(isNonWordOrigin('affix')).toBe(true);
    expect(isNonWordOrigin('unknown')).toBe(true);
    expect(isNonWordOrigin('AFFIX')).toBe(true);
    expect(isNonWordOrigin(undefined)).toBe(false);
    expect(isNonWordOrigin('')).toBe(false);
    expect(isNonWordOrigin('variant')).toBe(false);
    expect(isNonWordOrigin('compound')).toBe(false);
    expect(isNonWordOrigin('derived')).toBe(false);
    expect(isNonWordOrigin('native')).toBe(false);
  });

  it('ABORTION: L-ABORT otomatik lehçe projeksiyonunda ADY ↔ KBD rozeti göstermez, lehçe bilgisini korur', () => {
    const abortionGroup = makeGroup({
      conceptId: 'ABORTION',
      titleCircassian: 'аборт',
      titleTr: 'kürtaj',
      adyLexemes: [
        {
          id: 'L-ABORT-ady',
          form: 'аборт',
          dialect: 'ADY',
          partOfSpeech: 'noun',
          etymologyType: 'loanword',
          dialectVariants: { adyghe: 'аборт', kabardian: 'аборт' },
          translations: { tr: ['kürtaj'], en: ['abortion'], ru: ['аборт'], ar: [] },
        },
      ],
      kbdLexemes: [
        {
          id: 'L-ABORT',
          form: 'аборт',
          dialect: 'KBD',
          partOfSpeech: 'noun',
          etymologyType: 'loanword',
          dialectVariants: { adyghe: 'аборт', kabardian: 'аборт' },
          translations: { tr: ['kürtaj'], en: ['abortion'], ru: ['аборт'], ar: [] },
        },
      ],
      commonLexemes: [],
      totalCount: 2,
      hasBothDialects: true,
      searchBlob: 'abortion kürtaj abortion аборт',
    });

    expect(projectConceptGroupByOrigin(abortionGroup, 'native')).toBeNull();

    const loanView = projectConceptGroupByOrigin(abortionGroup, 'loan');
    expect(loanView).not.toBeNull();
    expect(loanView?.conceptId).toBe('ABORTION');
    expect(loanView?.adyLexemes).toHaveLength(1);
    expect(loanView?.kbdLexemes).toHaveLength(1);
    expect(loanView?.hasBothDialects).toBe(false);

    const allView = projectConceptGroupByOrigin(abortionGroup, 'ALL');
    expect(allView).not.toBeNull();
    expect(allView?.hasBothDialects).toBe(false);
  });

  it('DIALECT: COMMON абдзэ ve KBD loanword диалект karışmaz; COMMON bağımsız ADY/KBD sayılmaz', () => {
    const dialectGroup = makeGroup({
      conceptId: 'DIALECT',
      titleCircassian: 'абдзэ • диалект',
      titleTr: 'Abzeh lehçesi',
      adyLexemes: [
        { id: 'L-AUTO-00100-ady', form: 'абдзэ', dialect: 'ADY', partOfSpeech: 'noun', etymologyType: 'native', translations: baseTranslations },
      ],
      kbdLexemes: [
        { id: 'L-AUTO-00100-kbd', form: 'абдзэ', dialect: 'KBD', partOfSpeech: 'noun', etymologyType: 'native', translations: baseTranslations },
        { id: 'L-WIKT-KBD-28081', form: 'диалект', dialect: 'KBD', partOfSpeech: 'noun', etymologyType: 'loanword', translations: baseTranslations },
      ],
      commonLexemes: [
        { id: 'L-AUTO-00100', form: 'абдзэ', dialect: 'COMMON', partOfSpeech: 'noun', etymologyType: 'native', translations: baseTranslations },
      ],
      totalCount: 3,
      hasBothDialects: true,
      searchBlob: 'dialect abzeh lehçesi абдзэ диалект',
    });

    const nativeView = projectConceptGroupByOrigin(dialectGroup, 'native');
    expect(nativeView).not.toBeNull();
    expect(nativeView?.adyLexemes.map((l) => l.form)).toEqual(['абдзэ']);
    expect(nativeView?.kbdLexemes.map((l) => l.form)).toEqual(['абдзэ']);
    expect(nativeView?.commonLexemes.map((l) => l.form)).toEqual(['абдзэ']);
    expect(nativeView?.hasBothDialects).toBe(false);
    expect(nativeView?.searchBlob).toContain('абдзэ');
    expect(nativeView?.searchBlob).not.toContain('диалект');

    const loanView = projectConceptGroupByOrigin(dialectGroup, 'loan');
    expect(loanView).not.toBeNull();
    expect(loanView?.adyLexemes).toHaveLength(0);
    expect(loanView?.kbdLexemes.map((l) => l.form)).toEqual(['диалект']);
    expect(loanView?.hasBothDialects).toBe(false);

    const allView = projectConceptGroupByOrigin(dialectGroup, 'ALL');
    expect(allView?.hasBothDialects).toBe(false);
  });

  it('WORLD: yerli lehçe bağlantıları korunur, yalnızca alıntı filtresinde otomatik projeksiyon rozeti kapanır', () => {
    const worldGroup = makeGroup({
      conceptId: 'WORLD',
      titleCircassian: 'дуней • вагъуэлэкъум',
      titleTr: 'dünya',
      adyLexemes: [
        { id: 'L-VAGHUELEKUEM-ady', form: 'жъуагъуэлэкъум', dialect: 'ADY', partOfSpeech: 'noun', etymologyType: 'native', translations: baseTranslations },
        { id: 'L-DUNEY-ady', form: 'дунай', dialect: 'ADY', partOfSpeech: 'noun', etymologyType: 'borrowed', translations: baseTranslations },
      ],
      kbdLexemes: [
        { id: 'L-VAGHUELEKUEM', form: 'вагъуэлэкъум', dialect: 'KBD', partOfSpeech: 'noun', etymologyType: 'native', translations: baseTranslations },
        { id: 'L-DUNEY', form: 'дуней', dialect: 'KBD', partOfSpeech: 'noun', etymologyType: 'borrowed', translations: baseTranslations },
      ],
      commonLexemes: [
        { id: 'L-AKHRET', form: 'ахърэт', dialect: 'COMMON', partOfSpeech: 'noun', etymologyType: 'borrowed', translations: baseTranslations },
      ],
      totalCount: 4,
      hasBothDialects: true,
      searchBlob: 'world dünya дуней вагъуэлэкъум',
    });

    const nativeView = projectConceptGroupByOrigin(worldGroup, 'native');
    expect(nativeView?.hasBothDialects).toBe(true);

    const allView = projectConceptGroupByOrigin(worldGroup, 'ALL');
    expect(allView?.hasBothDialects).toBe(true);

    const loanView = projectConceptGroupByOrigin(worldGroup, 'loan');
    expect(loanView?.hasBothDialects).toBe(false);
  });

  it('bağımsız ADY ve KBD sözlük tanıklıkları varsa alıntılarda dahi ADY ↔ KBD rozeti korunur', () => {
    expect(
      computeHasBothDialects(
        [{ id: 'L-INDEP-ADY', form: 'тест', dialect: 'ADY', partOfSpeech: 'noun', etymologyType: 'loanword', translations: baseTranslations }],
        [{ id: 'L-INDEP-KBD', form: 'тест', dialect: 'KBD', partOfSpeech: 'noun', etymologyType: 'loanword', translations: baseTranslations }],
        [],
      ),
    ).toBe(true);
  });

  it('OCTOBER: köken filtresinde titleTr ve subtitleEn yalnızca filtrelenen alt kümeden türetilir (Rusça sızıntısı önlenir)', () => {
    const octoberGroup = makeGroup({
      conceptId: 'OCTOBER',
      titleCircassian: 'жэпуэгъуэ • октябрь',
      titleTr: 'Ekim ayı (yılın onuncu ayı), ekim ayı (Rusça kökenli)',
      subtitleEn: 'October',
      subtitleRu: 'октябрь',
      adyLexemes: [
        {
          id: 'L-VERIFIED-01021-ady',
          form: 'чъэпыогъу',
          dialect: 'ADY',
          partOfSpeech: 'noun',
          etymologyType: 'native',
          translations: { tr: ['Ekim ayı (yılın onuncu ayı)'], en: ['October'], ru: ['возвр. название октября месяца'], ar: [] },
        },
        {
          id: 'L-OKTYABR-ady',
          form: 'октябрь',
          dialect: 'ADY',
          partOfSpeech: 'noun',
          etymologyType: 'loanword',
          translations: { tr: ['ekim ayı (Rusça kökenli)'], en: ['October'], ru: ['октябрь'], ar: [] },
        },
      ],
      kbdLexemes: [
        {
          id: 'L-VERIFIED-01021-kbd',
          form: 'жэпуэгъуэ',
          dialect: 'KBD',
          partOfSpeech: 'noun',
          etymologyType: 'native',
          translations: { tr: ['Ekim ayı (yılın onuncu ayı)'], en: ['October'], ru: ['возвр. название октября месяца'], ar: [] },
        },
        {
          id: 'L-OKTYABR',
          form: 'октябрь',
          dialect: 'KBD',
          partOfSpeech: 'noun',
          etymologyType: 'loanword',
          translations: { tr: ['ekim ayı (Rusça kökenli)'], en: ['October'], ru: ['октябрь'], ar: [] },
        },
      ],
      commonLexemes: [
        {
          id: 'L-VERIFIED-01021',
          form: 'жэпуэгъуэ',
          dialect: 'COMMON',
          partOfSpeech: 'noun',
          etymologyType: 'native',
          translations: { tr: ['Ekim ayı (yılın onuncu ayı)'], en: ['October'], ru: ['возвр. название октября месяца'], ar: [] },
        },
      ],
      totalCount: 4,
      hasBothDialects: true,
      searchBlob: 'october ekim ayı rusça kökenli жэпуэгъуэ октябрь',
    });

    const nativeView = projectConceptGroupByOrigin(octoberGroup, 'native');
    expect(nativeView).not.toBeNull();
    expect(nativeView?.titleTr).toBe('Ekim ayı (yılın onuncu ayı)');
    expect(nativeView?.titleTr).not.toContain('Rusça kökenli');
    expect(nativeView?.searchBlob).not.toContain('rusça kökenli');

    const loanView = projectConceptGroupByOrigin(octoberGroup, 'loan');
    expect(loanView).not.toBeNull();
    expect(loanView?.titleTr).toBe('ekim ayı (Rusça kökenli)');
  });

  it('TASK-CONCEPT-LEXICAL-CLASSIFICATION-002: yapı filtresi çok sözcüklü ifadeleri POS değiştirmeden ayrıştırır', () => {
    const group = makeGroup({
      conceptId: 'YANITLAMAK',
      titleCircassian: 'жэуап етын • жэуэпын',
      titleTr: 'Cevap vermek, yanıtlamak',
      kbdLexemes: [
        { id: 'L-ZHEUAPETYN-kbd', form: 'жэуап етын', dialect: 'KBD', partOfSpeech: 'verb', etymologyType: 'compound', translations: { tr: ['Cevap vermek'], en: ['respond'], ru: [], ar: [] } },
        { id: 'L-SINGLE', form: 'жэуэпын', dialect: 'KBD', partOfSpeech: 'verb', etymologyType: 'derived', translations: { tr: ['yanıtlamak'], en: ['reply'], ru: [], ar: [] } },
      ],
      totalCount: 2,
    });

    const multiOnly = projectConceptGroupByStructure(group, 'multi');
    expect(multiOnly?.kbdLexemes.map((l) => l.form)).toEqual(['жэуап етын']);
    expect(multiOnly?.titleTr).toBe('Cevap vermek');

    const singleOnly = projectConceptGroupByStructure(group, 'single');
    expect(singleOnly?.kbdLexemes.map((l) => l.form)).toEqual(['жэуэпын']);
    expect(singleOnly?.titleTr).toBe('yanıtlamak');
  });

  it('benzersiz Lexeme ID sayımını ADY/KBD lehçe üyelik toplamından ayırır', () => {
    const commonAndKbdGroup = makeGroup({
      conceptId: 'DIALECT',
      adyLexemes: [
        { id: 'L-AUTO-00100-ady', form: 'абдзэ', dialect: 'ADY', partOfSpeech: 'noun', etymologyType: 'native', translations: baseTranslations },
      ],
      kbdLexemes: [
        { id: 'L-AUTO-00100-kbd', form: 'абдзэ', dialect: 'KBD', partOfSpeech: 'noun', etymologyType: 'native', translations: baseTranslations },
        { id: 'L-WIKT-KBD-28081', form: 'диалект', dialect: 'KBD', partOfSpeech: 'noun', etymologyType: 'loanword', translations: baseTranslations },
      ],
      commonLexemes: [
        { id: 'L-AUTO-00100', form: 'абдзэ', dialect: 'COMMON', partOfSpeech: 'noun', etymologyType: 'native', translations: baseTranslations },
      ],
      totalCount: 3,
    });

    expect(
      computeUniqueLexemeCount(
        commonAndKbdGroup.adyLexemes,
        commonAndKbdGroup.kbdLexemes,
        commonAndKbdGroup.commonLexemes,
      ),
    ).toBe(2);

    const projectedAll = projectConceptGroupByOrigin(commonAndKbdGroup, 'ALL');
    expect(projectedAll?.uniqueLexemeCount).toBe(2);
    expect(projectedAll?.totalCount).toBe(3);

    const projectedLoan = projectConceptGroupByOrigin(commonAndKbdGroup, 'loan');
    expect(projectedLoan?.uniqueLexemeCount).toBe(1);
    expect(projectedLoan?.totalCount).toBe(1);
  });
});
