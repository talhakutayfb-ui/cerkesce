/**
 * NounCaseParser - Isim durum eki cozumleyici
 * ADR-0040: Morphological Root Taxonomy
 */

import { norm } from './MorphemeParser';
import { splitsCircassianGrapheme } from './utils/phonology';
import { SOURCE_REFS } from './MorphologyEvidence';

export type NounCase =
  | 'nominative'
  | 'ergative'
  | 'instrumental'
  | 'definite_instrumental'
  | 'adverbial'
  | 'plural_nominative'
  | 'plural_ergative'
  | 'plural_instrumental'
  | 'plural_adverbial'
  | 'bare';

export interface NounCaseResult {
  input: string;
  case: NounCase;
  stem: string;
  suffix: string;
  isPlural: boolean;
  isDefinite: boolean;
  confidence: number;
  dialect?: 'ADY' | 'KBD' | 'COMMON';
  sourceRef?: string;
}

interface CaseRule {
  suffix: string;
  case: NounCase;
  isPlural: boolean;
  isDefinite: boolean;
  minStemLen?: number;
  dialect?: 'ADY' | 'KBD' | 'COMMON';
  sourceRef?: string;
}

const CASE_RULES: CaseRule[] = [
  { suffix: 'хэмкӀэ', case: 'plural_instrumental', isPlural: true, isDefinite: true, dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 },
  { suffix: 'хэмчӀэ', case: 'plural_instrumental', isPlural: true, isDefinite: true, dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { suffix: 'хэм', case: 'plural_ergative', isPlural: true, isDefinite: true, dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 },
  { suffix: 'хэр', case: 'plural_nominative', isPlural: true, isDefinite: true, dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 },
  { suffix: 'хэу', case: 'plural_adverbial', isPlural: true, isDefinite: false, minStemLen: 3, dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 },
  { suffix: 'мкӀэ', case: 'definite_instrumental', isPlural: false, isDefinite: true, dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 },
  { suffix: 'мчӀэ', case: 'definite_instrumental', isPlural: false, isDefinite: true, dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { suffix: 'кӀэ', case: 'instrumental', isPlural: false, isDefinite: false, dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 },
  { suffix: 'чӀэ', case: 'instrumental', isPlural: false, isDefinite: false, dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { suffix: 'рауэ', case: 'adverbial', isPlural: false, isDefinite: true, dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 },
  { suffix: 'уэ', case: 'adverbial', isPlural: false, isDefinite: false, dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 },
  // ADY -эу zarf biçimi -э gövde ünlüsünü koruyan AG-DICT-129 kuralı nedeniyle (дахэу -> дахэ+у, адыгэбзэу -> адыгэбзэ+у) -у üzerinden ayrılır
  { suffix: 'м', case: 'ergative', isPlural: false, isDefinite: true, dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 },
  { suffix: 'р', case: 'nominative', isPlural: false, isDefinite: true, dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 },
  { suffix: 'у', case: 'adverbial', isPlural: false, isDefinite: false, dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 },
];

const DERIVATIONAL_ENDINGS = [
  'шхуэ', 'ышхуэ', 'шхо', 'ышхо',
  'цӀыкӀу', 'жъый', 'жьей',
  'акӀуэ', 'акӀо', 'ншэ', 'нчъэ',
  'ныгъэ', 'гъэ', 'щӀэ',
];

export class NounCaseParser {
  parse(form: string): NounCaseResult {
    const normalized = norm(form);

    if (!normalized) {
      return {
        input: '',
        case: 'bare',
        stem: '',
        suffix: '',
        isPlural: false,
        isDefinite: false,
        confidence: 0,
      };
    }

    // Türetim ekiyle bitip üzerine çekim eki almamış kelimeleri 'bare' tut
    for (const dSuf of DERIVATIONAL_ENDINGS) {
      if (normalized.endsWith(norm(dSuf))) {
        return {
          input: normalized,
          case: 'bare',
          stem: normalized,
          suffix: '',
          isPlural: false,
          isDefinite: false,
          confidence: 0.9,
        };
      }
    }

    for (const rule of CASE_RULES) {
      const nSuffix = norm(rule.suffix);
      if (normalized.endsWith(nSuffix)) {
        const stem = normalized.slice(0, normalized.length - nSuffix.length);
        if (stem.length === 0) continue;
        // AG-DICT-129: Dudaksıl/çok karakterli ünsüz sınırını (ör. г|у, кӀ|у, гъ|у, кхъ|у) bölme
        if (splitsCircassianGrapheme(normalized, stem.length)) continue;
        // AG-DICT-129: дахэу -> дахэ + у (adverbial); -хэу çoğul zarfı için en az 3 karakterli gövde
        if (rule.minStemLen && stem.length < rule.minStemLen) continue;

        return {
          input: normalized,
          case: rule.case,
          stem,
          suffix: rule.suffix,
          isPlural: rule.isPlural,
          isDefinite: rule.isDefinite,
          confidence: 0.9,
          dialect: rule.dialect,
          sourceRef: rule.sourceRef,
        };
      }
    }

    return {
      input: normalized,
      case: 'bare',
      stem: normalized,
      suffix: '',
      isPlural: false,
      isDefinite: false,
      confidence: 0.5,
    };
  }

  parseBatch(forms: string[]): NounCaseResult[] {
    return forms.map(f => this.parse(f));
  }

  isPlural(form: string): boolean {
    return this.parse(form).isPlural;
  }

  isDefinite(form: string): boolean {
    return this.parse(form).isDefinite;
  }

  getCases(): NounCase[] {
    return [
      'nominative',
      'ergative',
      'instrumental',
      'definite_instrumental',
      'adverbial',
      'plural_nominative',
      'plural_ergative',
      'plural_instrumental',
      'plural_adverbial',
      'bare',
    ];
  }
}
