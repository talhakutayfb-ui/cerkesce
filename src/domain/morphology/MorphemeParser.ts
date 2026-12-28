/**
 * MorphemeParser - Lexeme formundan morfem ayristirma
 * ADR-0040: Morphological Root Taxonomy
 */

import { Morpheme } from '../linguistic/Morpheme';
import { nextCircassianGrapheme, splitsCircassianGrapheme } from './utils/phonology';
import { SOURCE_REFS } from './MorphologyEvidence';

export interface MorphemeParserInput {
  lexemeId: string;
  form: string;
  derivation?: {
    rootIds?: string[];
    morphemeIds?: string[];
    components?: string[];
    rule?: string;
  };
}

export interface ParsedMorpheme {
  morphemeId: string | null;
  form: string;
  type: 'lexical' | 'grammatical' | 'unknown';
  gloss?: string;
  slot?: string;
  code?: string;
  position: number;
  dialect?: 'ADY' | 'KBD' | 'COMMON';
  sourceRef?: string;
}

export interface MorphemeParserOutput {
  lexemeId: string;
  morphemes: ParsedMorpheme[];
  method: 'dictionary' | 'split' | 'fallback';
  confidence: number;
}

function stripAffixDashes(s: string): string {
  return (s || '').replace(/^[-–—]+/, '').replace(/[-–—]+$/, '');
}

export function norm(text: string): string {
  if (!text) return '';
  let res = text.toLowerCase();
  for (const char of ['ӏ', 'Ӏ', 'і', 'І', 'i', 'l', '1', '|', '!', 'I']) {
    res = res.replaceAll(char, 'Ӏ');
  }
  return res.replace(/\s+/g, ' ').trim();
}

const CORE_ATOMIC_ROOTS = ['цӀыху', 'цӀыхъу', 'щӀалэ', 'кӀалэ', 'унэ', 'псы', 'лӀэ', 'щхьэ', 'бзылъфыгъэ'];

