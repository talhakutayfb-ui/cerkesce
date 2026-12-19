import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { GET as searchGet } from '../../app/api/search/route';
import { formatIpaProvenance } from '@/lib/normalizers/lexemeProvenanceResolver';

const ADDED_055: Array<[string, string, string, string]> = [
  ['L-ADY-GHEUTSUN', 'гъэуцун', 'verb', 'BUILD'],
  ['L-ADY-K1EHAN', 'кӀэхьан', 'verb', 'CATCH'],
  ['L-ADY-UBYTYN', 'убытын', 'verb', 'CATCH'],
  ['L-ADY-TEP1ON', 'тепӀон', 'verb', 'COVER'],
  ['L-ADY-TK1OPS', 'ткӀопс', 'noun', 'DROP'],
  ['L-ADY-SHWHE', 'шъхьэ', 'noun', 'HEAD'],
  ['L-ADY-USHWEFYN', 'ушъэфын', 'verb', 'HIDE'],
  ['L-ADY-NAH', 'нахь', 'part', 'MORE'],
  ['L-ADY-ITEQHUHAN', 'итэкъухьан', 'verb', 'SCATTER'],
  ['L-ADY-NEPSY', 'нэпсы', 'noun', 'TEAR'],
  ['L-ADY-PSH1Y', 'пшӀы', 'num', 'TEN'],
  ['L-ADY-GHEZHWON', 'гъэжъон', 'verb', 'BOIL'],
  ['L-ADY-SHWAGHE', 'шъагъэ', 'noun', 'BRAID'],
  ['L-ADY-GHAZHWO', 'гъажъо', 'noun', 'CEREAL'],
  ['L-ADY-KHONEN', 'хъонэн', 'verb', 'CURSE'],
  ['L-ADY-GUKQAU', 'гукъау', 'noun', 'GRIEF'],
  ['L-ADY-CH1YRYK1U', 'чӀырыкӀу', 'noun', 'JERUSALEM_ARTICHOKE'],
  ['L-ADY-GHEUK1OREIN', 'гъэукӀорэин', 'verb', 'KNOCK_DOWN'],
];

describe('TASK-055 — Controlled ADY Expansion (+18 Attested ADY Lexemes)', () => {
  const lingDir = path.join(process.cwd(), 'public', 'data', 'linguistic');
  const lexemes = JSON.parse(fs.readFileSync(path.join(lingDir, 'lexemes.json'), 'utf-8')) as Array<Record<string, any>>;
  const concepts = JSON.parse(fs.readFileSync(path.join(lingDir, 'concepts.json'), 'utf-8')) as Array<Record<string, any>>;
  const activeConcepts = new Set(concepts.filter((c) => c.status === 'active').map((c) => c.id));
  const byId = new Map(lexemes.map((l) => [String(l.id), l]));

  it('1) canonical totals reflect exactly +18 independent ADY lexemes (42457 / 3042)', () => {
    expect(lexemes).toHaveLength(42457);
    expect(lexemes.filter((l) => l.dialect === 'ADY')).toHaveLength(3042);
    expect(lexemes.filter((l) => l.dialect === 'KBD')).toHaveLength(33182);
    expect(lexemes.filter((l) => l.dialect === 'COMMON')).toHaveLength(6233);
    expect(activeConcepts.size).toBe(17992);
  });

  it('2) every added ADY lexeme has active Concept/Sense, >=6 pure sources, explicit rule-based IPA, and ZERO unattested Root/WF', () => {
    const kbdOnly = /(?:кхъ|щӀ|фӀ)/i;
    for (const [id, form, pos, cid] of ADDED_055) {
      const lx = byId.get(id);
      expect(lx, `Missing ${id}`).toBeDefined();
      expect(lx!.form).toBe(form);
      expect(lx!.dialect).toBe('ADY');
      expect(lx!.pos).toBe(pos);
      expect(lx!.partOfSpeech).toBe(pos);
      expect(lx!.conceptId).toBe(cid);
      expect(activeConcepts.has(cid)).toBe(true);
      expect(lx!.senses[0].conceptId).toBe(cid);
      expect(lx!.senses[0].conceptIds).toEqual([cid]);
      expect(kbdOnly.test(lx!.form)).toBe(false);
      expect(lx!.rootId).toBeUndefined();
      expect(lx!.wordFamilyId).toBeUndefined();
      expect(lx!.sources.length).toBeGreaterThanOrEqual(6);
      expect(lx!.ipaSource).toBe('alphabet-ady-016');
      expect(formatIpaProvenance(lx!.ipaSource)?.isRuleBased).toBe(true);
    }
  });

  it('3) representative new ADY lexemes resolve directly via /api/search', async () => {
    for (const [id, form] of ADDED_055.slice(0, 5)) {
      const res = await searchGet(new NextRequest(`http://localhost/api/search?q=${encodeURIComponent(form)}&mode=tam&limit=10`));
      const body = await res.json();
      expect(body.success).toBe(true);
      expect((body.results as Array<any>).some((r) => r.id === id)).toBe(true);
    }
  }, 30000);
});
