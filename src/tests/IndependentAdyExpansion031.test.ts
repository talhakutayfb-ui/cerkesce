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

const EXPANSION_031_ITEMS: Array<[string, string, string, string, string]> = [
  ['L-ADY-KORESHWU', 'корэшъу', 'noun', 'FURUNCLE', 'L-VERIFIED-02266'],
  ['L-ADY-EGHEPK1YN', 'егъэпкӀын', 'verb', 'GLUE_STH_TO', 'L-WIKT-KBD-31531'],
  ['L-ADY-1ANLH', 'Ӏанлъ', 'noun', 'KNEADING_TROUGH', 'L-ENLHE'],
  ['L-ADY-CHYGAY', 'чъыгай', 'noun', 'OAK_TREE', 'L-ZHYGEY'],
  ['L-ADY-DEK1OTEN', 'дэкӀотэн', 'verb', 'SEE_OFF', 'L-DEK-UETEN'],
  ['L-ADY-ZEXESHYPYK1YN', 'зэхэшыпыкӀын', 'verb', 'SORT_OUT', 'L-ZEXESHCHYPYK-YN'],
  ['L-ADY-SYHATYSH1', 'сыхьатышӀ', 'noun', 'WATCHMAKER', 'L-WIKT-KBD-28412'],
  ['L-ADY-KUPE1UN', 'купэӀун', 'noun', 'AXLEPIN_CART_AXLE_WHICH', 'L-WIKT-KBD-30357'],
  ['L-ADY-CH1YPLH', 'чӀыплъ', 'noun', 'BEET', 'L-SHCH-YPLH'],
  ['L-ADY-SHWHARYKHON', 'шъхьарыхъон', 'noun', 'HOOD', 'L-KBDNEW-40851'],
  ['L-ADY-K1YTEN', 'кӀытэн', 'verb', 'SOAK', 'L-KBD-05183'],
  ['L-ADY-BZEDZHASH1E', 'бзэджашӀэ', 'noun', 'VILLIAN', 'L-WIKT-KBD-30310'],
  ['L-ADY-THAK1EN', 'тхьакӀэн', 'verb', 'WASH_DISHES', 'L-THESHCH-EN'],
  ['L-ADY-TEGHETK1ON', 'тегъэткӀон', 'verb', 'DRIP', 'L-WIKT-KBD-33635'],
  ['L-ADY-GOK1YN', 'гокӀын', 'verb', 'SEPARATE', 'L-GUEK-YN'],
  ['L-ADY-EUPCH1YN', 'еупчӀын', 'verb', 'ASK_SB', 'L-WIKT-KBD-31237'],
  ['L-ADY-PTS1EGHOPLH', 'пцӀэгъоплъ', 'adj', 'BAY_HORSE', 'L-KBD-03964'],
  ['L-ADY-LHYSH1EZH', 'лъышӀэжь', 'noun', 'BLOOD_FEUD', 'L-KBD-03372'],
  ['L-ADY-CH1ET1EN', 'чӀэтӀэн', 'verb', 'BURY', 'L-KBD-05336'],
  ['L-ADY-FEGUSH1ON', 'фэгушӀон', 'verb', 'CONGRATULATE', 'L-KBD-04695'],
  ['L-ADY-TEGHEGUSHXON', 'тегъэгушхон', 'verb', 'ENCOURAGE', 'L-TEGHEGUSHXUEN'],
  ['L-ADY-GHUNENCH', 'гъунэнчъ', 'adj', 'ENDLESS', 'L-KBD-00654'],
  ['L-ADY-ESHXE-ESHWU', 'ешхэ-ешъу', 'noun', 'FEAST', 'L-KBD-01347'],
  ['L-ADY-GHENEFYN', 'гъэнэфын', 'verb', 'ILLUMINATE', 'L-VERIFIED-02078'],
  ['L-ADY-FELHE1ON', 'фэлъэӀон', 'verb', 'INTERCEDE', 'L-XUELHE-UEN'],
  ['L-ADY-PLHAK1O', 'плъакӀо', 'noun', 'LOOKOUT', 'L-KBD-03847'],
  ['L-ADY-ZE1UK1EN', 'зэӀукӀэн', 'verb', 'MEET_EACH_OTHER', 'L-ZE-USHCH-EN'],
  ['L-ADY-SURETYSH1', 'сурэтышӀ', 'noun', 'PAINTER', 'L-WIKT-KBD-28003'],
  ['L-ADY-U1ON', 'уӀон', 'verb', 'PECK', 'L-U-UEN'],
  ['L-ADY-ZETELHHAN', 'зэтелъхьан', 'verb', 'PILE_UP', 'L-KBDNEW-40901'],
  ['L-ADY-NEMAZLYK', 'нэмазлыкъ', 'noun', 'PRAYER_RUG', 'L-NEMEZLYKE'],
  ['L-ADY-TS1EPAPK1', 'цӀэпапкӀ', 'noun', 'PRONOUN', 'L-WIKT-KBD-28011'],
  ['L-ADY-K1OZHYGHU', 'кӀожьыгъу', 'noun', 'RETURN_TIME', 'L-K-UEZHYGHUE'],
  ['L-ADY-ULHYIN', 'улъыин', 'verb', 'RUST', 'L-VERIFIED-01121'],
  ['L-ADY-SH1OSH1YN', 'шӀошӀын', 'verb', 'SEEM', 'L-KBD-04593'],
  ['L-ADY-UTKHYPK1YN', 'утхыпкӀын', 'verb', 'SHAKE', 'L-WIKT-KBD-32439'],
  ['L-ADY-MYLHFYPKHU', 'мылъфыпхъу', 'noun', 'STEPDAUGHTER', 'L-KBD-03548'],
  ['L-ADY-K1ESHWUN', 'кӀэшъун', 'verb', 'SUCK', 'L-WIKT-KBD-33524'],
  ['L-ADY-1EKHOMBESHXU', 'Ӏэхъомбэшху', 'noun', 'THUMB', 'L-EPKHUAMBESHXUE'],
  ['L-ADY-ZYGHEPSYNK1EN', 'зыгъэпсынкӀэн', 'verb', 'TO_HURRY_UP', 'L-ZYGEPSYNSHCH1EN'],
  ['L-ADY-CH1EGHCH1ELH', 'чӀэгъчӀэлъ', 'noun', 'UNDERWEAR', 'L-WIKT-KBD-30113'],
  ['L-ADY-ZYT1HAK1YN', 'зытхьакӀын', 'verb', 'WASH_YOURSELF', 'L-WIKT-KBD-31707'],
  ['L-ADY-PKHEUPSAF', 'пхъэупсаф', 'noun', 'WOOD_CHIP', 'L-KBD-03942'],
  ['L-ADY-KHY1USHWU', 'хыӀушъу', 'noun', 'BEACH', 'L-KHY1UFE'],
  ['L-ADY-NYSAK1E', 'нысакӀэ', 'noun', 'BRIDE', 'L-NYSASHCH-E'],
  ['L-ADY-CHETZHYI', 'чэтжъый', 'noun', 'CHICK', 'L-KBDNEW-40865'],
  ['L-ADY-KODZHEGHU', 'къоджэгъу', 'noun', 'COMPATRIOT', 'L-KBD-02585'],
  ['L-ADY-GYRZYN', 'гырзын', 'verb', 'GROAN', 'L-KBD-00847'],
  ['L-ADY-ZYPESH1YZHYN', 'зыпэшӀыжьын', 'verb', 'IMITATE', 'L-WIKT-KBD-35485'],
  ['L-ADY-GHUCH1Y1UN', 'гъучӀыӀун', 'noun', 'NAIL', 'L-GHUSHCH-UNE'],
];

