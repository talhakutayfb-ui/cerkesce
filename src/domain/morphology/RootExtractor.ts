import { Root } from '../linguistic/Root';
import { RootClassifier, RootType } from './RootClassifier';
import { normalizePalochka } from './utils/textUtils';
import { CIRCASSIAN_VOWELS_SET, splitsCircassianGrapheme } from './utils/phonology';

export interface RootExtractorInput {
  lexemeId: string;
  form: string;
  morphemes?: string[];
  rootIds?: string[];
  derivation?: {
    rootIds?: string[];
    morphemeIds?: string[];
    rule?: string;
  };
}

export interface RootExtractorOutput {
  lexemeId: string;
  rootId: string | null;
  rootForm: string | null;
  rootType: RootType;
  confidence: number;
  method: 'dictionary' | 'morpheme' | 'corpus' | 'fallback';
  evidence?: string;
}

interface LexemeLike {
  id: string;
  form: string;
  derivation?: {
    rootIds?: string[];
    morphemeIds?: string[];
    rule?: string;
  };
  rootIds?: string[];
}

const INFLECTIONAL_PREFIXES = [
  'къыхуэ', 'къэгъэ', 'зэхуэ', 'зэгъэ', 'хуэгъэ',
  'хуэ', 'ху', 'къэ', 'гъэ', 'зэ', 'те', 'дэ', 'хэ', 'щы', 'Ӏу', 'пы',
];

function stripFunctionalPrefix(form: string): { stem: string; prefix: string } | null {
  const lower = normalizePalochka(form.toLowerCase());
  for (const pfx of INFLECTIONAL_PREFIXES) {
    if (lower.startsWith(pfx) && lower.length - pfx.length >= 2) {
      // AG-DICT-129: Çok karakterli grafem sınırını bölme ve Ӏуэ kökünü Ӏу- öneki sanma
      if (splitsCircassianGrapheme(lower, pfx.length)) continue;
      if (pfx === 'Ӏу' && CIRCASSIAN_VOWELS_SET.has(lower[pfx.length])) continue;
      return { stem: lower.slice(pfx.length), prefix: pfx };
    }
  }
  return null;
}

/**
 * M2-F1: kanonik kok formu morfolojik kok adayini dogruluyor mu?
 * Esitlik veya (en az 2 karakterli) onek iliskisi yeterli sayilir;
 * tek karakterli kokler ('и', 'з' vb.) onek toleransina girmez.
 */
function corroborates(rootForm: string | null | undefined, morphRoot: string): boolean {
  if (!rootForm) return false;
  const a = normalizePalochka(String(rootForm).toLowerCase());
  const b = normalizePalochka(morphRoot.toLowerCase());
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.length < 2 || b.length < 2) return false;
  if (a.startsWith(b)) return !splitsCircassianGrapheme(a, b.length);
  if (b.startsWith(a)) return !splitsCircassianGrapheme(b, a.length);
  return false;
}

export class RootExtractor {
  private roots: Map<string, Root>;
  private lexemes: Map<string, LexemeLike>;
  private classifier: RootClassifier;

  constructor(roots: Root[], lexemes?: LexemeLike[]) {
    this.roots = new Map(roots.map(r => [r.id, r]));
    this.lexemes = new Map((lexemes || []).map((l: LexemeLike) => [l.id, l]));
    this.classifier = new RootClassifier();
  }

