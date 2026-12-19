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

const EXPANSION_034_ITEMS: Array<[string, string, string, string, string]> = [
  ['L-ADY-ZYKESH1EZHYN', 'зыкъэшӀэжьын', 'verb', 'WAKE_UP', 'L-ZYKEESHCH-EZHYN'],
  ['L-ADY-PSHWERYLH', 'пшъэрылъ', 'noun', 'DUTY', 'L-PSHCHERYLH'],
  ['L-ADY-GHESH1ON', 'гъэшӀон', 'verb', 'NURTURE', 'L-GHEF-EN'],
  ['L-ADY-ZEON', 'зэон', 'verb', 'WAR_BATTLE', 'L-ZAUEN'],
  ['L-ADY-UTSY', 'уцы', 'noun', 'GRASS', 'L-UDZ'],
  ['L-ADY-ZEGHESH1EN', 'зэгъэшӀэн', 'verb', 'LEARN', 'L-ZEGHESHCH-EN'],
  ['L-ADY-OGHU', 'огъу', 'noun', 'DROUGHT', 'L-UEGHU'],
  ['L-ADY-SHEK1Y', 'шэкӀы', 'noun', 'MATERIAL', 'L-WIKT-KBD-28012'],
  ['L-ADY-SHWEFY', 'шъэфы', 'noun', 'SECRET', 'L-SHCHEXU'],
  ['L-ADY-SHXO1U', 'шхоӀу', 'noun', 'BRIDLE_BIT', 'L-KBD-05041'],
  ['L-ADY-SHCHYKHON', 'щыхъон', 'verb', 'RUB', 'L-WIKT-KBD-33004'],
  ['L-ADY-ADYGABZE', 'адыгабзэ', 'noun', 'ADYGHE_LANGUAGE', 'L-ADYGEBZE'],
  ['L-ADY-GURYGHE1ON', 'гурыгъэӀон', 'verb', 'EXPLAIN', 'L-WIKT-KBD-30945'],
  ['L-ADY-BEK1AY', 'бэкӀай', 'adv', 'EXTREMELY_MUCH', 'L-WIKT-KBD-29124'],
  ['L-ADY-ZEXESH1EN', 'зэхэшӀэн', 'verb', 'SENSE_FEEL', 'L-KBDNEW-40920'],
  ['L-ADY-TFE', 'тфэ', 'adv', 'FIVE_TIMES', 'L-TXUE'],
  ['L-ADY-XEGHEKHON', 'хэгъэхъон', 'verb', 'INCREASE', 'L-XEGHEKHUEN'],
  ['L-ADY-ZYGHEGHUSHWYZHYN', 'зыгъэгъушъыжьын', 'verb', 'BECOME_DRY', 'L-WIKT-KBD-35167'],
  ['L-ADY-TE1UNK1EN', 'теӀункӀэн', 'verb', 'PUSH', 'L-KBD-04236'],
  ['L-ADY-FE1ORYSH1EN', 'фэӀорышӀэн', 'verb', 'OBEY', 'L-KBD-04678'],
  ['L-ADY-GHEHAK1EN', 'гъэхьакӀэн', 'verb', 'HOSPITALITY', 'L-KBD-00831'],
  ['L-ADY-SHCHEGYN', 'щэгын', 'noun', 'AMMUNITION', 'L-WIKT-KBD-30101'],
  ['L-ADY-SHWHEXE1U', 'шъхьэхэӀу', 'noun', 'HAIRPIN', 'L-SHCHHEXE-U'],
  ['L-ADY-K1UAK1E', 'кӀуакӀэ', 'noun', 'GAIT', 'L-WIKT-KBD-30467'],
  ['L-ADY-ZYFEGHEGUSEN', 'зыфэгъэгусэн', 'verb', 'RESENT', 'L-VERIFIED-02075'],
  ['L-ADY-PSHWASHWE', 'пшъашъэ', 'noun', 'GIRL', 'L-KHYDZHEBZ'],
  ['L-ADY-SABYJ', 'сабый', 'noun', 'CHILD', 'L-SABIY'],
  ['L-ADY-NENEZHW', 'нэнэжъ', 'noun', 'GRANDMOTHER', 'L-ANESHHUE'],
  ['L-ADY-SHEK1ON', 'шэкӀон', 'verb', 'HUNT', 'L-SHCHAK-UEN'],
  ['L-ADY-KUTAME', 'къутамэ', 'noun', 'BRANCH', 'L-KUEDAME'],
  ['L-ADY-UGHOIN', 'угъоин', 'verb', 'COLLECT', 'L-UGHUEIN'],
  ['L-ADY-TEK1ON', 'текӀон', 'verb', 'TRIUMPH', 'L-WIKT-KBD-32410'],
  ['L-ADY-LHE1ON', 'лъэӀон', 'verb', 'REQUEST', 'L-WIKT-KBD-28641'],
  ['L-ADY-DAGHO', 'дагъо', 'noun', 'DEFECT', 'L-DAGHUE'],
  ['L-ADY-GOSHCHYN', 'гощын', 'verb', 'DIVIDE', 'L-GUESHYN'],
  ['L-ADY-KARYU', 'къарыу', 'noun', 'POWER', 'L-KEARU'],
  ['L-ADY-KOLEZHW', 'къолэжъ', 'noun', 'RAVEN', 'L-WIKT-KBD-28116'],
  ['L-ADY-K1ELHYPLHEN', 'кӀэлъыплъэн', 'verb', 'WATCH', 'L-WIKT-KBD-32177'],
  ['L-ADY-ABDZAX', 'абдзах', 'noun', 'ABADZEKH', 'L-WIKT-KBD-29511'],
  ['L-ADY-SHWHAXYN', 'шъхьахын', 'verb', 'LAZY', 'L-VERIFIED-02082'],
  ['L-ADY-OREDY1U', 'орэдыӀу', 'noun', 'SINGER', 'L-UEREDZHY-EK-UE'],
  ['L-ADY-ULEUN', 'улэун', 'verb', 'TIRE', 'L-KBD-04466'],
  ['L-ADY-KUNDYSYU', 'къундысыу', 'noun', 'WHEY', 'L-KUENDEPSO'],
  ['L-ADY-EZESHCHYN', 'езэщын', 'verb', 'BOREDOM', 'L-EZESHYN'],
  ['L-ADY-SHWHASHCHE', 'шъхьащэ', 'noun', 'RESPECT', 'L-SHHYASHE'],
  ['L-ADY-UPCH1E', 'упчӀэ', 'noun', 'QUESTION', 'L-UPSHCH1E-SORU'],
  ['L-ADY-SHCHYGHUPSHEN', 'щыгъупшэн', 'verb', 'FORGET', 'L-SHCHYGHUPSHCHEN'],
  ['L-ADY-RENEU', 'ренэу', 'adv', 'ALWAYS', 'L-VERIFIED-01150'],
  ['L-ADY-TYGHUAK1O', 'тыгъуакӀо', 'noun', 'THIEF', 'L-DYGHUAK-UE'],
  ['L-ADY-1EBZHYM', 'Ӏэбжым', 'noun', 'FIST', 'L-KBD-00214'],
];