describe('TASK-ADY-EXPANSION-031 — İkinci 50 Kaynaklı Bağımsız ADY Lexeme Genişletmesi', () => {
  const lexemes = readJson<Array<Record<string, any>>>('lexemes.json');
  const roots = readJson<Array<Record<string, any>>>('roots.json');
  const families = readJson<Array<Record<string, any>>>('families.json');
  const wordFamilies = readJson<Array<Record<string, any>>>('word_families.json');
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

  it('1) kanonik sayılar hedef değerlerle birebir eşleşir', () => {
    expect(lexemes).toHaveLength(42298);
    expect(lexemes.filter((l) => l.dialect === 'ADY')).toHaveLength(2883);
    expect(lexemes.filter((l) => l.dialect === 'KBD')).toHaveLength(33182);
    expect(lexemes.filter((l) => l.dialect === 'COMMON')).toHaveLength(6233);
    expect(roots).toHaveLength(4674);
    expect(families).toHaveLength(7952);
    expect(wordFamilies).toHaveLength(7952);
    expect(activeConcepts).toHaveLength(17991);
    expect(morphemes).toHaveLength(373);
  });

  it('2) 50 yeni ADY kaydının şeması, IPA, kaynakları ve kanıtsız kök/aile yasağı korunur', () => {
    const cyrRe = /[А-Яа-яЁёӀӏІі]/;
    for (const [id, form, pos, conceptId] of EXPANSION_031_ITEMS) {
      const lx = byId.get(id);
      expect(lx).toBeDefined();
      expect(lx?.form).toBe(form);
      expect(lx?.dialect).toBe('ADY');
      expect(lx?.pos).toBe(pos);
      expect(lx?.partOfSpeech).toBe(pos);
      expect(lx?.conceptId).toBe(conceptId);
      expect(activeConceptIds.has(conceptId)).toBe(true);
      expect(Array.isArray(lx?.senses) && lx.senses.length > 0).toBe(true);
      expect(Array.isArray(lx?.sources) && lx.sources.length >= 4).toBe(true);
      expect(String(lx?.ipa || '').trim().length).toBeGreaterThan(2);
      expect(String(lx?.ipa || '')).not.toMatch(cyrRe);
      expect(lx?.rootId).toBeUndefined();
      expect(lx?.rootIds).toBeUndefined();
      expect(lx?.wordFamilyId).toBeUndefined();
      expect(lx?.root).toBeUndefined();
      expect(lx?.rootForm).toBeUndefined();
      expect(lx?.derivation).toBeUndefined();
    }
  });

  it('3) buildLexemeIndex 50 yeni ADY biçiminin tamamını doğrudan kendi kaydına çözümler', () => {
    const index = buildLexemeIndex(lexemes as any);
    for (const [id, form] of EXPANSION_031_ITEMS) {
      const hit = index.get(normKey(form));
      expect(hit?.id).toBe(id);
    }
  });

  it('4) /api/search temsili 5 Task-031 sorgusunda bağımsız ADY Lexeme döndürür', async () => {
    const samples: Array<[string, string, string]> = [
      ['чъыгай', 'L-ADY-CHYGAY', 'OAK_TREE'],
      ['чӀыплъ', 'L-ADY-CH1YPLH', 'BEET'],
      ['еупчӀын', 'L-ADY-EUPCH1YN', 'ASK_SB'],
      ['хыӀушъу', 'L-ADY-KHY1USHWU', 'BEACH'],
      ['гъучӀыӀун', 'L-ADY-GHUCH1Y1UN', 'NAIL'],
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
    for (const [id, , , conceptId, kbdId] of EXPANSION_031_ITEMS) {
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

  it('6) Pilot-028, Pilot-029 ve Expansion-030 kayıtları eksiksiz korunur', () => {
    for (const [id, conceptId] of [
      ['L-ADY-CH1Y', 'EARTH'],
      ['L-ADY-LHAKO', 'LEG_FOOT'],
      ['L-ADY-GUPSHYSE', 'THOUGHT'],
      ['L-APE-ADY', 'FINGER'],
      ['L-ADY-HUVAJ-001', 'OTHER_SIDE'],
      ['L-ADY-SH1UC1E', 'BLACK'],
      ['L-ADY-MESH1OKU', 'TRAIN_RAIL'],
      ['L-ADY-TSUAK1E', 'AYAKKABI'],
      ['L-ADY-SHYK1EPSHYN', 'SHIKAPSHINA'],
    ] as const) {
      const lx = byId.get(id);
      expect(lx?.dialect).toBe('ADY');
      expect(lx?.conceptId).toBe(conceptId);
    }
  });
});
