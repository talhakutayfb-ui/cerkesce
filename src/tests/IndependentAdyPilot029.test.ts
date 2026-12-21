import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import KavramlarPage from '../../app/kavramlar/page';
import { GET as searchGet } from '../../app/api/search/route';
import type { ConceptTranslationGroup } from '@/lib/concept/kavramlarModel';
import { buildLexemeIndex, normKey } from '@/lib/lexemeIndex';

const LING_DIR = path.join(process.cwd(), 'public', 'data', 'linguistic');

function readJson<T>(fileName: string): T {
  const raw = fs.readFileSync(path.join(LING_DIR, fileName), 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw) as T;
}

function getProjectedGroups(): Map<string, ConceptTranslationGroup> {
  const pageElement = KavramlarPage();
  const explorerProps = pageElement.props.children.props as {
    groups: ConceptTranslationGroup[];
  };
  return new Map(explorerProps.groups.map((g) => [g.conceptId, g]));
}

const PILOT_029_ITEMS: Array<{
  id: string;
  form: string;
  pos: string;
  conceptId: string;
  kbdId: string;
  etymologyType: string;
}> = [
  { id: 'L-ADY-SH1UC1E', form: 'шӀуцӀэ', pos: 'adj', conceptId: 'BLACK', kbdId: 'L-COLOR-BLACK', etymologyType: 'native' },
  { id: 'L-ADY-NAHYSH1U', form: 'нахьышӀу', pos: 'adj', conceptId: 'BETTER', kbdId: 'L-WIKT-KBD-29217', etymologyType: 'native' },
  { id: 'L-ADY-PKHASH1E', form: 'пхъашӀэ', pos: 'noun', conceptId: 'CARPENTER', kbdId: 'L-PKHASHCH-E', etymologyType: 'native' },
  { id: 'L-ADY-PK1ESHWEKHU', form: 'пкӀэшъэхъу', pos: 'noun', conceptId: 'CATERPILLAR', kbdId: 'L-PK-ESHCHEKHU', etymologyType: 'native' },
  { id: 'L-ADY-PKHEMBAY', form: 'пхъэмбай', pos: 'noun', conceptId: 'COFFIN', kbdId: 'L-KBD-03938', etymologyType: 'native' },
  { id: 'L-ADY-NATRYFYSHWH', form: 'натрыфышъхь', pos: 'noun', conceptId: 'CORNCOB', kbdId: 'L-WIKT-KBD-29881', etymologyType: 'native' },
  { id: 'L-ADY-ZHEK1EUPS', form: 'жэкӀэупс', pos: 'noun', conceptId: 'BARBER', kbdId: 'L-ZHAK-EUPS', etymologyType: 'native' },
  { id: 'L-ADY-KULHEMYDZ', form: 'кулъэмыдж', pos: 'noun', conceptId: 'AXLE', kbdId: 'L-VERIFIED-00749', etymologyType: 'native' },
  { id: 'L-ADY-PKHEK1', form: 'пхэкӀ', pos: 'noun', conceptId: 'BUTTOCKS', kbdId: 'L-KBD-03960', etymologyType: 'native' },
  { id: 'L-ADY-ZEFESH1YN', form: 'зэфэшӀын', pos: 'verb', conceptId: 'CLOSE', kbdId: 'L-WIKT-KBD-34874', etymologyType: 'native' },
  { id: 'L-ADY-SHWUGHON', form: 'шъугъон', pos: 'verb', conceptId: 'ENVY', kbdId: 'L-KBD-04624', etymologyType: 'native' },
  { id: 'L-ADY-UPK1E', form: 'упкӀэ', pos: 'noun', conceptId: 'FELT', kbdId: 'L-UPSHCH-E', etymologyType: 'native' },
  { id: 'L-ADY-SHWOGHETEDZH', form: 'шъогъэтэдж', pos: 'noun', conceptId: 'FURRIER', kbdId: 'L-FEGHETEDZH', etymologyType: 'native' },
  { id: 'L-ADY-PKHOTEN', form: 'пхъотэн', pos: 'verb', conceptId: 'GRAB', kbdId: 'L-KBD-03926', etymologyType: 'native' },
  { id: 'L-ADY-ASLHEN', form: 'аслъан', pos: 'noun', conceptId: 'LION', kbdId: 'L-ASLHEN', etymologyType: 'borrowed' },
  { id: 'L-ADY-KE1OTEN', form: 'къэӀотэн', pos: 'verb', conceptId: 'TELL', kbdId: 'L-WIKT-KBD-32050', etymologyType: 'native' },
  { id: 'L-ADY-BZAKO', form: 'бзако', pos: 'adj', conceptId: 'MUTE', kbdId: 'L-BZAGUE', etymologyType: 'native' },
  { id: 'L-ADY-THARKO', form: 'тхьаркъо', pos: 'noun', conceptId: 'PIGEON', kbdId: 'L-THERYKUEE', etymologyType: 'native' },
  { id: 'L-ADY-DZHEGOGHU', form: 'джэгогъу', pos: 'noun', conceptId: 'PLAYMATE', kbdId: 'L-KBD-00907', etymologyType: 'native' },
  { id: 'L-ADY-HEZHWU', form: 'хьэжъу', pos: 'noun', conceptId: 'PUPPY', kbdId: 'L-HEV', etymologyType: 'native' },
  { id: 'L-ADY-KESHXYN', form: 'къещхын', pos: 'verb', conceptId: 'RAIN', kbdId: 'L-KEESHXYN', etymologyType: 'native' },
  { id: 'L-ADY-KHUNK1EN', form: 'хъункӀэн', pos: 'verb', conceptId: 'ROB', kbdId: 'L-KHUNSHCH-EN', etymologyType: 'native' },
  { id: 'L-ADY-GHECHANYN', form: 'гъэчанын', pos: 'verb', conceptId: 'SHARPEN', kbdId: 'L-GHEZHANYN', etymologyType: 'native' },
  { id: 'L-ADY-SH1OBZYN', form: 'шӀобзын', pos: 'verb', conceptId: 'SLAUGHTER', kbdId: 'L-WIKT-KBD-28656', etymologyType: 'native' },
  { id: 'L-ADY-MESH1OKU', form: 'мэшӀоку', pos: 'noun', conceptId: 'TRAIN_RAIL', kbdId: 'L-MAF1EGU', etymologyType: 'native' },
];

