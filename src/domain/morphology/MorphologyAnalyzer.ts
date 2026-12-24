/**
 * MorphologyAnalyzer - Çerkesce Çekirdek Morfoloji Analiz Motoru
 * ADR-0063: Dynamic Prefix & Suffix Counter Resolution
 * MORPH-02: P4 decompiler baglantisi (ADR-ROOT-001 istisna)
 *  - Pronoun / Numeral: gate'li, type != bare ise DUR
 *  - Adverb / Participle: sadece dusuk guven fallback
 *  - Root dogrulama: RootExtractor (roots.json ile)
 *  - P4 VerbDecompiler BAGLANMADI (canli VerbPrefix daha guclu)
 */

import { NounCaseParser, NounCaseResult } from './NounCaseParser';
import { NominalDerivationDecompiler, DerivationResult as NominalDerivationResult } from './NominalDerivationDecompiler';
import { VerbSuffixDecompiler, VerbDecompileResult as VerbSuffixResult } from './VerbSuffixDecompiler';
import { VerbPrefixDecompiler, VerbPrefixDecompileResult } from './VerbPrefixDecompiler';
import { DictionaryProvider, DictionaryEntry } from './DictionaryProvider';
import { PossessiveParser, PossessiveInfo, PluralInfo } from './PossessiveParser';
import { CompoundDecompiler } from './CompoundDecompiler';
import { normalizePalochka } from './utils/textUtils';
import { PronounDecompiler, PronounResult } from './PronounDecompiler';
import { NumeralDecompiler, NumeralResult } from './NumeralDecompiler';
import { AdverbDecompiler, AdverbResult } from './AdverbDecompiler';
import { ParticipleDecompiler, ParticipleResult } from './ParticipleDecompiler';
import { RootExtractor } from './RootExtractor';
import type { Root } from '../linguistic/Root';
import { InflectionHandler, Inflection, InflectionResult } from './InflectionHandler';

/**
 * P4-B5: Genel çekim tablosu — NounCaseParser sonek envanteriyle hizalı.
 * Yalnızca hiçbir özel çözümleyici tutmadığında (yalın + sözlükte yok)
 * fallback tahmin için kullanılır; tanınmış yolları asla ezmez.
 */
const GENERIC_INFLECTIONS: Inflection[] = [
  { type: 'case', suffix: 'хэмкӀэ', meaning: 'çoğul + belirtili işletme (birlikte)' },
  { type: 'case', suffix: 'хэм', meaning: 'çoğul + ergatif (belirtili)' },
  { type: 'case', suffix: 'хэр', meaning: 'çoğul + belirtili yalın' },
  { type: 'case', suffix: 'хэу', meaning: 'çoğul + zarf durumu' },
  { type: 'case', suffix: 'мкӀэ', meaning: 'belirtili işletme (birlikte)' },
  { type: 'case', suffix: 'мчӀэ', meaning: 'belirtili işletme (birlikte)' },
  { type: 'case', suffix: 'кӀэ', meaning: 'işletme (birlikte)' },
  { type: 'case', suffix: 'чӀэ', meaning: 'işletme (birlikte)' },
  { type: 'case', suffix: 'рауэ', meaning: 'zarf durumu (gibi)' },
  { type: 'case', suffix: 'м', meaning: 'ergatif (belirtili)' },
  { type: 'case', suffix: 'р', meaning: 'belirtili yalın' },
  { type: 'case', suffix: 'у', meaning: 'zarf durumu' },
];

export interface MorphemeDetail {
  morpheme: string;
  type: string;
  meaningTr?: string;
  glossTr?: string;
}

