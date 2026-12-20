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

const EXPANSION_035_ITEMS: Array<[string, string, string, string, string]> = [
  ['L-ADY-MASH1O', 'машӀо', 'noun', 'FIRE', 'L-MAF1E'],
  ['L-ADY-UGHONYN', 'угъонын', 'verb', 'HOLE', 'L-UGHUENYN'],
  ['L-ADY-GHEKOSHCHYN', 'гъэкощын', 'verb', 'MIGRATE', 'L-WIKT-KBD-31149'],
  ['L-ADY-SH1OXYN', 'шӀохын', 'verb', 'CUT_OFF', 'L-KBD-04587'],
  ['L-ADY-CH1ET1YSXAN', 'чӀэтӀысхьан', 'verb', 'SIT_DOWN_SWH', 'L-WIKT-KBD-33014'],
  ['L-ADY-TELHEK1YK1YN', 'телъэкӀыкӀын', 'verb', 'WIPE', 'L-TELHESHCH-YK-YN'],
  ['L-ADY-PYGON', 'пыгон', 'verb', 'BLUNT_TIP', 'L-PYGUEN'],
  ['L-ADY-ZEPYK1YK1YN', 'зэпыкӀыкӀын', 'verb', 'BREAK_IN_TWO', 'L-WIKT-KBD-34439'],
  ['L-ADY-GOBZYK1YN', 'гобзыкӀын', 'verb', 'CUT_SIDE', 'L-WIKT-KBD-30949'],
  ['L-ADY-BLEFYN', 'блэфын', 'verb', 'DRIVE_PAST', 'L-BLEXUN'],
  ['L-ADY-ECHEXYN', 'ечъэхын', 'verb', 'FLOW', 'L-EZHEXYN'],
  ['L-ADY-PASHWHE', 'пашъхьэ', 'noun', 'PRESENCE', 'L-PASHCHHE'],
  ['L-ADY-IGHECHEREGHON', 'игъэчэрэгъон', 'verb', 'SCREW_SWH', 'L-WIKT-KBD-31916'],
  ['L-ADY-ZEFESH1EN', 'зэфэшӀэн', 'verb', 'SERVE', 'L-ZEXUESHCH-EN'],
  ['L-ADY-K1EDEN', 'кӀэдэн', 'verb', 'SEW_UNDERNEATH', 'L-SHCH-EDEN'],
  ['L-ADY-ZENEKOKUN', 'зэнэкъокъун', 'verb', 'ARGUE', 'L-ZENYKUEEKUEN'],
  ['L-ADY-UNESHXO', 'унэшхо', 'noun', 'BIG_HOUSE', 'L-UNESHKHUE'],
  ['L-ADY-XEKON', 'хэкон', 'verb', 'CRAM', 'L-XEKUEN'],
  ['L-ADY-IGHETK1ON', 'игъэткӀон', 'verb', 'DRIP_STH_SWH', 'L-WIKT-KBD-31781'],
  ['L-ADY-LYK1E', 'лыкӀэ', 'noun', 'FRESH_MEAT', 'L-LYSHCH-E'],
  ['L-ADY-UTSEGHUN', 'уцэгъун', 'verb', 'GNAW', 'L-WIKT-KBD-32421'],
  ['L-ADY-K1ODYP1E', 'кӀодыпӀэ', 'noun', 'PERILOUS_PLACE', 'L-KBD-02150'],
  ['L-ADY-ZHY1O', 'жьыӀо', 'adv', 'RATHER_EARLY', 'L-ZHY1UE-2'],
  ['L-ADY-XE1ONT1EN', 'хэӀонтӀэн', 'verb', 'SCREW_IN', 'L-XE-UENT-EN'],
  ['L-ADY-GHEUTESHWON', 'гъэутэшъон', 'verb', 'SPOIL', 'L-KBD-00807'],
  ['L-ADY-SESHXO', 'сэшхо', 'noun', 'SWORD', 'L-SESHXUE'],
  ['L-ADY-KESHON', 'къэшъон', 'verb', 'DANCE', 'L-KEEFEN'],
  ['L-ADY-LHEGHUN', 'лъэгъун', 'verb', 'SEE', 'L-LHAGHUN'],
  ['L-ADY-KHUZHYN', 'хъужьын', 'verb', 'RECOVER', 'L-KHUZHYN'],
  ['L-ADY-ZEGOUTYN', 'зэгоутын', 'verb', 'SPLIT', 'L-ZEGUEUDYN'],
  ['L-ADY-GHOGEGHU', 'гъогогъу', 'noun', 'COMPANION', 'L-KBD-00682'],
  ['L-ADY-GHECHEREZYN', 'гъэчэрэзын', 'verb', 'SPIN', 'L-GHEDZHEREZYN'],
  ['L-ADY-ZEXOK1YN', 'зэхъокӀын', 'verb', 'EXCHANGE', 'L-WIKT-KBD-31737'],
  ['L-ADY-GHOGYN', 'гъогын', 'verb', 'ROAR', 'L-GHUEGYN'],
  ['L-ADY-K1ELEGHU', 'кӀэлэгъу', 'noun', 'YOUTH', 'L-SHCH-ALEGHUE'],
  ['L-ADY-SH1YK1E', 'шӀыкӀэ', 'noun', 'MANNER', 'L-SHCH-YK-E'],
  ['L-ADY-TS1ENLHEN', 'цӀэнлъэн', 'verb', 'SLIP', 'L-TS-ENTKHUEN'],
  ['L-ADY-USH1OIN', 'ушӀоин', 'verb', 'DIRTY', 'L-WIKT-KBD-28653'],
  ['L-ADY-EBEKON', 'ебэкъон', 'verb', 'STEP', 'L-EBEKUEEN'],
  ['L-ADY-UNEK1YN', 'унэкӀын', 'verb', 'EMPTY', 'L-UNESH1YN'],
  ['L-ADY-TSEKEN', 'цэкъэн', 'verb', 'BITE', 'L-VERIFIED-01753'],
  ['L-ADY-PSHWESHWEZHWYJ', 'пшъэшъэжъый', 'noun', 'GIRL', 'L-KHYDZHEBZTS-YK-U'],
  ['L-ADY-KARYUNCH', 'къарыунчъ', 'adj', 'WEAK', 'L-KQARUUNSHE'],
  ['L-ADY-ZETEFEN', 'зэтефэн', 'verb', 'HAPPEN', 'L-ZETEXUEN'],
  ['L-ADY-SHWUZ', 'шъуз', 'noun', 'WOMAN', 'L-FYZ'],
  ['L-ADY-PTSEZHWYJ', 'пцэжъый', 'noun', 'FISH', 'L-BDZEZHEY'],
  ['L-ADY-ZEXESH1YK1YN', 'зэхэшӀыкӀын', 'verb', 'UNDERSTAND', 'L-ZEXESHCH-YK-YN'],
  ['L-ADY-GUSH1ON', 'гушӀон', 'verb', 'JOY', 'L-GUF1EN'],
  ['L-ADY-GUK1EGHU', 'гукӀэгъу', 'noun', 'COMPASSION', 'L-GUSHCH1EGHU'],
  ['L-ADY-ZYGHEPSEFYN', 'зыгъэпсэфын', 'verb', 'REST', 'L-ZYGHEPSEXUN'],
  ['L-ADY-GUBZHYN', 'губжын', 'verb', 'ANGRY', 'L-GUBZHYN'],
  ['L-ADY-GUBZH', 'губж', 'noun', 'ANGER', 'L-GUBZH-KBD'],
  ['L-ADY-MELAXO', 'мэлахъо', 'noun', 'SHEPHERD', 'L-MELYKHUE'],
  ['L-ADY-FENYKON', 'фэныкъон', 'verb', 'NEED', 'L-XUENYKUEEN'],
  ['L-ADY-GURYSHXU', 'гурышхъу', 'noun', 'DOUBT', 'L-GURYSHCHKHUE'],
  ['L-ADY-FYGU', 'фыгу', 'noun', 'MILLET', 'L-KHUGU'],
  ['L-ADY-ZAKO', 'закъо', 'adj', 'ALONE', 'L-ZAKUEE'],
  ['L-ADY-MEZYH', 'мэзыхь', 'noun', 'WOLF', 'L-WIKT-KBD-28153'],
  ['L-ADY-GHEUNESHK1UN', 'гъэунэшкӀун', 'verb', 'CHEW', 'L-WIKT-KBD-31060'],
  ['L-ADY-BGHODEK1YN', 'бгъодэкӀын', 'verb', 'DEPART', 'L-BGHEDEK-YN'],
  ['L-ADY-K1OTS1YPK1EN', 'кӀоцӀыпкӀэн', 'verb', 'KICK', 'L-WIKT-KBD-32110'],
  ['L-ADY-PESHCHYN', 'пэщын', 'noun', 'NASAL_MUCUS', 'L-PESHYN'],
  ['L-ADY-GOTYN', 'готын', 'verb', 'STAND_BESIDE', 'L-GUETYN'],
  ['L-ADY-SH1OLHHAN', 'шӀолъхьан', 'verb', 'PUT_ON', 'L-WIKT-KBD-32512'],
  ['L-ADY-GHESTYRYN', 'гъэстырын', 'verb', 'WARM', 'L-VERIFIED-00875'],
  ['L-ADY-MEZATAK', 'мэзатакъ', 'noun', 'PHEASANT', 'L-MEZADAKEE'],
  ['L-ADY-T1YRGHON', 'тӀыргъон', 'verb', 'RIPEN', 'L-T-YGHUEN'],
  ['L-ADY-ZEZEON', 'зэзэон', 'verb', 'FIGHT', 'L-VERIFIED-00232'],
  ['L-ADY-XEK1ODEN', 'хэкӀодэн', 'verb', 'LOST', 'L-KBD-04946'],
  ['L-ADY-FE1OTEN', 'фэӀотэн', 'verb', 'NARRATE', 'L-XUE-UETEN'],
  ['L-ADY-HARYF', 'хьарыф', 'noun', 'LETTER', 'L-HERF'],
  ['L-ADY-NEK1YN', 'нэкӀын', 'verb', 'FASTING', 'L-KBD-03743'],
  ['L-ADY-ZEK1ENEN', 'зэкӀэнэн', 'verb', 'IGNITE', 'L-ZESHCH-ENEN'],
  ['L-ADY-PSYSHWHE', 'псышъхьэ', 'noun', 'HEADWATERS', 'L-KBD-03899'],
  ['L-ADY-GUSH1UAPK1E', 'гушӀуапкӀэ', 'noun', 'GIFT', 'L-KBD-00587'],
  ['L-ADY-ITK1ON', 'иткӀон', 'verb', 'DRIP', 'L-KBD-02109'],
];

