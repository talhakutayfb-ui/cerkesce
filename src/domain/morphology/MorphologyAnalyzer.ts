/**
 * MorphologyAnalyzer - Çerkesce Çekirdek Morfoloji Analiz Motoru
 * ADR-0063: Dynamic Prefix & Suffix Counter Resolution
 * MORPH-02: P4 decompiler baglantisi (ADR-ROOT-001 istisna)
 * AG-DICT-133: ADY/KBD tamamlanmış çözümleme, fonolojik gövde onarımı,
 * güven düzeyi (HIGH/MEDIUM/LOW/UNVERIFIED), lehçe imzası ve akademik kaynak kanıtı.
 *
 * M3 canlı entegrasyonu bu sürümde NO-GO durumundadır.
 */

import { NounCaseParser, NounCaseResult } from './NounCaseParser';
import { NominalDerivationDecompiler, DerivationResult as NominalDerivationResult } from './NominalDerivationDecompiler';
import { VerbSuffixDecompiler, VerbDecompileResult as VerbSuffixResult } from './VerbSuffixDecompiler';
import { VerbPrefixDecompiler, VerbPrefixDecompileResult } from './VerbPrefixDecompiler';
import { DictionaryProvider, DictionaryEntry } from './DictionaryProvider';
import { PossessiveParser, PossessiveInfo, PluralInfo } from './PossessiveParser';
import { CompoundDecompiler } from './CompoundDecompiler';
import { normalizePalochka } from './utils/textUtils';
import {
  detectOrthographicDialect,
  generateStemAlternationCandidates,
  splitsCircassianGrapheme,
} from './utils/phonology';
import {
  ConfidenceLevel,
  DetectedDialect,
  MorphologyEvidenceItem,
  SOURCE_REFS,
  toConfidenceLevel,
} from './MorphologyEvidence';
import { PronounDecompiler, PronounResult } from './PronounDecompiler';
import { NumeralDecompiler, NumeralResult } from './NumeralDecompiler';
import { AdverbDecompiler, AdverbResult } from './AdverbDecompiler';
import { ParticipleDecompiler, ParticipleResult } from './ParticipleDecompiler';
import { RootExtractor } from './RootExtractor';
import type { Root } from '../linguistic/Root';
import { InflectionHandler, Inflection, InflectionResult } from './InflectionHandler';