export interface MorphologyResult {
  input: string;
  word?: string;
  root: string;
  lemma?: string;
  rootId?: string | null;
  rootType?: string;
  source: 'noun' | 'verb' | 'compound' | 'unknown' | 'pronoun' | 'numeral' | 'adverb' | 'participle';
  nounCase?: NounCaseResult;
  derivation?: NominalDerivationResult;
  verbSuffixes?: VerbSuffixResult;
  verbPrefixes?: VerbPrefixDecompileResult;
  pronoun?: PronounResult;
  numeral?: NumeralResult;
  adverb?: AdverbResult;
  participle?: ParticipleResult;
  dictionaryEntry?: DictionaryEntry | null;
  confidence: number;
  possessive?: PossessiveInfo | null;
  plural?: PluralInfo | null;
  morphemes?: MorphemeDetail[];
  prefixCount: number;
  suffixCount: number;
  /**
   * Genel çekim analizi (P4-B5): özel çözümleyicilerin hiçbiri tutmadığında
   * (yalın + sözlükte yok) morphology/InflectionHandler ile sonek tahmini.
   * base + tanınan eklerin anlamları.
   */
  genericInflection?: InflectionResult;
}

export class MorphologyAnalyzer {
  private caseParser: NounCaseParser;
  private derivationDecompiler: NominalDerivationDecompiler;
  private verbSuffixDecompiler: VerbSuffixDecompiler;
  private verbPrefixDecompiler: VerbPrefixDecompiler;
  private possessiveParser: PossessiveParser;
  private compoundDecompiler: CompoundDecompiler;
  private dictionaryProvider: DictionaryProvider;
  private pronounDecompiler: PronounDecompiler;
  private numeralDecompiler: NumeralDecompiler;
  private adverbDecompiler: AdverbDecompiler;
  private participleDecompiler: ParticipleDecompiler;
  private rootExtractor: RootExtractor | null = null;
  private genericInflectionHandler: InflectionHandler;

  constructor(dictProvider?: any, roots?: Root[], lexemesForRoot?: any[]) {
    this.caseParser = new NounCaseParser();
    this.derivationDecompiler = new NominalDerivationDecompiler();
    this.verbSuffixDecompiler = new VerbSuffixDecompiler();
    this.verbPrefixDecompiler = new VerbPrefixDecompiler();
    this.possessiveParser = new PossessiveParser();
    this.compoundDecompiler = new CompoundDecompiler();
    this.pronounDecompiler = new PronounDecompiler();
    this.numeralDecompiler = new NumeralDecompiler();
    this.adverbDecompiler = new AdverbDecompiler();
    this.participleDecompiler = new ParticipleDecompiler();
    this.genericInflectionHandler = new InflectionHandler(GENERIC_INFLECTIONS);

    if (Array.isArray(roots) && roots.length > 0) {
      try { this.rootExtractor = new RootExtractor(roots, lexemesForRoot || []); } catch { this.rootExtractor = null; }
    }

    if (dictProvider && typeof dictProvider.findEntry === 'function') {
      this.dictionaryProvider = dictProvider;
    } else if (Array.isArray(dictProvider)) {
      this.dictionaryProvider = new DictionaryProvider(dictProvider);
    } else {
      this.dictionaryProvider = new DictionaryProvider();
    }
  }

  private safeFindEntry(key: string): DictionaryEntry | null {
    if (this.dictionaryProvider && typeof this.dictionaryProvider.findEntry === 'function') {
      return this.dictionaryProvider.findEntry(key);
    }
    return null;
  }

  private calculateCounts(morphemes: MorphemeDetail[] = []): { prefixCount: number; suffixCount: number } {
    const prefixTypes = ['possessive','applicative','causative','reflexive','reciprocal','person','locative','directional','prefix'];
    const suffixTypes = ['case','plural','derivation','connective','suffix','verb_suffix','infinitive','thematic','tense','future_tense','negative','predicative','modal'];
    let prefixCount = 0; let suffixCount = 0;
    for (const m of morphemes) {
      if (prefixTypes.includes(m.type)) prefixCount++;
      else if (suffixTypes.includes(m.type)) suffixCount++;
    }
    return { prefixCount, suffixCount };
  }

