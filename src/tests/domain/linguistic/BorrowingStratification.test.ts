import { describe, expect, it } from 'vitest';
import type { EtymologyType, IntegrationPeriod } from '@/domain/grammar';
import { getEtymologyMeta, normalizeEtymologyCategory } from '@/components/dictionary/EtymologyFilter';

describe('ADR-GOV-017: Borrowing Stratification & Etymology Normalization', () => {
  it('normalizes EditForm etymology options to canonical dictionary filter categories', () => {
    const nativeTypes: EtymologyType[] = ['native', 'derived', 'compound'];
    for (const t of nativeTypes) {
      expect(normalizeEtymologyCategory(t)).toBe('native');
      expect(getEtymologyMeta(t)?.label).toBe('Öz Çerkesce');
    }

    expect(normalizeEtymologyCategory('borrowed')).toBe('borrowed');
    expect(getEtymologyMeta('borrowed')?.label).toBe('Tarihsel Ödünç');

    const modernLoanTypes: EtymologyType[] = ['loanword', 'loan_compound'];
    for (const t of modernLoanTypes) {
      expect(normalizeEtymologyCategory(t)).toBe('loanword');
      expect(getEtymologyMeta(t)?.label).toBe('Alıntı');
    }

    expect(normalizeEtymologyCategory('unknown')).toBeNull();
    expect(normalizeEtymologyCategory(null)).toBeNull();
  });

  it('exposes the ADR-GOV-017 IntegrationPeriod union values', () => {
    const periods: IntegrationPeriod[] = ['pre_diaspora', 'post_diaspora_regional', 'uncertain'];
    expect(periods).toHaveLength(3);
  });
});
