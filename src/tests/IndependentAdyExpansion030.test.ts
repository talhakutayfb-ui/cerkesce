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

const EXPANSION_030_ITEMS: Array<[string, string, string, string, string]> = [
  ['L-ADY-PYSH1EN', 'пышӀэн', 'verb', 'TIE_ATTACH', 'L-PYSHCHEN2'],
  ['L-ADY-TSUAK1E', 'цуакъэ', 'noun', 'AYAKKABI', 'L-VAKEE'],
  ['L-ADY-GHEGUZHON', 'гъэгужъон', 'verb', 'DELAY', 'L-GHEGUVEN'],
  ['L-ADY-TYGHURYGHU', 'тыгъурыгъу', 'noun', 'EAGLE_OWL', 'L-DYGHURYGHU'],
  ['L-ADY-MEKUMESH1', 'мэкъумэщышӀ', 'noun', 'FARMER', 'L-MEKUEMESHYSHCH-E'],
  ['L-ADY-PYTAP1E', 'пытапӀэ', 'noun', 'FORTIFICATION', 'L-BYDAP-E'],
  ['L-ADY-GHESHYNEN', 'гъэщынэн', 'verb', 'FRIGHTEN', 'L-GHESHENEN'],
  ['L-ADY-GHE1ORYSH1EN', 'гъэӀорышӀэн', 'verb', 'MAKE_OBEDIENT', 'L-KBD-00713'],
  ['L-ADY-ARGHOY', 'аргъой', 'noun', 'MOSQUITO', 'L-ARGHUEY'],
  ['L-ADY-PKYGHO', 'пкъыгъо', 'noun', 'OBJECT', 'L-PKEYGHUE'],
  ['L-ADY-GHEDE1ON', 'гъэдэӀон', 'verb', 'PERSUADE', 'L-GHEDE-UEN'],
  ['L-ADY-K1OTEN', 'кӀотэн', 'verb', 'PROGRESS', 'L-WIKT-KBD-32053'],
  ['L-ADY-GHEKHUZHYN', 'гъэхъужьын', 'verb', 'TREAT', 'L-GHEKHUZHYN'],
  ['L-ADY-TSUABZE', 'цуабзэ', 'noun', 'PLOUGHSHARE', 'L-KBD-00487'],
  ['L-ADY-TSYHESHEGUDZ', 'цыхьэшӀэгъудж', 'adj', 'UNRELIABLE', 'L-KBDNEW-40986'],
  ['L-ADY-MAMRYS', 'мамрыс', 'noun', 'A_KIND_OF_BARLEY_MEAL', 'L-MERAMYSE'],
  ['L-ADY-GHEGUBZHYN', 'гъэгубжын', 'verb', 'ANGER', 'L-VERIFIED-00419'],
  ['L-ADY-GUSH1UAGHO', 'гушӀуагъо', 'noun', 'CELEBRATION', 'L-GUF1EGHUE'],
  ['L-ADY-GHYRYN', 'гъырын', 'noun', 'CRYBABY', 'L-GHYRINE'],
  ['L-ADY-XEGHEON', 'хэгъэон', 'verb', 'DIP', 'L-XEGHEUEN'],
  ['L-ADY-GOGON', 'гогон', 'noun', 'EWER_JUG', 'L-KBD-00618'],
  ['L-ADY-KHOZHYN', 'хъожьын', 'verb', 'EXCHANGE', 'L-KHUEZHYN'],
  ['L-ADY-SH1USH1AGH', 'шӀушӀагъ', 'noun', 'GOODNESS', 'L-F-YSHCH-AGHE'],
  ['L-ADY-HADZHYN', 'хьаджын', 'verb', 'GRIND', 'L-HEZHYN'],
  ['L-ADY-LHKHONCH', 'лъхъонч', 'noun', 'HEARTH_CHAIN', 'L-KBD-03355'],
  ['L-ADY-GHOPSY', 'гъопсы', 'noun', 'ICHOR', 'L-GHUEPS'],
  ['L-ADY-LYPTSE', 'лыпцэ', 'noun', 'MUSCLE', 'L-LYPTS-E'],
  ['L-ADY-TS1ELYI', 'цӀэлый', 'noun', 'NICKNAME', 'L-TS-ELEY'],
  ['L-ADY-BZHYHAK1E', 'бжыхьакӀэ', 'noun', 'NOVEMBER', 'L-WIKT-KBD-28327'],
  ['L-ADY-CHERYGH', 'чъэрыгъ', 'noun', 'RUNNING', 'L-WIKT-KBD-28104'],
  ['L-ADY-SHCHECHALH', 'щэчалъ', 'noun', 'SCALES', 'L-SHECHALE'],
  ['L-ADY-TS1ENTKHUN', 'цӀэнтхъун', 'verb', 'SCRAPE_OR_SCOUR', 'L-WIKT-KBD-33763'],
  ['L-ADY-BZHYHAPE', 'бжыхьапэ', 'noun', 'SEPTEMBER', 'L-WIKT-KBD-28313'],
  ['L-ADY-SHYK1EPSHYN', 'шыкӀэпщын', 'noun', 'SHIKAPSHINA', 'L-KBD-05074'],
  ['L-ADY-IT1YSHAN', 'итӀысхьан', 'verb', 'SIT_DOWN', 'L-IT-YSHEN'],
  ['L-ADY-PK1ENT1EN', 'пкӀэнтӀэн', 'verb', 'SWEAT', 'L-PSHCH-ENT-EN'],
  ['L-ADY-LHY1ESYN', 'лъыӀэсын', 'verb', 'TOUCH_REACH', 'L-WIKT-KBD-32373'],
  ['L-ADY-1ONT1EN', 'ӀонтӀэн', 'verb', 'TURN', 'L-WIKT-KBD-33116'],
  ['L-ADY-ZEXESH1YK1', 'зэхэшӀыкӀ', 'noun', 'UNDERSTANDING', 'L-ZEXESHCH-YK'],
  ['L-ADY-DESHXWO', 'дэшхо', 'noun', 'WALNUT', 'L-DESHXUE'],
  ['L-ADY-1USHWESHEN', 'Ӏушъэшъэн', 'verb', 'WHISPER', 'L-USHCHESHCHEN'],
  ['L-ADY-KANDIS', 'къандис', 'noun', 'WISHBONE', 'L-KBD-02338'],
  ['L-ADY-BGHODEHAN', 'бгъодэхьан', 'verb', 'APPROACH', 'L-BGHEDYHEN'],
  ['L-ADY-PEGWOK1YN', 'пэгъокӀын', 'verb', 'GO_TO_MEET', 'L-KBD-04065'],
  ['L-ADY-KULYKUSH1', 'къулыкъушӀ', 'noun', 'OFFICIAL', 'L-WIKT-KBD-28374'],
  ['L-ADY-SATYUSH1', 'сатыушӀ', 'noun', 'SALESCLERK', 'L-SATUUSHCH-E'],
  ['L-ADY-PYUTYN', 'пыутын', 'verb', 'BREAK_OFF', 'L-PYUDYN'],
  ['L-ADY-1OTEN', 'Ӏотэн', 'verb', 'NARRATE', 'L-KBD-00114'],
  ['L-ADY-SH1YK1AY', 'шӀыкӀай', 'noun', 'BAD_MANNERED', 'L-WIKT-KBD-30126'],
  ['L-ADY-OSH1U', 'ошӀу', 'adj', 'WEATHER', 'L-UEF'],
];