describe('TASK-ADY-EXPANSION-035 — 76 Kaynaklı Bağımsız ADY Lexeme Genişletmesi', () => {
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

  it('1) kanonik sayılar Expansion-035 hedef değerleriyle birebir eşleşir', () => {
    expect(lexemes).toHaveLength(47601);
    expect(lexemes.filter((l) => l.dialect === 'ADY')).toHaveLength(8183);
    expect(lexemes.filter((l) => l.dialect === 'KBD')).toHaveLength(33184);
    expect(lexemes.filter((l) => l.dialect === 'COMMON')).toHaveLength(6234);
    expect(roots).toHaveLength(4674);
    expect(families).toHaveLength(7952);
    expect(wordFamilies).toHaveLength(7952);
    expect(activeConcepts).toHaveLength(18009);
    expect(morphemes).toHaveLength(373);
  });

  it('2) 76 yeni ADY kaydının şeması, IPA, kaynakları, emekli kavram yasağı ve kanıtsız kök/aile yasağı korunur', () => {
    const cyrRe = /[А-Яа-яЁёӀӏІі]/;
    for (const [id, form, pos, conceptId] of EXPANSION_035_ITEMS) {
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

  it('3) buildLexemeIndex 76 yeni ADY biçiminin tamamını doğrudan kendi kaydına çözümler', () => {
    const index = buildLexemeIndex(lexemes as any);
    for (const [id, form] of EXPANSION_035_ITEMS) {
      const hit = index.get(normKey(form));
      expect(hit?.id).toBe(id);
    }
  });

  it('4) /api/search temsili 5 Expansion-035 sorgusunda bağımsız ADY Lexeme döndürür', async () => {
    const samples: Array<[string, string, string]> = [
      ['машӀо', 'L-ADY-MASH1O', 'FIRE'],
      ['шъуз', 'L-ADY-SHWUZ', 'WOMAN'],
      ['пцэжъый', 'L-ADY-PTSEZHWYJ', 'FISH'],
      ['сэшхо', 'L-ADY-SESHXO', 'SWORD'],
      ['зэхэшӀыкӀын', 'L-ADY-ZEXESH1YK1YN', 'UNDERSTAND'],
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

  it('5) /kavramlar projeksiyonunda 76 kavram doğrudan ADY üyeliği, KBD karşılığı ve tekil sayımla görünür', () => {
    for (const [id, , , conceptId, kbdId] of EXPANSION_035_ITEMS) {
      const group = groupsByConcept.get(conceptId);
      expect(group).toBeDefined();
      expect(group?.hasBothDialects).toBe(true);
      expect(group?.adyLexemes.some((l) => l.id === id && l.provenance === 'direct')).toBe(true);
      const partnerCol = kbdId === 'L-KBD-00682' ? group?.commonLexemes : group?.kbdLexemes;
      expect(partnerCol?.some((l) => l.id === kbdId && l.provenance === 'direct')).toBe(true);
      const sumCols = group!.adyLexemes.length + group!.kbdLexemes.length + group!.commonLexemes.length;
      expect(group!.uniqueLexemeCount).toBeLessThanOrEqual(sumCols);
      expect(group!.uniqueLexemeCount).toBeGreaterThan(0);
    }
  });

  it('6) Önceki Pilot-028/029, Expansion-030/031/034 ve Task-033 kayıtları eksiksiz korunur', () => {
    for (const [id, conceptId] of [
      ['L-ADY-CH1Y', 'EARTH'],
      ['L-ADY-BZEDZHASH1E', 'VILLAIN'],
      ['L-ADY-KUPE1UN', 'AXLE_PIN'],
      ['L-ADY-PSHWASHWE', 'GIRL'],
      ['L-ADY-SABYJ', 'CHILD'],
      ['L-VERIFIED-02530', 'PLUMP'],
    ] as const) {
      const lx = byId.get(id);
      expect(lx?.dialect).toBe('ADY');
      expect(lx?.conceptId).toBe(conceptId);
    }
  });
});
