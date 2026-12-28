/**
 * @file src/lib/scriptConverter.ts
 * @description AG-DICT-UI-UNIFICATION-073 — Ortak Latin ↔ Kiril dönüştürme yardımcıları.
 * Doğrulanmış `normalizeLatinToKiril` (KARAR-15) işlevini yeniden kullanır ve
 * ADY (Batı) ile KBD (Doğu) yazım sistemlerini birbirinden ayrı tutar.
 * `src/lib/latinNormalize.ts` dosyası DEĞİŞTİRİLMEZ.
 */

import { normalizeLatinToKiril } from '@/lib/latinNormalize';

export type ScriptKind = 'cyrillic' | 'latin' | 'mixed' | 'empty';
export type OrthographyDialect = 'ADY' | 'KBD';

const CYRILLIC_RE = /[\u0400-\u04FF]/;
const LATIN_RE = /[A-Za-zÇĞİÖŞÜçğıöşü]/;

/** Metindeki alfabe türünü algılar. */
export function detectScript(input: string): ScriptKind {
  const trimmed = (input ?? '').trim();
  if (!trimmed) return 'empty';
  const hasCyr = CYRILLIC_RE.test(trimmed);
  const hasLat = LATIN_RE.test(trimmed);
  if (hasCyr && hasLat) return 'mixed';
  if (hasCyr) return 'cyrillic';
  if (hasLat) return 'latin';
  return 'empty';
}

/**
 * ADY (Batı) / KBD (Doğu) ayrımını koruyarak Latin → Kiril dönüşümü yapar.
 * Kiril parçalar olduğu gibi korunur; boşluk ve noktalama değiştirilmez.
 */