const GENERIC_INFLECTIONS: Inflection[] = [
  { type: 'case', suffix: 'хэмкӀэ', meaning: 'çoğul + belirtili işletme (birlikte)' },
  { type: 'case', suffix: 'хэмчӀэ', meaning: 'çoğul + belirtili işletme (ADY)' },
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

const ATTESTED_VERB_SUFFIX_STRIP = [
  'гъагъэп', 'агъэп', 'гъэп', 'щтэп', 'къым', 'рэп', 'гъащ', 'гъагъэ', 'гъагъ',
  'нущ', 'агъэ', 'гъот', 'ащ', 'агъ', 'гъэ', 'щт', 'ну', 'нщ', 'эп', 'гъ', 'н', 'щ',
];

export interface MorphemeDetail {
  morpheme: string;
  type: string;
  meaningTr?: string;
  glossTr?: string;
  dialect?: DetectedDialect;
  sourceRef?: string;
  verified?: boolean;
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
  confidenceLevel: ConfidenceLevel;
  isVerified: boolean;
  detectedDialect: DetectedDialect;
  evidence: MorphologyEvidenceItem[];
  possessive?: PossessiveInfo | null;
  plural?: PluralInfo | null;
  morphemes?: MorphemeDetail[];
  prefixCount: number;
  suffixCount: number;
  genericInflection?: InflectionResult;
}

interface AttestedResolution {
  entry: DictionaryEntry;
  matchedForm: string;
  rule: string;
  citation: string;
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
    const prefixTypes = ['possessive', 'applicative', 'causative', 'reflexive', 'reciprocal', 'person', 'locative', 'directional', 'prefix'];
    const suffixTypes = ['case', 'plural', 'derivation', 'connective', 'suffix', 'verb_suffix', 'infinitive', 'thematic', 'tense', 'future_tense', 'negative', 'predicative', 'modal'];
    let prefixCount = 0; let suffixCount = 0;
    for (const m of morphemes) {
      if (prefixTypes.includes(m.type)) prefixCount++;
      else if (suffixTypes.includes(m.type)) suffixCount++;
    }
    return { prefixCount, suffixCount };
  }

  /**
   * AG-DICT-133: Fonolojik gövde adayları (apokop, dudaksıllaşma Cu↔Co/Cuэ, vurgu öncesi а↔э)
   * üzerinde yalnızca sözlükte `verb` olarak doğrulanmış girdileri döndürür.
   */
  private resolveAttestedVerbEntry(rawStem: string): AttestedResolution | null {
    if (!rawStem || rawStem.length < 2) return null;
    const candidates = generateStemAlternationCandidates(rawStem);
    for (const c of candidates) {
      for (const suffix of ['', 'н', 'эн', 'ын', 'он']) {
        const probe = c.candidate + suffix;
        if (probe.length < 2) continue;
        const entry = this.safeFindEntry(probe);
        if (entry && entry.pos?.toLowerCase() === 'verb') {
          return {
            entry,
            matchedForm: probe,
            rule: suffix ? `${c.rule}+${suffix}` : c.rule,
            citation: c.citation,
          };
        }
      }
    }
    return null;
  }

  /**
   * AG-DICT-133: Dinamik şimdiki zaman önekleri ve çekim eki sınırları için
   * gövdenin (veya tek bir son ek soyulmuş halinin) sözlükte fiil olup olmadığını kontrol eder.
   */
  private isAttestedVerbStem(rawStem: string): boolean {
    if (!rawStem || rawStem.length < 2) return false;
    if (this.resolveAttestedVerbEntry(rawStem)) return true;
    const norm = normalizePalochka(rawStem.toLowerCase());
    for (const suf of ATTESTED_VERB_SUFFIX_STRIP) {
      if (norm.endsWith(suf) && norm.length - suf.length >= 2) {
        const inner = norm.slice(0, -suf.length);
        if (this.resolveAttestedVerbEntry(inner)) return true;
      }
    }
    return false;
  }

  /**
   * AG-DICT-133: Fonolojik gövde adayları üzerinde sözlükte doğrulanmış nominal/sıfat girdiyi döndürür.
   */
  private resolveAttestedNominalEntry(rawStem: string): AttestedResolution | null {
    if (!rawStem || rawStem.length < 2) return null;
    const candidates = generateStemAlternationCandidates(rawStem);
    for (const c of candidates) {
      const entry = this.safeFindEntry(c.candidate);
      if (entry && entry.pos?.toLowerCase() !== 'verb') {
        return {
          entry,
          matchedForm: c.candidate,
          rule: c.rule,
          citation: c.citation,
        };
      }
    }
    return null;
  }

  private detectDialect(
    input: string,
    morphemes: MorphemeDetail[],
    dictEntry?: DictionaryEntry | null,
  ): DetectedDialect {
    const ortho = detectOrthographicDialect(input);
    if (ortho !== 'UNDETERMINED') return ortho;

    const entryDialect = String(dictEntry?.dialect || '').toUpperCase();
    if (entryDialect === 'ADY' || entryDialect === 'KBD' || entryDialect === 'COMMON') {
      return entryDialect;
    }

    const affixDialects = new Set<string>();
    for (const m of morphemes) {
      if (m.dialect === 'ADY' || m.dialect === 'KBD') affixDialects.add(m.dialect);
    }
    if (affixDialects.size === 1) {
      return affixDialects.has('ADY') ? 'ADY' : 'KBD';
    }
    if (affixDialects.size > 1) return 'COMMON';
    return dictEntry ? 'COMMON' : 'UNDETERMINED';
  }

  private buildEvidence(
    morphemes: MorphemeDetail[],
    dictEntry: DictionaryEntry | null | undefined,
    rootId: string | null | undefined,
    phonologyNotes: Array<{ rule: string; matchedForm: string; citation: string }>,
    isVerified: boolean,
  ): MorphologyEvidenceItem[] {
    const items: MorphologyEvidenceItem[] = [];
    const seen = new Set<string>();
    const push = (it: MorphologyEvidenceItem) => {
      const key = `${it.category}|${it.morpheme ?? ''}|${it.summaryTr}`;
      if (seen.has(key)) return;
      seen.add(key);
      items.push(it);
    };

    if (dictEntry?.lemma) {
      const meaning = dictEntry.meaningTr ? ` — "${dictEntry.meaningTr}"` : '';
      const idPart = dictEntry.lexemeId ? ` (${dictEntry.lexemeId})` : '';
      push({
        category: 'lexical',
        morpheme: dictEntry.lemma,
        summaryTr: `Sözlük doğrulaması: ${dictEntry.lemma}${idPart}${meaning}`,
        sourceRef: dictEntry.sourceTitle || SOURCE_REFS.CANONICAL_LEXICON,
      });
    }

    if (rootId) {
      push({
        category: 'root',
        morpheme: rootId,
        summaryTr: `Kanonik kök doğrulaması: ${rootId}`,
        sourceRef: SOURCE_REFS.CANONICAL_LEXICON,
      });
    }

    for (const ph of phonologyNotes) {
      push({
        category: 'phonology',
        morpheme: ph.matchedForm,
        summaryTr: `Morfofonolojik gövde onarımı (${ph.rule}) → ${ph.matchedForm}`,
        sourceRef: ph.citation,
      });
    }

    for (const m of morphemes) {
      if (m.type !== 'root' && m.sourceRef) {
        push({
          category: 'affix',
          morpheme: m.morpheme,
          summaryTr: `${m.morpheme}: ${m.glossTr || m.type}`,
          sourceRef: m.sourceRef,
        });
      }
    }

    if (!isVerified) {
      push({
        category: 'guard',
        summaryTr: 'Doğrulanmış sözlük veya kanonik kök eşleşmesi bulunamadı; tahmini kök üretilmedi.',
        sourceRef: 'Güvenilirlik Koruması (M2-F1 / AG-DICT-133)',
      });
    }

    return items;
  }

  private finalizeResult(
    base: Omit<MorphologyResult, 'confidenceLevel' | 'isVerified' | 'detectedDialect' | 'evidence'>,
    isVerified: boolean,
    phonologyNotes: Array<{ rule: string; matchedForm: string; citation: string }> = [],
  ): MorphologyResult {
    const morphemes = base.morphemes || [];
    const confidenceLevel = toConfidenceLevel(base.confidence, isVerified);
    const detectedDialect = this.detectDialect(base.input, morphemes, base.dictionaryEntry);
    const evidence = this.buildEvidence(morphemes, base.dictionaryEntry, base.rootId, phonologyNotes, isVerified);
    return {
      ...base,
      confidenceLevel,
      isVerified,
      detectedDialect,
      evidence,
    };
  }

  private enrichWithLemmaAndRoot(input: string, root: string, dictEntry: any): { lemma?: string; rootId?: string | null; rootType?: string } {
    let lemma: string | undefined;
    let rootId: string | null | undefined;
    let rootType: string | undefined;
    try {
      if (this.rootExtractor) {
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
      return {
        input: '',
        word: '',
        root: '',
        source: 'unknown',
        confidence: 0,
        confidenceLevel: 'UNVERIFIED',
        isVerified: false,
        detectedDialect: 'UNDETERMINED',
        evidence: [],
        dictionaryEntry: null,
        morphemes: [],
        prefixCount: 0,
        suffixCount: 0,
      };
    }

    const fullDictEntry = this.safeFindEntry(input);
    const fullPos = fullDictEntry?.pos?.toLowerCase() ?? '';
    const isKnownVerbInDict = fullPos === 'verb';
    const isKnownNonVerbInDict = Boolean(fullPos && fullPos !== 'verb' && fullPos !== 'unknown');

    // 1. ZAMIR - gate: bare ise eslesme degil
    try {
      let pr = this.pronounDecompiler.decompile(rawInput);
      if (!pr || pr.type === 'bare') pr = this.pronounDecompiler.decompile(input);
      if (pr && pr.type !== 'bare') {
        const dictEntry = fullDictEntry;
        const extra = this.enrichWithLemmaAndRoot(input, pr.stem, dictEntry);
        const morphemes: MorphemeDetail[] = [
          { morpheme: pr.stem, type: 'root', glossTr: 'Zamir: ' + pr.type, sourceRef: SOURCE_REFS.KUMAKHOV_1989, verified: true },
        ];
        return this.finalizeResult({
          input: rawInput, word: rawInput, root: pr.stem, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType,
          source: 'pronoun', pronoun: pr, dictionaryEntry: dictEntry,
          confidence: pr.confidence, morphemes,
          prefixCount: 0, suffixCount: pr.suffix ? 1 : 0,
        }, true);
      }
    } catch {}

    // 2. SAYI - gate: bare ise eslesme degil
    try {
      let nr = this.numeralDecompiler.decompile(rawInput);
      if (!nr || nr.type === 'bare') nr = this.numeralDecompiler.decompile(input);
      if (nr && nr.type !== 'bare') {
        const dictEntry = fullDictEntry;
        const extra = this.enrichWithLemmaAndRoot(input, nr.stem, dictEntry);
        const morphemes: MorphemeDetail[] = [
          { morpheme: nr.stem, type: 'root', glossTr: 'Sayi: ' + nr.type + (nr.value !== undefined ? ' = ' + nr.value : ''), sourceRef: SOURCE_REFS.KUMAKHOV_1989, verified: true },
        ];
        return this.finalizeResult({
          input: rawInput, word: rawInput, root: nr.stem, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType,
          source: 'numeral', numeral: nr, dictionaryEntry: dictEntry,
          confidence: nr.confidence, morphemes,
          prefixCount: 0, suffixCount: nr.suffix ? 1 : 0,
        }, true);
      }
    } catch {}

    // 2b. MORPH-DIFFICULTY/EASE: KBD (-гъуей, -гъуафӀэ) + ADY (-гъуай, -гъошӀу)
    const verbQualityGates: Array<{
      suffix: string;
      glossTr: string;
      dialect: DetectedDialect;
      sourceRef: string;
    }> = [
      { suffix: 'гъуафӀэ', glossTr: 'Kolay -e bilir / -e musait (-гъуафӀэ)', dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF },
      { suffix: 'гъошӀу', glossTr: 'Kolaylık / elverişlilik (ADY -гъошӀу)', dialect: 'ADY', sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010 },
      { suffix: 'гъуей', glossTr: 'Zor -e zor / -mesi zor (-гъуей)', dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF },
      { suffix: 'гъуай', glossTr: 'Zorluk parçacığı (ADY -гъуай)', dialect: 'ADY', sourceRef: SOURCE_REFS.GUNCHOKOVA_TERCHUKOVA_2010 },
    ];
    for (const gate of verbQualityGates) {
      if (input.endsWith(gate.suffix) && input.length > gate.suffix.length + 1) {
        const baseStem = input.slice(0, -gate.suffix.length);
        const resolved = this.resolveAttestedVerbEntry(baseStem);
        if (resolved) {
          const dictEntry = fullDictEntry || resolved.entry;
          const phonologyNotes = resolved.rule !== 'exact' ? [{ rule: resolved.rule, matchedForm: resolved.matchedForm, citation: resolved.citation }] : [];
          const morphemes: MorphemeDetail[] = [
            { morpheme: baseStem, type: 'root', meaningTr: resolved.entry.meaningTr, glossTr: 'Fiil govdesi: ' + resolved.matchedForm, verified: true },
            { morpheme: gate.suffix, type: 'derivation', glossTr: gate.glossTr, dialect: gate.dialect, sourceRef: gate.sourceRef, verified: true },
          ];
          const counts = this.calculateCounts(morphemes);
          const extra = this.enrichWithLemmaAndRoot(input, baseStem, dictEntry);
          return this.finalizeResult({
            input: rawInput, word: rawInput,
            root: baseStem, lemma: extra.lemma,
            rootId: extra.rootId, rootType: extra.rootType,
            source: 'noun', dictionaryEntry: dictEntry, confidence: 0.95,
            morphemes, ...counts,
          }, true, phonologyNotes);
        }
      }
    }

    // 2c. MORPH-TSE: -цӀэ bilesik isim kapisi
    {
      const TSE_SUFFIX = 'цӀэ';
      if (input.endsWith(TSE_SUFFIX) && input.length > TSE_SUFFIX.length + 4) {
        const base = input.slice(0, -TSE_SUFFIX.length);
        if (base.endsWith('гъэ') && base.length >= 5) {
          const dictEntry = fullDictEntry || this.safeFindEntry(base);
          let inner: MorphemeDetail[] = [];
          if (base.startsWith('фӀэщӀы')) {
            inner = [
              { morpheme: 'фӀэ', type: 'prefix', glossTr: 'Deger bicme / adlandirma (фӀэ-)', dialect: 'KBD', sourceRef: SOURCE_REFS.ARKADIEV_2020, verified: true },
              { morpheme: 'щӀы', type: 'root', glossTr: 'Yapmak / olusturmak (щӀын)', verified: true },
              { morpheme: 'гъэ', type: 'derivation', glossTr: 'Soyut isim / adlandirma (-гъэ)', sourceRef: SOURCE_REFS.AMALTUS_MORF, verified: true },
            ];
          } else if (base.startsWith('ӀэщӀы')) {
            inner = [
              { morpheme: 'Ӏэ', type: 'root', glossTr: 'El (Ӏэ)', verified: true },
              { morpheme: 'щӀы', type: 'root', glossTr: 'Yapmak / uretmek (щӀын)', verified: true },
              { morpheme: 'гъэ', type: 'derivation', glossTr: 'Soyut isim / zanaat (-гъэ)', sourceRef: SOURCE_REFS.AMALTUS_MORF, verified: true },
            ];
          } else {
            inner = [{ morpheme: base, type: 'root', meaningTr: dictEntry?.meaningTr, verified: Boolean(dictEntry) }];
          }
          const morphemes: MorphemeDetail[] = [
            ...inner,
            { morpheme: TSE_SUFFIX, type: 'root', glossTr: 'Isim / ad (цӀэ)', verified: true },
          ];
          const counts = this.calculateCounts(morphemes);
          const extra = this.enrichWithLemmaAndRoot(input, base, dictEntry);
          return this.finalizeResult({
            input: rawInput, word: rawInput,
            root: base, lemma: extra.lemma,
            rootId: extra.rootId, rootType: extra.rootType,
            source: 'compound', dictionaryEntry: dictEntry, confidence: 0.95,
            morphemes, ...counts,
          }, true);
        }
      }
    }

    // 2d. MORPH-GHENYGHE: -гъэныгъэ soyut isim kapisi
    {
      const GHENYGHE_SUFFIX = 'гъэныгъэ';
      if (input.endsWith(GHENYGHE_SUFFIX) && input.length > GHENYGHE_SUFFIX.length + 1) {
        const baseStem = input.slice(0, -GHENYGHE_SUFFIX.length);
        const resolved = this.resolveAttestedVerbEntry(baseStem);
        if (resolved) {
          const dictEntry = fullDictEntry || resolved.entry;
          const morphemes: MorphemeDetail[] = [
            { morpheme: baseStem, type: 'root', meaningTr: resolved.entry.meaningTr, glossTr: 'Fiil govdesi: ' + resolved.matchedForm, verified: true },
            { morpheme: GHENYGHE_SUFFIX, type: 'derivation', glossTr: 'Soyut isim / eylem adi (-гъэныгъэ)', dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF, verified: true },
          ];
          const counts = this.calculateCounts(morphemes);
          const extra = this.enrichWithLemmaAndRoot(input, baseStem, dictEntry);
          return this.finalizeResult({
            input: rawInput, word: rawInput, root: baseStem, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType,
            source: 'noun', dictionaryEntry: dictEntry, confidence: 0.95, morphemes, ...counts,
          }, true);
        }
      }
    }

    // 2e. AG-DICT-133: Sözlük doğrulamalı yer/alet (-пӀэ/-пӀ), zaman/hal (-гъуэ/-гъо) ve ADY soyut (-агъэ/-агъ) kapıları
    if (!isKnownVerbInDict) {
      const attestedNominalGates: Array<{
        suffix: string;
        glossTr: string;
        dialect: DetectedDialect;
        sourceRef: string;
        minStemLen: number;
        allowVerbBase: boolean;
      }> = [
        { suffix: 'агъэ', glossTr: 'Soyut isim / nitelik eki (ADY -агъэ)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966, minStemLen: 3, allowVerbBase: false },
        { suffix: 'агъ', glossTr: 'Soyut isim / nitelik eki (ADY -агъ)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966, minStemLen: 3, allowVerbBase: false },
        { suffix: 'гъуэ', glossTr: 'Zaman / soyutluk / miktar eki (-гъуэ)', dialect: 'KBD', sourceRef: SOURCE_REFS.AMALTUS_MORF, minStemLen: 2, allowVerbBase: true },
        { suffix: 'гъо', glossTr: 'Zaman / soyutluk / miktar eki (ADY -гъо)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966, minStemLen: 2, allowVerbBase: true },
        { suffix: 'пӀэ', glossTr: 'Yer / alet eki (-пӀэ)', dialect: 'COMMON', sourceRef: SOURCE_REFS.KUMAKHOV_1989, minStemLen: 2, allowVerbBase: true },
        { suffix: 'пӀ', glossTr: 'Yer / alet eki (ADY -пӀ)', dialect: 'ADY', sourceRef: SOURCE_REFS.ROGAVA_KERASHEVA_1966, minStemLen: 2, allowVerbBase: true },
      ];
      for (const gate of attestedNominalGates) {
        if (!input.endsWith(gate.suffix)) continue;
        const baseStem = input.slice(0, -gate.suffix.length);
        if (baseStem.length < gate.minStemLen || splitsCircassianGrapheme(input, baseStem.length)) continue;
        let resolved: AttestedResolution | null = null;
        if (gate.suffix === 'агъ' || gate.suffix === 'агъэ') {
          // ADY -агъ/-агъэ soyut nitelik türetiminde vurgu öncesi а↔э onarımı (дэхагъ -> дахэ) önceliklidir
          const cands = generateStemAlternationCandidates(baseStem);
          const ordered = [
            ...cands.filter((c) => c.rule.startsWith('pretonic-vowel-restore')),
            ...cands.filter((c) => !c.rule.startsWith('pretonic-vowel-restore')),
          ];
          for (const c of ordered) {
            const e = this.safeFindEntry(c.candidate);
            if (e && e.pos?.toLowerCase() !== 'verb') {
              resolved = { entry: e, matchedForm: c.candidate, rule: c.rule, citation: c.citation };
              break;
            }
          }
        } else {
          resolved =
            this.resolveAttestedNominalEntry(baseStem) ||
            (gate.allowVerbBase ? this.resolveAttestedVerbEntry(baseStem) : null);
        }
        if (resolved) {
          const dictEntry = fullDictEntry || resolved.entry;
          const phonologyNotes = resolved.rule !== 'exact' ? [{ rule: resolved.rule, matchedForm: resolved.matchedForm, citation: resolved.citation }] : [];
          const rootDisplay = resolved.rule.startsWith('pretonic-vowel-restore') ? resolved.matchedForm : baseStem;
          const morphemes: MorphemeDetail[] = [
            { morpheme: rootDisplay, type: 'root', meaningTr: resolved.entry.meaningTr, verified: true },
            { morpheme: gate.suffix, type: 'derivation', glossTr: gate.glossTr, dialect: gate.dialect, sourceRef: gate.sourceRef, verified: true },
          ];
          const counts = this.calculateCounts(morphemes);
          const extra = this.enrichWithLemmaAndRoot(input, rootDisplay, dictEntry);
          return this.finalizeResult({
            input: rawInput, word: rawInput,
            root: rootDisplay, lemma: extra.lemma,
            rootId: extra.rootId, rootType: extra.rootType,
            source: 'noun', dictionaryEntry: dictEntry, confidence: 0.90,
            morphemes, ...counts,
          }, true, phonologyNotes);
        }
      }
    }

    // 3. FIIL - Wiki (-12..+7) + Arkadiev (2020) + AG-DICT-133 ADY/KBD tamamlanmış yol
    const verbOpts = { isAttestedVerbStem: (s: string) => this.isAttestedVerbStem(s) };
    const prefixRes = this.verbPrefixDecompiler.parse(input, verbOpts);
    const verbSuffRes = this.verbSuffixDecompiler.parse(prefixRes.stem, (prefixRes.prefixes?.length ?? 0) > 0, verbOpts);
    const hasVerbSuffix = Boolean(verbSuffRes.suffixes && verbSuffRes.suffixes.length > 0);
    const hasVerbPrefix = Boolean(prefixRes.prefixes && prefixRes.prefixes.length > 0);
    const hasExclusiveVerbSuffix = Boolean(
      verbSuffRes.suffixes?.some((s) => s.type !== 'predicative' && s.type !== 'infinitive'),
    );
    const hasExplicitVerbMoodPrefix = Boolean(prefixRes.prefixes?.some((p) => p.morpheme === 'ире'));
    const hasOnlyAdy3SgYPrefix =
      prefixRes.prefixes.length === 1 &&
      prefixRes.prefixes[0].morpheme === 'ы' &&
      !hasVerbSuffix &&
      !isKnownVerbInDict &&
      Boolean(this.resolveAttestedNominalEntry(prefixRes.stem)) &&
      !this.isAttestedVerbStem(prefixRes.stem);
    const isVerbCandidate =
      isKnownVerbInDict ||
      hasExclusiveVerbSuffix ||
      (hasVerbSuffix && (!isKnownNonVerbInDict || hasExplicitVerbMoodPrefix)) ||
      (hasVerbPrefix && !hasOnlyAdy3SgYPrefix && (!isKnownNonVerbInDict || hasExplicitVerbMoodPrefix));

    if (isVerbCandidate) {
      const stemCandidate = verbSuffRes.stem;
      let stemDictEntry = this.safeFindEntry(stemCandidate);
      const phonologyNotes: Array<{ rule: string; matchedForm: string; citation: string }> = [];
      if (!stemDictEntry) {
        const alt = this.resolveAttestedVerbEntry(stemCandidate);
        if (alt) {
          stemDictEntry = alt.entry;
          if (alt.rule !== 'exact') {
            phonologyNotes.push({ rule: alt.rule, matchedForm: alt.matchedForm, citation: alt.citation });
          }
        }
      }
      const dictEntry = stemDictEntry || fullDictEntry;
      const hasInfinitive = verbSuffRes.suffixes.some((s) => s.type === 'infinitive');
      let rootMorpheme = stemCandidate;
      let thematicSuffix: MorphemeDetail | null = null;
      if (hasInfinitive && (stemCandidate.endsWith('э') || stemCandidate.endsWith('ы')) && stemCandidate.length >= 2) {
        const vowel = stemCandidate.slice(-1);
        rootMorpheme = stemCandidate.slice(0, -1);
        thematicSuffix = {
          morpheme: vowel,
          type: 'thematic',
          glossTr: vowel === 'э' ? 'Geçişli / Tema Ünlüsü (-э)' : 'Geçişsiz / Tema Ünlüsü (-ы)',
          sourceRef: SOURCE_REFS.KUMAKHOV_1989,
          verified: true,
        };
      }

      let participleSuffix: MorphemeDetail | null = null;
      if (stemCandidate.endsWith('р') && stemCandidate.length >= 3) {
        const bareStem = normalizePalochka(stemCandidate.slice(0, -1));
        const bareEntry = this.safeFindEntry(bareStem);
        if (bareEntry?.pos?.toLowerCase() === 'verb') {
          rootMorpheme = bareStem;
          participleSuffix = { morpheme: 'р', type: 'suffix', glossTr: 'Ortaç: -р (giden / -en)', sourceRef: SOURCE_REFS.KUMAKHOV_1989, verified: true };
        }
      }
      const effectiveRoot = participleSuffix
        ? rootMorpheme
        : (stemDictEntry?.root || (prefixRes.prefixes.length > 0 ? rootMorpheme : stemCandidate));
      const morphemes: MorphemeDetail[] = [
        ...prefixRes.prefixes.map((p) => ({
          morpheme: p.morpheme,
          type: p.type,
          glossTr: p.glossTr,
          dialect: p.dialect,
          sourceRef: p.sourceRef,
          verified: true,
        })),
        { morpheme: rootMorpheme, type: 'root', meaningTr: dictEntry?.meaningTr || fullDictEntry?.meaningTr, verified: Boolean(dictEntry) },
        ...(thematicSuffix ? [thematicSuffix] : []),
        ...(participleSuffix ? [participleSuffix] : []),
        ...verbSuffRes.suffixes.map((s) => ({
          morpheme: s.morpheme,
          type: s.type,
          glossTr: s.glossTr,
          dialect: s.dialect,
          sourceRef: s.sourceRef,
          verified: true,
        })),
      ];
      const counts = this.calculateCounts(morphemes);
      const extra = this.enrichWithLemmaAndRoot(input, effectiveRoot, dictEntry);
      const isVerified = Boolean(dictEntry || extra.rootId || hasVerbPrefix || hasVerbSuffix);
      const confidence = dictEntry ? 0.95 : (hasVerbPrefix && hasVerbSuffix ? 0.85 : 0.70);
      return this.finalizeResult({
        input: rawInput, word: rawInput, root: effectiveRoot, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType,
        source: 'verb', verbPrefixes: prefixRes, verbSuffixes: verbSuffRes, dictionaryEntry: dictEntry,
        confidence, morphemes, ...counts,
      }, isVerified, phonologyNotes);
    }

    // 4. SAHIPLIK + HAL + BILESIK
    const possessiveRes = this.possessiveParser.parse(input, {
      isAttestedNounStem: (s) => !fullDictEntry && Boolean(this.resolveAttestedNominalEntry(s)),
    });
    const caseRes = this.caseParser.parse(possessiveRes.stem);
    const compoundRes = this.compoundDecompiler.parse(caseRes.stem);

    if (compoundRes.isCompound) {
      const dictEntry = this.safeFindEntry(caseRes.stem) || fullDictEntry;
      const morphemes: MorphemeDetail[] = [];
      if (possessiveRes.possessive) {
        morphemes.push({
          morpheme: possessiveRes.possessive.prefix,
          type: 'possessive',
          glossTr: possessiveRes.possessive.glossTr,
          dialect: possessiveRes.possessive.dialect,
          sourceRef: possessiveRes.possessive.sourceRef,
          verified: true,
        });
      }
      morphemes.push(...compoundRes.morphemes);
      if (possessiveRes.plural) {
        morphemes.push({
          morpheme: possessiveRes.plural.suffix,
          type: 'plural',
          glossTr: possessiveRes.plural.glossTr,
          dialect: possessiveRes.plural.dialect,
          sourceRef: possessiveRes.plural.sourceRef,
          verified: true,
        });
      } else if (caseRes.case !== 'bare') {
        morphemes.push({
          morpheme: caseRes.suffix,
          type: 'case',
          glossTr: caseRes.case,
          dialect: caseRes.dialect,
          sourceRef: caseRes.sourceRef,
          verified: true,
        });
      }
      const counts = this.calculateCounts(morphemes);
      const extra = this.enrichWithLemmaAndRoot(input, compoundRes.stem, dictEntry);
      return this.finalizeResult({
        input: rawInput, word: rawInput, root: compoundRes.stem, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType,
        source: 'compound', nounCase: caseRes, possessive: possessiveRes.possessive, plural: possessiveRes.plural,
        dictionaryEntry: dictEntry, confidence: 0.95, morphemes, ...counts,
      }, true);
    }

    // 5. ISIM - mevcut yol + fonolojik gövde çözümleme + belirsiz kök koruması
    const derivRes = this.derivationDecompiler.parse(caseRes.stem);
    const nounRootCandidate = derivRes.stem;
    const phonologyNotes: Array<{ rule: string; matchedForm: string; citation: string }> = [];
    let resolvedNominal: AttestedResolution | null = null;
    let dictEntry = this.safeFindEntry(nounRootCandidate) || null;
    if (!dictEntry && derivRes.suffix) {
      resolvedNominal = this.resolveAttestedNominalEntry(nounRootCandidate);
      if (resolvedNominal) {
        dictEntry = resolvedNominal.entry;
        if (resolvedNominal.rule !== 'exact') {
          phonologyNotes.push({ rule: resolvedNominal.rule, matchedForm: resolvedNominal.matchedForm, citation: resolvedNominal.citation });
        }
      }
    }
    if (!dictEntry) dictEntry = fullDictEntry;

    const effectiveRoot = dictEntry?.root || dictEntry?.lemma || nounRootCandidate;
    const morphemes: MorphemeDetail[] = [];
    if (possessiveRes.possessive) {
      morphemes.push({
        morpheme: possessiveRes.possessive.prefix,
        type: 'possessive',
        glossTr: possessiveRes.possessive.glossTr,
        dialect: possessiveRes.possessive.dialect,
        sourceRef: possessiveRes.possessive.sourceRef,
        verified: true,
      });
    }
    morphemes.push({ morpheme: nounRootCandidate, type: 'root', meaningTr: dictEntry?.meaningTr, verified: Boolean(dictEntry) });
    if (derivRes.suffix) {
      morphemes.push({
        morpheme: derivRes.suffix,
        type: 'derivation',
        glossTr: derivRes.gloss || derivRes.meaningTr,
        dialect: derivRes.dialect,
        sourceRef: derivRes.sourceRef,
        verified: true,
      });
    }
    if (possessiveRes.plural) {
      morphemes.push({
        morpheme: possessiveRes.plural.suffix,
        type: 'plural',
        glossTr: possessiveRes.plural.glossTr,
        dialect: possessiveRes.plural.dialect,
        sourceRef: possessiveRes.plural.sourceRef,
        verified: true,
      });
    } else if (caseRes.case !== 'bare') {
      morphemes.push({
        morpheme: caseRes.suffix,
        type: 'case',
        glossTr: caseRes.case,
        dialect: caseRes.dialect,
        sourceRef: caseRes.sourceRef,
        verified: true,
      });
    }

    // MORPH-04A: Yalın zarflar
    const BARE_ADVERBS = new Set(['пIалъэ', 'нэгъуэщ', 'иджы']);
    const normalizedInput = input.trim().toLowerCase();
    if ([...BARE_ADVERBS].some(w => normalizePalochka(w).toLowerCase() === normalizedInput)) {
      const extra = this.enrichWithLemmaAndRoot(input, normalizedInput, dictEntry);
      return this.finalizeResult({
        input: rawInput, word: rawInput,
        root: normalizedInput, lemma: extra.lemma,
        rootId: extra.rootId, rootType: extra.rootType,
        source: 'adverb',
        adverb: { input: rawInput, stem: normalizedInput, suffix: '', type: 'bare', confidence: 0.95 },
        dictionaryEntry: dictEntry, confidence: 0.95,
        morphemes: [{ morpheme: normalizedInput, type: 'root', sourceRef: SOURCE_REFS.CANONICAL_LEXICON, verified: true }],
        prefixCount: 0, suffixCount: 0,
      }, true);
    }

    // 6. ZARF / ORTAC - sadece isim guveni dusukse fallback
    if (!dictEntry && !derivRes.suffix && caseRes.case === 'bare' && !possessiveRes.possessive && !possessiveRes.plural) {
      try {
        const ar = this.adverbDecompiler.decompile(input);
        if (ar && ar.type !== 'bare' && ar.stem && ar.stem.length >= 2) {
          const extra = this.enrichWithLemmaAndRoot(input, ar.stem, dictEntry);
          const mList: MorphemeDetail[] = [
            { morpheme: ar.stem, type: 'root', verified: Boolean(extra.rootId) },
            { morpheme: ar.suffix, type: 'suffix', glossTr: 'Zarf: ' + ar.type, sourceRef: SOURCE_REFS.KUMAKHOV_1989, verified: true },
          ];
          return this.finalizeResult({
            input: rawInput, word: rawInput, root: ar.stem, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType,
            source: 'adverb', adverb: ar, dictionaryEntry: dictEntry, confidence: Math.min(ar.confidence, 0.75),
            morphemes: mList, ...this.calculateCounts(mList),
          }, Boolean(extra.rootId));
        }
      } catch {}
      try {
        const pr2 = this.participleDecompiler.decompile(input);
        if (pr2 && pr2.type !== 'bare' && pr2.stem && pr2.stem.length >= 2) {
          const extra = this.enrichWithLemmaAndRoot(input, pr2.stem, dictEntry);
          const mList: MorphemeDetail[] = [
            { morpheme: pr2.stem, type: 'root', verified: Boolean(extra.rootId) },
            { morpheme: pr2.suffix, type: 'suffix', glossTr: 'Partisip: ' + pr2.type, sourceRef: SOURCE_REFS.KUMAKHOV_1989, verified: true },
          ];
          return this.finalizeResult({
            input: rawInput, word: rawInput, root: pr2.stem, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType,
            source: 'participle', participle: pr2, dictionaryEntry: dictEntry, confidence: Math.min(pr2.confidence, 0.75),
            morphemes: mList, ...this.calculateCounts(mList),
          }, Boolean(extra.rootId));
        }
      } catch {}
    }

    const extra = this.enrichWithLemmaAndRoot(input, effectiveRoot, dictEntry);

    // P4-B5: otoritesiz kelimede genel çekim fallback (çift root eklemeden!)
    let genericInflection: InflectionResult | undefined;
    const noAuthority =
      !dictEntry && !derivRes.suffix && !possessiveRes.possessive && !possessiveRes.plural;
    if (noAuthority) {
      const generic = this.genericInflectionHandler.analyze(input);
      if (generic.matched) {
        genericInflection = generic;
        const hasSuffixMorphemes = morphemes.some((m) => m.type === 'suffix' || m.type === 'case');
        if (!hasSuffixMorphemes) {
          morphemes.length = 0;
          morphemes.push({ morpheme: generic.base, type: 'root', verified: false });
          for (const infl of generic.inflections) {
            morphemes.push({ morpheme: infl.suffix, type: 'suffix', glossTr: infl.meaning, sourceRef: SOURCE_REFS.KUMAKHOV_VAMLING_1995, verified: true });
          }
        }
      }
    }
    const finalCounts = this.calculateCounts(morphemes);

    // AG-DICT-133: Belirsiz/kayıtsız kelimeler için dürüst güven kalibrasyonu
    const hasAffixAnalysis = Boolean(derivRes.suffix || caseRes.case !== 'bare' || possessiveRes.possessive || possessiveRes.plural || genericInflection?.matched);
    const isVerified = Boolean(dictEntry || extra.rootId);
    let nounConfidence: number;
    if (isVerified) {
      nounConfidence = 0.95;
    } else if (derivRes.suffix) {
      nounConfidence = 0.65;
    } else if (hasAffixAnalysis) {
      nounConfidence = 0.55;
    } else {
      nounConfidence = 0.35;
    }

    return this.finalizeResult({
      input: rawInput, word: rawInput, root: effectiveRoot, lemma: extra.lemma, rootId: extra.rootId, rootType: extra.rootType,
      source: 'noun', nounCase: caseRes, derivation: derivRes, possessive: possessiveRes.possessive, plural: possessiveRes.plural,
      dictionaryEntry: dictEntry, confidence: nounConfidence, morphemes, ...finalCounts, genericInflection,
    }, isVerified, phonologyNotes);
  }
}
