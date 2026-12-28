/**
 * VerbPrefixDecompiler - Fiil Önek Çözümleyici
 * ADR-0042 + Wikipedia Kabardian_verbs (-12..-1) + Arkadiev (2020) Table 2-3
 * AG-DICT-133: ADY/KBD dinamik şimdiki zaman, ADY шъу-/ы-/шӀо-/къо-/зэго-/зэдэ-/кӀоцӀы-,
 * KBD зэгуэ- ve akademik kaynak/lehçe metadata desteği.
 */
import { normalizePalochka } from './utils/textUtils';
import { CIRCASSIAN_VOWELS_SET, splitsCircassianGrapheme } from './utils/phonology';
import { SOURCE_REFS } from './MorphologyEvidence';

export interface VerbPrefix {
  type: 'causative' | 'reflexive' | 'reciprocal' | 'person' | 'locative' | 'directional' | 'applicative' | 'prefix';
  morpheme: string;
  glossTr: string;
  dialect?: 'ADY' | 'KBD' | 'COMMON';
  sourceRef?: string;
}

export interface VerbPrefixParseOptions {
  isAttestedVerbStem?: (stem: string) => boolean;
}

export interface VerbPrefixDecompileResult {
  word: string;
  stem: string;
  prefixes: VerbPrefix[];
}