describe('TASK-INDEPENDENT-ADY-LEXEME-PILOT-029 — İkinci Pilot (25 Bağımsız ADY Lexeme)', () => {
  const lexemes = readJson<Array<Record<string, any>>>('lexemes.json');
  const roots = readJson<Array<Record<string, any>>>('roots.json');
  const families = readJson<Array<Record<string, any>>>('families.json');
  const wordFamilies = readJson<Array<Record<string, any>>>('word_families.json');
  const conceptsRaw = readJson<any>('concepts.json');
  const conceptsList: Array<Record<string, any>> = Array.isArray(conceptsRaw)
    ? conceptsRaw
    : conceptsRaw.concepts ?? Object.values(conceptsRaw);
  const activeConcepts = conceptsList.filter(
    (c) => c && (c.status === undefined || c.status === 'active'),
  );
  const activeConceptIds = new Set(activeConcepts.map((c) => String(c.id || c.conceptId)));

  const byId = new Map(lexemes.map((l) => [String(l.id), l]));
  const groupsByConcept = getProjectedGroups();

  it('1) kanonik sayılar hedef değerlerle birebir eşleşir', () => {
    expect(lexemes).toHaveLength(47677);
    expect(lexemes.filter((l) => l.dialect === 'ADY')).toHaveLength(8258);
    expect(lexemes.filter((l) => l.dialect === 'KBD')).toHaveLength(33185);
    expect(lexemes.filter((l) => l.dialect === 'COMMON')).toHaveLength(6234);
    expect(roots).toHaveLength(4674);
    expect(families).toHaveLength(7952);
    expect(wordFamilies).toHaveLength(7952);
    expect(activeConcepts).toHaveLength(17966);
  });

  it('2) 25 yeni ADY kaydının şeması, kaynakları ve kanıtsız kök/aile yasağı korunur', () => {
    for (const item of PILOT_029_ITEMS) {
      const lx = byId.get(item.id);
      expect(lx).toBeDefined();
      expect(lx?.form).toBe(item.form);
      expect(lx?.dialect).toBe('ADY');
      expect(lx?.pos).toBe(item.pos);
      expect(lx?.partOfSpeech).toBe(item.pos);
      expect(lx?.conceptId).toBe(item.conceptId);
      expect(activeConceptIds.has(String(lx?.conceptId))).toBe(true);
      expect(lx?.etymologyType).toBe(item.etymologyType);
      expect(Array.isArray(lx?.senses) && lx.senses.length > 0).toBe(true);
      expect(Array.isArray(lx?.sources) && lx.sources.length >= 2).toBe(true);
      expect(String(lx?.ipa || '').trim().length).toBeGreaterThan(2);
      expect(String(lx?.ipa || '')).not.toMatch(/[А-Яа-яЁёӀӏІі]/);

      expect(lx?.rootId).toBeUndefined();
      expect(lx?.rootIds).toBeUndefined();
      expect(lx?.wordFamilyId).toBeUndefined();
      expect(lx?.root).toBeUndefined();
      expect(lx?.rootForm).toBeUndefined();
      expect(lx?.derivation).toBeUndefined();
    }
    expect(byId.get('L-ADY-ASLHEN')?.donorLanguage).toBe('tur');
  });

  it('3) buildLexemeIndex 25 yeni ADY biçiminin tamamını doğrudan bağımsız kayıtlara çözümler', () => {
    const index = buildLexemeIndex(lexemes as any);
    for (const item of PILOT_029_ITEMS) {
      const hit = index.get(normKey(item.form));
      expect(hit?.id).toBe(item.id);
    }
  });

  it('4) /api/search temsili 5 Pilot-029 sorgusunda bağımsız ADY Lexeme döndürür', async () => {
    const samples: Array<[string, string, string]> = [
      ['шӀуцӀэ', 'L-ADY-SH1UC1E', 'BLACK'],
      ['пхъашӀэ', 'L-ADY-PKHASH1E', 'CARPENTER'],
      ['мэшӀоку', 'L-ADY-MESH1OKU', 'TRAIN_RAIL'],
      ['къещхын', 'L-ADY-KESHXYN', 'RAIN'],
      ['аслъан', 'L-ADY-ASLHEN', 'LION'],
    ];

    for (const [q, expectedId, expectedConcept] of samples) {
      const req = new NextRequest(`http://localhost:3000/api/search?q=${encodeURIComponent(q)}&mode=tam`);
      const res = await searchGet(req);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.success).toBe(true);
      const hit = (body.results as Array<Record<string, any>>).find((r) => r.id === expectedId);
      expect(hit).toBeDefined();
      expect(hit?.dialect).toBe('ADY');
      expect(hit?.conceptId).toBe(expectedConcept);
    }
  }, 30000);

  it('5) /kavramlar projeksiyonunda 25 kavram doğrudan ADY üyeliği, KBD karşılığı ve tekil sayımla görünür', () => {
    for (const item of PILOT_029_ITEMS) {
      const group = groupsByConcept.get(item.conceptId);
      expect(group).toBeDefined();
      expect(group?.hasBothDialects).toBe(true);
      expect(
        group?.adyLexemes.some((l) => l.id === item.id && l.provenance === 'direct'),
      ).toBe(true);
      expect(
        group?.kbdLexemes.some((l) => l.id === item.kbdId && l.provenance === 'direct'),
      ).toBe(true);
      const sumCols = group!.adyLexemes.length + group!.kbdLexemes.length + group!.commonLexemes.length;
      expect(group!.uniqueLexemeCount).toBeLessThanOrEqual(sumCols);
      expect(group!.uniqueLexemeCount).toBeGreaterThan(0);
    }
  });

  it('6) Pilot-028 ve önceki ADY kayıtları eksiksiz korunur', () => {
    for (const [id, conceptId] of [
      ['L-ADY-CH1Y', 'EARTH'],
      ['L-ADY-LHAKO', 'LEG_FOOT'],
      ['L-ADY-GUPSHYSE', 'THOUGHT'],
      ['L-APE-ADY', 'FINGER'],
      ['L-ADY-HUVAJ-001', 'OTHER_SIDE'],
    ] as const) {
      const lx = byId.get(id);
      expect(lx?.dialect).toBe('ADY');
      expect(lx?.conceptId).toBe(conceptId);
    }
  });
});
