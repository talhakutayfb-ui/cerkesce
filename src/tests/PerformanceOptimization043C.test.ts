import { performance } from 'node:perf_hooks';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import KavramlarPage from '../../app/kavramlar/page';
import { GET as searchGet } from '../../app/api/search/route';
import {
  getCanonicalLexemeById,
  getCanonicalLexemes,
} from '@/lib/linguistic/canonicalLexemesCache';
import {
  scoreConceptSearchMatch,
  type ConceptTranslationGroup,
} from '@/lib/concept/kavramlarModel';

describe('TASK-ARCHITECTURAL-EXECUTION-043C — Shared Canonical Cache & SSR Payload Optimization', () => {
  it('1) getCanonicalLexemes returns identical cached reference and O(1) ID lookup runs in < 5ms', () => {
    const first = getCanonicalLexemes();
    const second = getCanonicalLexemes();
    expect(second).toBe(first);
    expect(first.length).toBeGreaterThanOrEqual(42429);

    // Warm lookup
    const t0 = performance.now();
    const hit = getCanonicalLexemeById('L-SH1Y');
    const ady = getCanonicalLexemeById('L-ADY-CHETY');
    const elapsed = performance.now() - t0;

    expect(hit?.form).toBe('щӀы');
    expect(ady?.form).toBe('чэты');
    expect(elapsed).toBeLessThan(150);

    const t1 = performance.now();
    expect(getCanonicalLexemeById('L-ADY-CH1Y')?.conceptId).toBe('EARTH');
    expect(performance.now() - t1).toBeLessThan(5);
  });

  it('2) warm /api/search queries complete in < 100ms each', async () => {
    // Prime cache once
    await searchGet(new NextRequest('http://localhost:3000/api/search?q=toprak&limit=10'));

    for (const q of ['toprak', 'earth', 'земля', 'tavuk']) {
      const t0 = performance.now();
      const res = await searchGet(
        new NextRequest(`http://localhost:3000/api/search?q=${encodeURIComponent(q)}&limit=10`),
      );
      const body = await res.json();
      const elapsed = performance.now() - t0;
      expect(res.status).toBe(200);
      expect(body.success).toBe(true);
      expect(elapsed).toBeLessThan(100);
    }
  }, 30000);

  it('3) KavramlarPage warm render < 20ms, props JSON < 28 MB, and lazy searchBlob matching still works', () => {
    const el1: any = KavramlarPage();
    const t0 = performance.now();
    const el2: any = KavramlarPage();
    const warmMs = performance.now() - t0;

    const props = el1.props.children.props as { groups: ConceptTranslationGroup[] };
    expect(el2.props.children.props.groups).toBe(props.groups);
    expect(warmMs).toBeLessThan(20);

    const propsJsonBytes = Buffer.byteLength(JSON.stringify(props), 'utf8');
    const propsJsonMB = propsJsonBytes / 1048576;
    expect(propsJsonMB).toBeLessThan(28);
    expect(props.groups.every((g) => g.searchBlob === undefined)).toBe(true);

    const earth = props.groups.find((g) => g.conceptId === 'EARTH');
    const chicken = props.groups.find((g) => g.conceptId === 'CHICKEN');
    expect(earth).toBeDefined();
    expect(chicken).toBeDefined();
    expect(scoreConceptSearchMatch(earth!, 'earth')).toBeGreaterThan(0);
    expect(scoreConceptSearchMatch(earth!, 'toprak')).toBeGreaterThan(0);
    expect(scoreConceptSearchMatch(earth!, 'земля')).toBeGreaterThan(0);
    expect(scoreConceptSearchMatch(chicken!, 'tavuk')).toBeGreaterThan(0);
    expect(scoreConceptSearchMatch(chicken!, 'чэты')).toBeGreaterThan(0);
  });
});