describe('TASK-ADY-EXPANSION-034 — 50 Kaynaklı Bağımsız ADY Lexeme Genişletmesi', () => {
  const lexemes = readJson<Array<Record<string, any>>>('lexemes.json');
  const roots = readJson<Array<Record<string, any>>>('roots.json');
  const families = readJson<Array<Record<string, any>>>('families.json');
  const wordFamiliesRaw = readJson<any>('word_families.json');
  const wordFamilies: Array<Record<string, any>> = Array.isArray(wordFamiliesRaw)
    ? wordFamiliesRaw
    : wordFamiliesRaw.families ?? [];
  const morphemes = readJson<Array<Record<string, any>>>('morphemes.json');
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

  it('1) kanonik sayılar Expansion-034 hedef değerleriyle birebir eşleşir', () => {
    expect(lexemes).toHaveLength(42348);
    expect(lexemes.filter((l) => l.dialect === 'ADY')).toHaveLength(2933);
    expect(lexemes.filter((l) => l.dialect === 'KBD')).toHaveLength(33182);
    expect(lexemes.filter((l) => l.dialect === 'COMMON')).toHaveLength(6233);
    expect(roots).toHaveLength(4674);
    expect(families).toHaveLength(7952);
    expect(wordFamilies).toHaveLength(7952);
    expect(activeConcepts).toHaveLength(17990);
    expect(morphemes).toHaveLength(373);
  });

  it('2) 50 yeni ADY kaydının şeması, IPA, kaynakları, emekli kavram yasağı ve kanıtsız kök/aile yasağı korunur', () => {
    const cyrRe = /[А-Яа-яЁёӀӏІі]/;
    for (const [id, form, pos, conceptId] of EXPANSION_034_ITEMS) {
      const lx = byId.get(id);
      expect(lx).toBeDefined();
      expect(lx?.form).toBe(form);
      expect(lx?.dialect).toBe('ADY');
      expect(lx?.pos).toBe(pos);
      expect(lx?.partOfSpeech).toBe(pos);
      expect(lx?.conceptId).toBe(conceptId);
      expect(conceptId).not.toBe('VILLIAN');
      expect(conceptId).not.toBe('AXLEPIN_CART_AXLE_WHICH');
      expect(activeConceptIds.has(conceptId)).toBe(true);
      expect(Array.isArray(lx?.senses) && lx.senses.length > 0).toBe(true);
      expect(Array.isArray(lx?.sources) && lx.sources.length >= 4).toBe(true);
      expect(typeof lx?.ipa === 'string' && lx.ipa.length >= 3).toBe(true);
      expect(cyrRe.test(String(lx?.ipa ?? ''))).toBe(false);
      expect(lx?.rootId).toBeUndefined();
      expect(lx?.rootIds).toBeUndefined();
      expect(lx?.wordFamilyId).toBeUndefined();
      expect(lx?.derivation).toBeUndefined();
    }
  });

  it('3) buildLexemeIndex 50 yeni ADY biçiminin tamamını doğrudan kendi kaydına çözümler', () => {
    const index = buildLexemeIndex(lexemes as any);
    for (const [id, form] of EXPANSION_034_ITEMS) {
      const hit = index.get(normKey(form));
      expect(hit?.id).toBe(id);
    }
  });

  it('4) /api/search temsili 5 Expansion-034 sorgusunda bağımsız ADY Lexeme döndürür', async () => {
    const samples: Array<[string, string, string]> = [
      ['пшъашъэ', 'L-ADY-PSHWASHWE', 'GIRL'],
      ['сабый', 'L-ADY-SABYJ', 'CHILD'],
      ['адыгабзэ', 'L-ADY-ADYGABZE', 'ADYGHE_LANGUAGE'],
      ['упчӀэ', 'L-ADY-UPCH1E', 'QUESTION'],
      ['щыгъупшэн', 'L-ADY-SHCHYGHUPSHEN', 'FORGET'],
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

  it('5) /kavramlar projeksiyonunda 50 kavram doğrudan ADY üyeliği, KBD karşılığı ve tekil sayımla görünür', () => {
    for (const [id, , , conceptId, kbdId] of EXPANSION_034_ITEMS) {
      const group = groupsByConcept.get(conceptId);
      expect(group).toBeDefined();
      expect(group?.hasBothDialects).toBe(true);
      expect(group?.adyLexemes.some((l) => l.id === id && l.provenance === 'direct')).toBe(true);
      expect(group?.kbdLexemes.some((l) => l.id === kbdId && l.provenance === 'direct')).toBe(true);
      const sumCols = group!.adyLexemes.length + group!.kbdLexemes.length + group!.commonLexemes.length;
      expect(group!.uniqueLexemeCount).toBeLessThanOrEqual(sumCols);
      expect(group!.uniqueLexemeCount).toBeGreaterThan(0);
    }
  });

  it('6) Önceki Pilot-028/029, Expansion-030/031 ve Task-033 kayıtları eksiksiz korunur', () => {
    for (const [id, conceptId] of [
      ['L-ADY-CH1Y', 'EARTH'],
      ['L-ADY-LHAKO', 'LEG_FOOT'],
      ['L-ADY-GUPSHYSE', 'THOUGHT'],
      ['L-ADY-SH1UC1E', 'BLACK'],
      ['L-ADY-TSUAK1E', 'AYAKKABI'],
      ['L-ADY-BZEDZHASH1E', 'VILLAIN'],
      ['L-ADY-KUPE1UN', 'AXLE_PIN'],
      ['L-VERIFIED-02530', 'PLUMP'],
    ] as const) {
      const lx = byId.get(id);
      expect(lx?.dialect).toBe('ADY');
      expect(lx?.conceptId).toBe(conceptId);
    }
    expect(byId.get('L-VERIFIED-02530')?.pos).toBe('adj');
  });
});
