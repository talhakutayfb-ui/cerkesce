/**
 * VerbSuffixDecompiler - Fiil Çekim ve Zaman Ekleri Çözümleyici
 * ADR-0040 + Wikipedia Kabardian_verbs (+1..+7)
 */
import { normalizePalochka } from './utils/textUtils';

export interface VerbSuffix {
  type: 'predicative' | 'tense' | 'future_tense' | 'negative' | 'modal' | 'infinitive' | 'thematic' | 'verb_suffix' | 'unknown';
  morpheme: string;
  glossTr: string;
}

export interface VerbDecompileResult {
  word: string;
  stem: string;
  suffixes: VerbSuffix[];
}

export class VerbSuffixDecompiler {
  static decompile(word: string, rootFormSet?: Set<string>, ...args: any[]): VerbDecompileResult {
    return new VerbSuffixDecompiler().parse(word);
  }

  static parse(verbWord: string, hasVerbPrefix = false): VerbDecompileResult {
    return new VerbSuffixDecompiler().parse(verbWord, hasVerbPrefix);
  }

  parse(verbWord: string, hasVerbPrefix = false): VerbDecompileResult {
    const rawInput = verbWord ? verbWord.trim() : '';
    const input = normalizePalochka(rawInput);
    if (!input) {
      return { word: '', stem: '', suffixes: [] };
    }

    let stem = input;
    const suffixes: VerbSuffix[] = [];

    const takeEnd = (len: number, type: VerbSuffix['type'], glossTr: string) => {
      suffixes.unshift({ type, morpheme: stem.slice(-len), glossTr });
      stem = stem.slice(0, -len);
    };

    // 1. +7 Kip / Olumsuzluk Ekleri (-къым, -теп, -щтэп, -щэп, -тэп, -ми, -къэ) + varsa +6 dinamik -р-
    const finiteRules: Array<[string, VerbSuffix['type'], string]> = [
      ['щтэп', 'negative', 'Olumsuz Gelecek Zaman Eki'],
      ['къым', 'negative', 'Olumsuzluk Eki'],
      ['теп', 'negative', 'Geçmiş Zaman Olumsuzluk Eki'],
      ['тэп', 'negative', 'Sürekli Geçmiş Olumsuzluk Eki'],
      ['щэп', 'negative', 'Olumsuz Bildirme Eki'],
      ['къэ', 'modal', 'Olumsuz Soru Kipi (+7)'],
      ['ми', 'modal', 'Ödünleme / Koşul Eki (+7)'],
    ];
    for (const [suf, type, gloss] of finiteRules) {
      if (stem.endsWith(suf) && stem.length - suf.length >= 2) {
        if ((suf === 'къэ' || suf === 'ми') && !hasVerbPrefix && suffixes.length === 0) continue;
        takeEnd(suf.length, type, gloss);
        if (stem.endsWith('р') && stem.length > 2) {
          takeEnd(1, 'verb_suffix', 'Dinamik Sonek (+6)');
        }
        break;
      }
    }

    // 2. +3 Gelecek Zaman Ekleri (-нущ, -нщ, -ну)
    if (stem.endsWith('нущ') && stem.length > 3) {
      takeEnd(3, 'future_tense', 'Gelecek Zaman Eki');
    } else if (stem.endsWith('нщ') && stem.length > 2) {
      takeEnd(2, 'future_tense', 'Gelecek Zaman Eki');
    } else if (stem.endsWith('ну') && stem.length > 3) {
      takeEnd(2, 'future_tense', 'Gelecek Zaman Tabanı (+3)');
    }

    // 3. +3 Geçmiş Zaman & Bildirme Ekleri (-гъащ, -ащ, -щ)
    if (stem.endsWith('гъащ') && stem.length > 4) {
      takeEnd(4, 'tense', 'Uzak Geçmiş Zaman Eki');
    } else if (stem.endsWith('ащ') && stem.length > 2) {
      takeEnd(2, 'tense', 'Geçmiş Zaman Eki');
    } else if (stem.endsWith('щ') && stem.length > 2) {
      takeEnd(1, 'predicative', 'Bildirme Eki');
    }

    // 4. Mastar Eki (-н): Yalnızca Çerkesce mastar ünlüleriyle (-эн, -ын, -ун, -он) biten fiillerde
    if (
      suffixes.length === 0 &&
      stem.endsWith('н') &&
      stem.length >= 3 &&
      /[эыуо]$/.test(stem.slice(0, -1))
    ) {
      takeEnd(1, 'infinitive', 'Mastar Eki');
    }

    // 5. +2 Yeterlilik (-ф) & +1 Tekrar (-ж / -жь): yalnızca önekle veya zaman/olumsuzlukla fiil olduğu doğrulandığında
    if ((hasVerbPrefix || suffixes.length > 0) && stem.length >= 4) {
      if (stem.endsWith('ф')) {
        takeEnd(1, 'modal', 'Yeterlilik Soneki (+2)');
      } else if (stem.endsWith('жь')) {
        takeEnd(2, 'verb_suffix', 'Tekrar / Geriye Eylem (+1)');
      } else if (stem.endsWith('ж')) {
        takeEnd(1, 'verb_suffix', 'Tekrar / Geriye Eylem (+1)');
      }
    }

    return {
      word: rawInput,
      stem,
      suffixes,
    };
  }
}
