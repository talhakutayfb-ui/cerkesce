/**
 * VerbPrefixDecompiler - Fiil Önek Çözümleyici
 * ADR-0042 + Wikipedia Kabardian_verbs (-12..-1) + Arkadiev (2020) Table 2-3
 */
import { normalizePalochka } from './utils/textUtils';

export interface VerbPrefix {
  type: 'causative' | 'reflexive' | 'reciprocal' | 'person' | 'locative' | 'directional' | 'applicative' | 'prefix';
  morpheme: string;
  glossTr: string;
}

export interface VerbPrefixDecompileResult {
  word: string;
  stem: string;
  prefixes: VerbPrefix[];
}

const ARKADIEV_ALLOMORPHS: Array<[RegExp, string]> = [
  [/^(?:с|з)(?![аеиоуыэ])/, '1. Tekil Şahıs (Bana / Benim — alomorf)'],
  [/^(?:п|б|у)(?![аеиоуыэ])/, '2. Tekil Şahıs (Sana / Senin — alomorf)'],
  [/^(?:д|т)(?![аеиоуыэ])/, '1. Çoğul Şahıs (Bize / Bizim — alomorf)'],
  [/^(?:в|ф)(?![аеиоуыэ])/, '2. Çoğul Şahıs (Size / Sizin — alomorf)'],
];

const COMPOUND_ZE_PREVERBS: Array<[string, string]> = [
  ['зэкӀуэцӀы', 'İç İçe / Birbirinin İçinden Öneki'],
  ['зэпкъыры', 'Bileşik Yönelim / Ayrıştırma Öneki'],
  ['зэбгыры', 'Dağılma / Her Yana Ayrılma Öneki'],
  ['зэпыры', 'Karşıdan Karşıya / Aşma Bileşik Öneki'],
];

const LOCATIVE_PREVERBS: Array<[string, string]> = [
  ['кӀуэцӀы', 'İçinden / İçinde Öneki (-6)'],
  ['кӀэлъы', 'Arkasından / Peşinden Öneki'],
  ['кӀэры', 'Yanında / Ucunda Öneki'],
  ['бгъэдэ', 'Yanına / Yanında Öneki'],
  ['бгъуры', 'Yanı Sıra Öneki'],
  ['пхыры', 'İçinden Geçme Öneki'],
  ['пэры', 'Karşısında / Önünde Öneki'],
  ['пыры', 'Üzerinden Aşma Öneki'],
  ['жьэхэ', 'Yüzüne / Ağzına Öneki'],
  ['жьэдэ', 'Ağzından / Çenesinden Öneki'],
  ['щӀэ', 'Altında / İçinde Öneki'],
  ['щӀы', 'Altında / İçinde Öneki (-6)'],
  ['къуэ', 'Arkasında / Köşesinde Öneki (-6)'],
  ['гуэ', 'Yanında / Kenarında Öneki (-6)'],
  ['блэ', 'Yanından Geçme Öneki'],
  ['те', 'Üzerine / Üstünde Öneki'],
  ['де', 'Birliktelik / Yer Öneki'],
  ['хэ', 'İçinde / Arasında Öneki'],
  ['дэ', 'İçinde / Birlikte Öneki'],
  ['пы', 'Üzerinde / Ucunda Öneki (-6)'],
  ['щы', 'Orada / İçinde Lokatif Öneki (-7)'],
  ['Ӏу', 'Ağzında / Kenarında Öneki (-6)'],
];

