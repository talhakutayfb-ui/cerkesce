import type { PosFilterValue } from '@/types/dictionary';

/**
 * Kanonik partOfSpeech alanını ana sayfa sözcük türü filtresine eşler (istemci-güvenli).
 */
export function normalizePosCategory(pos?: string | null): Exclude<PosFilterValue, 'ALL'> {
  if (!pos) return 'other';
  const norm = pos.trim().toLowerCase().replace(/\.+$/, '');
  if (norm === 'noun' || norm === 'n') return 'noun';
  if (norm === 'verb' || norm === 'v' || norm === 'transitive verb' || norm === 'intransitive verb') {
    return 'verb';
  }
  if (norm === 'adjective' || norm === 'adj' || norm === 'attr') return 'adjective';
  if (norm === 'adverb' || norm === 'adv') return 'adverb';
  return 'other';
}
