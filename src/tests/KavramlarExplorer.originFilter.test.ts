import { describe, expect, it } from 'vitest';
import {
  buildConceptTitleTr,
  compareConceptsByRichest,
  computeHasBothDialects,
  computeUniqueLexemeCount,
  getVisibleOriginOptions,
  isNonWordOrigin,
  isSkewedOrBroadGroup,
  matchesDialectTab,
  matchesOriginFilter,
  projectConceptGroupByOrigin,
  projectConceptGroupByStructure,
  sanitizeConceptGlosses,
  scoreConceptSearchMatch,
  selectTitleCircassianForms,
  type ConceptTranslationGroup,
} from '@/lib/concept/kavramlarModel';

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

describe('TASK-CONCEPT-ORIGIN-FILTER-001 & TASK-DIALECT-VARIANT-UI-SAFETY-001', () => {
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

  it('getVisibleOriginOptions: Ek 0 iken gizlenir, sıfırdan büyükse gösterilir', () => {
    const zeroOther = getVisibleOriginOptions({
      ALL: 100,
      native: 80,
      loan: 10,
      loan_compound: 5,
      compound: 3,
      derived: 2,
      other: 0,
    });
    expect(zeroOther.some((o) => o.id === 'other')).toBe(false);

    const positiveOther = getVisibleOriginOptions({
      ALL: 101,
      native: 80,
      loan: 10,
      loan_compound: 5,
      compound: 3,
      derived: 2,
      other: 1,
    });
    expect(positiveOther.some((o) => o.id === 'other')).toBe(true);
  });

  it('ABORTION: sentetik lehçe projeksiyonunda ADY ↔ KBD rozeti göstermez', () => {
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
          provenance: 'synthetic',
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
          provenance: 'direct',
          dialectVariants: { kabardian: 'аборт' },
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
    expect(loanView?.hasBothDialects).toBe(false);

    const allView = projectConceptGroupByOrigin(abortionGroup, 'ALL');
    expect(allView?.hasBothDialects).toBe(false);
  });

  it('DIALECT: COMMON абдзэ yalnızca COMMON sütununda tutulur ve bağımsız ADY/KBD sayılmaz', () => {
    const dialectGroup = makeGroup({
      conceptId: 'DIALECT',
      titleCircassian: 'абдзэ • диалект',
      titleTr: 'Abzeh lehçesi',
      adyLexemes: [],
      kbdLexemes: [
        { id: 'L-WIKT-KBD-28081', form: 'диалект', dialect: 'KBD', partOfSpeech: 'noun', etymologyType: 'loanword', provenance: 'direct', translations: baseTranslations },
      ],
      commonLexemes: [
        { id: 'L-AUTO-00100', form: 'абдзэ', dialect: 'COMMON', partOfSpeech: 'noun', etymologyType: 'native', provenance: 'direct', translations: baseTranslations },
      ],
      totalCount: 2,
      uniqueLexemeCount: 2,
      hasBothDialects: false,
      searchBlob: 'dialect abzeh lehçesi абдзэ диалект',
    });

    const nativeView = projectConceptGroupByOrigin(dialectGroup, 'native');
    expect(nativeView).not.toBeNull();
    expect(nativeView?.adyLexemes).toHaveLength(0);
    expect(nativeView?.kbdLexemes).toHaveLength(0);
    expect(nativeView?.commonLexemes.map((l) => l.form)).toEqual(['абдзэ']);
    expect(nativeView?.totalCount).toBe(1);
    expect(nativeView?.hasBothDialects).toBe(false);
    expect(nativeView?.searchBlob).toContain('абдзэ');
    expect(nativeView?.searchBlob).not.toContain('диалект');

    const loanView = projectConceptGroupByOrigin(dialectGroup, 'loan');
    expect(loanView).not.toBeNull();
    expect(loanView?.kbdLexemes.map((l) => l.form)).toEqual(['диалект']);
    expect(loanView?.commonLexemes).toHaveLength(0);
    expect(loanView?.hasBothDialects).toBe(false);

    expect(matchesDialectTab(dialectGroup, 'COMMON')).toBe(true);
    expect(matchesDialectTab(dialectGroup, 'ADY')).toBe(false);
    expect(matchesDialectTab(dialectGroup, 'KBD')).toBe(true);
    expect(matchesDialectTab(dialectGroup, 'BOTH')).toBe(false);
  });

  it('sentetik ADY projeksiyonu native olsa bile hasBothDialects=false döner; kaynaklı eşdeğerlik veya bağımsız ADY+KBD true döner', () => {
    expect(
      computeHasBothDialects(
        [{ id: 'L-SYN-ady', form: 'гушӀо', dialect: 'ADY', partOfSpeech: 'noun', etymologyType: 'native', provenance: 'synthetic', translations: baseTranslations }],
        [{ id: 'L-SYN', form: 'гуфӀэ', dialect: 'KBD', partOfSpeech: 'noun', etymologyType: 'native', provenance: 'direct', translations: baseTranslations }],
        [],
      ),
    ).toBe(false);

    expect(
      computeHasBothDialects(
        [{ id: 'L-CROSS-ady', form: 'фыжьыбз', dialect: 'ADY', partOfSpeech: 'adj', etymologyType: 'loan_compound', provenance: 'cross_dialect_verified', sourceLexemeId: 'L-CROSS', translations: baseTranslations }],
        [{ id: 'L-CROSS', form: 'уэсчэсей', dialect: 'KBD', partOfSpeech: 'adj', etymologyType: 'loan_compound', provenance: 'direct', translations: baseTranslations }],
        [],
      ),
    ).toBe(true);

    expect(
      computeHasBothDialects(
        [{ id: 'L-INDEP-ADY', form: 'тест', dialect: 'ADY', partOfSpeech: 'noun', etymologyType: 'loanword', provenance: 'direct', translations: baseTranslations }],
        [{ id: 'L-INDEP-KBD', form: 'тест', dialect: 'KBD', partOfSpeech: 'noun', etymologyType: 'loanword', provenance: 'direct', translations: baseTranslations }],
        [],
      ),
    ).toBe(true);
  });

  it('OCTOBER: köken filtresinde titleTr ve subtitleEn yalnızca filtrelenen alt kümeden türetilir', () => {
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
          provenance: 'cross_dialect_verified',
          sourceLexemeId: 'L-VERIFIED-01021',
          translations: { tr: ['Ekim ayı (yılın onuncu ayı)'], en: ['October'], ru: ['возвр. название октября месяца'], ar: [] },
        },
        {
          id: 'L-OKTYABR-ady',
          form: 'октябрь',
          dialect: 'ADY',
          partOfSpeech: 'noun',
          etymologyType: 'loanword',
          provenance: 'direct',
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
          provenance: 'cross_dialect_verified',
          sourceLexemeId: 'L-VERIFIED-01021',
          translations: { tr: ['Ekim ayı (yılın onuncu ayı)'], en: ['October'], ru: ['возвр. название октября месяца'], ar: [] },
        },
        {
          id: 'L-OKTYABR',
          form: 'октябрь',
          dialect: 'KBD',
          partOfSpeech: 'noun',
          etymologyType: 'loanword',
          provenance: 'direct',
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
          provenance: 'direct',
          translations: { tr: ['Ekim ayı (yılın onuncu ayı)'], en: ['October'], ru: ['возвр. название октября месяца'], ar: [] },
        },
      ],
      totalCount: 5,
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
        { id: 'L-ZHEUAPETYN-kbd', form: 'жэуап етын', dialect: 'KBD', partOfSpeech: 'verb', etymologyType: 'compound', provenance: 'direct', translations: { tr: ['Cevap vermek'], en: ['respond'], ru: [], ar: [] } },
        { id: 'L-SINGLE', form: 'жэуэпын', dialect: 'KBD', partOfSpeech: 'verb', etymologyType: 'derived', provenance: 'direct', translations: { tr: ['yanıtlamak'], en: ['reply'], ru: [], ar: [] } },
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

  it('benzersiz Lexeme ID sayımını ve totalCount toplamını doğru hesaplar', () => {
    const group = makeGroup({
      conceptId: 'DIALECT',
      adyLexemes: [
        { id: 'L-CROSS-ady', form: 'зэрджай', dialect: 'ADY', partOfSpeech: 'noun', etymologyType: 'native', provenance: 'cross_dialect_verified', sourceLexemeId: 'L-CROSS', translations: baseTranslations },
      ],
      kbdLexemes: [
        { id: 'L-CROSS', form: 'зэрыджей', dialect: 'KBD', partOfSpeech: 'noun', etymologyType: 'native', provenance: 'direct', translations: baseTranslations },
        { id: 'L-WIKT-KBD-28081', form: 'диалект', dialect: 'KBD', partOfSpeech: 'noun', etymologyType: 'loanword', provenance: 'direct', translations: baseTranslations },
      ],
      commonLexemes: [
        { id: 'L-AUTO-00100', form: 'абдзэ', dialect: 'COMMON', partOfSpeech: 'noun', etymologyType: 'native', provenance: 'direct', translations: baseTranslations },
      ],
      totalCount: 4,
    });

    expect(
      computeUniqueLexemeCount(
        group.adyLexemes,
        group.kbdLexemes,
        group.commonLexemes,
      ),
    ).toBe(3);

    const projectedAll = projectConceptGroupByOrigin(group, 'ALL');
    expect(projectedAll?.uniqueLexemeCount).toBe(3);
    expect(projectedAll?.totalCount).toBe(4);

    const projectedLoan = projectConceptGroupByOrigin(group, 'loan');
    expect(projectedLoan?.uniqueLexemeCount).toBe(1);
    expect(projectedLoan?.totalCount).toBe(1);
  });

  it('sanitizeConceptGlosses: sözlük parser artıkları, kesik parantezler ve lehçe gürültü etiketlerini temizler', () => {
    const cleaned = sanitizeConceptGlosses([
      'имасд. п, положить внутрь',
      'каузатив к дэуеин / Дэуеин псалъэм и каузатив',
      'kırpmak (saç',
      'yiyecek (Batı Adıgece)',
      'su',
      'Su',
    ]);
    expect(cleaned).toEqual(['yiyecek', 'su']);
  });

  it('scoreConceptSearchMatch: "su" aramasında WATER kavramı alt-dize eşleşen büyük kümelerden yüksek puan alır', () => {
    const waterGroup = makeGroup({
      conceptId: 'WATER',
      titleCircassian: 'псы',
      titleTr: 'su',
      subtitleEn: 'water',
      subtitleRu: 'вода',
      totalCount: 1,
      uniqueLexemeCount: 1,
      searchBlob: 'water su water вода псы',
    });
    const calmPolluted = makeGroup({
      conceptId: 'CALM',
      titleCircassian: 'сабыр',
      titleTr: 'sakin, suskun',
      subtitleEn: 'calm',
      subtitleRu: 'спокойный',
      totalCount: 48,
      uniqueLexemeCount: 48,
      searchBlob: 'calm sakin suskun sükûnet сабыр',
    });

    expect(scoreConceptSearchMatch(waterGroup, 'su')).toBeGreaterThan(
      scoreConceptSearchMatch(calmPolluted, 'su'),
    );
    expect(scoreConceptSearchMatch(waterGroup, 'WATER')).toBe(1000);
  });

  it('compareConceptsByRichest: dengeli 8 ADY / 8 KBD kavramı, dengesiz 3 ADY / 43 KBD (SHOUT benzeri) kavramdan üstte sıralanır', () => {
    const mkLex = (id: string, dialect: 'ADY' | 'KBD') => ({
      id,
      form: id,
      dialect,
      partOfSpeech: 'verb',
      etymologyType: 'native',
      provenance: 'direct' as const,
      translations: baseTranslations,
    });
    const balanced = makeGroup({
      conceptId: 'BALANCED_8_8',
      hasBothDialects: true,
      adyLexemes: Array.from({ length: 8 }, (_, i) => mkLex(`A-${i}`, 'ADY')),
      kbdLexemes: Array.from({ length: 8 }, (_, i) => mkLex(`K-${i}`, 'KBD')),
      totalCount: 16,
      uniqueLexemeCount: 16,
      isBroadBucket: false,
    });
    const shoutSkewed = makeGroup({
      conceptId: 'SHOUT_LIKE_3_43',
      hasBothDialects: true,
      adyLexemes: Array.from({ length: 3 }, (_, i) => mkLex(`SA-${i}`, 'ADY')),
      kbdLexemes: Array.from({ length: 43 }, (_, i) => mkLex(`SK-${i}`, 'KBD')),
      totalCount: 46,
      uniqueLexemeCount: 46,
      isBroadBucket: false,
    });

    const sorted = [shoutSkewed, balanced].sort(compareConceptsByRichest);
    expect(sorted.map((g) => g.conceptId)).toEqual(['BALANCED_8_8', 'SHOUT_LIKE_3_43']);
  });

  it('UX-A #1 — buildConceptTitleTr: canonicalTr ve aday çevirilerdeki tekrarları token düzeyinde temizler', () => {
    expect(
      buildConceptTitleTr('yoksul, fakir', 'POOR', ['fakir, yoksul', 'gariban'], [], 'Poor', 3),
    ).toBe('yoksul, fakir, gariban');

    expect(
      buildConceptTitleTr('eğrilmek, bükülmek, eğri', 'CROOKED', ['eğri, çarpık', 'bükülmek'], [], 'Crooked', 3),
    ).toBe('eğrilmek, bükülmek, eğri');

    expect(
      buildConceptTitleTr('ekim (yıl, onuncu ay)', 'OCTOBER', ['ekim (yıl, onuncu ay)', 'güz'], [], 'October', 3),
    ).toBe('ekim (yıl, onuncu ay), güz');

    expect(
      buildConceptTitleTr('yoksul, yoksul', 'POOR', ['fakir'], [], 'Poor', 3),
    ).toBe('yoksul, fakir');
  });

  it('UX-A #2 — selectTitleCircassianForms: kaynaklı, yalın, tek sözcüklü çekirdek sözcüğü bileşiklerden önce seçer', () => {
    const selected = selectTitleCircassianForms(
      [
        {
          id: 'L-AUTO-999',
          form: 'псыхэс',
          dialect: 'KBD',
          partOfSpeech: 'noun',
          etymologyType: 'compound',
          provenance: 'direct',
          isLemma: false,
          sourceCount: 0,
          translations: { tr: ['su canlısı'], en: ['aquatic'], ru: [], ar: [] },
        },
        {
          id: 'L-AUTO-998',
          form: 'хьэдэгъэпскӀэпс',
          dialect: 'KBD',
          partOfSpeech: 'noun',
          etymologyType: 'compound',
          provenance: 'direct',
          isLemma: true,
          sourceCount: 1,
          translations: { tr: ['ölü yıkama suyu'], en: ['ritual water'], ru: [], ar: [] },
        },
        {
          id: 'L-VERIFIED-PSY',
          form: 'псы',
          dialect: 'COMMON',
          partOfSpeech: 'noun',
          etymologyType: 'native',
          provenance: 'direct',
          isLemma: true,
          sourceCount: 5,
          translations: { tr: ['su'], en: ['water'], ru: ['вода'], ar: [] },
        },
        {
          id: 'L-SYN-ADY',
          form: 'псы-синтетик',
          dialect: 'ADY',
          partOfSpeech: 'noun',
          etymologyType: 'native',
          provenance: 'synthetic',
          isLemma: true,
          sourceCount: 9,
          translations: { tr: ['su'], en: ['water'], ru: [], ar: [] },
        },
      ],
      { canonicalTr: 'su', maxCount: 3 },
    );

    expect(selected[0]).toBe('псы');
    expect(selected).not.toContain('псы-синтетик');
  });

  it('UX-A #3 — isSkewedOrBroadGroup: doğrulanmış COMMON üyelerini iki lehçenin etkin sayısına dahil eder', () => {
    const mkLex = (id: string, dialect: 'ADY' | 'KBD' | 'COMMON', provenance: 'direct' | 'synthetic' = 'direct') => ({
      id,
      form: id,
      dialect,
      partOfSpeech: 'noun',
      etymologyType: 'native',
      provenance,
      translations: baseTranslations,
    });

    const wellLike = makeGroup({
      conceptId: 'WELL_LIKE',
      adyLexemes: [mkLex('A-1', 'ADY')],
      kbdLexemes: Array.from({ length: 12 }, (_, i) => mkLex(`K-${i}`, 'KBD')),
      commonLexemes: Array.from({ length: 11 }, (_, i) => mkLex(`C-${i}`, 'COMMON')),
      totalCount: 24,
      uniqueLexemeCount: 24,
      isBroadBucket: false,
    });
    expect(isSkewedOrBroadGroup(wellLike)).toBe(false);

    const shoutLike = makeGroup({
      conceptId: 'SHOUT_LIKE',
      adyLexemes: Array.from({ length: 3 }, (_, i) => mkLex(`SA-${i}`, 'ADY')),
      kbdLexemes: Array.from({ length: 43 }, (_, i) => mkLex(`SK-${i}`, 'KBD')),
      commonLexemes: [mkLex('SC-1', 'COMMON')],
      totalCount: 47,
      uniqueLexemeCount: 47,
      isBroadBucket: false,
    });
    expect(isSkewedOrBroadGroup(shoutLike)).toBe(true);

    const singleDialect = makeGroup({
      conceptId: 'SINGLE_0_40',
      adyLexemes: [],
      kbdLexemes: Array.from({ length: 40 }, (_, i) => mkLex(`SG-${i}`, 'KBD')),
      commonLexemes: [],
      totalCount: 40,
      uniqueLexemeCount: 40,
      isBroadBucket: false,
    });
    expect(isSkewedOrBroadGroup(singleDialect)).toBe(true);
  });

  it('UX-A #4 — compareConceptsByRichest: eşit sayısal puanlarda conceptId ile deterministik sıralar', () => {
    const mkLex = (id: string, dialect: 'ADY' | 'KBD') => ({
      id,
      form: id,
      dialect,
      partOfSpeech: 'noun',
      etymologyType: 'native',
      provenance: 'direct' as const,
      translations: baseTranslations,
    });

    const aaa = makeGroup({
      conceptId: 'AAA_CONCEPT',
      titleTr: 'zaman',
      hasBothDialects: true,
      adyLexemes: Array.from({ length: 4 }, (_, i) => mkLex(`AA-${i}`, 'ADY')),
      kbdLexemes: Array.from({ length: 4 }, (_, i) => mkLex(`AK-${i}`, 'KBD')),
      totalCount: 8,
      uniqueLexemeCount: 8,
    });
    const zzz = makeGroup({
      conceptId: 'ZZZ_CONCEPT',
      titleTr: 'alan',
      hasBothDialects: true,
      adyLexemes: Array.from({ length: 4 }, (_, i) => mkLex(`ZA-${i}`, 'ADY')),
      kbdLexemes: Array.from({ length: 4 }, (_, i) => mkLex(`ZK-${i}`, 'KBD')),
      totalCount: 8,
      uniqueLexemeCount: 8,
    });

    expect([zzz, aaa].sort(compareConceptsByRichest).map((g) => g.conceptId)).toEqual([
      'AAA_CONCEPT',
      'ZZZ_CONCEPT',
    ]);
  });
});
