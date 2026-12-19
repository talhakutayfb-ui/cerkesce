import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  auditDictionariesRegistry,
  resolveLexemeSources,
} from '@/lib/normalizers/lexemeProvenanceResolver';

describe('TASK-057 — Source Metadata Integrity', () => {
  const pubDicts = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'public', 'data', 'dictionaries.json'), 'utf-8'),
  ) as Array<Record<string, any>>;
  const srcDicts = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'src', 'data', 'dictionaries.json'), 'utf-8'),
  ) as Array<Record<string, any>>;

  it('1) zero fabricated "0000" years or "(0000)" labels remain in either dictionaries.json', () => {
    for (const [name, list] of [
      ['public/data/dictionaries.json', pubDicts],
      ['src/data/dictionaries.json', srcDicts],
    ] as const) {
      for (const entry of list) {
        expect(String(entry.year ?? ''), `${name} ${entry.file} year`).not.toBe('0000');
        expect(String(entry.shortLabel ?? ''), `${name} ${entry.file} shortLabel`).not.toContain('(0000)');
        expect(String(entry.shortLabelKiril ?? ''), `${name} ${entry.file} shortLabelKiril`).not.toContain('(0000)');
      }
    }
  });

  it('2) 8.Ady-Tur_Huvaj.json resolves as COMPLETE with attested year 2007 and shortLabel "Huvaj (2007)"', () => {
    const resolved = resolveLexemeSources(['8.Ady-Tur_Huvaj.json']);
    expect(resolved).toHaveLength(1);
    expect(resolved[0].matched).toBe(true);
    expect(resolved[0].year).toBe('2007');
    expect(resolved[0].metadataStatus).toBe('COMPLETE');

    const entry = pubDicts.find((d) => d.file === '8.Ady-Tur_Huvaj.json');
    expect(entry?.year).toBe('2007');
    expect(entry?.shortLabel).toBe('Huvaj (2007)');
  });

  it('3) remaining 14 un-dated entries stay honestly flagged REVIEW without fabrication', () => {
    const audit = auditDictionariesRegistry();
    expect(audit.reviewCount).toBe(14);
    for (const r of audit.reviewEntries) {
      expect(r.missingFields).toContain('year');
    }
  });
});