export class VerbPrefixDecompiler {
  parse(verbWord: string): VerbPrefixDecompileResult {
    const rawInput = verbWord ? verbWord.trim() : '';
    const input = normalizePalochka(rawInput);
    if (!input) {
      return { word: '', stem: '', prefixes: [] };
    }

    let stem = input;
    const prefixes: VerbPrefix[] = [];

    const take = (len: number, type: VerbPrefix['type'], glossTr: string) => {
      prefixes.push({ type, morpheme: stem.slice(0, len), glossTr });
      stem = stem.slice(len);
    };

    // 1. Slot -12/-5: En dış Absolutive / Şahıs Önekleri (сы-, ды-, фы-, у-, и-, т-, ф-)
    if (stem.startsWith('сы') && stem.length > 3) {
      take(2, 'person', '1. Tekil Şahıs (Ben)');
    } else if (stem.startsWith('ды') && stem.length > 3 && !stem.startsWith('дыгъ') && !stem.startsWith('дыщ')) {
      take(2, 'person', '1. Çoğul Şahıs (Biz)');
    } else if (stem.startsWith('фы') && stem.length > 3 && !stem.startsWith('фыз')) {
      take(2, 'person', '2. Çoğul Şahıs (Siz)');
    } else if (stem.startsWith('у') && stem.length > 2 && !stem.startsWith('ун') && !stem.startsWith('ур') && !stem.startsWith('уа') && !stem.startsWith('уэ')) {
      take(1, 'person', '2. Tekil Şahıs (Sen)');
    } else if (stem.startsWith('ире') && stem.length - 3 >= 2) {
      take(3, 'prefix', 'İstek / Emir Öneki (3. Tekil / Jussive — ире-)');
    } else if (stem.startsWith('ири') && stem.length - 3 >= 2) {
      take(1, 'directional', 'Yönelme / Yer Öneki (İçinden / Boyunca — и-)');
    } else if (stem.startsWith('и') && stem.length > 2 && !stem.startsWith('ин')) {
      take(1, 'person', '3. Tekil Şahıs (O / Onun)');
    } else if (
      stem.startsWith('т') &&
      stem.length > 2 &&
      (!stem.startsWith('тх') || stem.startsWith('тху')) &&
      !stem.startsWith('те') &&
      !stem.startsWith('ты')
    ) {
      take(1, 'person', '1. Çoğul Şahıs (Biz)');
    } else if (stem.startsWith('ф') && stem.length > 2 && !stem.startsWith('фэ') && !stem.startsWith('ху')) {
      take(1, 'person', '2. Çoğul Şahıs (Siz)');
    }

    // 1b. Slot -11: Cislocative / Translocative (къы-, къэ-, ны-)
    let hasDeicticOrManner = false;
    if ((stem.startsWith('къы') || stem.startsWith('къэ')) && stem.length > 3) {
      take(3, 'directional', 'Yönelim / Cislocative Öneki (Buraya / Bize)');
      hasDeicticOrManner = true;
    } else if (stem.startsWith('ны') && stem.length > 3 && !stem.startsWith('ныб') && !stem.startsWith('ныс')) {
      take(2, 'directional', 'Translocative Önek (Oraya / Karşıya)');
      hasDeicticOrManner = true;
    }

    // 1c. Slot -10: Tarz / Olgu (зэры-, зэра-, зэр-)
    for (const m of ['зэры', 'зэра', 'зэр']) {
      if (stem.startsWith(m) && stem.length - m.length >= 2) {
        take(m.length, 'prefix', 'Tarz / Olgu Öneki (-10)');
        hasDeicticOrManner = true;
        break;
      }
    }

    // 1d. Slot -9/-5: Arkadiev (2020) Tablo 3 Dolaylı Nesne / Ergatif Alomorfları
    // Yalın isim köklerini kesmemek için önde yönelim/şahıs/tarz öneki veya aşağıda aplikatif/preverb varsa çalışır
    if (hasDeicticOrManner || prefixes.length > 0) {
      for (const [pat, gloss] of ARKADIEV_ALLOMORPHS) {
        const match = stem.match(pat);
        if (match && stem.length - match[0].length >= 2) {
          take(match[0].length, 'person', gloss);
          break;
        }
      }
    }

    // 2. Slot -8: Yarar / Yönelme & Malefaktif & Enstrümental (хуэ-, хуи-, хуа-, ху-, фӀэ-, фӀ-, фэ-, ри-)
    const applicatives: Array<[string, string]> = [
      ['хуи', 'Yarar + 3. Tekil Ergatif (Onun İçin)'],
      ['хуа', 'Yarar + 3. Çoğul Ergatif (Onlar İçin)'],
      ['хуэ', 'Yarar / Yönelme Öneki (İçin / Ona)'],
      ['фӀэ', 'Malefaktif Uygulama Öneki (-8)'],
      ['ху', 'Yarar / Yönelme Öneki (İçin / Ona)'],
      ['фӀ', 'Malefaktif Uygulama Öneki (-8)'],
      ['фэ', 'Yarar / Yönelme Öneki (İçin / Ona)'],
      ['ри', 'Dolaylı / Araç Öneki (Onunla / Boyunca)'],
    ];
    for (const [app, gloss] of applicatives) {
      if (stem.startsWith(app) && stem.length - app.length >= 2) {
        // Kısaltılmış ху-/фӀ- önekini yalnızca gövdede başka ön ek veya bilinen preverb/kök kaldığında soy
        if ((app === 'ху' || app === 'фӀ') && prefixes.length === 0) continue;
        take(app.length, 'applicative', gloss);
        break;
      }
    }

    // 3. Dönüşlülük (зы-), ardından bileşik зэ* preverbleri (yalın зэ- öncesinde, en uzun önce) ve İşteşlik (зэ-)
    let matchedReflexive = false;
    if (stem.startsWith('зы') && stem.length > 2) {
      take(2, 'reflexive', 'Dönüşlülük Öneki (Kendi)');
      matchedReflexive = true;
    }

    let matchedCompoundZe = false;
    for (const [loc, gloss] of COMPOUND_ZE_PREVERBS) {
      if (stem.startsWith(loc) && stem.length - loc.length >= 2) {
        take(loc.length, 'locative', gloss);
        matchedCompoundZe = true;
        break;
      }
    }

    if (!matchedReflexive && !matchedCompoundZe && stem.startsWith('зэ') && stem.length > 2) {
      take(2, 'reciprocal', 'İşteşlik Öneki (Birbiri)');
    }

    // 4. Slot -7/-6: Lokatif ve Yönelme Preverbleri (en uzun önce)
    if (!matchedCompoundZe) {
      for (const [loc, gloss] of LOCATIVE_PREVERBS) {
        if (stem.startsWith(loc) && stem.length - loc.length >= 2) {
          take(loc.length, 'locative', gloss);
          break;
        }
      }
    }

    // 4b. Slot -2: Olumsuzluk (мы-) — yalnızca önünde söylenmiş fiil öneki varsa (мывэ vb. isimleri korumak için)
    if (prefixes.length > 0 && stem.startsWith('мы') && stem.length > 3) {
      take(2, 'prefix', 'Olumsuzluk Öneki (-2)');
    }

    // 5. Slot -1: Ettirgenlik Öneki (гъэ-)
    if (stem.startsWith('гъэ') && stem.length > 3) {
      take(3, 'causative', 'Ettirgenlik Öneki (Yaptırma)');
    }

    return {
      word: rawInput,
      stem,
      prefixes,
    };
  }

  static decompile(word: string): VerbPrefixDecompileResult {
    return new VerbPrefixDecompiler().parse(word);
  }
}


