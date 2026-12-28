/**
 * PossessiveParser - Çerkesce Sahiplik Önekleri ve Çoğul Ek Çözümleyici
 * ADR-0050: Possessive Prefixes & Plural Suffix Decomposition
 * AG-DICT-133: KBD ди-, ADY шъуи- ve sözlük doğrulamalı ADY ы- iyelik önekleri.
 */
import { normalizePalochka } from './utils/textUtils';
import { CIRCASSIAN_VOWELS_SET, splitsCircassianGrapheme } from './utils/phonology';
import { SOURCE_REFS } from './MorphologyEvidence';

export interface PossessiveInfo {
  prefix: string;
  person: string;
  glossTr: string;
  dialect?: 'ADY' | 'KBD' | 'COMMON';
  sourceRef?: string;
}

export interface PluralInfo {
  suffix: string;
  isPlural: boolean;
  glossTr: string;
  dialect?: 'ADY' | 'KBD' | 'COMMON';
  sourceRef?: string;
}

export interface PossessiveParseOptions {
  isAttestedNounStem?: (stem: string) => boolean;
}

export interface PossessiveParseResult {
  word: string;
  stem: string;
  possessive?: PossessiveInfo | null;
  plural?: PluralInfo | null;
}

export class PossessiveParser {
  parse(word: string, options?: PossessiveParseOptions): PossessiveParseResult {
    const raw = word ? word.trim() : '';
    const input = normalizePalochka(raw);
    if (!input) {
      return { word: '', stem: '', possessive: null, plural: null };
    }

    let stem = input;
    let possessive: PossessiveInfo | null = null;
    let plural: PluralInfo | null = null;

    // 1. Sahiplik Önekleri Kontrolü (шъуи-, си-, уи-, ди-, ти-, фи-, я-, и-, gated ы-)
    if (stem.startsWith('шъуи') && stem.length > 4) {
      possessive = { prefix: 'шъуи', person: '2PL', glossTr: 'Sizin (ADY)', dialect: 'ADY', sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010 };
      stem = stem.slice(4);
    } else if (stem.startsWith('си') && stem.length > 2) {
      possessive = { prefix: 'си', person: '1SG', glossTr: 'Benim', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 };
      stem = stem.slice(2);
    } else if (stem.startsWith('уи') && stem.length > 2) {
      possessive = { prefix: 'уи', person: '2SG', glossTr: 'Senin', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 };
      stem = stem.slice(2);
    } else if (stem.startsWith('ди') && stem.length > 2) {
      possessive = { prefix: 'ди', person: '1PL', glossTr: 'Bizim', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 };
      stem = stem.slice(2);
    } else if (stem.startsWith('ти') && stem.length > 2) {
      possessive = { prefix: 'ти', person: '1PL', glossTr: 'Bizim (ADY)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 };
      stem = stem.slice(2);
    } else if (stem.startsWith('фи') && stem.length > 2) {
      possessive = { prefix: 'фи', person: '2PL', glossTr: 'Sizin', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 };
      stem = stem.slice(2);
    } else if (stem.startsWith('я') && stem.length > 1 && !splitsCircassianGrapheme(stem, 1)) {
      possessive = { prefix: 'я', person: '3PL', glossTr: 'Onların', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 };
      stem = stem.slice(1);
    } else if (stem.startsWith('и') && stem.length > 2 && !stem.startsWith('ин') && !splitsCircassianGrapheme(stem, 1)) {
      possessive = { prefix: 'и', person: '3SG', glossTr: 'Onun', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 };
      stem = stem.slice(1);
    } else if (
      stem.startsWith('ы') &&
      stem.length > 2 &&
      !CIRCASSIAN_VOWELS_SET.has(stem[1]) &&
      options?.isAttestedNounStem?.(stem.slice(1))
    ) {
      possessive = {
        prefix: 'ы',
        person: '3SG',
        glossTr: 'Onun (ADY 3. kişi iyelik)',
        dialect: 'ADY',
        sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010,
      };
      stem = stem.slice(1);
    }

    // 2. Çoğul Eki Kontrolü (-хэр, -хэм, -хэ)
    if (stem.endsWith('хэр') && stem.length > 3) {
      plural = { suffix: 'хэр', isPlural: true, glossTr: 'Çoğul (Yalın/Belirli)', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 };
      stem = stem.slice(0, -3);
    } else if (stem.endsWith('хэм') && stem.length > 3) {
      plural = { suffix: 'хэм', isPlural: true, glossTr: 'Çoğul (Ergative/Eğik)', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 };
      stem = stem.slice(0, -3);
    } else if (stem.endsWith('хэ') && stem.length > 2) {
      plural = { suffix: 'хэ', isPlural: true, glossTr: 'Çoğul Eki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 };
      stem = stem.slice(0, -2);
    }

    return {
      word: raw,
      stem,
      possessive,
      plural,
    };
  }
}
