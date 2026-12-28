/**
 * @file src/domain/morphology/utils/phonology.ts
 * @description AG-DICT-129 — Ortak Çerkesce (ADY/KBD) fonolojik grafem sınır yardımcıları.
 *
 * Temel ilke (Kumakhov 1989): Bir fonemin birden fazla Kiril karakterle yazılması
 * (ör. гу, ку, кӀу, ху, гъу, хъу, къу, кхъу, Ӏу, тӀ, фӀ, пӀ, щӀ, шӀ, лъ, дж, дз),
 * bu karakterlerin ayrı morfem olduğu anlamına gelmez.
 *
 * Bu modül yalnızca grafem/fonem sınırlarını tanır; ADY/KBD ortografisini korur
 * ve otomatik kök birleştirme yapmaz.
 */

import { normalizePalochka } from './textUtils';

/** Çerkesce (ADY/KBD) ünlü kümesi (küçük harf). */
export const CIRCASSIAN_VOWELS_SET: ReadonlySet<string> = new Set([
  'а', 'э', 'и', 'о', 'у', 'ы', 'е', 'ё', 'ю', 'я',
]);

/**
 * Dudaksıllaşmış ünsüz grafemler (en uzun önce, kanonik U+04C0 palochka).
 * Not: Bu birimlerin sonundaki 'у' karakteri ünlü/zarf eki (-у) değildir.
 */
export const CIRCASSIAN_LABIALIZED_CONSONANTS: readonly string[] = [
  'кхъу',
  'кӀу', 'къу', 'хъу', 'гъу', 'хьу', 'щӀу', 'шӀу', 'жъу', 'шъу', 'тӀу', 'пӀу', 'дзу', 'цӀу',
  'гу', 'ку', 'ху', 'Ӏу',
];

/**
 * Çok karakterli Çerkesce ünsüz grafemler (4'lü -> 3'lü -> 2'li, kanonik U+04C0 palochka).
 * Fonolojik sınır kontrolünde karakter bölünmesini önlemek için kullanılır.
 */
export const CIRCASSIAN_MULTI_CONSONANTS: readonly string[] = [
  // 4-grafem
  'кхъу',
  // 3-grafem
  'кхъ',
  'кӀу', 'къу', 'хъу', 'гъу', 'хьу', 'щӀу', 'шӀу', 'жъу', 'шъу', 'тӀу', 'пӀу', 'дзу', 'цӀу',
  // 2-grafem (dudaksıl)
  'гу', 'ку', 'ху', 'Ӏу',
  // 2-grafem (sıkmalı / küçük dil / sürtünmeli / affrikat)
  'къ', 'гъ', 'хъ', 'хь', 'лъ', 'лӀ', 'кӀ', 'пӀ', 'тӀ', 'цӀ', 'фӀ', 'щӀ', 'шӀ',
  'жъ', 'шъ', 'чъ', 'жь', 'дж', 'дз',
];

const MULTI_SET: ReadonlySet<string> = new Set(CIRCASSIAN_MULTI_CONSONANTS);
const MULTI_MAX_LEN = 4;

function normalizeForBoundary(text: string): string {
  // .toLowerCase() U+04C0 -> U+04CF dönüştürdüğü için normalizePalochka SONRA çağrılmalıdır.
  return normalizePalochka(text.toLowerCase());
}

/**
 * Verilen dizginin başındaki en uzun Çerkesce grafemi döndürür.
 */
export function nextCircassianGrapheme(text: string): string {
  if (!text) return '';
  const norm = normalizeForBoundary(text);
  const maxLen = Math.min(MULTI_MAX_LEN, norm.length);
  for (let len = maxLen; len >= 2; len--) {
    if (MULTI_SET.has(norm.slice(0, len))) {
      return text.slice(0, len);
    }
  }
  return text.slice(0, 1);
}

/**
 * Bir sözcüğü Çerkesce fonolojik grafem birimlerine (en uzun eşleşme önce) böler.
 */
export function tokenizeCircassianGraphemes(word: string): string[] {
  if (!word) return [];
  const tokens: string[] = [];
  let i = 0;
  while (i < word.length) {
    const g = nextCircassianGrapheme(word.slice(i));
    tokens.push(g);
    i += g.length;
  }
  return tokens;
}

/**
 * `cutIndex` konumunda yapılan bir bölmenin çok karakterli bir Çerkesce ünsüz
 * grafeminin (ör. `г|у`, `кӀ|у`, `гъ|у`, `т|Ӏ`, `ф|Ӏ`, `п|Ӏ`, `кхъ|у`)
 * tam ortasından geçip geçmediğini döndürür.
 *
 * İstisna: `дахэуэ` gibi ünlü + `у` / `уэ` durumlarında `х` + `э` + `у`
 * dizisinde `эу` bir ünsüz grafem olmadığından `false` döner.
 */
export function splitsCircassianGrapheme(word: string, cutIndex: number): boolean {
  if (!word || cutIndex <= 0 || cutIndex >= word.length) return false;
  const norm = normalizeForBoundary(word);
  // 1) Tokenize edilmiş grafem sınırlarıyla kontrol (soldan sağa en uzun eşleşme).
  let pos = 0;
  while (pos < norm.length) {
    const g = nextCircassianGrapheme(norm.slice(pos));
    const end = pos + g.length;
    if (pos < cutIndex && cutIndex < end) {
      return true;
    }
    pos = end;
  }
  return false;
}

