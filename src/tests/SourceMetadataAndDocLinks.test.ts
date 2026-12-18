import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DICTIONARY_SOURCES } from '../constants/dictionarySources';

function readJson<T>(relPath: string): T {
  const raw = fs.readFileSync(path.join(process.cwd(), relPath), 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw) as T;
}

function collectMarkdownFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      out.push(full);
    }
  }
  return out;
}

describe('TASK-SOURCE-METADATA-AND-DOC-LINKS-012 — Kaynak Metadata ve Dokümantasyon Bütünlüğü', () => {
  const pubDicts = readJson<Array<Record<string, any>>>('public/data/dictionaries.json');
  const srcDicts = readJson<Array<Record<string, any>>>('src/data/dictionaries.json');

  it('1) dictionaries.json dosyalarında bölünmüş/dengesiz parantezli shortLabel kalmamıştır', () => {
    for (const [label, list] of [
      ['public/data/dictionaries.json', pubDicts],
      ['src/data/dictionaries.json', srcDicts],
    ] as const) {
      for (const entry of list) {
        for (const key of ['shortLabel', 'shortLabelKiril'] as const) {
          const val = entry[key];
          if (typeof val !== 'string' || !val) continue;
          const opens = (val.match(/\(/g) || []).length;
          const closes = (val.match(/\)/g) || []).length;
          expect(opens, `${label} -> ${entry.file}.${key}: ${val}`).toBe(closes);
          expect(val.startsWith('('), `${label} -> ${entry.file}.${key}: ${val}`).toBe(false);
          expect(val.includes(', ('), `${label} -> ${entry.file}.${key}: ${val}`).toBe(false);
        }
      }
    }

    const amjadPub = pubDicts.find((d) => d.file === '17.Kbd-En_Amjad.json');
    expect(amjadPub?.shortLabel).toBe('Amcad Camuha (1997)');
    expect(amjadPub?.shortLabelKiril).toBe('Jaimoukha (1997)');
  });

  it('2) 1.Ady-Ady_AP.json her üç kaynak metadata katmanında Kabardeyce-Rusça (KBD/DOGU) olarak hizalıdır', () => {
    const apPub = pubDicts.find((d) => d.file === '1.Ady-Ady_AP.json');
    const apSrc = srcDicts.find((d) => d.file === '1.Ady-Ady_AP.json');
    const apConst = DICTIONARY_SOURCES.find((d) => d.file === '1.Ady-Ady_AP.json');

    expect(apPub?.dialect).toBe('DOGU');
    expect(apPub?.sourceLanguage).toBe('kbd');
    expect(apPub?.targetLanguage).toBe('ru');
    expect(String(apPub?.note)).toContain('Kabardeyce-Rusça');

    expect(apSrc?.dialect).toBe('DOGU');
    expect(apSrc?.sourceLanguage).toBe('kbd');
    expect(apSrc?.targetLanguage).toBe('ru');
    expect(String(apSrc?.note)).toContain('Kabardeyce-Rusça');

    expect(apConst?.dialect).toBe('KBD');
    expect(apConst?.sourceLanguage).toBe('kbd');
    expect(apConst?.targetLanguage).toBe('ru');
  });

  it('3) docs/ altında quarantine/ hedefini işaret eden kırık file:/// bağlantısı yoktur', () => {
    const docsDir = path.join(process.cwd(), 'docs');
    const mdFiles = collectMarkdownFiles(docsDir);
    const brokenQuarantineLinks: string[] = [];
    const linkRe = /\[[^\]]+\]\((file:\/\/\/[^)]+)\)/g;

    for (const file of mdFiles) {
      const text = fs.readFileSync(file, 'utf8');
      let m: RegExpExecArray | null;
      while ((m = linkRe.exec(text)) !== null) {
        const target = m[1];
        if (!target.includes('/quarantine/')) continue;
        const rawPath = target.replace(/^file:\/\/\//, '').split('#')[0];
        if (!fs.existsSync(rawPath)) {
          brokenQuarantineLinks.push(`${path.relative(process.cwd(), file)} -> ${target}`);
        }
      }
    }

    expect(brokenQuarantineLinks).toEqual([]);
  });
});
