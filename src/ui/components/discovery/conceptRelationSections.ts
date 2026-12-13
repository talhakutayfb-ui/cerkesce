/**
 * TASK-GRAPH-001F Faz 3A — semantik/tematik ilişki bölümleme sözleşmesi (saf, IO'suz).
 *
 * Mimari kural (Faz 3A görev tanımı):
 * - `thematic_group` ilişkileri "Tema Grubu" bölümünde gösterilir ve
 *   "Anlamsal İlişkiler" bölümünde ASLA görünmez.
 * - `same_concept_group` henüz doğrulanmamış ESKİ ilişki türüdür; otomatik
 *   olarak `related` veya `thematic_group` kabul EDİLMEZ — ayrı, açıkça
 *   etiketlenmiş "Doğrulanmamış" bölümünde kalır.
 */

export type RelationBucket = 'semantic' | 'thematic' | 'unverified';

/** Anlamsal yakınlık kanıtı taşyan tipler — "Anlamsal İlişkiler" bölümü. */
export const SEMANTIC_RELATION_TYPES: ReadonlySet<string> = new Set([
  'related',
  'antonym',
  'part_of',
  'is_a',
]);

/** Tematik üyelik — "Tema Grubu" bölümü (anlamsal yakınlık değildir). */
export const THEMATIC_RELATION_TYPES: ReadonlySet<string> = new Set(['thematic_group']);

/**
 * `same_concept_group` ve `dialect_variant` dahil bilinen diğer tüm tipler
 * "Doğrulanmamış" bölümüne düşer; bilinmeyen tipler de oraya düşer.
 */
export function bucketFor(type: string): RelationBucket {
  if (SEMANTIC_RELATION_TYPES.has(type)) return 'semantic';
  if (THEMATIC_RELATION_TYPES.has(type)) return 'thematic';
  return 'unverified';
}

/** İlişki tipinin kullanıcıya görünen Türkçe etiketi. */
export function labelFor(type: string): string {
  switch (type) {
    case 'related':
      return 'İlgili Kavramlar';
    case 'antonym':
      return 'Zıt Anlamlılar';
    case 'thematic_group':
      return 'Tema Grubu';
    case 'part_of':
      return 'Parça-Bütün';
    case 'is_a':
      return 'Tür / Alt Tür';
    case 'same_concept_group':
      return 'Doğrulanmamış (eski tür)';
    case 'dialect_variant':
      return 'Lehçe Varyantı';
    default:
      return type;
  }
}

/** İlişki tipinin rozet renk sınıfı. */
export function badgeClassFor(type: string): string {
  switch (type) {
    case 'related':
      return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'antonym':
      return 'bg-red-100 text-red-700 border-red-200';
    case 'thematic_group':
      return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'part_of':
      return 'bg-purple-100 text-purple-700 border-purple-200';
    case 'is_a':
      return 'bg-indigo-100 text-indigo-700 border-indigo-200';
    case 'same_concept_group':
      return 'bg-gray-100 text-gray-500 border-gray-200';
    case 'dialect_variant':
      return 'bg-sky-100 text-sky-700 border-sky-200';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200';
  }
}

export interface BucketedRelations<T> {
  semantic: T[];
  thematic: T[];
  unverified: T[];
}

/** İlişki listesini üç bölüme ayırır (sıra korunur). */
export function groupRelations<T extends { type: string }>(items: readonly T[]): BucketedRelations<T> {
  const sonuc: BucketedRelations<T> = { semantic: [], thematic: [], unverified: [] };
  for (const item of items) {
    sonuc[bucketFor(item.type)].push(item);
  }
  return sonuc;
}