describe('TASK-ADY-EXPANSION-030 — 50 Kaynaklı Bağımsız ADY Lexeme Genişletmesi', () => {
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
    expect(lexemes).toHaveLength(42447);
    expect(lexemes.filter((l) => l.dialect === 'ADY')).toHaveLength(3032);
    expect(lexemes.filter((l) => l.dialect === 'KBD')).toHaveLength(33182);
    expect(lexemes.filter((l) => l.dialect === 'COMMON')).toHaveLength(6233);
    expect(roots).toHaveLength(4674);
    expect(families).toHaveLength(7952);
    expect(wordFamilies).toHaveLength(7952);
    expect(activeConcepts).toHaveLength(17992);
    expect(morphemes).toHaveLength(373);
  });

  it('2) 50 yeni ADY kaydının şeması, IPA, kaynakları ve kanıtsız kök/aile yasağı korunur', () => {
    const cyrRe = /[А-Яа-яЁёӀӏІі]/;
    for (const [id, form, pos, conceptId] of EXPANSION_030_ITEMS) {
      const lx = byId.get(id);
      expect(lx).toBeDefined();
      expect(lx?.form).toBe(form);
      expect(lx?.dialect).toBe('ADY');
      expect(lx?.pos).toBe(pos);
      expect(lx?.partOfSpeech).toBe(pos);
      expect(lx?.conceptId).toBe(conceptId);
      expect(activeConceptIds.has(conceptId)).toBe(true);
      expect(Array.isArray(lx?.senses) && lx.senses.length > 0).toBe(true);
      expect(Array.isArray(lx?.sources) && lx.sources.length >= 5).toBe(true);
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
    for (const [id, form] of EXPANSION_030_ITEMS) {
      const hit = index.get(normKey(form));
      expect(hit?.id).toBe(id);
    }
  });

  it('4) /api/search temsili 5 Expansion-030 sorgusunda bağımsız ADY Lexeme döndürür', async () => {
    const samples: Array<[string, string, string]> = [
      ['цуакъэ', 'L-ADY-TSUAK1E', 'AYAKKABI'],
      ['пытапӀэ', 'L-ADY-PYTAP1E', 'FORTIFICATION'],
      ['аргъой', 'L-ADY-ARGHOY', 'MOSQUITO'],
      ['дэшхо', 'L-ADY-DESHXWO', 'WALNUT'],
      ['шыкӀэпщын', 'L-ADY-SHYK1EPSHYN', 'SHIKAPSHINA'],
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
    for (const [id, , , conceptId, kbdId] of EXPANSION_030_ITEMS) {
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

  it('6) Pilot-028, Pilot-029 ve önceki ADY kayıtları eksiksiz korunur', () => {
    for (const [id, conceptId] of [
      ['L-ADY-CH1Y', 'EARTH'],
      ['L-ADY-LHAKO', 'LEG_FOOT'],
      ['L-ADY-GUPSHYSE', 'THOUGHT'],
      ['L-APE-ADY', 'FINGER'],
      ['L-ADY-HUVAJ-001', 'OTHER_SIDE'],
      ['L-ADY-SH1UC1E', 'BLACK'],
      ['L-ADY-PKHASH1E', 'CARPENTER'],
      ['L-ADY-MESH1OKU', 'TRAIN_RAIL'],
    ] as const) {
      const lx = byId.get(id);
      expect(lx?.dialect).toBe('ADY');
      expect(lx?.conceptId).toBe(conceptId);
    }
  });
});
