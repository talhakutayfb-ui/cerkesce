import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { GET as searchGet } from '../../app/api/search/route';
import { formatIpaProvenance } from '@/lib/normalizers/lexemeProvenanceResolver';

describe('TASK-061 — Kesin Semantik Hatalar ve IPA Onarımı', () => {
  const lingDir = path.join(process.cwd(), 'public', 'data', 'linguistic');
  const lexemes = JSON.parse(fs.readFileSync(path.join(lingDir, 'lexemes.json'), 'utf-8')) as Array<Record<string, any>>;
  const concepts = JSON.parse(fs.readFileSync(path.join(lingDir, 'concepts.json'), 'utf-8')) as Array<Record<string, any>>;
  const byId = new Map(lexemes.map((l) => [String(l.id), l]));

  it('1) L-PSALEPYCHYGUE and SYLLABLE Russian "рука" leak is fixed to "слог" / "syllable"', () => {
    const ps = byId.get('L-PSALEPYCHYGUE');
    expect(ps).toBeDefined();
    expect(ps!.ru).toBe('слог');
    expect(ps!.translations.ru).toBe('слог');
    expect(ps!.senses[0].ru).toBe('слог');

    const syl = concepts.find((c) => c.id === 'SYLLABLE');
    expect(syl).toBeDefined();
    expect(syl!.ru).toBe('слог');
    expect(syl!.en).toBe('syllable');
    expect(syl!.ar).toBe('مقطع لفظي');
  });

  it('2) /api/search?q=рука no longer returns SYLLABLE as a bogus concept match', async () => {
    const res = await searchGet(new NextRequest(`http://localhost/api/search?q=${encodeURIComponent('рука')}&mode=baslayan&limit=20`));
    const body = await res.json();
    expect(body.success).toBe(true);
    expect((body.conceptMatches as Array<any>).some((m) => m.conceptId === 'SYLLABLE')).toBe(false);
  }, 30000);

  it('3) L-RAZE wrong-word IPA (/ɐ\'zɐn/) is replaced with explicitly rule-based alphabet-ady-016 IPA', () => {
    const raze = byId.get('L-RAZE');
    expect(raze).toBeDefined();
    expect(raze!.ipa).toBe('/raːzɐ/');
    expect(raze!.ipaSource).toBe('alphabet-ady-016');
    expect(formatIpaProvenance(raze!.ipaSource)?.isRuleBased).toBe(true);
    expect(raze!.pos).toBe('adj');
    expect(raze!.conceptId).toBe('CONTENT');
  });

  it('4) L-AUTO-00295 (елъэгэкӀы) stays verified verb (attested ЛъымыӀ. in ThreeVolumes)', () => {
    const a295 = byId.get('L-AUTO-00295');
    expect(a295).toBeDefined();
    expect(a295!.pos).toBe('verb');
    expect(a295!.partOfSpeech).toBe('verb');
    expect(a295!.conceptId).toBe('HIGH');
  });
});
