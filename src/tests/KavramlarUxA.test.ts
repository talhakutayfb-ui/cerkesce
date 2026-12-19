import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import KavramlarPage from '../../app/kavramlar/page';
import {
  compareConceptsByRichest,
  computeUniqueLexemeCount,
  isSkewedOrBroadGroup,
  projectConceptGroupByOrigin,
  type ConceptTranslationGroup,
} from '@/lib/concept/kavramlarModel';

function getProjectedGroups(): ConceptTranslationGroup[] {
  const pageElement = KavramlarPage();
  const explorerProps = pageElement.props.children.props as {
    groups: ConceptTranslationGroup[];
  };
  return explorerProps.groups;
}

function splitTopLevelTokens(raw: string): string[] {
  return raw
    .split(/[,;](?![^()]*\))/)
    .map((s) => s.trim().toLocaleLowerCase('tr'))
    .filter(Boolean);
}

describe('TASK-KAVRAMLAR-UX-CORRECTION-027 — UX-A Regresyon Testleri', () => {
  const allGroups = getProjectedGroups();
  const byConcept = new Map(allGroups.map((g) => [g.conceptId, g]));

  it('UX-A #2 — WATER başlığı bileşiklerden önce çekirdek псы sözcüğünü gösterir', () => {
    const water = byConcept.get('WATER');
    expect(water).toBeDefined();
    expect(water!.titleCircassian.split(' • ')[0]).toBe('псы');
  });

  it('UX-A #1 — Hedef kavramların titleTr alanında yinelenen Türkçe token bulunmaz', () => {
    for (const cid of ['POOR', 'CROOKED', 'SELF', 'FRIEND', 'SCOLD', 'SHOUT', 'BACK']) {
      const group = byConcept.get(cid);
      expect(group, `${cid} bulunmalı`).toBeDefined();
      const tokens = splitTopLevelTokens(group!.titleTr);
      expect(new Set(tokens).size, `${cid} titleTr tekrar içeriyor: ${group!.titleTr}`).toBe(tokens.length);
    }
  });

  it('UX-A #3 — WELL ve BACK (COMMON dahil) dengesiz sayılmaz; SHOUT dengesiz kalıp ilk 100 dışında yer alır', () => {
    const well = byConcept.get('WELL');
    const back = byConcept.get('BACK');
    const shout = byConcept.get('SHOUT');
    expect(well).toBeDefined();
    expect(back).toBeDefined();
    expect(shout).toBeDefined();

    expect(isSkewedOrBroadGroup(well!)).toBe(false);
    expect(isSkewedOrBroadGroup(back!)).toBe(false);
    expect(isSkewedOrBroadGroup(shout!)).toBe(true);

    const nativeRanked = allGroups
      .map((g) => projectConceptGroupByOrigin(g, 'native'))
      .filter((g): g is ConceptTranslationGroup => g !== null)
      .sort(compareConceptsByRichest);
    const shoutRank = nativeRanked.findIndex((g) => g.conceptId === 'SHOUT') + 1;
    expect(shoutRank).toBeGreaterThan(100);
  });

  it('COMMON tekil sayım ve hasBothDialects sözleşmeleri korunur', () => {
    for (const cid of ['OTHER', 'BOIL', 'WELL', 'BACK', 'SHOUT']) {
      const group = byConcept.get(cid);
      expect(group).toBeDefined();
      const expectedUnique = computeUniqueLexemeCount(
        group!.adyLexemes,
        group!.kbdLexemes,
        group!.commonLexemes,
      );
      expect(group!.uniqueLexemeCount).toBe(expectedUnique);
    }
  });

  it('UX-A #5 & #6 — UnifiedHeader ve KavramlarExplorer dar ekran ve uzun kelime sarmalama sınıflarını taşır', () => {
    const headerSrc = fs.readFileSync(
      path.join(process.cwd(), 'src/components/layout/UnifiedHeader.tsx'),
      'utf8',
    );
    const explorerSrc = fs.readFileSync(
      path.join(process.cwd(), 'src/components/dictionary/KavramlarExplorer.tsx'),
      'utf8',
    );

    expect(headerSrc).toContain('flex flex-wrap items-center justify-end gap-0.5 sm:gap-1 max-w-full min-w-0');
    expect(headerSrc).toContain('px-1.5 sm:px-2 py-1');

    expect(explorerSrc).toContain('flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3');
    expect(explorerSrc).toContain('min-w-0 max-w-full [overflow-wrap:anywhere] hyphens-none');
    expect(explorerSrc).toContain('inline-flex max-w-full min-w-0 flex-wrap');
  });
});
