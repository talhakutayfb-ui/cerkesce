import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  POS_OPTIONS,
  matchesPosFilter,
  projectConceptGroupByOrigin,
  projectConceptGroupByPos,
  projectConceptGroupByStructure,
  type ConceptTranslationGroup,
} from '@/lib/concept/kavramlarModel';
import {
  isPlaceholderMeaning,
  normalizeToSourceContents,
} from '@/lib/normalizers/sourceContentNormalizer';
import type { DictionaryEntry } from '@/types/dictionary';

const baseTranslations = { tr: ['test'], en: ['test'], ru: ['тест'], ar: [] };

function makeGroup(overrides: Partial<ConceptTranslationGroup>): ConceptTranslationGroup {
  return {
    conceptId: 'POS_TEST',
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

describe('TASK-KAVRAMLAR-UX-CORRECTION-027 — UX-B Regresyon Testleri', () => {
  it('UX-09 — POS_OPTIONS ve matchesPosFilter tüm sözcük türlerini doğru sınıflandırır', () => {
    expect(POS_OPTIONS.map((o) => o.id)).toEqual(['ALL', 'noun', 'verb', 'adj', 'adv', 'other']);

    expect(matchesPosFilter('noun', 'ALL')).toBe(true);
    expect(matchesPosFilter('noun', 'noun')).toBe(true);
    expect(matchesPosFilter('verb', 'noun')).toBe(false);

    expect(matchesPosFilter('verb', 'verb')).toBe(true);
    expect(matchesPosFilter('transitive verb', 'verb')).toBe(true);
    expect(matchesPosFilter('intransitive verb', 'verb')).toBe(true);

    expect(matchesPosFilter('adj', 'adj')).toBe(true);
    expect(matchesPosFilter('adjective', 'adj')).toBe(true);
    expect(matchesPosFilter('adv', 'adj')).toBe(false);

    expect(matchesPosFilter('adv', 'adv')).toBe(true);
    expect(matchesPosFilter('adverb', 'adv')).toBe(true);

    for (const pos of ['phrase', 'interj', 'propn', 'num', 'pron', 'part', 'adp', 'conj', '']) {
      expect(matchesPosFilter(pos, 'other'), `${pos || '(empty)'} other olmalı`).toBe(true);
      expect(matchesPosFilter(pos, 'noun'), `${pos || '(empty)'} noun olmamalı`).toBe(false);
    }
  });

  it('UX-09 — projectConceptGroupByPos filtre, sayım, hasBothDialects ve köken+yapı kombinasyonunu doğru yürütür', () => {
    const group = makeGroup({
      conceptId: 'MIXED_POS',
      titleCircassian: 'псы • кӀуэн',
      titleTr: 'su, gitmek',
      adyLexemes: [
        {
          id: 'L-ADY-N',
          form: 'псы',
          dialect: 'ADY',
          partOfSpeech: 'noun',
          etymologyType: 'native',
          provenance: 'direct',
          translations: { tr: ['su'], en: ['water'], ru: ['вода'], ar: [] },
        },
      ],
      kbdLexemes: [
        {
          id: 'L-KBD-N',
          form: 'пс',
          dialect: 'KBD',
          partOfSpeech: 'noun',
          etymologyType: 'native',
          provenance: 'direct',
          translations: { tr: ['su'], en: ['water'], ru: ['вода'], ar: [] },
        },
        {
          id: 'L-KBD-V',
          form: 'жэуап етын',
          dialect: 'KBD',
          partOfSpeech: 'verb',
          etymologyType: 'compound',
          provenance: 'direct',
          translations: { tr: ['cevap vermek'], en: ['respond'], ru: [], ar: [] },
        },
        {
          id: 'L-KBD-PH',
          form: 'си гуапэщ',
          dialect: 'KBD',
          partOfSpeech: 'phrase',
          etymologyType: 'native',
          provenance: 'direct',
          translations: baseTranslations,
        },
      ],
      totalCount: 4,
      uniqueLexemeCount: 4,
      hasBothDialects: true,
    });

    const nouns = projectConceptGroupByPos(group, 'noun');
    expect(nouns).not.toBeNull();
    expect(nouns!.uniqueLexemeCount).toBe(2);
    expect(nouns!.hasBothDialects).toBe(true);
    expect(nouns!.titleTr).toBe('su');

    const verbs = projectConceptGroupByPos(group, 'verb');
    expect(verbs).not.toBeNull();
    expect(verbs!.uniqueLexemeCount).toBe(1);
    expect(verbs!.hasBothDialects).toBe(false);
    expect(verbs!.titleTr).toBe('cevap vermek');

    expect(projectConceptGroupByPos(group, 'adv')).toBeNull();

    const combined = projectConceptGroupByPos(
      projectConceptGroupByStructure(
        projectConceptGroupByOrigin(group, 'compound')!,
        'multi',
      )!,
      'verb',
    );
    expect(combined?.kbdLexemes.map((l) => l.id)).toEqual(['L-KBD-V']);
  });

  it('UX-10 — isPlaceholderMeaning ve normalizeToSourceContents sahte "Tanım bulunamadı" kaynağı üretmez', () => {
    expect(isPlaceholderMeaning('Tanım bulunamadı')).toBe(true);
    expect(isPlaceholderMeaning('tanım belirtilmemiş')).toBe(true);
    expect(isPlaceholderMeaning('karşı yaka')).toBe(false);

    const kavramlarFallback = {
      id: 'L-ADY-HUVAJ-001',
      word: 'адрычӀ',
      dialect: 'ADY',
      translations: {
        tr: ['öte yaka'],
        en: ['other side'],
        ru: ['та сторона'],
        ar: [],
      },
    } as unknown as DictionaryEntry;

    expect(normalizeToSourceContents(kavramlarFallback)).toEqual([]);

    const withRealMeaning = {
      id: 'L-WATER-TEST',
      word: 'псы',
      dialect: 'COMMON',
      meaning: 'su',
    } as unknown as DictionaryEntry;

    const realSources = normalizeToSourceContents(withRealMeaning);
    expect(realSources).toHaveLength(1);
    expect(realSources[0].meanings).toEqual(['su']);
  });

  it('UX-10 & UX-13 — KelimeDetayDrawer ve KavramlarExplorer beklenen düzeltmeleri ve ARIA özniteliklerini taşır', () => {
    const drawerSrc = fs.readFileSync(
      path.join(process.cwd(), 'src/components/dictionary/KelimeDetayDrawer.tsx'),
      'utf8',
    );
    expect(drawerSrc).toContain('isPlaceholderMeaning');
    expect(drawerSrc).toContain('Склонение (İsim Çekimi)');
    expect(drawerSrc).not.toContain('Склоненэ');
    expect(drawerSrc).not.toContain('🇹🇷');
    expect(drawerSrc).not.toContain('🇬🇧');
    expect(drawerSrc).not.toContain('🇷🇺');
    expect(drawerSrc).not.toContain('🇸🇦');

    const explorerSrc = fs.readFileSync(
      path.join(process.cwd(), 'src/components/dictionary/KavramlarExplorer.tsx'),
      'utf8',
    );
    expect(explorerSrc).toContain('aria-label="Sözcük türü filtresi"');
    expect(explorerSrc).toContain('aria-label="Lehçe filtresi"');
    expect(explorerSrc).toContain("aria-pressed={dialectTab === 'ALL'}");
    expect(explorerSrc).toContain("aria-pressed={dialectTab === 'BOTH'}");
    expect(explorerSrc).toContain("aria-pressed={dialectTab === 'ADY'}");
    expect(explorerSrc).toContain("aria-pressed={dialectTab === 'KBD'}");
    expect(explorerSrc).toContain("aria-pressed={dialectTab === 'COMMON'}");
    expect(explorerSrc).toContain('focus-visible:ring-2');
  });
});
