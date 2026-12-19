import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { auditDictionariesRegistry } from '@/lib/normalizers/lexemeProvenanceResolver';

describe('TASK-067–070 — Final Closure Regression Tests', () => {
  const lingDir = path.join(process.cwd(), 'public', 'data', 'linguistic');
  const lexemes = JSON.parse(
    fs.readFileSync(path.join(lingDir, 'lexemes.json'), 'utf-8'),
  ) as Array<Record<string, any>>;
  const byId = new Map(lexemes.map((m) => [m.id, m]));
  const conceptsRaw = JSON.parse(
    fs.readFileSync(path.join(lingDir, 'concepts.json'), 'utf-8'),
  ) as Record<string, any> | Array<Record<string, any>>;
  const activeConcepts = new Set<string>(
    Array.isArray(conceptsRaw)
      ? conceptsRaw.filter((c) => c.status !== 'DEPRECATED').map((c) => c.id)
      : Object.entries(conceptsRaw.concepts ?? conceptsRaw)
          .filter(([, c]: [string, any]) => c && typeof c === 'object' && c.status !== 'DEPRECATED')
          .map(([k]) => k),
  );

  it('TASK-067: 7 verified concrete nouns are noun/noun and L-AUTO-00295 remains verb', () => {
    const fixedNounIds = [
      'L-AEROPLAN',
      'L-PCHYPYDZHYN',
      'L-SHEYTAN',
      'L-AUTO-00019',
      'L-KLYON',
      'L-BYSLHYMEN',
      'L-BDZEZHEYKUEELEN',
    ];
    for (const id of fixedNounIds) {
      const m = byId.get(id);
      expect(m, id).toBeDefined();
      expect(m?.pos, `${id}.pos`).toBe('noun');
      expect(m?.partOfSpeech, `${id}.partOfSpeech`).toBe('noun');
    }
    const auto00295 = byId.get('L-AUTO-00295');
    expect(auto00295).toBeDefined();
    expect(auto00295?.pos).toBe('verb');
    expect(auto00295?.partOfSpeech).toBe('verb');
  });

  it('TASK-068: zero fabricated "0000" years and 14 undated dictionaries honestly remain REVIEW', () => {
    const audit = auditDictionariesRegistry();
    expect(audit.reviewCount).toBe(14);
    for (const entry of audit.reviewEntries) {
      expect(entry.missingFields).toContain('year');
    }
    const pubDicts = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'public', 'data', 'dictionaries.json'), 'utf-8'),
    ) as Array<Record<string, any>>;
    for (const d of pubDicts) {
      expect(String(d.year ?? '')).not.toBe('0000');
    }
  });

  it('TASK-069: +10 new ADY lexemes exist with active concepts and KBD/COMMON counts remain untouched', () => {
    const newIds = [
      'L-ADY-NW63-01',
      'L-ADY-NW63-02',
      'L-ADY-NW63-04',
      'L-ADY-NW63-06',
      'L-ADY-NW63-08',
      'L-ADY-NW63-11',
      'L-ADY-NW63-13',
      'L-ADY-NW63-20',
      'L-ADY-NW63-22',
      'L-ADY-NW63-24',
    ];
    for (const id of newIds) {
      const m = byId.get(id);
      expect(m, id).toBeDefined();
      expect(m?.dialect, `${id}.dialect`).toBe('ADY');
      expect(activeConcepts.has(m?.conceptId), `${id}.conceptId ${m?.conceptId}`).toBe(true);
      const srcCount = Array.isArray(m?.sources)
        ? m.sources.length
        : m?.dictionaryEvidence?.sourceCount ?? 0;
      expect(srcCount, `${id} sourceCount`).toBeGreaterThanOrEqual(4);
    }
    expect(lexemes.length).toBe(42967);
    expect(lexemes.filter((m) => m.dialect === 'ADY').length).toBe(3552);
    expect(lexemes.filter((m) => m.dialect === 'KBD').length).toBe(33182);
    expect(lexemes.filter((m) => m.dialect === 'COMMON').length).toBe(6233);
  });

  it('TASK-070: L-EMYBLEZHYN and 3 bare imasd. entries hold verified dictionary Russian glosses', () => {
    const em = byId.get('L-EMYBLEZHYN');
    expect(em?.ru).toBe('{и} къару емыблэжын см. къару; {и} псэ емыблэжын см. псэ');
    expect(em?.translations?.ru).toBe(em?.ru);
    expect(em?.ru).not.toContain('см. см.');

    const byyaun = byId.get('L-BYYAUN');
    expect(byyaun?.ru).toBe('успокоиться, утихомириться');
    expect(byyaun?.translations?.ru).toBe(byyaun?.ru);

    const keechyhan = byId.get('L-KEECHYHAN');
    expect(keechyhan?.ru).toBe('обежать кого-что-л.');
    expect(keechyhan?.translations?.ru).toBe(keechyhan?.ru);

    const ghepshten = byId.get('L-GHEPSHTEN');
    expect(ghepshten?.ru).toBe('кипятить (о молоке)');
    expect(ghepshten?.translations?.ru).toBe(ghepshten?.ru);

    // L-SHCHXEN (KBD) stays honestly in REVIEW because LSD/Qarden lack exact KBD attestation
    expect(byId.get('L-SHCHXEN')?.ru).toBe('имасд.');
  });
});