  /**
   * M2-F1 (MORPHOLOGY-M2-FIX-001): kanonik rootIds baglantisini morfolojik kok
   * adayindan AYRI degerlendirir. morphologicalRoot saglandiginda (analyzer
   * baglami) kanonik kok formu morfolojik kokle dogrulanmazsa rootId uretilmez
   * (null) — R-NUM / R-RY turu yanlis pozitiflerin kaynagi bu iki katmanin
   * karismasiydi. Kanonik kayit yoksa guvenilir eslesme (kokler.json tam form
   * eslesmesi) disindaki bulussal yollar da root saglanmisken kapalidir.
   */
  extract(input: RootExtractorInput | string, morphologicalRoot?: string): RootExtractorOutput {
    const inp: RootExtractorInput =
      typeof input === 'string'
        ? { lexemeId: 'UNKNOWN', form: input }
        : input;

    const morphRoot = typeof morphologicalRoot === 'string' ? morphologicalRoot.trim() : '';
    const hasMorphRoot = morphRoot.length > 0;

    const lexeme = this.lexemes.get(inp.lexemeId) || (typeof input === 'object' ? (input as any) : undefined);
    const inputRootIds = inp.rootIds?.length
      ? inp.rootIds
      : inp.derivation?.rootIds?.length
        ? inp.derivation.rootIds
        : undefined;

    if (inputRootIds?.length) {
      const rootId = inputRootIds[0];
      const root = this.roots.get(rootId);
      if (hasMorphRoot && !corroborates(root?.form, morphRoot)) {
        return {
          lexemeId: inp.lexemeId,
          rootId: null,
          rootForm: null,
          rootType: 'NEUTRAL',
          method: 'fallback',
          confidence: 0,
          evidence: `kanonik-morfoloji uyusmazligi: ${rootId}(${root?.form ?? '?'}) != morfolojik kok '${morphRoot}'`,
        };
      }
      return {
        lexemeId: inp.lexemeId,
        rootId,
        rootForm: root?.form ?? null,
        rootType: root?.form ? this.classifier.getType(root.form) : 'NEUTRAL',
        method: 'dictionary',
        confidence: 0.95,
        evidence: `input.derivation.rootIds[0] = ${rootId}`,
      };
    }

    const rawIds = (lexeme as any)?.rootIds?.length
      ? (lexeme as any).rootIds
      : lexeme?.derivation?.rootIds;

    if (rawIds?.length) {
      const firstRoot = this.roots.get(rawIds[0]);
      const targetForm = firstRoot?.form;
      let rootId = rawIds[0];
      let root: Root | undefined = firstRoot;

      if (targetForm) {
        const sameForm = [...this.roots.values()].filter(r => r.form === targetForm);
        sameForm.sort((a, b) => a.id.length - b.id.length);
        if (sameForm.length > 0) {
          root = sameForm[0];
          rootId = root.id;
        }
      } else {
        const cleaned = rawIds[0].replace(/-KALP$/, '');
        if (this.roots.has(cleaned)) {
          rootId = cleaned;
          root = this.roots.get(cleaned);
        }
      }

      if (hasMorphRoot && !corroborates(root?.form, morphRoot)) {
        return {
          lexemeId: inp.lexemeId,
          rootId: null,
          rootForm: null,
          rootType: 'NEUTRAL',
          method: 'fallback',
          confidence: 0,
          evidence: `kanonik-morfoloji uyusmazligi: ${rootId}(${root?.form ?? '?'}) != morfolojik kok '${morphRoot}'`,
        };
      }
      return {
        lexemeId: inp.lexemeId,
        rootId,
        rootForm: root?.form ?? null,
        rootType: root?.form ? this.classifier.getType(root.form) : 'NEUTRAL',
        confidence: 0.95,
        method: 'dictionary',
        evidence: `lexeme.derivation.rootIds[0] = ${rootId}`,
      };
    }

    for (const root of this.roots.values()) {
      if (!root.form) continue;
      if (root.form === inp.form) {
        if (hasMorphRoot && !corroborates(root.form, morphRoot)) {
          return {
            lexemeId: inp.lexemeId,
            rootId: null,
            rootForm: null,
            rootType: 'NEUTRAL',
            method: 'fallback',
            confidence: 0,
            evidence: `kokler.json tam eslesme morfolojik kokle uyusmadi: ${root.id}(${root.form}) != '${morphRoot}'`,
          };
        }
        return {
          lexemeId: inp.lexemeId,
          rootId: root.id,
          rootForm: root.form,
          rootType: this.classifier.getType(root.form),
          confidence: 0.90,
          method: 'dictionary',
          evidence: `roots.json exact match: ${root.id}`,
        };
      }
    }

    // M2-F1: kanonik kayit yok + morfolojik kok baglami var -> bulussal
    // (onek-soyma / en-uzun-onek) eslesmeler guvenilir degil, rootId uretilmez.
    if (hasMorphRoot) {
      return {
        lexemeId: inp.lexemeId,
        rootId: null,
        rootForm: null,
        rootType: 'NEUTRAL',
        method: 'fallback',
        confidence: 0,
        evidence: `kanonik kayit yok, guvenilir eslesme yok (morfolojik kok '${morphRoot}')`,
      };
    }

    const stripped = stripFunctionalPrefix(inp.form);
    if (stripped) {
      const stemExact = [...this.roots.values()].find(
        r => Boolean(r.form) && (r.form.toLowerCase() === stripped.stem || stripped.stem.startsWith(r.form.toLowerCase()))
      );
      if (stemExact && stemExact.form.length >= 2) {
        return {
          lexemeId: inp.lexemeId,
          rootId: stemExact.id,
          rootForm: stemExact.form,
          rootType: this.classifier.getType(stemExact.form),
          confidence: 0.80,
          method: 'morpheme',
          evidence: `prefix stripped (${stripped.prefix}-) -> root: ${stemExact.form}`,
        };
      }
    }

    const candidates: Array<{ root: Root; matchLen: number }> = [];
    for (const root of this.roots.values()) {
      if (!root.form || root.form.length < 2) continue;
      // AG-DICT-129: Çok karakterli grafem sınırını (ör. кӀ|у, гъ|у, кхъ|у) bölme
      if (inp.form.startsWith(root.form) && !splitsCircassianGrapheme(inp.form, root.form.length)) {
        candidates.push({ root, matchLen: root.form.length });
      }
    }
    if (candidates.length > 0) {
      candidates.sort((a, b) => b.matchLen - a.matchLen);
      const best = candidates[0];
      return {
        lexemeId: inp.lexemeId,
        rootId: best.root.id,
        rootForm: best.root.form,
        rootType: this.classifier.getType(best.root.form),
        confidence: 0.75,
        method: 'dictionary',
        evidence: `prefix match: ${best.root.form}`,
      };
    }

    return {
      lexemeId: inp.lexemeId,
      rootId: null,
      rootForm: null,
      rootType: 'NEUTRAL',
      confidence: 0.0,
      method: 'fallback',
    };
  }

  extractAll(lexemes: LexemeLike[]): RootExtractorOutput[] {
    return lexemes.map(l => this.extract({ lexemeId: l.id, form: l.form }));
  }

  extractBatch(forms: string[]): RootExtractorOutput[] {
    return forms.map(f => this.extract(f));
  }

  getSuccessRate(results: RootExtractorOutput[]): number {
    if (results.length === 0) return 0;
    const matched = results.filter(r => r.rootId !== null).length;
    return matched / results.length;
  }
}
