import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const LING_DIR = path.join(process.cwd(), 'public', 'data', 'linguistic');

function readJson<T>(fileName: string): T {
  const raw = fs.readFileSync(path.join(LING_DIR, fileName), 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw) as T;
}

describe('TASK-TARGETED-SEMANTIC-CURATION-040 — Sekiz Hedefli Semantik Düzeltme', () => {
  const lexemes = readJson<Array<Record<string, any>>>('lexemes.json');
  const byId = new Map(lexemes.map((l) => [String(l.id), l]));

  it('1) L-SHCHYTYGH ve L-SHCHYLHYGH geçmiş zamanlı fiil ve temiz Rusça olarak hizalanır', () => {
    const s1 = byId.get('L-SHCHYTYGH');
    expect(s1?.pos).toBe('verb');
    expect(s1?.partOfSpeech).toBe('verb');
    expect(s1?.ru).toBe('стоял');
    expect(s1?.translations?.ru).toBe('стоял');
    expect(s1?.senses?.[0]?.ru).toBe('стоял');
    expect(s1?.conceptId).toBe('STAND');

    const s2 = byId.get('L-SHCHYLHYGH');
    expect(s2?.pos).toBe('verb');
    expect(s2?.partOfSpeech).toBe('verb');
    expect(s2?.ru).toBe('лежал');
    expect(s2?.translations?.ru).toBe('лежал');
    expect(s2?.senses?.[0]?.ru).toBe('лежал');
    expect(s2?.conceptId).toBe('LIE_DOWN');
  });

  it('2) L-VERIFIED-00516, L-RAZE ve L-FEKUELAY POS/anlam düzeltmeleri korunur', () => {
    const v516 = byId.get('L-VERIFIED-00516');
    expect(v516?.pos).toBe('adj');
    expect(v516?.partOfSpeech).toBe('adj');
    expect(v516?.ru).toBe('разобран, выяснен');
    expect(v516?.senses?.[0]?.tr).toBe('açık, ayan, çözümlenmiş');
    expect(v516?.senses?.[0]?.en).toBe('clear, evident, analyzed');

    const raze = byId.get('L-RAZE');
    expect(raze?.pos).toBe('adj');
    expect(raze?.partOfSpeech).toBe('adj');
    expect(raze?.conceptId).toBe('CONTENT');
    expect(raze?.form).toBe('разэ');

    const fek = byId.get('L-FEKUELAY');
    expect(fek?.pos).toBe('adj');
    expect(fek?.partOfSpeech).toBe('adj');
    expect(fek?.ru).toBe('мастер, умелый');
    expect(fek?.translations?.ru).toBe('мастер, умелый');
    expect(fek?.tr).toContain('usta');
    expect(fek?.tr).toContain('becerikli');
  });

  it('3) L-VERIFIED-01365 (ORGANIZE), L-YAPON (JAPANESE) ve L-AUTO-01378 (CONTROVERSIAL) temizlenir', () => {
    const v1365 = byId.get('L-VERIFIED-01365');
    expect(v1365?.conceptId).toBe('ORGANIZE');
    expect(v1365?.pos).toBe('adj');
    expect(v1365?.en).toBe('organized');
    expect(v1365?.ru).toBe('организован');
    expect(String(v1365?.en)).not.toMatch(/plant sap/i);

    const yap = byId.get('L-YAPON');
    expect(yap?.conceptId).toBe('JAPANESE');
    expect(yap?.tr).toBe('Japon');
    expect(yap?.meaning).toBe('Japon');
    expect(yap?.translations?.tr).toBe('Japon');
    expect(yap?.senses?.[0]?.tr).toBe('Japon');

    const a1378 = byId.get('L-AUTO-01378');
    expect(a1378?.conceptId).toBe('CONTROVERSIAL');
    expect(a1378?.tr).toBe('tartışmalı, çekişmeli');
    expect(a1378?.ru).toBe('спорный');
    expect(a1378?.en).toBe('controversial');
    expect(a1378?.ar).toBeUndefined();
    expect(a1378?.translations?.ar).toBeUndefined();
    expect(a1378?.status).toBe('SYNTHETIC');
    expect(a1378?.isExempt).toBe(true);
    expect(a1378?.pos).toBe('phrase');
  });
});
