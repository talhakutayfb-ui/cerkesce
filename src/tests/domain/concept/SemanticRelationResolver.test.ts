import { describe, it, expect } from 'vitest';
import {
  resolveCanonicalConceptId,
  resolveSemanticRelations,
} from '@/domain/concept/SemanticRelationResolver';

const aliases = { ALIAS_A: 'CANON_A' };
const isValid = (id: string) => ['CANON_A', 'CANON_B', 'CANON_C'].includes(id);

const records = [
  { id: 'r1', source: 'CANON_A', target: 'CANON_B', type: 'related', confidence: 0.9 },
  { id: 'r2', source: 'CANON_A', target: 'CANON_C', type: 'antonym' },
  { id: 'r3', source: 'CANON_A', target: 'ALIAS_A', type: 'related' }, // self-link (alias sonrasi CANON_A)
  { id: 'r4', source: 'CANON_A', target: 'CANON_B', type: 'related' }, // mukerrer
  { id: 'r5', source: 'CANON_A', target: 'CANON_C', type: 'compound' }, // gecersiz tip
  { id: 'r6', source: 'CANON_A', target: 'UNKNOWN', type: 'related' }, // gecersiz hedef
];

describe('resolveCanonicalConceptId', () => {
  it('aliasi cozer', () => {
    expect(resolveCanonicalConceptId('ALIAS_A', aliases)).toBe('CANON_A');
  });
  it('bilinmeyen id degismez', () => {
    expect(resolveCanonicalConceptId('CANON_B', aliases)).toBe('CANON_B');
  });
  it('dongulu aliasda donguye girmez', () => {
    const loop = { X: 'Y', Y: 'X' };
    expect(['X', 'Y']).toContain(resolveCanonicalConceptId('X', loop));
  });
});

describe('resolveSemanticRelations', () => {
  it('alias ile girilen currentConceptId icin kenar bulur', () => {
    const out = resolveSemanticRelations('ALIAS_A', records, aliases, isValid);
    expect(out.length).toBeGreaterThan(0);
    expect(out.every((r) => r.conceptId !== 'ALIAS_A')).toBe(true);
  });

  it('self-link, mukerrer, gecersiz tip ve gecersiz hedefi reddeder', () => {
    const out = resolveSemanticRelations('CANON_A', records, aliases, isValid);
    const keys = out.map((r) => `${r.type}::${r.conceptId}`);
    expect(keys.filter((k) => k === 'related::CANON_B').length).toBe(1);
    expect(out.every((r) => r.type !== 'compound')).toBe(true);
    expect(out.every((r) => r.conceptId !== 'UNKNOWN')).toBe(true);
    expect(out.every((r) => r.conceptId !== 'CANON_A')).toBe(true);
  });

  it('provenance alanlarini tasir', () => {
    const out = resolveSemanticRelations('CANON_A', records, aliases, isValid);
    const r1 = out.find((r) => r.conceptId === 'CANON_B' && r.type === 'related');
    expect(r1?.relationId).toBe('r1');
    expect(r1?.confidence).toBe(0.9);
  });
});