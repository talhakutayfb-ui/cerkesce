/**
 * NominalDerivationDecompiler - İsim türetim ekleri çözümleyici
 * ADR-0040: Morphological Root Taxonomy
 * AG-DICT-133: ADY/KBD türetim envanteri (-ныгъ, -шхо/-ышхо, -жъый/-жьей,
 * -акӀуэ/-акӀо, -алъэ/-алъ, -ншэ/-нчъэ/-нчъ) + grafem sınırı ve kaynak metadata.
 */

import { norm } from './MorphemeParser';
import { splitsCircassianGrapheme } from './utils/phonology';
import { SOURCE_REFS } from './MorphologyEvidence';

export type NominalDerivationType =
  | 'abstract'
  | 'magnificative'
  | 'diminutive'
  | 'nominalizer'
  | 'repetition'
  | 'caritive'
  | 'agentive'
  | 'locative_container'
  | 'bare';

export interface DerivationResult {
  meaningTr?: string;
  input: string;
  stem: string;
  suffix: string | null;
  derivationType: NominalDerivationType;
  gloss: string | null;
  confidence: number;
  dialect?: 'ADY' | 'KBD' | 'COMMON';
  sourceRef?: string;
}

interface DerivationRule {
  suffix: string;
  type: Exclude<NominalDerivationType, 'bare'>;
  gloss: string;
  minStemLen: number;
  dialect: 'ADY' | 'KBD' | 'COMMON';
  sourceRef: string;
}

const DERIVATION_RULES: DerivationRule[] = [
  { suffix: 'ныгъэ', type: 'abstract', gloss: 'Soyut İsim Eki (-ныгъэ)', minStemLen: 1, dialect: 'COMMON', sourceRef: SOURCE_REFS.AMALTUS_MORF },
  { suffix: 'ныгъ', type: 'abstract', gloss: 'Soyut İsim Eki (ADY -ныгъ)', minStemLen: 2, dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { suffix: 'ышхуэ', type: 'magnificative', gloss: 'Büyüklük Eki (-ышхуэ)', minStemLen: 1, dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF },
  { suffix: 'шхуэ', type: 'magnificative', gloss: 'Büyüklük Eki (-шхуэ)', minStemLen: 1, dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF },
  { suffix: 'ышхо', type: 'magnificative', gloss: 'Büyüklük Eki (ADY -ышхо)', minStemLen: 1, dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { suffix: 'шхо', type: 'magnificative', gloss: 'Büyüklük Eki (ADY -шхо)', minStemLen: 1, dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { suffix: 'цӀыкӀу', type: 'diminutive', gloss: 'Küçültme Eki (-цӀыкӀу)', minStemLen: 1, dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { suffix: 'жъый', type: 'diminutive', gloss: 'Küçültme Eki (ADY -жъый)', minStemLen: 2, dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { suffix: 'жьей', type: 'diminutive', gloss: 'Küçültme Eki (KBD -жьей)', minStemLen: 2, dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF },
  { suffix: 'акӀуэ', type: 'agentive', gloss: 'Eyleyen / Fail Eki (KBD -акӀуэ)', minStemLen: 2, dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF },
  { suffix: 'акӀо', type: 'agentive', gloss: 'Eyleyen / Fail Eki (ADY -акӀо)', minStemLen: 2, dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { suffix: 'алъэ', type: 'locative_container', gloss: 'Kap / Yer / Alet Eki (KBD -алъэ)', minStemLen: 2, dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF },
  { suffix: 'алъ', type: 'locative_container', gloss: 'Kap / Yer / Alet Eki (ADY -алъ)', minStemLen: 2, dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { suffix: 'нчъэ', type: 'caritive', gloss: 'Yokluk / -sız Eki (ADY -нчъэ)', minStemLen: 2, dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { suffix: 'нчъ', type: 'caritive', gloss: 'Yokluk / -sız Eki (ADY -нчъ)', minStemLen: 2, dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { suffix: 'ншэ', type: 'caritive', gloss: 'Yokluk / -sız Eki (KBD -ншэ)', minStemLen: 2, dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF },
  { suffix: 'гъэ', type: 'nominalizer', gloss: 'İsimleştirme Eki (-гъэ)', minStemLen: 1, dialect: 'COMMON', sourceRef: SOURCE_REFS.AMALTUS_MORF },
  { suffix: 'щӀэ', type: 'repetition', gloss: 'Yenilik / İkincil Ek (-щӀэ)', minStemLen: 1, dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF },
];

export class NominalDerivationDecompiler {
  parse(form: string): DerivationResult {
    const normalized = norm(form);

    if (!normalized) {
      return {
        input: '',
        stem: '',
        suffix: null,
        derivationType: 'bare',
        gloss: null,
        confidence: 0,
      };
    }

    for (const rule of DERIVATION_RULES) {
      const nSuf = norm(rule.suffix);
      if (normalized.endsWith(nSuf)) {
        const stem = normalized.slice(0, normalized.length - nSuf.length);
        if (stem.length >= rule.minStemLen && !splitsCircassianGrapheme(normalized, stem.length)) {
          return {
            input: normalized,
            stem,
            suffix: rule.suffix,
            derivationType: rule.type,
            gloss: rule.gloss,
            confidence: 0.9,
            dialect: rule.dialect,
            sourceRef: rule.sourceRef,
          };
        }
      }
    }

    return {
      input: normalized,
      stem: normalized,
      suffix: null,
      derivationType: 'bare',
      gloss: null,
      confidence: 0.5,
    };
  }
}
