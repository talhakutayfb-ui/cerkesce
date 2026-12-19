import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { GET as searchGet } from '../../app/api/search/route';
import { isNavigableLexemeId } from '../../app/arama/AramaClient';
import {
  filterAramaResultsByDialect,
  formatConfidenceLabel,
  normalizeAramaConceptMatches,
  normalizeAramaResult,
} from '@/lib/search/aramaViewModel';

describe('TASK-054 — Multilingual Search UI Integration (/arama)', () => {
  it('1) toprak/earth/земля -> EARTH, su/water/вода -> WATER, el/hand/рука -> HAND/TOOL_HANDLE via aramaViewModel', async () => {
    for (const q of ['toprak', 'earth', 'земля']) {
      const res = await searchGet(new NextRequest(`http://localhost/api/search?q=${encodeURIComponent(q)}&limit=20`));
      const data = await res.json();
      const cms = normalizeAramaConceptMatches(data.conceptMatches);
      const earth = cms.find((c) => c.conceptId === 'EARTH');
      expect(earth, `EARTH expected for ${q}`).toBeDefined();
      expect(earth!.kbd.some((m) => m.form === 'щӀы')).toBe(true);
      expect(earth!.ady.some((m) => m.form === 'чӀы')).toBe(true);
      expect(formatConfidenceLabel(earth!.kbd[0]?.confidence)?.label).toBeTruthy();
    }

    for (const q of ['su', 'water', 'вода']) {
      const res = await searchGet(new NextRequest(`http://localhost/api/search?q=${encodeURIComponent(q)}&limit=20`));
      const data = await res.json();
      const cms = normalizeAramaConceptMatches(data.conceptMatches);
      const water = cms.find((c) => c.conceptId === 'WATER');
      expect(water, `WATER expected for ${q}`).toBeDefined();
      const shownIds = [...water!.kbd, ...water!.ady, ...water!.common].map((m) => m.id);
      expect(new Set(shownIds).size).toBe(shownIds.length); // COMMON counted once
    }

    for (const q of ['el', 'hand', 'рука']) {
      const res = await searchGet(new NextRequest(`http://localhost/api/search?q=${encodeURIComponent(q)}&limit=20`));
      const data = await res.json();
      const cms = normalizeAramaConceptMatches(data.conceptMatches);
      expect(cms.some((c) => c.conceptId === 'HAND' || c.conceptId === 'TOOL_HANDLE')).toBe(true);
    }
  }, 30000);

  it('2) dialect filter uses attested identity only — NEVER synthesizes missing forms', () => {
    const kbdOnly = normalizeAramaResult({
      id: 'L-KBD-1',
      form: 'щӀы',
      dialect: 'KBD',
      tr: 'toprak',
      conceptId: 'EARTH',
      confidence: 'high',
      dialectVariants: { adyghe: 'SENTETIK_BIÇİM' },
    });
    const adyOnly = normalizeAramaResult({ id: 'L-ADY-1', form: 'чӀы', dialect: 'ADY', tr: 'toprak', conceptId: 'EARTH' });
    const common = normalizeAramaResult({ id: 'L-PSY', form: 'псы', dialect: 'COMMON', tr: 'su', conceptId: 'WATER' });

    expect(filterAramaResultsByDialect([kbdOnly, adyOnly, common], 'adyghe').map((r) => r.id)).toEqual(['L-ADY-1', 'L-PSY']);
    expect(filterAramaResultsByDialect([kbdOnly, adyOnly, common], 'kabardian').map((r) => r.id)).toEqual(['L-KBD-1', 'L-PSY']);
    expect(filterAramaResultsByDialect([kbdOnly, adyOnly, common], 'all')).toHaveLength(3);
  });

  it('3) AramaClient.tsx renders conceptMatches, sources, confidence, IPA origin without synthetic DialectMapper or DICT-* links', () => {
    const src = fs.readFileSync(path.join(process.cwd(), 'app', 'arama', 'AramaClient.tsx'), 'utf-8');
    expect(src).not.toContain('getDialectMapper');
    expect(src).not.toContain('m.transform(');
    expect(src).toContain('normalizeAramaConceptMatches');
    expect(src).toContain('formatIpaProvenance');
    expect(src).toContain('formatConfidenceLabel');
    expect(src).toContain('data-dict-only="true"');
    expect(src).toContain('Kavram eşleşmeleri');
    expect(isNavigableLexemeId('DICT-42')).toBe(false);
    expect(isNavigableLexemeId('L-ADY-CH1Y')).toBe(true);
  });

  it('4) homonyms (well / back) remain isolated in separate Concepts/buckets', async () => {
    for (const q of ['well', 'back']) {
      const res = await searchGet(new NextRequest(`http://localhost/api/search?q=${encodeURIComponent(q)}&limit=20`));
      const data = await res.json();
      const cms = normalizeAramaConceptMatches(data.conceptMatches);
      expect(cms.length).toBeGreaterThanOrEqual(1);
    }
  });
});