function convertLatinSegment(segment: string, dialect: OrthographyDialect): string {
  if (!segment || CYRILLIC_RE.test(segment)) return segment;

  // Büyük I palochka niyetini lowercase öncesi koru (latinNormalize ile uyumlu)
  let s = segment.replace(/I/g, '\u0001').toLowerCase();

  if (dialect === 'ADY') {
    // Batı (Adıgece) özel digraflar — KBD 'щ' ile karıştırılmaz
    s = s
      .replace(/shw|shъ/g, 'шъ')
      .replace(/zhw/g, 'жъ')
      .replace(/chw/g, 'чъ')
      .replace(/ts['1\u0001]/g, 'цӀ')
      .replace(/l['1\u0001]/g, 'лӀ')
      .replace(/lh/g, 'лъ')
      .replace(/dzh|dj/g, 'дж');
  } else {
    // Doğu (Kabardeyce) özel digraflar
    s = s
      .replace(/shch['1\u0001]|ş['1\u0001]/g, 'щӀ')
      .replace(/shch/g, 'щ')
      .replace(/ts['1\u0001]/g, 'цӀ')
      .replace(/l['1\u0001]/g, 'лӀ')
      .replace(/lh/g, 'лъ')
      .replace(/dzh|dj/g, 'дж');
  }

  // Kalan saf Latin parçalarını doğrulanmış KARAR-15 normalizeLatinToKiril'e devret
  return s.replace(/[a-zçğıöşü'1\u0001]+/g, (part) => {
    // normalizeLatinToKiril yalnız tamamen Latin/palochka parçasında çalışır
    const restored = part.replace(/\u0001/g, 'I');
    return normalizeLatinToKiril(restored);
  });
}

/**
 * Verilen metindeki Latin sözcüklerini ADY/KBD ortografisine uygun Kiril'e dönüştürür.
 * Mevcut Kiril sözcükler ve noktalama/boşluk korunur.
 */
export function latinToCyrillic(input: string, dialect: OrthographyDialect = 'KBD'): string {
  if (!input) return input;
  // Kelime / boşluk+noktalama ayrımı: zaten Kiril içeren parçaya dokunma
  return input
    .split(/(\s+)/)
    .map((chunk) => {
      if (!chunk || /^\s+$/.test(chunk)) return chunk;
      if (CYRILLIC_RE.test(chunk) && !LATIN_RE.test(chunk)) return chunk;
      return convertLatinSegment(chunk, dialect);
    })
    .join('');
}

// En uzun digraf/trigraf önce eşleştirilir (ADY ve KBD ayrı tablolar)
const COMMON_CYR_TO_LAT: ReadonlyArray<readonly [string, string]> = [
  ['гъу', 'ghu'],
  ['къу', 'khu'],
  ['щӀ', "shch'"],
  ['щӏ', "shch'"],
  ['кӀ', "k'"],
  ['кӏ', "k'"],
  ['пӀ', "p'"],
  ['пӏ', "p'"],
  ['тӀ', "t'"],
  ['тӏ', "t'"],
  ['цӀ', "ts'"],
  ['цӏ', "ts'"],
  ['лӀ', "l'"],
  ['лӏ', "l'"],
  ['гъ', 'gh'],
  ['къ', 'kh'],
  ['хь', 'hy'],
  ['хъ', 'xh'],
  ['лъ', 'lh'],
  ['дж', 'dzh'],
  ['дз', 'dz'],
  ['а', 'a'],
  ['б', 'b'],
  ['в', 'v'],
  ['г', 'g'],
  ['д', 'd'],
  ['е', 'e'],
  ['ё', 'yo'],
  ['ж', 'j'],
  ['з', 'z'],
  ['и', 'i'],
  ['й', 'y'],
  ['к', 'k'],
  ['л', 'l'],
  ['м', 'm'],
  ['н', 'n'],
  ['о', 'o'],
  ['п', 'p'],
  ['р', 'r'],
  ['с', 's'],
  ['т', 't'],
  ['у', 'u'],
  ['ф', 'f'],
  ['х', 'h'],
  ['ц', 'ts'],
  ['ч', 'ch'],
  ['ш', 'sh'],
  ['щ', 'shch'],
  ['ъ', ''],
  ['ы', 'y'],
  ['ь', ''],
  ['э', 'e'],
  ['ю', 'yu'],
  ['я', 'ya'],
  ['Ӏ', "'"],
  ['ӏ', "'"],
];

const ADY_ONLY_CYR_TO_LAT: ReadonlyArray<readonly [string, string]> = [
  ['шъ', 'shw'],
  ['жъ', 'zhw'],
  ['чъ', 'chw'],
];

const ADY_MAP: ReadonlyArray<readonly [string, string]> = [
  ...ADY_ONLY_CYR_TO_LAT,
  ...COMMON_CYR_TO_LAT,
];

const KBD_MAP: ReadonlyArray<readonly [string, string]> = COMMON_CYR_TO_LAT;

function isCyrillicUpper(ch: string): boolean {
  return ch !== ch.toLowerCase() && ch === ch.toUpperCase() && CYRILLIC_RE.test(ch);
}

/**
 * Kiril → Latin dönüştürme. ADY (шъ/жъ/чъ) ile KBD (щ/ж/ч) ortografisini ayrı korur.
 * Baş harf büyüklüğünü (title-case) korur.
 */
export function cyrillicToLatin(input: string, dialect: OrthographyDialect = 'KBD'): string {
  if (!input) return input;
  const table = dialect === 'ADY' ? ADY_MAP : KBD_MAP;
  let out = '';
  let i = 0;

  while (i < input.length) {
    const firstChar = input[i];
    const upperLead = isCyrillicUpper(firstChar);
    const sliceLower = input.slice(i, i + 3).toLowerCase();

    let matched = false;
    for (const [cyr, lat] of table) {
      if (sliceLower.startsWith(cyr)) {
        if (upperLead && lat.length > 0) {
          out += lat[0].toUpperCase() + lat.slice(1);
        } else {
          out += lat;
        }
        i += cyr.length;
        matched = true;
        break;
      }
    }

    if (!matched) {
      out += firstChar;
      i += 1;
    }
  }

  return out;
}

/**
 * Otomatik alfabe algılayarak uygun yöne dönüştürür.
 * Boş veya yalnız sembol/sayı içeren girdide değişiklik yapmaz.
 */
export function autoConvertScript(
  input: string,
  dialect: OrthographyDialect = 'KBD',
): { output: string; detected: ScriptKind; direction: 'LAT2CYR' | 'CYR2LAT' | 'NONE' } {
  const detected = detectScript(input);
  if (detected === 'latin') {
    return {
      output: latinToCyrillic(input, dialect),
      detected,
      direction: 'LAT2CYR',
    };
  }
  if (detected === 'cyrillic') {
    return {
      output: cyrillicToLatin(input, dialect),
      detected,
      direction: 'CYR2LAT',
    };
  }
  return { output: input, detected, direction: 'NONE' };
}
