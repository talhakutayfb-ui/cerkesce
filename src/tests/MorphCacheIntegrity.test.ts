import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const LING_DIR = path.join(process.cwd(), 'public', 'data', 'linguistic');

function readJson<T>(fileName: string): T {
  const raw = fs.readFileSync(path.join(LING_DIR, fileName), 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw) as T;
}

function sameSet(actual: unknown, expected: Set<string>): boolean {
  if (!Array.isArray(actual)) return false;
  if (actual.length !== expected.size) return false;
  const seen = new Set<string>();
  for (const item of actual) {
    if (typeof item !== 'string' || !expected.has(item) || seen.has(item)) return false;
    seen.add(item);
  }
  return seen.size === expected.size;
}

describe('TASK-MORPH-CACHE-INTEGRITY-002 — Morfolojik Önbellek Bütünlüğü', () => {
  const lexemes = readJson<Array<Record<string, any>>>('lexemes.json');
  const roots = readJson<Array<Record<string, any>>>('roots.json');
  const families = readJson<Array<Record<string, any>>>('families.json');
  const wordFamilies = readJson<Array<Record<string, any>>>('word_families.json');

  const rootIdSet = new Set(roots.map((r) => String(r.id)));
  const membersByWf = new Map<string, Array<Record<string, any>>>();
  const primaryByRoot = new Map<string, Array<Record<string, any>>>();

  for (const lx of lexemes) {
    if (typeof lx.wordFamilyId === 'string' && lx.wordFamilyId) {
      const list = membersByWf.get(lx.wordFamilyId) ?? [];
      list.push(lx);
      membersByWf.set(lx.wordFamilyId, list);
    }
    if (typeof lx.rootId === 'string' && lx.rootId) {
      const list = primaryByRoot.get(lx.rootId) ?? [];
      list.push(lx);
      primaryByRoot.set(lx.rootId, list);
    }
  }

  it('1) kanonik kayıt sayıları korunur (42.429 lexeme, 4.674 root, 7.952 family/WF)', () => {
    expect(lexemes).toHaveLength(47253);
    expect(roots).toHaveLength(4674);
    expect(families).toHaveLength(7952);
    expect(wordFamilies).toHaveLength(7952);
  });

  it('2) families.json türetilmiş alanları (lexemeCount, dialects, conceptIds, rootIds, rootCount) eksiksiz eşleşir', () => {
    for (const f of families) {
      const members = membersByWf.get(String(f.id)) ?? [];
      expect(f.lexemeCount).toBe(members.length);

      const expectedDialects: Record<string, number> = {};
      const expectedConcepts = new Set<string>();
      const expectedRoots = new Set<string>();

      for (const m of members) {
        if (typeof m.dialect === 'string' && m.dialect) {
          expectedDialects[m.dialect] = (expectedDialects[m.dialect] ?? 0) + 1;
        }
        if (typeof m.conceptId === 'string' && m.conceptId.trim()) {
          expectedConcepts.add(m.conceptId.trim());
        }
        const rids = Array.isArray(m.rootIds) ? m.rootIds : [];
        if (rids.length > 0) {
          for (const rid of rids) {
            if (typeof rid === 'string' && rootIdSet.has(rid)) expectedRoots.add(rid);
          }
        } else if (typeof m.rootId === 'string' && rootIdSet.has(m.rootId)) {
          expectedRoots.add(m.rootId);
        }
      }

      expect(f.dialects).toEqual(expectedDialects);
      expect(sameSet(f.conceptIds, expectedConcepts)).toBe(true);
      expect(sameSet(f.rootIds, expectedRoots)).toBe(true);
      expect(f.rootCount).toBe(expectedRoots.size);
    }
  });

  it('3) word_families.json türetilmiş alanları ve 5 şema hijyeni kaydı uyumludur', () => {
    const FORBIDDEN_WF_KEYS = ['kind', 'rootCount', 'lexemeCount', 'corpusFrequency', 'dialects'];
    const normalizedIds = ['WF-KHU', 'WF-IWO', 'WF-GHU', 'WF-E', 'WF-HHERF'];
    const wfById = new Map(wordFamilies.map((w) => [String(w.id), w]));

    for (const wf of wordFamilies) {
      for (const k of FORBIDDEN_WF_KEYS) {
        expect(k in wf).toBe(false);
      }
      const members = membersByWf.get(String(wf.id)) ?? [];
      const expectedConcepts = new Set(
        members.map((m) => (typeof m.conceptId === 'string' ? m.conceptId.trim() : '')).filter(Boolean),
      );
      expect(sameSet(wf.conceptIds, expectedConcepts)).toBe(true);

      if ('productivity' in wf) {
        expect(wf.productivity && typeof wf.productivity === 'object' && !Array.isArray(wf.productivity)).toBe(true);
        expect('lexemeCount' in wf.productivity).toBe(false);
        expect('conceptCount' in wf.productivity).toBe(false);
        if ('totalLexemes' in wf.productivity) {
          expect(wf.productivity.totalLexemes).toBe(members.length);
        }
        if ('lemmaCount' in wf.productivity) {
          const expectedLemmas = members.filter((m) => m.isLemma === true).length;
          expect(wf.productivity.lemmaCount).toBe(expectedLemmas);
        }
      }
    }

    for (const id of normalizedIds) {
      const wf = wfById.get(id);
      expect(wf).toBeDefined();
      expect(wf?.productivity && typeof wf.productivity === 'object').toBe(true);
      expect(typeof wf?.productivity?.totalLexemes).toBe('number');
    }
  });

  it('4) roots.json wordFamily önbellekleri birincil rootId üyeliğine göre eşleşir', () => {
    for (const r of roots) {
      if (!r.wordFamily || typeof r.wordFamily !== 'object' || Array.isArray(r.wordFamily)) continue;
      const primaryMembers = primaryByRoot.get(String(r.id)) ?? [];
      const expectedConcepts = new Set(
        primaryMembers.map((m) => (typeof m.conceptId === 'string' ? m.conceptId.trim() : '')).filter(Boolean),
      );
      expect(sameSet(r.wordFamily.conceptIds, expectedConcepts)).toBe(true);

      if (
        r.wordFamily.productivity &&
        typeof r.wordFamily.productivity === 'object' &&
        'totalLexemes' in r.wordFamily.productivity
      ) {
        expect(r.wordFamily.productivity.totalLexemes).toBe(primaryMembers.length);
      }
      if (
        r.wordFamily.productivity &&
        typeof r.wordFamily.productivity === 'object' &&
        'lemmaCount' in r.wordFamily.productivity
      ) {
        const expectedRootLemmas = primaryMembers.filter((m) => m.isLemma === true).length;
        expect(r.wordFamily.productivity.lemmaCount).toBe(expectedRootLemmas);
      }
    }
  });

  it('5) WF-BYULLYETYEN boş aile olarak korunur, kanonik JSON frekans alanları 0 ve tarihsel arşiv tamdır', () => {
    const fByull = families.find((f) => f.id === 'WF-BYULLYETYEN');
    const wfByull = wordFamilies.find((w) => w.id === 'WF-BYULLYETYEN');
    const rByull = roots.find((r) => r.id === 'R-BYULLYETYEN');

    expect(fByull).toMatchObject({
      id: 'WF-BYULLYETYEN',
      lexemeCount: 0,
      dialects: {},
      conceptIds: [],
      rootIds: [],
      rootCount: 0,
      lexemeIds: [],
    });
    expect(wfByull).toMatchObject({
      id: 'WF-BYULLYETYEN',
      conceptIds: [],
      lexemeIds: [],
      productivity: { totalLexemes: 0 },
    });
    expect(rByull).toBeDefined();
    expect(rByull?.wordFamily?.conceptIds).toEqual([]);

    const FORBIDDEN_FREQ_KEYS = [
      'corpusFrequency',
      'frequency',
      'freq',
      'corpusFrequencyKbd',
      'corpusFrequencyAdy',
      'adyFreq',
      'kbdFreq',
      'mostFrequentLexemeId',
    ];
    let remaining = 0;
    for (const lx of lexemes) {
      for (const k of FORBIDDEN_FREQ_KEYS) if (k in lx) remaining += 1;
    }
    for (const f of families) {
      if ('corpusFrequency' in f) remaining += 1;
      if (f.productivity && typeof f.productivity === 'object' && 'corpusFrequency' in f.productivity) remaining += 1;
    }
    for (const wf of wordFamilies) {
      if ('corpusFrequency' in wf) remaining += 1;
      if (wf.productivity && typeof wf.productivity === 'object') {
        if ('corpusFrequency' in wf.productivity) remaining += 1;
        if ('mostFrequentLexemeId' in wf.productivity) remaining += 1;
      }
    }
    for (const r of roots) {
      if ('corpusFrequency' in r) remaining += 1;
      if (r.productivity && typeof r.productivity === 'object') {
        for (const k of ['corpusFrequency', 'adyFreq', 'kbdFreq']) if (k in r.productivity) remaining += 1;
      }
      if (r.wordFamily?.productivity && typeof r.wordFamily.productivity === 'object') {
        if ('corpusFrequency' in r.wordFamily.productivity) remaining += 1;
      }
    }
    expect(remaining).toBe(0);

    const archivePath = path.join(
      process.cwd(),
      'data',
      'corpus',
      'frequency',
      'historical_lexicon_frequencies_2026-12-18.json',
    );
    expect(fs.existsSync(archivePath)).toBe(true);
    const archive = JSON.parse(fs.readFileSync(archivePath, 'utf8'));
    expect(archive.summary?.totalFieldEntries).toBe(37299);
    const plhaEntry = archive.records.find((r: any) => r.id === 'L-PLHA' && r.fieldName === 'corpusFrequency');
    const plhaLookEntry = archive.records.find((r: any) => r.id === 'L-PLHA-LOOK' && r.fieldName === 'corpusFrequency');
    expect(plhaEntry?.value).toBe(8);
    expect(plhaLookEntry?.value).toBe(8);
  });

  it('6) TASK-MORPH-CURATION-BZ-SEB-010 Faz A: R-SEB/R-SEB_2 ayrımı ve бзитӀ ailesi R-BZE altında tutarlıdır', () => {
    const byId = new Map(lexemes.map((lx) => [String(lx.id), lx]));

    const sebRootIds = new Set((primaryByRoot.get('R-SEB') ?? []).map((x) => String(x.id)));
    for (const lid of ['L-SEBEP', 'L-XUEMYSEBEP', 'L-XUEMYSEBEPYZH', 'L-KEEGHESEBYN']) {
      expect(sebRootIds.has(lid)).toBe(true);
      expect(byId.get(lid)?.wordFamilyId).toBe('WF-SEB');
    }
    expect(byId.get('L-KEEGHESEBYN')?.etymologyType).toBe('derived');
    expect(byId.get('L-KEEGHESEBYNYGHE')?.etymologyType).toBe('derived');
    expect(byId.get('L-AUTO-01432')?.etymologyType).toBe('derived');

    const seb2Ids = new Set((primaryByRoot.get('R-SEB_2') ?? []).map((x) => String(x.id)));
    for (const lid of ['L-KBD-04185', 'L-ZESEBEUEN', 'L-ESEBEUEN', 'L-WIKT-KBD-28832']) {
      expect(sebRootIds.has(lid)).toBe(false);
      expect(seb2Ids.has(lid)).toBe(true);
      expect(byId.get(lid)?.wordFamilyId).toBe('WF-SEB_2');
    }

    const pske = byId.get('L-GISHEV-310');
    expect(pske?.rootId).toBeUndefined();
    expect(pske?.wordFamilyId).toBeUndefined();
    expect(sebRootIds.has('L-GISHEV-310')).toBe(false);

    const bzeIds = new Set((primaryByRoot.get('R-BZE') ?? []).map((x) => String(x.id)));
    for (const lid of [
      'L-BZIT-SHCHHIT-YGHE',
      'L-BZIT-SHCHHIT',
      'L-UIT-BZIT',
      'L-WIKT-KBD-28226',
      'L-WIKT-KBD-30921',
    ]) {
      expect(bzeIds.has(lid)).toBe(true);
      expect(byId.get(lid)?.wordFamilyId).toBe('WF-BZE');
    }
    expect(byId.get('L-UIT-BZIT')?.conceptId).toBe('TWO_FACED');
  });

  it('7) TASK-MORPH-CURATION-BZ-SEB-010 Faz B: R-BZ/R-BZE ayrımı, homonimler ve sıfır-бз kirlilik temizliği korunur', () => {
    const byId = new Map(lexemes.map((lx) => [String(lx.id), lx]));

    // R-BZ (kesmek/biçmek = 36) ve R-BZE (dil/konuşma = 138) ayrı kökler olarak korunur
    const bzIds = new Set((primaryByRoot.get('R-BZ') ?? []).map((x) => String(x.id)));
    const bzeIds = new Set((primaryByRoot.get('R-BZE') ?? []).map((x) => String(x.id)));
    expect(bzIds.size).toBe(36);
    expect(bzeIds.size).toBe(138);

    // Paket B1: R-BZ -> R-BZE dil/konuşma örnekleri ve boş olmayan WF-BZAGUE
    expect(bzeIds.has('L-BZAGUE')).toBe(true);
    expect(byId.get('L-BZAGUE')?.wordFamilyId).toBe('WF-BZAGUE');
    expect((membersByWf.get('WF-BZAGUE') ?? []).length).toBeGreaterThanOrEqual(1);
    for (const lid of ['L-VERIFIED-02121', 'L-KBD-03705', 'L-ZEBZEGHU', 'L-BZAGUEBZE']) {
      expect(bzeIds.has(lid)).toBe(true);
      expect(bzIds.has(lid)).toBe(false);
    }

    // Paket B2: homonimlerin kanonik köklere aktarımı ve singleton WF koruması
    expect(byId.get('L-BZEXYN')?.rootId).toBe('R-BZEX');
    expect(byId.get('L-BZEXYN')?.wordFamilyId).toBe('WF-BZE-VANISH');
    expect((membersByWf.get('WF-BZE-VANISH') ?? []).length).toBe(1);

    expect(byId.get('L-KBD-00407')?.rootId).toBe('R-BZAJ');
    expect(byId.get('L-KBD-00407')?.wordFamilyId).toBe('WF-BZE-MISCHIEF');
    expect((membersByWf.get('WF-BZE-MISCHIEF') ?? []).length).toBe(1);

    expect(byId.get('L-KEEBZE')?.rootId).toBe('R-QHEBZ');
    expect(byId.get('L-TEBZE')?.rootId).toBe('R-BZ');
    expect(byId.get('L-YABZYN')?.rootId).toBe('R-BZ');
    expect(byId.get('L-YABZYN')?.wordFamilyId).toBe('WF-BZE-BLADE');
    expect(byId.get('L-XEBZENCHE')?.rootId).toBe('R-KHABZA');

    // Paket B3: hedef kök atamaları, WF onarımı ve köksüz ayırmalar
    expect(byId.get('L-ADYGE')?.rootId).toBe('R-ADYG');
    expect(byId.get('L-FOCHZEGUET')?.rootId).toBe('R-FOCH');
    expect(byId.get('L-AFEDZHANE')?.rootId).toBe('R-AFE');
    expect(byId.get('L-PSHYNE-EPEPS')?.rootId).toBe('R-PSHYN');
    expect(byId.get('L-IK-E')?.rootId).toBe('R-IK');
    expect(byId.get('L-URYSHCH-E')?.rootId).toBe('R-URYSHCH');
    expect(byId.get('L-WIKT-KBD-29081')?.rootId).toBe('R-BZE');
    expect(byId.get('L-WIKT-KBD-29081')?.wordFamilyId).toBe('WF-BZE');

    for (const lid of ['L-URYS', 'L-ASHCHE']) {
      const lx = byId.get(lid);
      expect(lx?.rootId).toBeUndefined();
      expect(lx?.rootIds).toBeUndefined();
      expect(lx?.wordFamilyId).toBeUndefined();
      expect(bzeIds.has(lid)).toBe(false);
    }

    // L-SHE karantinası korunur
    expect(byId.get('L-SHE')).toBeDefined();
  });

  it('8) TASK-MORPHEME-ATTESTATION-011: L-PYRY, L-IRE, L-IRI kaynak tanıklığı ve alan temizliği doğrulanır', () => {
    const byId = new Map(lexemes.map((lx) => [String(lx.id), lx]));

    const pyry = byId.get('L-PYRY');
    expect(pyry?.pos).toBe('prefix');
    expect(pyry?.rootId).toBe('R-PYRY');
    expect(pyry?.wordFamilyId).toBe('WF-PYRY');
    expect(pyry?.posConflict).toBeUndefined();
    expect(pyry?.sources).toEqual(['Kardanov (1957)', '17.Kbd-En_Amjad.json']);
    expect(pyry?.dialectVariants).toEqual({ kabardian: 'пыры-' });

    const ire = byId.get('L-IRE');
    expect(ire?.pos).toBe('prefix');
    expect(ire?.rootId).toBe('R-IRE');
    expect(ire?.wordFamilyId).toBe('WF-IRE');
    expect(ire?.posConflict).toBeUndefined();
    expect(ire?.sources).toEqual(['Jonty Yamisha', '19.Kbd-Ru-2-Jonty.json', '14.Kbd-En-2-Jonty.json']);
    expect(ire?.senses?.[0]?.tr).toBe('bırak, varsın, olsun (emir/istek öneki)');
    expect(ire?.dialectVariants).toEqual({ kabardian: 'ире-' });

    const iri = byId.get('L-IRI');
    expect(iri?.pos).toBe('prefix');
    expect(iri?.rootId).toBe('R-IRI');
    expect(iri?.wordFamilyId).toBe('WF-IRI');
    expect(iri?.posConflict).toBeUndefined();
    expect(iri?.sources).toEqual(['Kardanov (1957)', '17.Kbd-En_Amjad.json', '20.Kbd-Ru-Jonty.json']);
    expect(String(iri?.translations?.en)).not.toContain('Definitions:');
    expect(String(iri?.senses?.[0]?.en)).not.toContain('Definitions:');
    expect(iri?.dialectVariants).toEqual({ kabardian: 'ири-' });
  });

  it('9) TASK-ADY-SOURCE-COVERAGE-013: 12 yeni ADY çekirdek maddesi (L-ADY-COV-353..364) uyumludur', () => {
    const byId = new Map(lexemes.map((lx) => [String(lx.id), lx]));
    const expected: Array<[string, string, string]> = [
      ['L-ADY-COV-353', 'хьалы', 'HALAL'],
      ['L-ADY-COV-354', 'бэрэчэт', 'ABUNDANCE'],
      ['L-ADY-COV-355', 'лъыкӀотэн', 'ADVANCE'],
      ['L-ADY-COV-356', 'къонцӀэу', 'CROOKED'],
      ['L-ADY-COV-357', 'ерагъ', 'HARDLY'],
      ['L-ADY-COV-358', 'итхъыгъ', 'LINE'],
      ['L-ADY-COV-359', 'кӀэлъэныкъу', 'HALF'],
      ['L-ADY-COV-360', 'кӀэщакӀо', 'INITIATOR'],
      ['L-ADY-COV-361', 'щэбзащ', 'ARROW'],
      ['L-ADY-COV-362', 'къэпы', 'ROTTEN'],
      ['L-ADY-COV-363', 'чъыеуз', 'LETHARGY'],
      ['L-ADY-COV-364', 'гъэшъокӀын', 'DRINK'],
    ];

    for (const [id, form, conceptId] of expected) {
      const lx = byId.get(id);
      expect(lx, id).toBeDefined();
      expect(lx?.form).toBe(form);
      expect(lx?.dialect).toBe('ADY');
      expect(lx?.isLemma).toBe(true);
      expect(lx?.conceptId).toBe(conceptId);
      expect(lx?.rootId).toBeUndefined();
      expect(String(lx?.form)).not.toContain('\u04cf');
    }
    expect(byId.get('L-ADY-COV-354')?.etymologyType).toBe('borrowed');
    expect(byId.get('L-ADY-COV-354')?.donorLanguage).toBe('ar');
  });

  it('10) TASK-SEBEP-CURATION-015: сэбэп ailesi kaynakları, Sense 2 ve L-KEEGHESEBEPK-ERE POS doğrulanır', () => {
    const byId = new Map(lexemes.map((lx) => [String(lx.id), lx]));

    const seb = byId.get('L-SEBEP');
    expect(seb?.dialect).toBe('COMMON');
    expect(seb?.senses?.length).toBeGreaterThanOrEqual(2);
    expect(seb?.senses?.[1]?.en).toContain('attributive');
    expect(seb?.sources).toContain('Apaşev (2008)');
    expect(seb?.sources).toContain('Kardanov (1957)');

    const ghe = byId.get('L-WIKT-KBD-31079');
    expect(ghe?.sources).toContain('Apaşev (2008)');
    expect(ghe?.senses?.[0]?.tr).toBe('faydalı işle uğraştırmak');
    expect((ghe?.examples ?? []).length).toBeGreaterThanOrEqual(1);

    for (const lid of ['L-WIKT-KBD-28173', 'L-WIKT-KBD-28174']) {
      const lx = byId.get(lid);
      expect(lx?.sources).toContain('Apaşev (2008)');
      expect(lx?.sources).toContain('Kardanov (1957)');
    }

    const kee = byId.get('L-KEEGHESEBEPYN');
    expect(kee?.dialect).toBe('COMMON');
    expect(kee?.tr).toBe('kullanmak, yararlanmak');
    expect(kee?.senses?.[0]?.tr).toBe('kullanmak, yararlanmak');

    const kere = byId.get('L-KEEGHESEBEPK-ERE');
    expect(kere?.pos).toBe('adj');
    expect(kere?.partOfSpeech).toBe('adj');
    expect(kere?.senses?.[0]?.tr).toBe('baştan başa, doğrudan, aracılığıyla');
    expect(kere?.dialectVariants?.adyghe).toBeUndefined();
    expect(kere?.dialectVariants?.kabardian).toBe('къэгъэсэбэпкӀэрэ');
  });

  it('11) TASK-IPA-CURATION-016: tum lexeme kayitlarinda bos IPA yoktur ve yeni IPA alanlari Kiril icermez', () => {
    const emptyIpa = lexemes.filter((lx) => !(lx.ipa ?? '').trim());
    expect(emptyIpa).toHaveLength(0);

    const byId = new Map(lexemes.map((lx) => [String(lx.id), lx]));
    const cyrillicRe = /[А-Яа-яЁёӀӏІі]/;

    for (const id of ['L-ADY-COV-001', 'L-ADY-COV-364', 'L-KBD-COV-001', 'L-KBD-COV-083', 'L-GISHEV-349']) {
      const lx = byId.get(id);
      expect(lx, `${id} lexeme bulunamadi`).toBeDefined();
      expect(lx?.ipa?.trim().length ?? 0).toBeGreaterThan(2);
      expect(lx?.ipa).not.toMatch(cyrillicRe);
    }
  });

  it('12) TASK-CONCEPT-POLLUTION-CURATION-017 & WAVE-1: TEN, ONCE, PART, FALL ve L-ARY -> YES_INDEED uyumludur', () => {
    const byId = new Map(lexemes.map((lx) => [String(lx.id), lx]));

    expect(lexemes.filter((lx) => lx.conceptId === 'TEN')).toHaveLength(11);
    expect(byId.get('L-ADY-PSH1Y')?.conceptId).toBe('TEN');
    const onceMembers = lexemes.filter((lx) => lx.conceptId === 'ONCE');
    expect(onceMembers).toHaveLength(4);
    expect(onceMembers.map((lx) => String(lx.id))).not.toContain('L-ARY');
    expect(lexemes.filter((lx) => lx.conceptId === 'PART')).toHaveLength(13);

    expect(byId.get('L-ARY')?.conceptId).toBe('YES_INDEED');
    expect(byId.get('L-WEGU')?.conceptId).toBe('SKY');
    expect(byId.get('L-DUNAY')?.conceptId).toBe('WORLD');
    expect(byId.get('L-DZHENET-ADY')?.conceptId).toBe('HEAVEN');
    expect(byId.get('L-TSAKUE')?.conceptId).toBe('COAT');
    expect(byId.get('L-1ERYSH1')?.conceptId).toBe('HANDMADE');

    expect(byId.get('L-SHCH-YN')?.conceptId).toBe('DO');
    expect(byId.get('L-SHCH-YPLH')?.conceptId).toBe('BEET');
    expect(byId.get('L-SHCH-YPLH')?.tr).toBe('kırmızı pancar, yemek pancarı');
    expect(byId.get('L-WIKT-KBD-31250')?.conceptId).toBe('ENVY');
    expect(byId.get('L-VERIFIED-01347')?.conceptId).toBe('PARTICLE');
    expect(byId.get('L-BZHYHEM')?.conceptId).toBe('AUTUMN');
  });

  it('13) TASK-ADY-ALIGNMENT-019: адрыщӀ / адрычӀ OTHER_SIDE altinda bagimsiz ADY + R-SH1Y ile hizalanmistir', () => {
    const byId = new Map(lexemes.map((lx) => [String(lx.id), lx]));

    expect(byId.get('L-KBD-00255')?.conceptId).toBe('OTHER_SIDE');
    expect(byId.get('L-KBD-00255')?.rootId).toBe('R-SH1Y');
    expect(byId.get('L-AUTO-00107')?.dialect).toBe('KBD');
    expect(byId.get('L-AUTO-00107')?.dialectVariants?.adyghe).toBe('адрычӀ');

    const ady = byId.get('L-ADY-HUVAJ-001');
    expect(ady).toBeDefined();
    expect(ady?.form).toBe('адрычӀ');
    expect(ady?.dialect).toBe('ADY');
    expect(ady?.conceptId).toBe('OTHER_SIDE');
    expect(ady?.rootId).toBe('R-SH1Y');
    expect(ady?.wordFamilyId).toBe('WF-SH1Y');
  });
});
