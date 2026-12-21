import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import {
  countIndependentSourceFamilies,
  resolveLexemeSources,
} from '@/lib/normalizers/lexemeProvenanceResolver';
import { GET as searchGet } from '../../app/api/search/route';

describe('TASK-096 — L-ADY-M75-342 (пщэрыхьакӀо) SQUIRE -> COOK reclassification', () => {
  const lingDir = path.join(process.cwd(), 'public', 'data', 'linguistic');
  const lexemes = JSON.parse(
    fs.readFileSync(path.join(lingDir, 'lexemes.json'), 'utf-8'),
  ) as Array<Record<string, any>>;
  const byId = new Map(lexemes.map((m) => [m.id, m]));
  const conceptsRaw = JSON.parse(
    fs.readFileSync(path.join(lingDir, 'concepts.json'), 'utf-8'),
  ) as Array<Record<string, any>>;
  const activeConcepts = new Set(
    conceptsRaw.filter((c) => c.status !== 'DEPRECATED').map((c) => c.id),
  );
  const roots = JSON.parse(
    fs.readFileSync(path.join(lingDir, 'roots.json'), 'utf-8'),
  ) as Array<Record<string, any>>;
  const wordFamilies = JSON.parse(
    fs.readFileSync(path.join(lingDir, 'word_families.json'), 'utf-8'),
  ) as Array<Record<string, any>>;
  const morphemes = JSON.parse(
    fs.readFileSync(path.join(lingDir, 'morphemes.json'), 'utf-8'),
  ) as Array<Record<string, any>>;

  it('1) canonical totals and ADR-GOV-018 caches remain unchanged', () => {
    expect(lexemes.length).toBe(47675);
    expect(lexemes.filter((m) => m.dialect === 'ADY').length).toBe(8257);
    expect(lexemes.filter((m) => m.dialect === 'KBD').length).toBe(33186);
    expect(lexemes.filter((m) => m.dialect === 'COMMON').length).toBe(6232);
    expect(activeConcepts.size).toBe(17942);
    expect(roots.length).toBe(4674);
    expect(wordFamilies.length).toBe(7952);
    expect(morphemes.length).toBe(373);
  });

  it('2) L-ADY-M75-342 has exact COOK mapping, en="cook, chef", no kabardian variant, and preserved fields', () => {
    const m = byId.get('L-ADY-M75-342');
    expect(m).toBeDefined();
    expect(m?.form).toBe('пщэрыхьакӀо');
    expect(m?.dialect).toBe('ADY');
    expect(m?.pos).toBe('noun');
    expect(m?.partOfSpeech).toBe('noun');
    expect(m?.ipa).toBe('/pɕɐrəħaːtʃʼwa/');
    expect(m?.ipaSource).toBe('alphabet-ady-016');

    expect(m?.concept).toBe('COOK');
    expect(m?.conceptId).toBe('COOK');
    expect(m?.senses).toHaveLength(1);
    expect(m?.senses[0].conceptId).toBe('COOK');
    expect(m?.senses[0].conceptIds).toEqual(['COOK']);

    expect(m?.en).toBe('cook, chef');
    expect(m?.translations?.en).toBe('cook, chef');
    expect(m?.senses[0].en).toBe('cook, chef');

    expect(m?.tr).toBe('aşçı');
    expect(m?.meaning).toBe('aşçı');
    expect(m?.ru).toBe('повар');
    expect(m?.translations?.tr).toBe('aşçı');
    expect(m?.translations?.ru).toBe('повар');
    expect(m?.senses[0].tr).toBe('aşçı');
    expect(m?.senses[0].ru).toBe('повар');

    expect(m?.dialectVariants).toEqual({ adyghe: 'пщэрыхьакӀо' });
    expect(m?.dialectVariants?.kabardian).toBeUndefined();

    expect(m?.sources).toEqual([
      'AIG (2006)',
      'Enstitüsü (2011)',
      'Şıgaje (1960)',
      'Shagash (2020)',
    ]);
    expect(countIndependentSourceFamilies(resolveLexemeSources(m?.sources))).toBe(3);

    expect(m?.rootId).toBeUndefined();
    expect(m?.wordFamilyId).toBeUndefined();
  });

  it('3) SQUIRE retains its other 2 members without L-ADY-M75-342; COOK includes L-ADY-M75-342', () => {
    const squireIds = lexemes.filter((m) => m.conceptId === 'SQUIRE').map((m) => m.id).sort();
    expect(squireIds).toEqual(['L-KBD-05088', 'L-VERIFIED-00798']);
    expect(squireIds).not.toContain('L-ADY-M75-342');

    const cookIds = lexemes.filter((m) => m.conceptId === 'COOK').map((m) => m.id);
    expect(cookIds).toContain('L-ADY-M75-342');
  });

  it('4) /api/search?q=пщэрыхьакӀо returns L-ADY-M75-342 mapped to COOK', async () => {
    const req = new NextRequest(
      `http://localhost:3000/api/search?q=${encodeURIComponent('пщэрыхьакӀо')}`,
    );
    const res = await searchGet(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as Record<string, any>;
    const results = (body.results ?? body.items ?? body.data ?? []) as Array<Record<string, any>>;
    const hit = results.find((r) => r.id === 'L-ADY-M75-342');
    expect(hit).toBeDefined();
    expect(hit?.conceptId ?? hit?.concept).toBe('COOK');
  });
});
