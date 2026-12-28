/**
 * VerbSuffixDecompiler - Fiil Çekim ve Zaman Ekleri Çözümleyici
 * ADR-0040 + Wikipedia Kabardian_verbs (+1..+7)
 * AG-DICT-133: ADY sonlu çekim ekleri (-гъагъэп, -агъэп, -гъэп, -рэп, -эп, -гъот, -щт,
 * -гъагъэ, -гъагъ, -агъэ, gated -агъ/-гъэ/-гъ, -мэ, -шъу, -ан) ve akademik kaynak metadata.
 */
import { normalizePalochka } from './utils/textUtils';
import { splitsCircassianGrapheme } from './utils/phonology';
import { SOURCE_REFS } from './MorphologyEvidence';

export interface VerbSuffix {
  type: 'predicative' | 'tense' | 'future_tense' | 'negative' | 'modal' | 'infinitive' | 'thematic' | 'verb_suffix' | 'unknown';
  morpheme: string;
  glossTr: string;
  dialect?: 'ADY' | 'KBD' | 'COMMON';
  sourceRef?: string;
}

export interface VerbSuffixParseOptions {
  isAttestedVerbStem?: (stem: string) => boolean;
}

export interface VerbDecompileResult {
  word: string;
  stem: string;
  suffixes: VerbSuffix[];
}

export class VerbSuffixDecompiler {
  static decompile(word: string, _rootFormSet?: Set<string>, options?: VerbSuffixParseOptions): VerbDecompileResult {
    return new VerbSuffixDecompiler().parse(word, false, options);
  }

  static parse(verbWord: string, hasVerbPrefix = false, options?: VerbSuffixParseOptions): VerbDecompileResult {
    return new VerbSuffixDecompiler().parse(verbWord, hasVerbPrefix, options);
  }