  private enrichWithLemmaAndRoot(input: string, root: string, dictEntry: any): { lemma?: string; rootId?: string | null; rootType?: string } {
    let lemma: string | undefined;
    try {
    } catch { /* V2 yoksa lemma bos kalir, eski davranis bozulmaz */ }
    let rootId: string | null | undefined; let rootType: string | undefined;
    try {
      if (this.rootExtractor) {
        // M2-F1 (MORPHOLOGY-M2-FIX-001): kanonik rootIds baglamini (sozluk
        // girdisinden) ve morfolojik kok adayini birlikte gec — RootExtractor
        // iki katmani ayri degerlendirip uyusmazlikta rootId uretmez.
        // Stem/eski bicimli sozluk girdileri (statik sozluk) rootIds
        // tasiymadiginda, analiz edilen kelimenin KENDI lexeme kaydindan
        // (lexemeIndex) kanonik baglam tamamlanir.
        let contextEntry: any = dictEntry;
        if (!contextEntry?.rootIds?.length && !contextEntry?.lexemeId) {
          const fullEntry = this.safeFindEntry(input);
          if (fullEntry?.rootIds?.length || fullEntry?.lexemeId) contextEntry = fullEntry;
        }
        const r = this.rootExtractor.extract(
          {
            lexemeId: contextEntry?.lexemeId ?? 'UNKNOWN',
            form: input,
            rootIds: contextEntry?.rootIds?.length ? contextEntry.rootIds : undefined,
          },
          root,
        );
        if (r && r.rootId) { rootId = r.rootId; rootType = r.rootType; }
      }
    } catch { /* extractor yoksa sessiz gec */ }
    if (!lemma) lemma = root;
    return { lemma, rootId: rootId ?? null, rootType };
  }