const STRUCTURAL_PREFIXES: Record<string, { slot: string; gloss: string; dialect?: 'ADY' | 'KBD' | 'COMMON'; sourceRef?: string }> = {
  'си': { slot: 'possessive_1sg', gloss: 'İyelik Öneki (Benim)', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  'уи': { slot: 'possessive_2sg', gloss: 'İyelik Öneki (Senin)', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  'ди': { slot: 'possessive_1pl', gloss: 'İyelik Öneki (Bizim)', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  'ти': { slot: 'possessive_1pl', gloss: 'İyelik Öneki (Bizim — ADY)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  'фи': { slot: 'possessive_2pl', gloss: 'İyelik Öneki (Sizin)', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  'шъуи': { slot: 'possessive_2pl', gloss: 'İyelik Öneki (Sizin — ADY)', dialect: 'ADY', sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010 },
  'я':  { slot: 'possessive_3pl', gloss: 'İyelik Öneki (Onların)', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  'нэхъ': { slot: 'comparative', gloss: 'Üstünlük Öneki (Daha/En)', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  'нахь': { slot: 'comparative', gloss: 'Üstünlük Öneki (Daha/En)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  'хуэ': { slot: 'version', gloss: 'Yönelme / Versiyon Öneki (İçin)', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  'фэ': { slot: 'version', gloss: 'Yönelme / Versiyon Öneki (ADY фэ-)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  'къы': { slot: 'directional', gloss: 'Yönelme Öneki (Bize Doğru)', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  'къэ': { slot: 'directional', gloss: 'Yönelme Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  'зэгуэ': { slot: 'locative', gloss: 'Birleşik Yer Öneki (зэгуэ-)', dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF },
  'зэго': { slot: 'locative', gloss: 'Birleşik Yer Öneki (ADY зэго-)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  'зэдэ': { slot: 'comitative', gloss: 'Birliktelik Öneki (зэдэ-)', dialect: 'COMMON', sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010 },
  'зэ': { slot: 'comitative', gloss: 'Karşılıklılık / Birliktelik', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  'дэ': { slot: 'locative', gloss: 'Birlikte / İçinde', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  'гъэ': { slot: 'causative', gloss: 'Ettirgenlik Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  'зэры': { slot: 'instrumental', gloss: 'Vasıl / Tarz Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.ARKADIEV_2020 },
  'зы': { slot: 'reflexive', gloss: 'Dönüşlülük Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  'и': { slot: 'possessive_3sg', gloss: 'İyelik / Yersel Öneki (Onun)', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  'мы': { slot: 'negation', gloss: 'Olumsuzluk Öneki', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  'пы': { slot: 'locative', gloss: 'Bağlı / Yersel', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  'щӀэ': { slot: 'locative', gloss: 'Altında / Yeni', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 },
  'чӀэ': { slot: 'locative', gloss: 'Altında / İçinde (ADY чӀэ-)', dialect: 'ADY', sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010 },
  'го': { slot: 'locative', gloss: 'Yanında / Kenarında (ADY го-)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  'къо': { slot: 'locative', gloss: 'Arkasında / Köşesinde (ADY къо-)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  'шӀо': { slot: 'version', gloss: 'Malefaktif / Karşı (ADY шӀо-)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 },
  'фӀэ': { slot: 'version', gloss: 'Kötü / Karşı', dialect: 'KBD', sourceRef: SOURCE_REFS.ARKADIEV_2020 },
  'кӀэлъ': { slot: 'directional', gloss: 'Arkasından', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  'е': { slot: 'directional', gloss: 'Yönelme', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  'тэ': { slot: 'locative', gloss: 'Üstünde', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 },
  'ри': { slot: 'connective', gloss: 'Bağlaç / İle', dialect: 'COMMON', sourceRef: SOURCE_REFS.ARKADIEV_2020 },
};

const MULTI_LETTER_SUFFIXES: Array<[string, Array<{ morpheme: string; code: string; gloss: string; dialect?: 'ADY' | 'KBD' | 'COMMON'; sourceRef?: string }>]> = [
  ['ныгъэ', [{ morpheme: 'ныгъэ', code: 'ABSTRACT', gloss: 'Soyut İsim Eki (-ныгъэ)', dialect: 'COMMON', sourceRef: SOURCE_REFS.AMALTUS_MORF }]],
  ['ныгъ', [{ morpheme: 'ныгъ', code: 'ABSTRACT', gloss: 'Soyut İsim Eki (ADY -ныгъ)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 }]],
  ['гъагъэ', [{ morpheme: 'гъагъэ', code: 'PAST_REMOTE', gloss: 'Uzak Geçmiş Zaman Eki (ADY -гъагъэ)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 }]],
  ['гъошӀу', [{ morpheme: 'гъошӀу', code: 'EASY', gloss: 'Kolaylık Soneki (ADY -гъошӀу)', dialect: 'ADY', sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010 }]],
  ['гъуафӀэ', [{ morpheme: 'гъуафӀэ', code: 'EASY', gloss: 'Kolaylık Soneki (KBD -гъуафӀэ)', dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF }]],
  ['гъуай', [{ morpheme: 'гъуай', code: 'DIFFICULT', gloss: 'Zorluk Soneki (ADY -гъуай)', dialect: 'ADY', sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010 }]],
  ['гъуей', [{ morpheme: 'гъуей', code: 'DIFFICULT', gloss: 'Zorluk Soneki (KBD -гъуей)', dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF }]],
  ['ышхуэ', [{ morpheme: 'ышхуэ', code: 'MAGNIFICATIVE', gloss: 'Büyüklük Eki (-ышхуэ)', dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF }]],
  ['шхуэ', [{ morpheme: 'шхуэ', code: 'MAGNIFICATIVE', gloss: 'Büyüklük Eki (-шхуэ)', dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF }]],
  ['ышхо', [{ morpheme: 'ышхо', code: 'MAGNIFICATIVE', gloss: 'Büyüklük Eki (ADY -ышхо)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 }]],
  ['шхо', [{ morpheme: 'шхо', code: 'MAGNIFICATIVE', gloss: 'Büyüklük Eki (ADY -шхо)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 }]],
  ['цӀыкӀу', [{ morpheme: 'цӀыкӀу', code: 'DIMINUTIVE', gloss: 'Küçültme Eki (-цӀыкӀу)', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989 }]],
  ['жъый', [{ morpheme: 'жъый', code: 'DIMINUTIVE', gloss: 'Küçültme Eki (ADY -жъый)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 }]],
  ['жьей', [{ morpheme: 'жьей', code: 'DIMINUTIVE', gloss: 'Küçültme Eki (KBD -жьей)', dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF }]],
  ['акӀуэ', [{ morpheme: 'акӀуэ', code: 'AGENTIVE', gloss: 'Eyleyen Eki (KBD -акӀуэ)', dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF }]],
  ['акӀо', [{ morpheme: 'акӀо', code: 'AGENTIVE', gloss: 'Eyleyen Eki (ADY -акӀо)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 }]],
  ['нчъэ', [{ morpheme: 'нчъэ', code: 'CARITIVE', gloss: 'Yokluk Eki (ADY -нчъэ)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 }]],
  ['нчъ', [{ morpheme: 'нчъ', code: 'CARITIVE', gloss: 'Yokluk Eki (ADY -нчъ)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 }]],
  ['ншэ', [{ morpheme: 'ншэ', code: 'CARITIVE', gloss: 'Yokluk Eki (KBD -ншэ)', dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF }]],
  ['щтэп', [{ morpheme: 'щтэп', code: 'NEG_FUTURE', gloss: 'Olumsuz Gelecek Zaman Eki', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 }]],
  ['къым', [{ morpheme: 'къым', code: 'NEGATIVE', gloss: 'Olumsuzluk Eki (KBD -къым)', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_2013 }]],
  ['гъэп', [{ morpheme: 'гъэ', code: 'PAST', gloss: 'Geçmiş Zaman Eki (ADY -гъэ)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 }, { morpheme: 'п', code: 'NEGATIVE', gloss: 'Olumsuzluk Eki (ADY -п)', dialect: 'ADY', sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010 }]],
  ['рэп', [{ morpheme: 'рэ', code: 'DYNAMIC', gloss: 'Dinamik Şimdiki Zaman Eki (ADY -рэ)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 }, { morpheme: 'п', code: 'NEGATIVE', gloss: 'Olumsuzluk Eki (ADY -п)', dialect: 'ADY', sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010 }]],
  ['гъот', [{ morpheme: 'гъот', code: 'OPTATIVE', gloss: 'İstek Kipi Eki (ADY -гъот)', dialect: 'ADY', sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010 }]],
  ['гъэ', [{ morpheme: 'гъэ', code: 'NOMINALIZER', gloss: 'İsimleştirme Eki (-гъэ)', dialect: 'COMMON', sourceRef: SOURCE_REFS.AMALTUS_MORF }]],
  ['алъэ', [{ morpheme: 'а', code: 'CONNECTIVE', gloss: 'Bağlantı Ünlüsü (-а)' }, { morpheme: 'лъ', code: 'CONTAINER', gloss: 'Yer / Kap Morfemi (-лъ)' }, { morpheme: 'э', code: 'BASE', gloss: 'Vokal / Durum Eki (-э)' }]],
  ['алъ', [{ morpheme: 'а', code: 'CONNECTIVE', gloss: 'Bağlantı Ünlüsü (-а)' }, { morpheme: 'лъ', code: 'CONTAINER', gloss: 'Yer / Kap Morfemi (ADY -алъ)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 }]],
  ['лъэ', [{ morpheme: 'лъ', code: 'CONTAINER', gloss: 'Yer / Kap Morfemi (-лъ)' }, { morpheme: 'э', code: 'BASE', gloss: 'Vokal / Durum Eki (-э)' }]],
  ['хэрауэ', [{ morpheme: 'хэ', code: 'PLURAL', gloss: 'Çoğul Eki (-хэ)' }, { morpheme: 'р', code: 'NOMINATIVE', gloss: 'Belirli / Yalın Eki (-р)' }, { morpheme: 'ауэ', code: 'ADVERBIAL', gloss: 'Zarf / Durum Eki (-ауэ)' }]],
  ['хэмкӀэ', [{ morpheme: 'хэ', code: 'PLURAL', gloss: 'Çoğul Eki (-хэ)' }, { morpheme: 'м', code: 'ERGATIVE', gloss: 'Ergatif Eki (-м)' }, { morpheme: 'кӀэ', code: 'INSTRUMENTAL', gloss: 'Vasıta Eki (-кӀэ)', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 }]],
  ['хэмчӀэ', [{ morpheme: 'хэ', code: 'PLURAL', gloss: 'Çoğul Eki (-хэ)' }, { morpheme: 'м', code: 'ERGATIVE', gloss: 'Ergatif Eki (-м)' }, { morpheme: 'чӀэ', code: 'INSTRUMENTAL', gloss: 'Vasıta Eki (ADY -чӀэ)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 }]],
  ['хэр', [{ morpheme: 'хэ', code: 'PLURAL', gloss: 'Çoğul Eki (-хэ)' }, { morpheme: 'р', code: 'NOMINATIVE', gloss: 'Belirli / Yalın Eki (-р)' }]],
  ['хэм', [{ morpheme: 'хэ', code: 'PLURAL', gloss: 'Çoğul Eki (-хэ)' }, { morpheme: 'м', code: 'ERGATIVE', gloss: 'Ergatif Eki (-м)' }]],
  ['хэ', [{ morpheme: 'хэ', code: 'PLURAL', gloss: 'Çoğul Eki (-хэ)' }]],
  ['мкӀэ', [{ morpheme: 'м', code: 'ERGATIVE', gloss: 'Ergatif Eki (-м)' }, { morpheme: 'кӀэ', code: 'INSTRUMENTAL', gloss: 'Vasıta Eki (-кӀэ)', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 }]],
  ['мчӀэ', [{ morpheme: 'м', code: 'ERGATIVE', gloss: 'Ergatif Eki (-м)' }, { morpheme: 'чӀэ', code: 'INSTRUMENTAL', gloss: 'Vasıta Eki (ADY -чӀэ)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 }]],
  ['рауэ', [{ morpheme: 'р', code: 'NOMINATIVE', gloss: 'Belirli / Yalın Eki (-р)' }, { morpheme: 'ауэ', code: 'ADVERBIAL', gloss: 'Zarf / Durum Eki (-ауэ)' }]],
  ['ауэ', [{ morpheme: 'ауэ', code: 'ADVERBIAL', gloss: 'Zarf / Durum Eki (-ауэ)' }]],
  ['уэ', [{ morpheme: 'уэ', code: 'ADVERBIAL', gloss: 'Zarf Eki (-уэ)' }]],
  ['эу', [{ morpheme: 'э', code: 'BASE', gloss: 'Bağlantı Eki (-э)' }, { morpheme: 'у', code: 'ADVERBIAL', gloss: 'Zarf-Fiil / Durum Eki (-у)', dialect: 'ADY', sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010 }]],
  ['щт', [{ morpheme: 'щт', code: 'FUTURE', gloss: 'Gelecek Zaman Eki (ADY -щт)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 }]],
  ['эп', [{ morpheme: 'эп', code: 'NEGATIVE', gloss: 'Olumsuzluk Eki (ADY -эп)', dialect: 'ADY', sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010 }]],
  ['кӀэ', [{ morpheme: 'кӀэ', code: 'INSTRUMENTAL', gloss: 'Vasıta / Araç Eki (-кӀэ)', dialect: 'KBD', sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995 }]],
  ['чӀэ', [{ morpheme: 'чӀэ', code: 'INSTRUMENTAL', gloss: 'Vasıta / Araç Eki (ADY -чӀэ)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966 }]],
];

const SINGLE_LETTER_SUFFIXES: Record<string, Array<{ morpheme: string; code: string; gloss: string }>> = {
  'э': [{ morpheme: 'э', code: 'BASE', gloss: 'Vokal / Durum Eki (-э)' }],
  'ы': [{ morpheme: 'ы', code: 'BASE', gloss: 'Bağlantı Ünlüsü (-ы)' }],
  'у': [{ morpheme: 'у', code: 'ADVERBIAL', gloss: 'Zarf-Fiil / Durum Eki (-у)' }],
  'м': [{ morpheme: 'м', code: 'ERGATIVE', gloss: 'Ergatif / Bükün Eki (-м)' }],
  'р': [{ morpheme: 'р', code: 'NOMINATIVE', gloss: 'Yalın Durum Eki (-р)' }],
  'щ': [{ morpheme: 'щ', code: 'PREDICATIVE', gloss: 'Bildirme Eki (-щ)' }],
};

export class MorphemeParser {
  private morphemes: Map<string, Morpheme>;
  private byForm: Map<string, Morpheme[]>;
  private byStrippedForm: Map<string, Morpheme[]>;

  constructor(morphemes: Morpheme[]) {
    this.morphemes = new Map(morphemes.map(m => [m.id, m]));
    this.byForm = new Map();
    this.byStrippedForm = new Map();
    for (const m of morphemes) {
      const form = m.form || '';
      if (!form) continue;
      const nForm = norm(form);
      if (!this.byForm.has(nForm)) {
        this.byForm.set(nForm, []);
      }
      this.byForm.get(nForm)!.push(m);

      const stripped = norm(stripAffixDashes(form));
      if (stripped && stripped !== nForm) {
        if (!this.byStrippedForm.has(stripped)) {
          this.byStrippedForm.set(stripped, []);
        }
        this.byStrippedForm.get(stripped)!.push(m);
      }
    }
  }

  parse(
    input: MorphemeParserInput | string,
    atomicRootsList: string[] = [],
    lexemeRootsList: string[] = []
  ): MorphemeParserOutput {
    const inp: MorphemeParserInput =
      typeof input === 'string'
        ? { lexemeId: 'UNKNOWN', form: input }
        : input;

    const normWord = norm(inp.form);
    const prefixesSorted = Object.entries(STRUCTURAL_PREFIXES).sort((a, b) => b[0].length - a[0].length);

    // Çekirdek Öz Kökler ile Gelen Kökleri Birleştir ve Uzunluğa Göre Sırala
    const mergedAtomicRoots = Array.from(new Set([...CORE_ATOMIC_ROOTS.map(r => norm(r)), ...atomicRootsList])).sort((a, b) => b.length - a.length);

    let rem = normWord;
    const parsedMorphemes: ParsedMorpheme[] = [];
    let position = 0;
    let hasFoundRoot = false;

    while (rem.length > 0) {
      let matched = false;

      if (!hasFoundRoot) {
        for (const [pKey, pInfo] of prefixesSorted) {
          if (rem.startsWith(pKey) && rem.length > pKey.length) {
            // Tek harfli öneklerde 'ин' veya tam atomik kök başlangıcını bölme
            if (pKey === 'и' && rem.startsWith('ин')) continue;
            if (pKey.length === 1 && mergedAtomicRoots.some(r => rem.startsWith(r))) continue;
            parsedMorphemes.push({
              morphemeId: null,
              form: pKey,
              type: 'grammatical',
              slot: pInfo.slot,
              gloss: pInfo.gloss,
              dialect: pInfo.dialect,
              sourceRef: pInfo.sourceRef,
              position: position++,
            });
            rem = rem.slice(pKey.length);
            matched = true;
            break;
          }
        }
        if (matched) continue;

        for (const r of mergedAtomicRoots) {
          if (rem.startsWith(r)) {
            parsedMorphemes.push({
              morphemeId: null,
              form: r,
              type: 'lexical',
              gloss: 'Kök',
              position: position++,
            });
            rem = rem.slice(r.length);
            matched = true;
            hasFoundRoot = true;
            break;
          }
        }
        if (matched) continue;

        for (const r of lexemeRootsList) {
          if (rem.startsWith(r)) {
            parsedMorphemes.push({
              morphemeId: null,
              form: r,
              type: 'lexical',
              gloss: 'Kök',
              position: position++,
            });
            rem = rem.slice(r.length);
            matched = true;
            hasFoundRoot = true;
            break;
          }
        }
        if (matched) continue;
      } else {
        const prevForm = parsedMorphemes.length > 0 ? parsedMorphemes[parsedMorphemes.length - 1].form : '';
        for (const [sufKey, sufItems] of MULTI_LETTER_SUFFIXES) {
          if (rem.startsWith(sufKey) && (!prevForm || !splitsCircassianGrapheme(prevForm + rem, prevForm.length))) {
            for (const item of sufItems) {
              parsedMorphemes.push({
                morphemeId: null,
                form: item.morpheme,
                type: 'grammatical',
                code: item.code,
                gloss: item.gloss,
                dialect: item.dialect,
                sourceRef: item.sourceRef,
                position: position++,
              });
            }
            rem = rem.slice(sufKey.length);
            matched = true;
            break;
          }
        }
        if (matched) continue;

        for (const [pKey, pInfo] of prefixesSorted) {
          if (rem.startsWith(pKey) && rem.length > pKey.length) {
            const remAfter = rem.slice(pKey.length);
            if (
              mergedAtomicRoots.some(r => remAfter.startsWith(r)) ||
              lexemeRootsList.some(r => remAfter.startsWith(r))
            ) {
              parsedMorphemes.push({
                morphemeId: null,
                form: pKey,
                type: 'grammatical',
                slot: pInfo.slot,
                gloss: pInfo.gloss,
                position: position++,
              });
              rem = rem.slice(pKey.length);
              matched = true;
              hasFoundRoot = false;
              break;
            }
          }
        }
        if (matched) continue;

        for (const r of mergedAtomicRoots) {
          if (rem.startsWith(r)) {
            parsedMorphemes.push({
              morphemeId: null,
              form: r,
              type: 'lexical',
              gloss: 'Kök',
              position: position++,
            });
            rem = rem.slice(r.length);
            matched = true;
            break;
          }
        }
        if (matched) continue;
      }

      // AG-DICT-129: Tek harfli sonekler yalnızca kök bulunduktan sonra ve grafem sınırı bölünmeden uygulanır
      if (hasFoundRoot) {
        const prevForm = parsedMorphemes.length > 0 ? parsedMorphemes[parsedMorphemes.length - 1].form : '';
        for (const [sKey, sItems] of Object.entries(SINGLE_LETTER_SUFFIXES)) {
          if (rem.startsWith(sKey) && (!prevForm || !splitsCircassianGrapheme(prevForm + rem, prevForm.length))) {
            for (const item of sItems) {
              parsedMorphemes.push({
                morphemeId: null,
                form: item.morpheme,
                type: 'grammatical',
                code: item.code,
                gloss: item.gloss,
                position: position++,
              });
            }
            rem = rem.slice(sKey.length);
            matched = true;
            break;
          }
        }
        if (matched) continue;
      }

      // AG-DICT-129: Bilinmeyen parça tüketiminde çok karakterli ünsüz grafemleri (кхъу, кӀу, гъу, тӀ, щӀ, ...) bütün bırak
      const grapheme = nextCircassianGrapheme(rem);
      parsedMorphemes.push({
        morphemeId: null,
        form: grapheme,
        type: 'unknown',
        position: position++,
      });
      rem = rem.slice(grapheme.length);
    }

    const knownCount = parsedMorphemes.filter(m => m.morphemeId !== null || m.type !== 'unknown').length;
    const confidence = parsedMorphemes.length > 0 ? knownCount / parsedMorphemes.length : 0;

    return {
      lexemeId: inp.lexemeId,
      morphemes: parsedMorphemes,
      method: confidence > 0.5 ? 'dictionary' : 'split',
      confidence,
    };
  }

  parseAll(inputs: MorphemeParserInput[]): MorphemeParserOutput[] {
    return inputs.map(i => this.parse(i));
  }

  parseBatch(forms: string[]): MorphemeParserOutput[] {
    return forms.map(f => this.parse(f));
  }

  getSuccessRate(results: MorphemeParserOutput[]): number {
    if (results.length === 0) return 0;
    const matched = results.filter(r => r.morphemes.length > 0).length;
    return matched / results.length;
  }
}