const DYNAMIC_PRESENT_PREFIXES: Array<{
  morpheme: string;
  glossTr: string;
  dialect: 'ADY' | 'KBD' | 'COMMON';
  sourceRef: string;
}> = [
  { morpheme: 'шъо', glossTr: '2. Çoğul Dinamik Şimdiki Zaman (ADY)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { morpheme: 'уо', glossTr: '2. Tekil Dinamik Şimdiki Zaman (KBD)', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  { morpheme: 'со', glossTr: '1. Tekil Dinamik Şimdiki Zaman (KBD)', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  { morpheme: 'до', glossTr: '1. Çoğul Dinamik Şimdiki Zaman (KBD)', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  { morpheme: 'фо', glossTr: '2. Çoğul Dinamik Şimdiki Zaman (KBD)', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  { morpheme: 'сэ', glossTr: '1. Tekil Dinamik Şimdiki Zaman (ADY)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { morpheme: 'тэ', glossTr: '1. Çoğul Dinamik Şimdiki Zaman (ADY)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { morpheme: 'ма', glossTr: '3. Tekil Dinamik Şimdiki Zaman', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  { morpheme: 'мэ', glossTr: '3. Tekil Dinamik Şimdiki Zaman', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  { morpheme: 'о', glossTr: '2. Tekil Dinamik Şimdiki Zaman (уэ-/о-)', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
];

const ARKADIEV_ALLOMORPHS: Array<[RegExp, string]> = [
  [/^(?:с|з)(?![аеиоуыэ])/, '1. Tekil Şahıs (Bana / Benim — alomorf)'],
  [/^(?:п|б|у)(?![аеиоуыэ])/, '2. Tekil Şahıs (Sana / Senin — alomorf)'],
  [/^(?:д|т)(?![аеиоуыэ])/, '1. Çoğul Şahıs (Bize / Bizim — alomorf)'],
  [/^(?:в|ф)(?![аеиоуыэ])/, '2. Çoğul Şahıs (Size / Sizin — alomorf)'],
];

const COMPOUND_ZE_PREVERBS: Array<{
  morpheme: string;
  glossTr: string;
  dialect: 'ADY' | 'KBD' | 'COMMON';
  sourceRef: string;
}> = [
  { morpheme: 'зэкӀуэцӀы', glossTr: 'İç İçe / Birbirinin İçinden Öneki', dialect: 'KBD', sourceRef: SOURCE_REFS.ARKADIEV_2020 },
  { morpheme: 'зэпкъыры', glossTr: 'Bileşik Yönelim / Ayrıştırma Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  { morpheme: 'зэбгыры', glossTr: 'Dağılma / Her Yana Ayrılma Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  { morpheme: 'зэпыры', glossTr: 'Karşıdan Karşıya / Aşma Bileşik Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  { morpheme: 'зэгуэ', glossTr: 'Birleşik Yer / Ortadan Ayırma-Birleştirme Öneki (зэгуэ-)', dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF },
  { morpheme: 'зэго', glossTr: 'Birleşik Yer / Ortadan Ayırma Öneki (ADY зэго-)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { morpheme: 'зэдэ', glossTr: 'Birliktelik / Karşılıklı Eylem Öneki (зэдэ-)', dialect: 'COMMON', sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010 },
];

const LOCATIVE_PREVERBS: Array<{
  morpheme: string;
  glossTr: string;
  dialect: 'ADY' | 'KBD' | 'COMMON';
  sourceRef: string;
}> = [
  { morpheme: 'кӀуэцӀы', glossTr: 'İçinden / İçinde Öneki (-6)', dialect: 'KBD', sourceRef: SOURCE_REFS.ARKADIEV_2020 },
  { morpheme: 'кӀоцӀы', glossTr: 'İçinden / İçinde Öneki (ADY кӀоцӀы-)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { morpheme: 'кӀэлъы', glossTr: 'Arkasından / Peşinden Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'кӀэры', glossTr: 'Yanında / Ucunda Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'бгъэдэ', glossTr: 'Yanına / Yanında Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'бгъуры', glossTr: 'Yanı Sıra Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'пхыры', glossTr: 'İçinden Geçme Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'пэры', glossTr: 'Karşısında / Önünde Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'пыры', glossTr: 'Üzerinden Aşma Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'жьэхэ', glossTr: 'Yüzüne / Ağzına Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'жьэдэ', glossTr: 'Ağzından / Çenesinden Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'щӀэ', glossTr: 'Altında / İçinde Öneki', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  { morpheme: 'щӀы', glossTr: 'Altında / İçinde Öneki (-6)', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  { morpheme: 'чӀэ', glossTr: 'Altında / İçinde Öneki (ADY — чӀэ-)', dialect: 'ADY', sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010 },
  { morpheme: 'къуэ', glossTr: 'Arkasında / Köşesinde Öneki (-6)', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  { morpheme: 'къо', glossTr: 'Arkasında / Köşesinde Öneki (ADY къо- ↔ KBD къуэ-)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { morpheme: 'гуэ', glossTr: 'Yanında / Kenarında Öneki (-6)', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  { morpheme: 'го', glossTr: 'Yanında / Kenarında Öneki (ADY — го-)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { morpheme: 'шӀо', glossTr: 'Malefaktif / Karşı Uygulama Öneki (ADY шӀо- ↔ KBD фӀэ-)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  { morpheme: 'блэ', glossTr: 'Yanından Geçme Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'те', glossTr: 'Üzerine / Üstünde Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'де', glossTr: 'Birliktelik / Yer Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'хэ', glossTr: 'İçinde / Arasında Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'дэ', glossTr: 'İçinde / Birlikte Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'пы', glossTr: 'Üzerinde / Ucunda Öneki (-6)', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'щы', glossTr: 'Orada / İçinde Lokatif Öneki (-7)', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  { morpheme: 'Ӏу', glossTr: 'Ağzında / Kenarında Öneki (-6)', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
];

export class VerbPrefixDecompiler {
  parse(verbWord: string, options?: VerbPrefixParseOptions): VerbPrefixDecompileResult {
    const rawInput = verbWord ? verbWord.trim() : '';
    const input = normalizePalochka(rawInput);
    if (!input) {
      return { word: '', stem: '', prefixes: [] };
    }

    let stem = input;
    const prefixes: VerbPrefix[] = [];

    const take = (
      len: number,
      type: VerbPrefix['type'],
      glossTr: string,
      dialect: VerbPrefix['dialect'] = 'COMMON',
      sourceRef: string = SOURCE_REFS.KUMAKHOV_1989,
    ) => {
      prefixes.push({ type, morpheme: stem.slice(0, len), glossTr, dialect, sourceRef });
      stem = stem.slice(len);
    };

    // 0. AG-DICT-133: Dinamik şimdiki zaman önekleri — YALNIZCA kalan gövde sözlükte doğrulanmış fiilse!
    // (мазэ, мафэ, мэз, созрэщ, тэ gibi isimler asla bölünmez.)
    let matchedDynamicPresent = false;
    if (options?.isAttestedVerbStem) {
      for (const dyn of DYNAMIC_PRESENT_PREFIXES) {
        const len = dyn.morpheme.length;
        if (
          stem.startsWith(dyn.morpheme) &&
          stem.length - len >= 2 &&
          !splitsCircassianGrapheme(stem, len) &&
          !CIRCASSIAN_VOWELS_SET.has(stem[len])
        ) {
          const rest = stem.slice(len);
          if (options.isAttestedVerbStem(rest)) {
            take(len, 'person', dyn.glossTr, dyn.dialect, dyn.sourceRef);
            matchedDynamicPresent = true;
            break;
          }
        }
      }
    }

    // 1. Slot -12/-5: En dış Absolutive / Şahıs Önekleri (сы-, ды-, фы-, шъу-, у-, и-, ы-, т-, ф-)
    if (!matchedDynamicPresent) {
      if (stem.startsWith('сы') && stem.length > 3) {
        take(2, 'person', '1. Tekil Şahıs (Ben)', 'COMMON', SOURCE_REFS.KUMAKHOV_1989);
      } else if (stem.startsWith('ды') && stem.length > 3 && !stem.startsWith('дыгъ') && !stem.startsWith('дыщ')) {
        take(2, 'person', '1. Çoğul Şahıs (Biz)', 'KBD', SOURCE_REFS.KUMAKHOV_2013);
      } else if (stem.startsWith('фы') && stem.length > 3 && !stem.startsWith('фыз')) {
        take(2, 'person', '2. Çoğul Şahıs (Siz)', 'KBD', SOURCE_REFS.KUMAKHOV_2013);
      } else if (
        stem.startsWith('шъу') &&
        stem.length > 4 &&
        !stem.startsWith('шъуз') &&
        !stem.startsWith('шъуа')
      ) {
        take(3, 'person', '2. Çoğul Şahıs (Siz — ADY шъу-)', 'ADY', SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010);
      } else if (stem.startsWith('у') && stem.length > 2 && !splitsCircassianGrapheme(stem, 1) && !stem.startsWith('ун') && !stem.startsWith('ур') && !stem.startsWith('уа') && !stem.startsWith('уэ')) {
        take(1, 'person', '2. Tekil Şahıs (Sen)', 'COMMON', SOURCE_REFS.KUMAKHOV_1989);
      } else if (stem.startsWith('ире') && stem.length - 3 >= 2) {
        take(3, 'prefix', 'İstek / Emir Öneki (3. Tekil / Jussive — ире-)', 'KBD', SOURCE_REFS.ARKADIEV_2020);
      } else if (stem.startsWith('ири') && stem.length - 3 >= 2) {
        take(1, 'directional', 'Yönelme / Yer Öneki (İçinden / Boyunca — и-)', 'KBD', SOURCE_REFS.ARKADIEV_2020);
      } else if (stem.startsWith('и') && stem.length > 2 && !stem.startsWith('ин')) {
        take(1, 'person', '3. Tekil Şahıs (O / Onun)', 'COMMON', SOURCE_REFS.KUMAKHOV_1989);
      } else if (
        stem.startsWith('ы') &&
        stem.length > 3 &&
        !stem.startsWith('ыкӀи') &&
        !stem.startsWith('ыпэ') &&
        !CIRCASSIAN_VOWELS_SET.has(stem[1])
      ) {
        take(1, 'person', '3. Tekil Ergatif Şahıs (O — ADY ы-)', 'ADY', SOURCE_REFS.ROGAVA_KERASHEVA_1966);
      } else if (
        stem.startsWith('т') &&
        stem.length > 2 &&
        !splitsCircassianGrapheme(stem, 1) &&
        (!stem.startsWith('тх') || stem.startsWith('тху')) &&
        !stem.startsWith('те') &&
        !stem.startsWith('ты')
      ) {
        take(1, 'person', '1. Çoğul Şahıs (Biz)', 'COMMON', SOURCE_REFS.KUMAKHOV_1989);
      } else if (stem.startsWith('ф') && stem.length > 2 && !splitsCircassianGrapheme(stem, 1) && !stem.startsWith('фэ') && !stem.startsWith('ху')) {
        take(1, 'person', '2. Çoğul Şahıs (Siz)', 'COMMON', SOURCE_REFS.KUMAKHOV_1989);
      }
    }

    // 1b. Slot -11: Cislocative / Translocative (къы-, къэ-, ны-)
    let hasDeicticOrManner = false;
    if ((stem.startsWith('къы') || stem.startsWith('къэ')) && stem.length > 3) {
      take(3, 'directional', 'Yönelim / Cislocative Öneki (Buraya / Bize)', 'COMMON', SOURCE_REFS.KUMAKHOV_1989);
      hasDeicticOrManner = true;
    } else if (stem.startsWith('ны') && stem.length > 3 && !stem.startsWith('ныб') && !stem.startsWith('ныс')) {
      take(2, 'directional', 'Translocative Önek (Oraya / Karşıya)', 'COMMON', SOURCE_REFS.KUMAKHOV_1989);
      hasDeicticOrManner = true;
    }

    // 1c. Slot -10: Tarz / Olgu (зэры-, зэра-, зэр-)
    for (const m of ['зэры', 'зэра', 'зэр']) {
      if (stem.startsWith(m) && stem.length - m.length >= 2) {
        take(m.length, 'prefix', 'Tarz / Olgu Öneki (-10)', 'COMMON', SOURCE_REFS.ARKADIEV_2020);
        hasDeicticOrManner = true;
        break;
      }
    }

    // 1d. Slot -9/-5: Arkadiev (2020) Tablo 3 Dolaylı Nesne / Ergatif Alomorfları
    if (hasDeicticOrManner || (prefixes.length > 0 && !matchedDynamicPresent)) {
      for (const [pat, gloss] of ARKADIEV_ALLOMORPHS) {
        const match = stem.match(pat);
        if (match && stem.length - match[0].length >= 2 && !splitsCircassianGrapheme(stem, match[0].length)) {
          take(match[0].length, 'person', gloss, 'COMMON', SOURCE_REFS.ARKADIEV_2020);
          break;
        }
      }
    }

    // 2. Slot -8: Yarar / Yönelme & Malefaktif & Enstrümental
    const applicatives: Array<[string, string, VerbPrefix['dialect'], string]> = [
      ['хуи', 'Yarar + 3. Tekil Ergatif (Onun İçin)', 'KBD', SOURCE_REFS.ARKADIEV_2020],
      ['хуа', 'Yarar + 3. Çoğul Ergatif (Onlar İçin)', 'KBD', SOURCE_REFS.ARKADIEV_2020],
      ['хуэ', 'Yarar / Yönelme Öneki (İçin / Ona)', 'KBD', SOURCE_REFS.KUMAKHOV_2013],
      ['фӀэ', 'Malefaktif Uygulama Öneki (-8)', 'KBD', SOURCE_REFS.ARKADIEV_2020],
      ['ху', 'Yarar / Yönelme Öneki (İçin / Ona)', 'KBD', SOURCE_REFS.KUMAKHOV_2013],
      ['фӀ', 'Malefaktif Uygulama Öneki (-8)', 'KBD', SOURCE_REFS.ARKADIEV_2020],
      ['фэ', 'Yarar / Yönelme Öneki (İçin / Ona)', 'ADY', SOURCE_REFS.ROGAVA_KERASHEVA_1966],
      ['ри', 'Dolaylı / Araç Öneki (Onunla / Boyunca)', 'COMMON', SOURCE_REFS.ARKADIEV_2020],
    ];
    for (const [app, gloss, dialect, sourceRef] of applicatives) {
      if (stem.startsWith(app) && stem.length - app.length >= 2) {
        if ((app === 'ху' || app === 'фӀ') && prefixes.length === 0) continue;
        take(app.length, 'applicative', gloss, dialect, sourceRef);
        break;
      }
    }

    // 3. Dönüşlülük (зы-), ardından bileşik зэ* preverbleri ve İşteşlik (зэ-)
    let matchedReflexive = false;
    if (stem.startsWith('зы') && stem.length > 2) {
      take(2, 'reflexive', 'Dönüşlülük Öneki (Kendi)', 'COMMON', SOURCE_REFS.KUMAKHOV_1989);
      matchedReflexive = true;
    }

    let matchedCompoundZe = false;
    for (const loc of COMPOUND_ZE_PREVERBS) {
      if (stem.startsWith(loc.morpheme) && stem.length - loc.morpheme.length >= 2) {
        take(loc.morpheme.length, 'locative', loc.glossTr, loc.dialect, loc.sourceRef);
        matchedCompoundZe = true;
        break;
      }
    }

    if (!matchedReflexive && !matchedCompoundZe && stem.startsWith('зэ') && stem.length > 2) {
      take(2, 'reciprocal', 'İşteşlik Öneki (Birbiri)', 'COMMON', SOURCE_REFS.KUMAKHOV_1989);
    }

    // 4. Slot -7/-6: Lokatif ve Yönelme Preverbleri (en uzun önce)
    if (!matchedCompoundZe) {
      for (const loc of LOCATIVE_PREVERBS) {
        const len = loc.morpheme.length;
        if (stem.startsWith(loc.morpheme) && stem.length - len >= 2) {
          if (splitsCircassianGrapheme(stem, len)) continue;
          if (loc.morpheme === 'Ӏу' && CIRCASSIAN_VOWELS_SET.has(stem[len])) continue;
          if (loc.morpheme === 'го' && (stem.length - len < 3 || CIRCASSIAN_VOWELS_SET.has(stem[len]) || stem.startsWith('гори'))) continue;
          if ((loc.morpheme === 'шӀо' || loc.morpheme === 'къо') && CIRCASSIAN_VOWELS_SET.has(stem[len])) continue;
          take(len, 'locative', loc.glossTr, loc.dialect, loc.sourceRef);
          break;
        }
      }
    }

    // 4b. Slot -2: Olumsuzluk (мы-)
    if (prefixes.length > 0 && stem.startsWith('мы') && stem.length > 3) {
      take(2, 'prefix', 'Olumsuzluk Öneki (-2)', 'COMMON', SOURCE_REFS.KUMAKHOV_1989);
    }

    // 5. Slot -1: Ettirgenlik Öneki (гъэ-)
    if (stem.startsWith('гъэ') && stem.length > 3) {
      take(3, 'causative', 'Ettirgenlik Öneki (Yaptırma)', 'COMMON', SOURCE_REFS.KUMAKHOV_2013);
    }

    return {
      word: rawInput,
      stem,
      prefixes,
    };
  }

  static decompile(word: string, options?: VerbPrefixParseOptions): VerbPrefixDecompileResult {
    return new VerbPrefixDecompiler().parse(word, options);
  }
}