export interface StemAlternationCandidate {
  candidate: string;
  rule: string;
  citation: string;
}

const KBD_EXCLUSIVE_RE = /(?:кхъ|щӀ|фӀ)/;
const ADY_EXCLUSIVE_RE = /(?:шӀу|шъу|жъу|цӀу|шӀ|жъ|шъ|чъ|чӀ)/;

/**
 * AG-DICT-133: Ortografik lehçe imzası belirler.
 * Yalnızca açık ADY veya KBD grafemleri varsa sınıflandırır; belirsiz ise 'UNDETERMINED' döner.
 */
export function detectOrthographicDialect(word: string): 'ADY' | 'KBD' | 'UNDETERMINED' {
  if (!word) return 'UNDETERMINED';
  const norm = normalizeForBoundary(word);
  const hasKbd = KBD_EXCLUSIVE_RE.test(norm);
  const hasAdy = ADY_EXCLUSIVE_RE.test(norm);
  if (hasKbd && !hasAdy) return 'KBD';
  if (hasAdy && !hasKbd) return 'ADY';
  return 'UNDETERMINED';
}

/**
 * AG-DICT-133: Ek öncesi ünlü düşmesi (apokop), ADY dudaksıllaşma dönüşümü (Cu ↔ Co/Cuэ)
 * ve vurgu öncesi açık ünlü daralması (а → э) için doğrulanacak gövde adayları üretir.
 *
 * Adaylar TEK BAŞINA kök kabul edilmez; yalnızca sözlükte doğrulanmış bir girdiyle
 * eşleştiğinde kullanılır.
 */
export function generateStemAlternationCandidates(rawStem: string): StemAlternationCandidate[] {
  const stem = normalizeForBoundary(rawStem.trim());
  if (!stem) return [];

  const seen = new Set<string>();
  const out: StemAlternationCandidate[] = [];
  const push = (candidate: string, rule: string, citation: string) => {
    const clean = normalizeForBoundary(candidate);
    if (!clean || clean.length < 1 || seen.has(clean)) return;
    seen.add(clean);
    out.push({ candidate: clean, rule, citation });
  };

  // 1) Doğrudan normalize gövde
  push(stem, 'exact', 'Kanonik Sözlük Envanteri (lexemes.json / roots.json)');

  // 2) Ünlüyle başlayan ek öncesi düşen son ünlü onarımı (+э, +ы, +о)
  const lastChar = stem.slice(-1);
  if (!CIRCASSIAN_VOWELS_SET.has(lastChar)) {
    push(
      stem + 'э',
      'final-vowel-restore-e',
      'Kumakhov (1989), Morfologiya adygskikh yazykov / Sravnitelno-istoricheskaya fonetika, s. 34–52',
    );
    push(
      stem + 'ы',
      'final-vowel-restore-y',
      'Kumakhov (1989), Morfologiya adygskikh yazykov / Sravnitelno-istoricheskaya fonetika, s. 34–52',
    );
    push(
      stem + 'о',
      'ady-final-vowel-restore-o',
      'Rogava & Kerasheva (1966), Grammatika adygeyskogo yazyka, s. 24–29',
    );
  }

  // 3) ADY dudaksıllaşma / ünlüleşme dönüşümü: Cu ↔ Co / Cuэ (ör. кӀу- ↔ кӀо / кӀуэ, лъэшъу ↔ лъэшъо)
  const labialPairs: Array<[string, string[]]> = [
    ['уэ', ['о', 'у']],
    ['у', ['о', 'уэ']],
    ['о', ['уэ', 'у']],
  ];
  for (const [from, targets] of labialPairs) {
    if (stem.endsWith(from) && stem.length > from.length) {
      const base = stem.slice(0, -from.length);
      for (const to of targets) {
        push(
          base + to,
          `labialization-${from}->${to}`,
          'Rogava & Kerasheva (1966), Grammatika adygeyskogo yazyka, s. 24–29; Kumakhov (1989), gl. 1',
        );
      }
    }
  }

  // 4) Vurgu öncesi açık ünlü daralması onarımı: CэC -> CаC (+э)
  // ör. дэх- -> дахэ, кӀэл- -> кӀалэ, щӀэл- -> щӀалэ, псэлъ- -> псалъэ
  const graphemes = tokenizeCircassianGraphemes(stem);
  for (let i = graphemes.length - 1; i >= 0; i--) {
    if (graphemes[i] === 'э' && i > 0 && i < graphemes.length - 1) {
      const restored = graphemes.slice();
      restored[i] = 'а';
      const base = restored.join('');
      push(
        base,
        'pretonic-vowel-restore-e->a',
        'Kumakhov (1989), Morfologiya adygskikh yazykov / Sravnitelno-istoricheskaya fonetika, s. 38–44',
      );
      push(
        base + 'э',
        'pretonic-vowel-restore-e->a+e',
        'Kumakhov (1989), Morfologiya adygskikh yazykov / Sravnitelno-istoricheskaya fonetika, s. 38–44',
      );
      break;
    }
  }

  return out;
}