  parse(verbWord: string, hasVerbPrefix = false, options?: VerbSuffixParseOptions): VerbDecompileResult {
    const rawInput = verbWord ? verbWord.trim() : '';
    const input = normalizePalochka(rawInput);
    if (!input) {
      return { word: '', stem: '', suffixes: [] };
    }

    let stem = input;
    const suffixes: VerbSuffix[] = [];

    const takeEnd = (
      len: number,
      type: VerbSuffix['type'],
      glossTr: string,
      dialect: VerbSuffix['dialect'] = 'COMMON',
      sourceRef: string = SOURCE_REFS.KUMAKHOV_1989,
    ) => {
      suffixes.unshift({ type, morpheme: stem.slice(-len), glossTr, dialect, sourceRef });
      stem = stem.slice(0, -len);
    };

    const isAttested = options?.isAttestedVerbStem;

    // 1. +7 Kip / Olumsuzluk Ekleri (ADY bileşik + KBD çekirdek)
    if (stem.endsWith('гъагъэп') && stem.length - 7 >= 2) {
      takeEnd(1, 'negative', 'Olumsuzluk Eki (ADY -п)', 'ADY', SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010);
      takeEnd(6, 'tense', 'Uzak Geçmiş Zaman Eki (ADY -гъагъэ)', 'ADY', SOURCE_REFS.ROGAVA_KERASHEVA_1966);
    } else if (stem.endsWith('агъэп') && stem.length - 5 >= 2) {
      takeEnd(1, 'negative', 'Olumsuzluk Eki (ADY -п)', 'ADY', SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010);
      takeEnd(4, 'tense', 'Geçmiş Zaman Eki (ADY -агъэ)', 'ADY', SOURCE_REFS.ROGAVA_KERASHEVA_1966);
    } else if (stem.endsWith('гъэп') && stem.length - 4 >= 2) {
      takeEnd(1, 'negative', 'Olumsuzluk Eki (ADY -п)', 'ADY', SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010);
      takeEnd(3, 'tense', 'Geçmiş Zaman Eki (ADY -гъэ)', 'ADY', SOURCE_REFS.ROGAVA_KERASHEVA_1966);
    } else if (stem.endsWith('рэп') && stem.length - 3 >= 2) {
      takeEnd(1, 'negative', 'Olumsuzluk Eki (ADY -п)', 'ADY', SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010);
      takeEnd(2, 'verb_suffix', 'Dinamik Şimdiki Zaman Eki (ADY -рэ)', 'ADY', SOURCE_REFS.ROGAVA_KERASHEVA_1966);
    } else if (stem.endsWith('щтэп') && stem.length - 4 >= 2) {
      takeEnd(2, 'negative', 'Olumsuzluk Eki (ADY -эп)', 'ADY', SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010);
      takeEnd(2, 'future_tense', 'Gelecek Zaman Eki (ADY -щт)', 'ADY', SOURCE_REFS.ROGAVA_KERASHEVA_1966);
    } else {
      const finiteRules: Array<[string, VerbSuffix['type'], string, VerbSuffix['dialect'], string]> = [
        ['къым', 'negative', 'Olumsuzluk Eki', 'KBD', SOURCE_REFS.KUMAKHOV_2013],
        ['теп', 'negative', 'Geçmiş Zaman Olumsuzluk Eki', 'COMMON', SOURCE_REFS.KUMAKHOV_1989],
        ['тэп', 'negative', 'Sürekli Geçmiş Olumsuzluk Eki', 'COMMON', SOURCE_REFS.KUMAKHOV_1989],
        ['щэп', 'negative', 'Olumsuz Bildirme Eki', 'KBD', SOURCE_REFS.KUMAKHOV_2013],
        ['гъот', 'modal', 'İstek / Dilek Kipi Eki (ADY -гъот)', 'ADY', SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010],
        ['къэ', 'modal', 'Olumsuz Soru Kipi (+7)', 'KBD', SOURCE_REFS.KUMAKHOV_2013],
        ['ми', 'modal', 'Ödünleme / Koşul Eki (+7)', 'COMMON', SOURCE_REFS.KUMAKHOV_VAMLING_1995],
      ];
      let matchedFinite = false;
      for (const [suf, type, gloss, dialect, sourceRef] of finiteRules) {
        if (stem.endsWith(suf) && stem.length - suf.length >= 2) {
          if ((suf === 'къэ' || suf === 'ми') && !hasVerbPrefix && suffixes.length === 0) continue;
          if (suf === 'гъот' && !hasVerbPrefix && isAttested && !isAttested(stem.slice(0, -suf.length))) continue;
          takeEnd(suf.length, type, gloss, dialect, sourceRef);
          if (stem.endsWith('р') && stem.length > 2) {
            takeEnd(1, 'verb_suffix', 'Dinamik Sonek (+6)', 'COMMON', SOURCE_REFS.KUMAKHOV_2013);
          }
          matchedFinite = true;
          break;
        }
      }
      if (!matchedFinite && stem.endsWith('эп') && stem.length - 2 >= 2) {
        const rest = stem.slice(0, -2);
        if (hasVerbPrefix || (isAttested && isAttested(rest))) {
          takeEnd(2, 'negative', 'Olumsuzluk Eki (ADY -эп)', 'ADY', SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010);
          // ör. сыкӀощтэп -> сы- + кӀо + -щт + -эп
          if (stem.endsWith('щт') && stem.length - 2 >= 2) {
            takeEnd(2, 'future_tense', 'Gelecek Zaman Eki (ADY -щт)', 'ADY', SOURCE_REFS.ROGAVA_KERASHEVA_1966);
          }
        }
      }
      if (!matchedFinite && suffixes.length === 0 && stem.endsWith('мэ') && stem.length - 2 >= 2) {
        const rest = stem.slice(0, -2);
        if (hasVerbPrefix || (isAttested && isAttested(rest))) {
          takeEnd(2, 'modal', 'Koşul Kipi Eki (-мэ)', 'COMMON', SOURCE_REFS.KUMAKHOV_VAMLING_1995);
        }
      }
    }

    // 2. +3 Gelecek Zaman Ekleri (KBD -нущ, -нщ, -ну + ADY -щт)
    if (suffixes.length === 0) {
      if (stem.endsWith('нущ') && stem.length > 3) {
        takeEnd(3, 'future_tense', 'Gelecek Zaman Eki', 'KBD', SOURCE_REFS.KUMAKHOV_2013);
      } else if (stem.endsWith('нщ') && stem.length > 2) {
        takeEnd(2, 'future_tense', 'Gelecek Zaman Eki', 'KBD', SOURCE_REFS.KUMAKHOV_2013);
      } else if (stem.endsWith('ну') && stem.length > 3) {
        takeEnd(2, 'future_tense', 'Gelecek Zaman Tabanı (+3)', 'KBD', SOURCE_REFS.KUMAKHOV_2013);
      } else if (stem.endsWith('щт') && stem.length - 2 >= 2) {
        takeEnd(2, 'future_tense', 'Gelecek Zaman Eki (ADY -щт)', 'ADY', SOURCE_REFS.ROGAVA_KERASHEVA_1966);
      }
    }

    // 3. +3 Geçmiş Zaman & Bildirme Ekleri (KBD -гъащ, -ащ, -щ + ADY -гъагъэ, -гъагъ, -агъэ, gated -агъ/-гъэ/-гъ)
    if (suffixes.length === 0) {
      if (stem.endsWith('гъащ') && stem.length > 4) {
        takeEnd(4, 'tense', 'Uzak Geçmiş Zaman Eki', 'KBD', SOURCE_REFS.KUMAKHOV_2013);
      } else if (stem.endsWith('гъагъэ') && stem.length - 6 >= 2) {
        takeEnd(6, 'tense', 'Uzak Geçmiş Zaman Eki (ADY -гъагъэ)', 'ADY', SOURCE_REFS.ROGAVA_KERASHEVA_1966);
      } else if (stem.endsWith('гъагъ') && stem.length - 5 >= 2) {
        takeEnd(5, 'tense', 'Uzak Geçmiş Zaman Eki (ADY -гъагъ)', 'ADY', SOURCE_REFS.ROGAVA_KERASHEVA_1966);
      } else if (stem.endsWith('агъэ') && stem.length - 4 >= 1) {
        takeEnd(4, 'tense', 'Geçmiş Zaman Eki (ADY -агъэ)', 'ADY', SOURCE_REFS.ROGAVA_KERASHEVA_1966);
      } else if (stem.endsWith('ащ') && stem.length > 2) {
        takeEnd(2, 'tense', 'Geçmiş Zaman Eki', 'KBD', SOURCE_REFS.KUMAKHOV_2013);
      } else if (stem.endsWith('щ') && stem.length > 2) {
        takeEnd(1, 'predicative', 'Bildirme Eki', 'KBD', SOURCE_REFS.KUMAKHOV_2013);
      } else {
        // -агъ / -гъэ / -гъ isim türetme ekleriyle çakışmaması için YALNIZCA önek veya doğrulanmış fiil gövdesi varsa
        for (const [suf, gloss] of [
          ['агъ', 'Geçmiş Zaman Eki (ADY -агъ)'],
          ['гъэ', 'Geçmiş Zaman Eki (ADY -гъэ)'],
          ['гъ', 'Geçmiş Zaman Eki (ADY -гъ)'],
        ] as const) {
          if (stem.endsWith(suf) && stem.length - suf.length >= 2) {
            const rest = stem.slice(0, -suf.length);
            if (hasVerbPrefix || (isAttested && isAttested(rest))) {
              takeEnd(suf.length, 'tense', gloss, 'ADY', SOURCE_REFS.ROGAVA_KERASHEVA_1966);
              break;
            }
          }
        }
      }
    }

    // 4. Mastar Eki (-н): -эн, -ын, -ун, -он her zaman; -ан yalnızca önek veya doğrulanmış fiilde
    if (suffixes.length === 0 && stem.endsWith('н') && stem.length >= 3) {
      const prevChar = stem.slice(-2, -1);
      if (/[эыуо]/.test(prevChar)) {
        takeEnd(1, 'infinitive', 'Mastar Eki', 'COMMON', SOURCE_REFS.KUMAKHOV_1989);
      } else if (prevChar === 'а' && (hasVerbPrefix || (isAttested && isAttested(stem)))) {
        takeEnd(1, 'infinitive', 'Mastar Eki (ADY -ан)', 'ADY', SOURCE_REFS.ROGAVA_KERASHEVA_1966);
      }
    }

    // 5. +2 Yeterlilik (-ф KBD, -шъу ADY) & +1 Tekrar (-жь / -ж)
    // Kök sonundaki ф/шъу (ör. щылъэфын, щылъэшъун) yanlış bölünmesin diye grafem & sözlük koruması uygulanır.
    if ((hasVerbPrefix || suffixes.length > 0) && stem.length >= 4) {
      const canStripModal = (sufLen: number): boolean => {
        if (stem.length - sufLen < 2) return false;
        if (splitsCircassianGrapheme(stem, stem.length - sufLen)) return false;
        // 'лъэф' / 'лъэшъу' (sürüklemek) kök sonu olduğundan yeterlilik eki (-ф / -шъу) değildir
        if (stem.endsWith('лъэшъу') || stem.endsWith('лъэф')) return false;
        if (isAttested) {
          const wholeIsAttested = isAttested(stem);
          const baseIsAttested = isAttested(stem.slice(0, -sufLen));
          if (wholeIsAttested && !baseIsAttested) return false;
        }
        return true;
      };

      if (stem.endsWith('шъу') && canStripModal(3)) {
        takeEnd(3, 'modal', 'Yeterlilik / İmkân Soneki (ADY -шъу)', 'ADY', SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010);
      } else if (stem.endsWith('ф') && canStripModal(1)) {
        takeEnd(1, 'modal', 'Yeterlilik Soneki (+2)', 'KBD', SOURCE_REFS.KUMAKHOV_2013);
      } else if (stem.endsWith('жь')) {
        takeEnd(2, 'verb_suffix', 'Tekrar / Geriye Eylem (+1)', 'COMMON', SOURCE_REFS.KUMAKHOV_1989);
      } else if (stem.endsWith('ж')) {
        takeEnd(1, 'verb_suffix', 'Tekrar / Geriye Eylem (+1)', 'COMMON', SOURCE_REFS.KUMAKHOV_1989);
      }
    }

    return {
      word: rawInput,
      stem,
      suffixes,
    };
  }
}