  analyze(word: string): MorphologyResult {
    const rawInput = word ? word.trim() : '';
    const input = normalizePalochka(rawInput);
    if (!input) {
      return { input: '', word: '', root: '', source: 'unknown', confidence: 0, dictionaryEntry: null, morphemes: [], prefixCount: 0, suffixCount: 0 };
    }

    // 1. ZAMIR - gate: bare ise eslesme degil
    try {
      let pr = this.pronounDecompiler.decompile(rawInput);
      if (!pr || pr.type === 'bare') pr = this.pronounDecompiler.decompile(input);
      if (pr && pr.type !== 'bare') {
        const dictEntry = this.safeFindEntry(input);
        const extra = this.enrichWithLemmaAndRoot(input, pr.stem, dictEntry);
        return {
          input: rawInput, word: rawInput, root: pr.stem, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType,
          source: 'pronoun', pronoun: pr, dictionaryEntry: dictEntry,
          confidence: pr.confidence,
          morphemes: [{ morpheme: pr.stem, type: 'root', glossTr: 'Zamir: ' + pr.type }],
          prefixCount: 0, suffixCount: pr.suffix ? 1 : 0,
        };
      }
    } catch {}

    // 2. SAYI - gate: bare ise eslesme degil
    try {
      let nr = this.numeralDecompiler.decompile(rawInput);
      if (!nr || nr.type === 'bare') nr = this.numeralDecompiler.decompile(input);
      if (nr && nr.type !== 'bare') {
        const dictEntry = this.safeFindEntry(input);
        const extra = this.enrichWithLemmaAndRoot(input, nr.stem, dictEntry);
        return {
          input: rawInput, word: rawInput, root: nr.stem, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType,
          source: 'numeral', numeral: nr, dictionaryEntry: dictEntry,
          confidence: nr.confidence,
          morphemes: [{ morpheme: nr.stem, type: 'root', glossTr: 'Sayi: ' + nr.type + (nr.value !== undefined ? ' = ' + nr.value : '') }],
          prefixCount: 0, suffixCount: nr.suffix ? 1 : 0,
        };
      }
    } catch {}

    // MORPH-GHUEY: -гъуей son eki onceligi (-гъуафӀэ zitti)
    // гъэсэгъуей -> гъэсэ- + -гъуей, щӀэгъуей -> щӀэ- + -гъуей
    {
      const GHUEY_SUFFIX = 'гъуей';
      if (input.endsWith(GHUEY_SUFFIX) && input.length > GHUEY_SUFFIX.length + 1) {
        const baseStem = input.slice(0, -GHUEY_SUFFIX.length);
        const infinitiveGuess = baseStem + 'н';
        const baseVerbEntry = this.safeFindEntry(infinitiveGuess) || this.safeFindEntry(baseStem);
        if (baseVerbEntry?.pos?.toLowerCase() === 'verb') {
          const wholeEntry = this.safeFindEntry(input);
          const dictEntry = wholeEntry || baseVerbEntry;
          const morphemes: MorphemeDetail[] = [
            { morpheme: baseStem, type: 'root', meaningTr: baseVerbEntry?.meaningTr, glossTr: 'Fiil govdesi: ' + infinitiveGuess },
            { morpheme: GHUEY_SUFFIX, type: 'derivation', glossTr: 'Zor -e zor / -mesi zor (-гъуей)' },
          ];
          const counts = this.calculateCounts(morphemes);
          const extra = this.enrichWithLemmaAndRoot(input, baseStem, dictEntry);
          return {
            input: rawInput, word: rawInput,
            root: baseStem, lemma: extra.lemma,
            rootId: extra.rootId, rootType: extra.rootType,
            source: 'noun', dictionaryEntry: dictEntry, confidence: 0.95,
            morphemes, ...counts,
          };
        }
      }
    }

    // MORPH-GHUAF: -гъуафӀэ son eki onceligi
    // гъэсэгъуафӀэ -> гъэсэ- + -гъуафӀэ, гъэ- govdenin icinden koparilmaz.
    // щӀэгъуафӀэ -> щӀэ- + -гъуафӀэ, еджэгъуафӀэ -> еджэ- + -гъуафӀэ
    // Kural: once son eki kopar, kalan + н bir fiilse (гъэсэ + н = гъэсэн), o govdedir.
    {
      const GHUAF_SUFFIX = 'гъуафӀэ';
      if (input.endsWith(GHUAF_SUFFIX) && input.length > GHUAF_SUFFIX.length + 1) {
        const baseStem = input.slice(0, -GHUAF_SUFFIX.length);
        const infinitiveGuess = baseStem + 'н';
        const baseVerbEntry = this.safeFindEntry(infinitiveGuess) || this.safeFindEntry(baseStem);
        const baseIsVerb = baseVerbEntry?.pos?.toLowerCase() === 'verb';
        if (baseIsVerb) {
          const wholeEntry = this.safeFindEntry(input);
          const dictEntry = wholeEntry || baseVerbEntry;
          const morphemes: MorphemeDetail[] = [
            { morpheme: baseStem, type: 'root', meaningTr: baseVerbEntry?.meaningTr, glossTr: 'Fiil govdesi: ' + infinitiveGuess },
            { morpheme: GHUAF_SUFFIX, type: 'derivation', glossTr: 'Kolay -e bilir / -e musait (-гъуафӀэ)' },
          ];
          const counts = this.calculateCounts(morphemes);
          const extra = this.enrichWithLemmaAndRoot(input, baseStem, dictEntry);
          return {
            input: rawInput, word: rawInput,
            root: baseStem, lemma: extra.lemma,
            rootId: extra.rootId, rootType: extra.rootType,
            source: 'noun', dictionaryEntry: dictEntry, confidence: 0.95,
            morphemes, ...counts,
          };
        }
      }
    }

    // MORPH-TSE: -цӀэ bilesik isim kapisi
    // фӀэщӀыгъэцӀэ -> фӀэ- + щӀы- + -гъэ + цӀэ
    // ӀэщӀыгъэцӀэ -> Ӏэ- + щӀы- + -гъэ + цӀэ
    // FIIL yolundan ONCE: ф- kisi oneki diye koparilmasin, цӀэ yutulmasin.
    {
      const TSE_SUFFIX = 'цӀэ';
      if (input.endsWith(TSE_SUFFIX) && input.length > TSE_SUFFIX.length + 4) {
        const base = input.slice(0, -TSE_SUFFIX.length); // фӀэщӀыгъэ / ӀэщӀыгъэ
        if (base.endsWith('гъэ') && base.length >= 5) {
          const wholeEntry = this.safeFindEntry(input);
          const dictEntry = wholeEntry || this.safeFindEntry(base);
          // Ic cozumleme: фӀэ- / Ӏэ- + щӀы- + -гъэ
          let inner: MorphemeDetail[] = [];
          if (base.startsWith('фӀэщӀы')) {
            inner = [
              { morpheme: 'фӀэ', type: 'prefix', glossTr: 'Deger bicme / adlandirma (фӀэ-)' },
              { morpheme: 'щӀы', type: 'root', glossTr: 'Yapmak / olusturmak (щӀын)' },
              { morpheme: 'гъэ', type: 'derivation', glossTr: 'Soyut isim / adlandirma (-гъэ)' },
            ];
          } else if (base.startsWith('ӀэщӀы')) {
            inner = [
              { morpheme: 'Ӏэ', type: 'root', glossTr: 'El (Ӏэ)' },
              { morpheme: 'щӀы', type: 'root', glossTr: 'Yapmak / uretmek (щӀын)' },
              { morpheme: 'гъэ', type: 'derivation', glossTr: 'Soyut isim / zanaat (-гъэ)' },
            ];
          } else {
            // Genel: X-гъэ + цӀэ -> X-гъэ govde + цӀэ bilesen
            inner = [{ morpheme: base, type: 'root', meaningTr: dictEntry?.meaningTr }];
          }
          const morphemes: MorphemeDetail[] = [
            ...inner,
            { morpheme: TSE_SUFFIX, type: 'root', glossTr: 'Isim / ad (цӀэ)' },
          ];
          const counts = this.calculateCounts(morphemes);
          const extra = this.enrichWithLemmaAndRoot(input, base, dictEntry);
          return {
            input: rawInput, word: rawInput,
            root: base, lemma: extra.lemma,
            rootId: extra.rootId, rootType: extra.rootType,
            source: 'compound', dictionaryEntry: dictEntry, confidence: 0.95,
            morphemes, ...counts,
          };
        }
      }
    }

    // MORPH-GHENYGHE: -гъэныгъэ soyut isim kapisi
    {
      const GHENYGHE_SUFFIX = 'гъэныгъэ';
      if (input.endsWith(GHENYGHE_SUFFIX) && input.length > GHENYGHE_SUFFIX.length + 1) {
        const baseStem = input.slice(0, -GHENYGHE_SUFFIX.length);
        const infinitiveGuess = baseStem + 'н';
        const baseVerbEntry = this.safeFindEntry(infinitiveGuess) || this.safeFindEntry(baseStem);
        if (baseVerbEntry?.pos?.toLowerCase() === 'verb') {
          const wholeEntry = this.safeFindEntry(input);
          const dictEntry = wholeEntry || baseVerbEntry;
          const morphemes = [
            { morpheme: baseStem, type: 'root', meaningTr: baseVerbEntry?.meaningTr, glossTr: 'Fiil govdesi: ' + infinitiveGuess },
            { morpheme: GHENYGHE_SUFFIX, type: 'derivation', glossTr: 'Soyut isim / eylem adi (-гъэныгъэ)' },
          ];
          const counts = this.calculateCounts(morphemes);
          const extra = this.enrichWithLemmaAndRoot(input, baseStem, dictEntry);
          return { input: rawInput, word: rawInput, root: baseStem, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType, source: 'noun', dictionaryEntry: dictEntry, confidence: 0.95, morphemes, ...counts };
        }
      }
    }

    // 3. FIIL - Wiki (-12..+7) + Arkadiev (2020) guncelli yol
    const prefixRes = this.verbPrefixDecompiler.parse(input);
    const verbSuffRes = this.verbSuffixDecompiler.parse(prefixRes.stem, (prefixRes.prefixes?.length ?? 0) > 0);
    const fullDictEntry = this.safeFindEntry(input);
    const fullPos = fullDictEntry?.pos?.toLowerCase() ?? '';
    const isKnownVerbInDict = fullPos === 'verb';
    const isKnownNonVerbInDict = Boolean(fullPos && fullPos !== 'verb' && fullPos !== 'unknown');
    const hasVerbSuffix = Boolean(verbSuffRes.suffixes && verbSuffRes.suffixes.length > 0);
    const hasVerbPrefix = Boolean(prefixRes.prefixes && prefixRes.prefixes.length > 0);
    const hasExplicitVerbMoodPrefix = Boolean(prefixRes.prefixes?.some((p) => p.morpheme === 'ире'));
    const isVerbCandidate =
      isKnownVerbInDict ||
      hasVerbSuffix ||
      (hasVerbPrefix && (!isKnownNonVerbInDict || hasExplicitVerbMoodPrefix));

    if (isVerbCandidate) {
      const stemCandidate = verbSuffRes.stem;
      const stemDictEntry = this.safeFindEntry(stemCandidate);
      const dictEntry = stemDictEntry || fullDictEntry;
      const hasInfinitive = verbSuffRes.suffixes.some((s) => s.type === 'infinitive');
      let rootMorpheme = stemCandidate;
      let thematicSuffix: MorphemeDetail | null = null;
      if (hasInfinitive && (stemCandidate.endsWith('э') || stemCandidate.endsWith('ы')) && stemCandidate.length >= 2) {
        const vowel = stemCandidate.slice(-1);
        rootMorpheme = stemCandidate.slice(0, -1);
        thematicSuffix = { morpheme: vowel, type: 'thematic', glossTr: vowel === 'э' ? 'Geçişli / Tema Ünlüsü (-э)' : 'Geçişsiz / Tema Ünlüsü (-ы)' };
      }

      // MORPH-04B: -р ortaç eki kökün parçası değil
// кIуэр → кIуэ + р, sadece -р'siz hali sözlükte fiil ise
let participleSuffix: MorphemeDetail | null = null;
if (stemCandidate.endsWith('р') && stemCandidate.length >= 3) {
  const bareStem = normalizePalochka(stemCandidate.slice(0, -1));
  const bareEntry = this.safeFindEntry(bareStem);
  if (bareEntry?.pos?.toLowerCase() === 'verb') {
    rootMorpheme = bareStem;
    participleSuffix = { morpheme: 'р', type: 'suffix', glossTr: 'Ortaç: -р (giden / -en)' };
  }
}
      const effectiveRoot = participleSuffix ? rootMorpheme : (stemDictEntry?.root || (prefixRes.prefixes.length > 0 ? rootMorpheme : stemCandidate));
      const morphemes: MorphemeDetail[] = [
        ...prefixRes.prefixes.map((p: any) => ({ morpheme: p.morpheme, type: p.type, glossTr: p.glossTr })),
        { morpheme: rootMorpheme, type: 'root', meaningTr: dictEntry?.meaningTr || fullDictEntry?.meaningTr },
        ...(thematicSuffix ? [thematicSuffix] : []), ...(participleSuffix ? [participleSuffix] : []),
        ...verbSuffRes.suffixes.map((s: any) => ({ morpheme: s.morpheme || s.suffix, type: s.type, glossTr: s.glossTr || s.meaningTr })),
      ];
      const counts = this.calculateCounts(morphemes);
      const extra = this.enrichWithLemmaAndRoot(input, effectiveRoot, dictEntry);
      return { input: rawInput, word: rawInput, root: effectiveRoot, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType, source: 'verb', verbPrefixes: prefixRes, verbSuffixes: verbSuffRes, dictionaryEntry: dictEntry, confidence: dictEntry ? 0.95 : 0.85, morphemes, ...counts };
    }

    // 4. SAHIPLIK + HAL + BILESİK - mevcut yol, DEGISTIRILMEDI
    const possessiveRes = this.possessiveParser.parse(input);
    const caseRes = this.caseParser.parse(possessiveRes.stem);
    const compoundRes = this.compoundDecompiler.parse(caseRes.stem);

    if (compoundRes.isCompound) {
      const dictEntry = this.safeFindEntry(caseRes.stem) || fullDictEntry;
      const morphemes: MorphemeDetail[] = [];
      if (possessiveRes.possessive) morphemes.push({ morpheme: possessiveRes.possessive.prefix, type: 'possessive', glossTr: possessiveRes.possessive.glossTr });
      morphemes.push(...compoundRes.morphemes);
      if (possessiveRes.plural) morphemes.push({ morpheme: possessiveRes.plural.suffix, type: 'plural', glossTr: possessiveRes.plural.glossTr });
      else if (caseRes.case !== 'bare') morphemes.push({ morpheme: caseRes.suffix, type: 'case', glossTr: caseRes.case });
      const counts = this.calculateCounts(morphemes);
      const extra = this.enrichWithLemmaAndRoot(input, compoundRes.stem, dictEntry);
      return { input: rawInput, word: rawInput, root: compoundRes.stem, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType, source: 'compound', nounCase: caseRes, possessive: possessiveRes.possessive, plural: possessiveRes.plural, dictionaryEntry: dictEntry, confidence: 0.95, morphemes, ...counts };
    }

    // 5. ISIM - mevcut yol
    const derivRes = this.derivationDecompiler.parse(caseRes.stem);
    const nounRootCandidate = derivRes.stem;
    const dictEntry = this.safeFindEntry(nounRootCandidate) || fullDictEntry;
const effectiveRoot = dictEntry?.root || dictEntry?.lemma || nounRootCandidate;    const morphemes: MorphemeDetail[] = [];
    if (possessiveRes.possessive) morphemes.push({ morpheme: possessiveRes.possessive.prefix, type: 'possessive', glossTr: possessiveRes.possessive.glossTr });
    morphemes.push({ morpheme: nounRootCandidate, type: 'root', meaningTr: dictEntry?.meaningTr });
    if (derivRes.suffix) morphemes.push({ morpheme: derivRes.suffix, type: 'derivation', glossTr: derivRes.meaningTr });
    if (possessiveRes.plural) morphemes.push({ morpheme: possessiveRes.plural.suffix, type: 'plural', glossTr: possessiveRes.plural.glossTr });
    else if (caseRes.case !== 'bare') morphemes.push({ morpheme: caseRes.suffix, type: 'case', glossTr: caseRes.case });
    const counts = this.calculateCounts(morphemes);

// MORPH-04A: Yalın zarflar — eki yok, sözlükte NOUN diye geçebilir
// Sadece tam eşleşmede gate açılır
const BARE_ADVERBS = new Set([
  'пIалъэ', // zaman / o zaman
  'нэгъуэщ', // başka zaman — listede varsa ekle
  'иджы', // şimdi — listede varsa ekle
]);

const normalizedInput = input.trim().toLowerCase();
if ([...BARE_ADVERBS].some(w => normalizePalochka(w).toLowerCase() === normalizedInput)) {
  const extra = this.enrichWithLemmaAndRoot(input, normalizedInput, dictEntry);
  return {
    input: rawInput, word: rawInput,
    root: normalizedInput, lemma: extra.lemma,
    rootId: extra.rootId, rootType: extra.rootType,
    source: 'adverb',
adverb: { input: rawInput, stem: normalizedInput, suffix: '', type: 'bare', confidence: 0.95 },    dictionaryEntry: dictEntry, confidence: 0.95,
    morphemes: [{ morpheme: normalizedInput, type: 'root' }],
    prefixCount: 0, suffixCount: 0,
  };
}

    // 6. ZARF / ORTAC - sadece isim guveni dusukse fallback (isim yolunu bozmaz)
    const nounConfidence = dictEntry ? 0.95 : 0.80;
    if (!dictEntry && !derivRes.suffix && caseRes.case === 'bare' && !possessiveRes.possessive && !possessiveRes.plural) {
      try {
        const ar = this.adverbDecompiler.decompile(input);
        if (ar && ar.type !== 'bare' && ar.stem && ar.stem.length >= 2) {
          const extra = this.enrichWithLemmaAndRoot(input, ar.stem, dictEntry);
          return { input: rawInput, word: rawInput, root: ar.stem, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType, source: 'adverb', adverb: ar, dictionaryEntry: dictEntry, confidence: ar.confidence, morphemes: [{ morpheme: ar.stem, type: 'root' }, { morpheme: ar.suffix, type: 'suffix', glossTr: 'Zarf: ' + ar.type }], ...this.calculateCounts([{ morpheme: ar.suffix, type: 'suffix' }]) };
        }
      } catch {}
      try {
        const pr2 = this.participleDecompiler.decompile(input);
        if (pr2 && pr2.type !== 'bare' && pr2.stem && pr2.stem.length >= 2) {
          const extra = this.enrichWithLemmaAndRoot(input, pr2.stem, dictEntry);
          return { input: rawInput, word: rawInput, root: pr2.stem, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType, source: 'participle', participle: pr2, dictionaryEntry: dictEntry, confidence: pr2.confidence, morphemes: [{ morpheme: pr2.stem, type: 'root' }, { morpheme: pr2.suffix, type: 'suffix', glossTr: 'Partisip: ' + pr2.type }], ...this.calculateCounts([{ morpheme: pr2.suffix, type: 'suffix' }]) };
        }
      } catch {}
    }

    const extra = this.enrichWithLemmaAndRoot(input, effectiveRoot, dictEntry);

    // P4-B5: kelime "otoritesiz" ise (sözlükte yok + türetme yok + sahiplik yok)
    // genel çekim analiziyle taban + sonek hipotezi ekle — morphology/InflectionHandler
    // ilk kez üretim akışına bağlandı. Tanınmış yolları ezmez, yalnızca zenginleştirir.
    let genericInflection: InflectionResult | undefined;
    const noAuthority =
      !dictEntry && !derivRes.suffix && !possessiveRes.possessive && !possessiveRes.plural;
    if (noAuthority) {
      const generic = this.genericInflectionHandler.analyze(input);
      if (generic.matched) {
        genericInflection = generic;
        // Morpheme listesini yalnızca başka hiçbir katman sonek morpheme'i
        // eklemediyse doldur (çift sayımı önle).
        const hasSuffixMorphemes = morphemes.some((m) => m.type === 'suffix' || m.type === 'case');
        if (!hasSuffixMorphemes) {
          morphemes.push({ morpheme: generic.base, type: 'root' });
          for (const infl of generic.inflections) {
            morphemes.push({ morpheme: infl.suffix, type: 'suffix', glossTr: infl.meaning });
          }
        }
      }
    }
    const finalCounts = this.calculateCounts(morphemes);

    return { input: rawInput, word: rawInput, root: effectiveRoot, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType, source: 'noun', nounCase: caseRes, derivation: derivRes, possessive: possessiveRes.possessive, plural: possessiveRes.plural, dictionaryEntry: dictEntry, confidence: nounConfidence, morphemes, ...finalCounts, genericInflection };
  }
}






