#!/usr/bin/env npx tsx
/**
 * TASK-CONCEPT-POLLUTION-AND-DERIVED-CURATION-001
 *
 * 1) 6 genis kavramdaki (GAS, POWER, NAME, GLASS, WORKER, CHARACTER — 102 benzersiz Lexeme)
 *    yanlis conceptId uyeliklerini kaynak anlamlarina gore ayirir (76 yeniden baglama).
 * 2) 'Turetilmis' (etymologyType === 'derived' — 78 benzersiz Lexeme) altindaki 4 kanitli
 *    kavram/POS/ceviriyi duzeltir.
 * 3) etymologyType, donorLanguage, dialect, crossDialectEquivalents alanlarina ASLA dokunmaz.
 *
 * Kullanim:
 *   npx tsx scripts/curate-concept-pollution-001.ts          (dry-run + audit CSV'leri)
 *   npx tsx scripts/curate-concept-pollution-001.ts --apply  (yedekle + uygula + morfolojik onbellek esitle)
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const APPLY = process.argv.includes('--apply');
const ROOT_DIR = process.cwd();
const LING_DIR = path.join(ROOT_DIR, 'public', 'data', 'linguistic');
const OUT_DIR = path.join(ROOT_DIR, 'storage', 'curation_concept_001');
const BACKUP_ROOT = path.join(OUT_DIR, 'backups');

const LEX_PATH = path.join(LING_DIR, 'lexemes.json');
const CONCEPTS_PATH = path.join(LING_DIR, 'concepts.json');
const SIX_CSV_PATH = path.join(OUT_DIR, 'six_concepts_102_audit.csv');
const DERIVED_CSV_PATH = path.join(OUT_DIR, 'derived_78_audit.csv');

function readJsonClean<T = any>(p: string): T {
  return JSON.parse(fs.readFileSync(p, 'utf-8').replace(/^\uFEFF/, '')) as T;
}

function writeCompactAtomic(p: string, data: unknown): void {
  const tmp = `${p}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data), 'utf-8');
  fs.renameSync(tmp, p);
}

function csvCell(v: unknown): string {
  const s = String(v ?? '').replace(/\r?\n/g, ' ');
  return `"${s.replace(/"/g, '""')}"`;
}

interface NewConceptSpec {
  id: string;
  tr: string;
  en: string;
  ru: string;
  status: 'active';
}

const NEW_CONCEPTS: NewConceptSpec[] = [
  { id: 'KEROSENE', tr: 'gazyağı', en: 'kerosene', ru: 'керосин', status: 'active' },
  { id: 'MASK', tr: 'maske, gaz maskesi', en: 'mask', ru: 'маска, противогаз', status: 'active' },
  { id: 'PIPELINE', tr: 'boru hattı, gaz boru hattı', en: 'pipeline', ru: 'трубопровод, газопровод', status: 'active' },
  { id: 'POWERPLANT', tr: 'elektrik santrali', en: 'power station', ru: 'электростанция', status: 'active' },
  { id: 'TORAH', tr: 'Tevrat', en: 'Torah', ru: 'Тора', status: 'active' },
  { id: 'GLASSY', tr: 'camsı, cam gibi', en: 'glassy', ru: 'стекловидный', status: 'active' },
  { id: 'GLASSCUTTER', tr: 'cam kesici, elmastraş', en: 'glass cutter', ru: 'стеклорез', status: 'active' },
  { id: 'FARMHAND', tr: 'ırgat, tarım işçisi', en: 'farmhand', ru: 'батрак', status: 'active' },
  { id: 'CHEMIST', tr: 'kimyager', en: 'chemist', ru: 'химик', status: 'active' },
  { id: 'BRAKE', tr: 'fren (araba freni)', en: 'brake', ru: 'тормоз', status: 'active' },
];

const TARGET_SIX_CONCEPTS = new Set(['GAS', 'POWER', 'NAME', 'GLASS', 'WORKER', 'CHARACTER']);

// 76 dogrulanmis 6-kavram ayristirma karari
const SIX_RELINKS: Record<string, { expectedFrom: string; toConcept: string; reason: string }> = {
  // GAS (8/9 -> 1 cekirdek L-GAZ korunur)
  'L-FETYDZHEN': { expectedFrom: 'GAS', toConcept: 'KEROSENE', reason: 'gazyağı / керосин (gaz degil)' },
  'L-GISHEV-373': { expectedFrom: 'GAS', toConcept: 'KEROSENE', reason: 'gazyağı / керосин (gaz degil)' },
  'L-MASK': { expectedFrom: 'GAS', toConcept: 'MASK', reason: 'maske / маск (gaz maskesi)' },
  'L-PROTIVOGAZ': { expectedFrom: 'GAS', toConcept: 'MASK', reason: 'gaz maskesi / противогаз' },
  'L-GAZOPROVOD': { expectedFrom: 'GAS', toConcept: 'PIPELINE', reason: 'gaz boru hatti / газопровод' },
  'L-ZAPRAVKE': { expectedFrom: 'GAS', toConcept: 'STATION', reason: 'benzin istasyonu / заправка' },
  'L-GAZOUBEZHISHCHE': { expectedFrom: 'GAS', toConcept: 'SHELTER', reason: 'gaz siginagi / газоубежище' },
  'L-UGLEKISLOTA': { expectedFrom: 'GAS', toConcept: 'CHEM_CARBON', reason: 'karbondioksit / углекислота' },

  // POWER (12/23 -> 11 cekirdek guc/iktidar korunur)
  'L-ELEKTROKEARU': { expectedFrom: 'POWER', toConcept: 'ELECTRICITY', reason: 'elektrik enerjisi / elektrik gucu' },
  'L-ELEKTROENERGIE': { expectedFrom: 'POWER', toConcept: 'ELECTRICITY', reason: 'elektrik enerjisi / электроэнергия' },
  'L-ELEKTROSTANTS': { expectedFrom: 'POWER', toConcept: 'POWERPLANT', reason: 'elektrik santrali' },
  'L-ELEKTROSTANTSIE': { expectedFrom: 'POWER', toConcept: 'POWERPLANT', reason: 'elektrik santrali' },
  'L-ENERGETICHESKE': { expectedFrom: 'POWER', toConcept: 'ENERGY', reason: 'enerjiyle ilgili / enerjik' },
  'L-ENERGETIK': { expectedFrom: 'POWER', toConcept: 'ENGINEER', reason: 'enerji muhendisi / uzmani' },
  'L-ELEKTROPKHEX': { expectedFrom: 'POWER', toConcept: 'SAW', reason: 'elektrikli testere (power saw sizintisi)' },
  'L-DERZHAVE': { expectedFrom: 'POWER', toConcept: 'SOVEREIGNTY', reason: 'buyuk devlet, egemenlik / держава' },
  'L-KBD-04506': { expectedFrom: 'POWER', toConcept: 'REIGN_PERIOD', reason: 'hukumranlik donemi' },
  'L-WIKT-KBD-35177': { expectedFrom: 'POWER', toConcept: 'SHOW_OFF', reason: 'guclu gorunmeye calismak (guc sergilemek)' },
  'L-WIKT-KBD-35179': { expectedFrom: 'POWER', toConcept: 'SHOW_OFF', reason: 'kendini guclu ve heybetli gostermeye calismak' },
  'L-WIKT-KBD-35184': { expectedFrom: 'POWER', toConcept: 'SHOW_OFF', reason: 'dinc ve kudretli gorunmeye ozenmek' },

  // NAME (35/37 -> L-C1E ve L-KBD-04594 cekirdekte korunur)
  'L-YUSYF': { expectedFrom: 'NAME', toConcept: 'PERSONAL_NAME', reason: 'ozel kisi adi (Yusuf)' },
  'L-ISHAKE': { expectedFrom: 'NAME', toConcept: 'PERSONAL_NAME', reason: 'ozel kisi adi (Ishak)' },
  'L-ANZOR': { expectedFrom: 'NAME', toConcept: 'PERSONAL_NAME', reason: 'ozel kisi adi (Anzor)' },
  'L-MYSOST': { expectedFrom: 'NAME', toConcept: 'PERSONAL_NAME', reason: 'ozel kisi adi (Misost)' },
  'L-ASTEMYR': { expectedFrom: 'NAME', toConcept: 'PERSONAL_NAME', reason: 'ozel kisi adi (Astemir)' },
  'L-RIM': { expectedFrom: 'NAME', toConcept: 'TOPONYM', reason: 'yer/sehir ozel adi (Roma)' },
  'L-VERIFIED-01085': { expectedFrom: 'NAME', toConcept: 'TOPONYM', reason: 'ulke ozel adi (Vietnam)' },
  'L-VERIFIED-01172': { expectedFrom: 'NAME', toConcept: 'TOPONYM', reason: 'sehir ozel adi (Londra)' },
  'L-KUEAZHETS-E': { expectedFrom: 'NAME', toConcept: 'TOPONYM', reason: 'koy adi / yer adi' },
  'L-PSYTS-E': { expectedFrom: 'NAME', toConcept: 'TOPONYM', reason: 'irmak adi / yer adi' },
  'L-WIKT-KBD-29796': { expectedFrom: 'NAME', toConcept: 'TOPONYM', reason: 'sehir adi / toponim' },
  'L-WIKT-KBD-29804': { expectedFrom: 'NAME', toConcept: 'TOPONYM', reason: 'ulke/devlet adi / toponim' },
  'L-VERIFIED-01751': { expectedFrom: 'NAME', toConcept: 'ETHNONYM', reason: 'Tuva halk/bolge ozel adi' },
  'L-MAZETS-E': { expectedFrom: 'NAME', toConcept: 'MONTH', reason: 'ay adi (takvim)' },
  'L-XASE': { expectedFrom: 'NAME', toConcept: 'COUNCIL_OF_ELDERS', reason: 'meclis (the name of Circassian council sizintisi)' },
  'L-KBD-04757': { expectedFrom: 'NAME', toConcept: 'SWORD', reason: 'kisa kilic (name of a blade sizintisi)' },
  'L-PY-EZEF-EH': { expectedFrom: 'NAME', toConcept: 'GAME', reason: 'kapmaca cocuk oyunu' },
  'L-AUTO-00382': { expectedFrom: 'NAME', toConcept: 'GAME', reason: 'parmak oyunu' },
  'L-WIKT-KBD-29615': { expectedFrom: 'NAME', toConcept: 'GAME', reason: 'atli oyunu' },
  'L-WIKT-KBD-30865': { expectedFrom: 'NAME', toConcept: 'GAME', reason: 'cocuk kalpak paslasma oyunu' },
  'L-WIKT-KBD-30866': { expectedFrom: 'NAME', toConcept: 'GAME', reason: 'cocuk oyunu' },
  'L-WIKT-KBD-30867': { expectedFrom: 'NAME', toConcept: 'GAME', reason: 'kalpak kapma cocuk oyunu' },
  'L-AUTO-00993': { expectedFrom: 'NAME', toConcept: 'HOLIDAY', reason: 'dini bayram' },
  'L-WIKT-KBD-30375': { expectedFrom: 'NAME', toConcept: 'HOLIDAY', reason: 'saban bitisi kutlama bayrami' },
  'L-AUTO-01234': { expectedFrom: 'NAME', toConcept: 'DISEASE', reason: 'koyun hastaligi' },
  'L-WIKT-KBD-29552': { expectedFrom: 'NAME', toConcept: 'DISH', reason: 'dari unu yemegi' },
  'L-WIKT-KBD-29577': { expectedFrom: 'NAME', toConcept: 'RELIGION', reason: 'Hanefi mezhebi' },
  'L-WIKT-KBD-29604': { expectedFrom: 'NAME', toConcept: 'TORAH', reason: 'Tevrat (kutsal kitap)' },
  'L-WIKT-KBD-30313': { expectedFrom: 'NAME', toConcept: 'SNAKE', reason: 'efsanevi yilan' },
  'L-WIKT-KBD-30459': { expectedFrom: 'NAME', toConcept: 'CALENDAR', reason: '12 hayvanli takvim yili' },
  'L-WIKT-KBD-30734': { expectedFrom: 'NAME', toConcept: 'DRESS', reason: 'ozel kesimli elbise' },
  'L-WIKT-KBD-30790': { expectedFrom: 'NAME', toConcept: 'MEDICINE', reason: 'halk ilaci' },
  'L-WIKT-KBD-30797': { expectedFrom: 'NAME', toConcept: 'TACTICS', reason: 'savasma yontemi / taktik' },
  'L-WIKT-KBD-30809': { expectedFrom: 'NAME', toConcept: 'PARTY', reason: 'genclerin duzenledigi parti' },
  'L-APAZHEV-P2-007': { expectedFrom: 'NAME', toConcept: 'CALL_OR_NAME', reason: 'kendine ad/lakap takmak (fiil)' },

  // GLASS (6/8 -> L-ABDZH ve L-APCH cekirdekte korunur)
  'L-STECHAN': { expectedFrom: 'GLASS', toConcept: 'CUP', reason: 'su bardagi / стакан' },
  'L-RYUMKE': { expectedFrom: 'GLASS', toConcept: 'CUP', reason: 'kucuk kadeh / рюмка' },
  'L-ILYP1E': { expectedFrom: 'GLASS', toConcept: 'CONTAINER', reason: 'kap, hazne (bozuk en=glass sizintisi)' },
  'L-SHKHYNYLE': { expectedFrom: 'GLASS', toConcept: 'CONTAINER', reason: 'kap, sefertasi (bozuk en=glass sizintisi)' },
  'L-ABDZHYBZ': { expectedFrom: 'GLASS', toConcept: 'GLASSCUTTER', reason: 'cam kesici / elmastras' },
  'L-ABDZHYFE': { expectedFrom: 'GLASS', toConcept: 'GLASSY', reason: 'camsi, cam gibi (sifat)' },

  // WORKER (10/18 -> 7 cekirdek isci + L-SHCHYLAZHE korunur)
  'L-LEZHEGHU': { expectedFrom: 'WORKER', toConcept: 'COLLEAGUE', reason: 'mesai arkadasi / напарник' },
  'L-L-YSHCH-E': { expectedFrom: 'WORKER', toConcept: 'FARMHAND', reason: 'tarim iscisi, irgat / батрак' },
  'L-KBD-03312': { expectedFrom: 'WORKER', toConcept: 'FARMHAND', reason: 'irgat, rencber / батрак' },
  'L-TEDZAK-UE': { expectedFrom: 'WORKER', toConcept: 'PRINTER', reason: 'basici / printer' },
  'L-MARSHYNERYLAZHE': { expectedFrom: 'WORKER', toConcept: 'OPERATOR', reason: 'makinist / operator' },
  'L-HEPEUKUEPEU': { expectedFrom: 'WORKER', toConcept: 'ASSISTANT', reason: 'yardimci, cirak / assistant' },
  'L-UEXUSHCH-E': { expectedFrom: 'WORKER', toConcept: 'CLERK', reason: 'memur, gorevli / служащий' },
  'L-XIMIK': { expectedFrom: 'WORKER', toConcept: 'CHEMIST', reason: 'kimyager / химик' },
  'L-LITEYSHCHIK': { expectedFrom: 'WORKER', toConcept: 'FOUNDRY', reason: 'dokumcu / литейщик' },
  'L-RABKOR': { expectedFrom: 'WORKER', toConcept: 'CORRESPONDENT', reason: 'isci muhabir / рабкор' },

  // CHARACTER (5/7 -> L-HEL-SHCHEN ve L-SHENY cekirdekte korunur)
  'L-GULHEF': { expectedFrom: 'CHARACTER', toConcept: 'BRAKE', reason: 'araba freni / тормоз (agir kavram hatasi)' },
  'L-REKOMENDATSIE': { expectedFrom: 'CHARACTER', toConcept: 'RECOMMENDATION', reason: 'tavsiye, oneri (character reference sizintisi)' },
  'L-USLOVNAGHE': { expectedFrom: 'CHARACTER', toConcept: 'CONDITIONALLY', reason: 'sartlilik, kosulluluk (conditional character sizintisi)' },
  'L-KBD-03810': { expectedFrom: 'CHARACTER', toConcept: 'HERO', reason: 'edebi karakter, kahraman / персонаж' },
  'L-HELSHCHEN': { expectedFrom: 'CHARACTER', toConcept: 'BEHAVIOR', reason: 'davranissal / behavioral (fiil)' },
};

// Turetilmis ('derived', 78 kayit) icindeki 4 dogrulanmis kavram/POS/ceviri duzeltmesi
interface DerivedFixSpec {
  expectedConceptId: string;
  toConceptId: string;
  posFix?: string;
  enFix?: string;
  ruFix?: string;
  reason: string;
}

const DERIVED_FIXES: Record<string, DerivedFixSpec> = {
  'L-P-UNYGHE': {
    expectedConceptId: 'YEAR',
    toConceptId: 'EDUCATION',
    posFix: 'noun',
    enFix: 'upbringing, education',
    ruFix: 'воспитание',
    reason: 'ПӀуныгъэ: bozuk propn/YEAR ("year"/"год") -> noun/EDUCATION ("Eğitme, yetiştirme").',
  },
  'L-GHEHEZYRYN': {
    expectedConceptId: 'READY',
    toConceptId: 'PREPARE',
    reason: 'гъэхьэзырын (Hazırlamak, verb): durumsal READY yerine eylem PREPARE.',
  },
  'L-YAKHUEUGUESHYN': {
    expectedConceptId: 'DELIVER',
    toConceptId: 'DISTRIBUTE',
    enFix: 'distribute, share among',
    reason: 'яхуэугуэшын (üleştirmek / разделить между): DELIVER yerine DISTRIBUTE.',
  },
  'L-F1YGENSHE': {
    expectedConceptId: 'IN_VAIN',
    toConceptId: 'USELESS',
    reason: 'фӀыгъэншэ (yararsız, faydasız, adj): zarf IN_VAIN yerine sıfat USELESS.',
  },
};

function main(): void {
  const lexemes = readJsonClean<any[]>(LEX_PATH);
  const concepts = readJsonClean<any[]>(CONCEPTS_PATH);

  const byId = new Map<string, any>();
  for (const lx of lexemes) {
    byId.set(String(lx.id), lx);
  }

  const conceptMap = new Map<string, any>();
  for (const c of concepts) {
    conceptMap.set(String(c.id), c);
  }

  // Yeni kavramlarin cakismadigini dogrula
  for (const nc of NEW_CONCEPTS) {
    if (conceptMap.has(nc.id)) {
      throw new Error(`Yeni kavram ID'si concepts.json'da zaten mevcut: ${nc.id}`);
    }
    conceptMap.set(nc.id, nc);
  }

  // Tum hedef kavramlarin mevcut/eklenen kavramlarda bulundugunu dogrula
  for (const [lid, spec] of Object.entries(SIX_RELINKS)) {
    const lx = byId.get(lid);
    if (!lx) throw new Error(`Eksik lexeme (SIX_RELINKS): ${lid}`);
    if (lx.conceptId !== spec.expectedFrom) {
      throw new Error(`${lid} beklenen conceptId=${spec.expectedFrom} degil: ${lx.conceptId}`);
    }
    if (!conceptMap.has(spec.toConcept)) {
      throw new Error(`Hedef kavram bulunamadi (${lid}): ${spec.toConcept}`);
    }
  }

  for (const [lid, spec] of Object.entries(DERIVED_FIXES)) {
    const lx = byId.get(lid);
    if (!lx) throw new Error(`Eksik lexeme (DERIVED_FIXES): ${lid}`);
    if ((lx.etymologyType || '').toLowerCase() !== 'derived') {
      throw new Error(`${lid} derived degil: ${lx.etymologyType}`);
    }
    if (lx.conceptId !== spec.expectedConceptId) {
      throw new Error(`${lid} beklenen conceptId=${spec.expectedConceptId} degil: ${lx.conceptId}`);
    }
    if (!conceptMap.has(spec.toConceptId)) {
      throw new Error(`Hedef kavram bulunamadi (${lid}): ${spec.toConceptId}`);
    }
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });

  // 1) 6 Hedef Kavram denetim CSV (102 satir)
  const sixRows: string[] = [
    ['conceptId', 'lexemeId', 'form', 'dialect', 'pos', 'etymologyType', 'donorLanguage', 'action', 'newConceptId', 'tr', 'reason'].join(','),
  ];
  let sixCount = 0;
  let sixRelinkCount = 0;

  for (const lx of lexemes) {
    const cid = String(lx.conceptId || '');
    if (!TARGET_SIX_CONCEPTS.has(cid)) continue;
    sixCount += 1;
    const lid = String(lx.id);
    const relink = SIX_RELINKS[lid];
    const donor = (lx.etymology && typeof lx.etymology === 'object' ? lx.etymology.donorLanguage : undefined) || lx.donorLanguage || '';
    const tr = lx.translations?.tr || lx.tr || '';

    sixRows.push(
      [
        cid,
        lid,
        lx.form || '',
        lx.dialect || '',
        lx.pos || '',
        lx.etymologyType || '',
        donor,
        relink ? 'RELINK' : 'KEEP_CORE',
        relink ? relink.toConcept : cid,
        tr,
        relink ? relink.reason : 'Cekirdek kavramla anlamca uyumlu -> korundu.',
      ]
        .map(csvCell)
        .join(','),
    );
    if (relink) sixRelinkCount += 1;
  }
  fs.writeFileSync(SIX_CSV_PATH, '\uFEFF' + sixRows.join('\n') + '\n', 'utf-8');

  // 2) Turetilmis ('derived') denetim CSV (78 satir)
  const derivedRows: string[] = [
    ['lexemeId', 'form', 'dialect', 'pos', 'conceptId', 'action', 'newConceptId', 'tr', 'en', 'ru', 'reason'].join(','),
  ];
  let derivedTotal = 0;
  let derivedFixCount = 0;

  for (const lx of lexemes) {
    if ((lx.etymologyType || '').trim().toLowerCase() !== 'derived' || lx.status === 'uncertain') continue;
    derivedTotal += 1;
    const lid = String(lx.id);
    const dfix = DERIVED_FIXES[lid];
    derivedRows.push(
      [
        lid,
        lx.form || '',
        lx.dialect || '',
        lx.pos || '',
        lx.conceptId || '',
        dfix ? 'FIX' : 'KEEP',
        dfix ? dfix.toConceptId : lx.conceptId || '',
        lx.translations?.tr || '',
        lx.translations?.en || '',
        lx.translations?.ru || '',
        dfix ? dfix.reason : 'Turetilmis kok/anlam/kavram uyumu dogrulandi.',
      ]
        .map(csvCell)
        .join(','),
    );
    if (dfix) derivedFixCount += 1;
  }
  fs.writeFileSync(DERIVED_CSV_PATH, '\uFEFF' + derivedRows.join('\n') + '\n', 'utf-8');

  // Yetim kavram veya L-SHE ihlali on kontrolu
  const simulatedCounts = new Map<string, number>();
  for (const lx of lexemes) {
    const lid = String(lx.id);
    let cid = String(lx.conceptId || '').trim();
    if (lid in SIX_RELINKS) cid = SIX_RELINKS[lid].toConcept;
    else if (lid in DERIVED_FIXES) cid = DERIVED_FIXES[lid].toConceptId;
    if (cid) simulatedCounts.set(cid, (simulatedCounts.get(cid) || 0) + 1);
  }
  for (const nc of NEW_CONCEPTS) {
    if ((simulatedCounts.get(nc.id) || 0) < 1) {
      throw new Error(`Yeni eklenen kavram yetim kaliyor: ${nc.id}`);
    }
  }
  for (const oldCid of [...TARGET_SIX_CONCEPTS, 'YEAR', 'READY', 'DELIVER', 'IN_VAIN']) {
    if ((simulatedCounts.get(oldCid) || 0) < 1) {
      throw new Error(`Eski kavram tamamen bosalip yetim kaliyor: ${oldCid}`);
    }
  }

  if (APPLY) {
    fs.mkdirSync(BACKUP_ROOT, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const lexBackup = path.join(BACKUP_ROOT, `lexemes_pre_concept001_${stamp}.json`);
    const conBackup = path.join(BACKUP_ROOT, `concepts_pre_concept001_${stamp}.json`);
    fs.copyFileSync(LEX_PATH, lexBackup);
    fs.copyFileSync(CONCEPTS_PATH, conBackup);

    for (const [lid, spec] of Object.entries(SIX_RELINKS)) {
      if (lid === 'L-SHE') throw new Error('L-SHE karantina ihlali!');
      const lx = byId.get(lid)!;
      lx.conceptId = spec.toConcept;
      if ('concept' in lx) lx.concept = spec.toConcept;
      if (Array.isArray(lx.conceptIds) && lx.conceptIds.length > 0) {
        lx.conceptIds = [spec.toConcept, ...lx.conceptIds.filter((c: string) => c !== spec.toConcept && c !== spec.expectedFrom)];
      }
    }

    for (const [lid, spec] of Object.entries(DERIVED_FIXES)) {
      if (lid === 'L-SHE') throw new Error('L-SHE karantina ihlali!');
      const lx = byId.get(lid)!;
      lx.conceptId = spec.toConceptId;
      if ('concept' in lx) lx.concept = spec.toConceptId;
      if (Array.isArray(lx.conceptIds) && lx.conceptIds.length > 0) {
        lx.conceptIds = [spec.toConceptId, ...lx.conceptIds.filter((c: string) => c !== spec.toConceptId && c !== spec.expectedConceptId)];
      }
      if (spec.posFix) {
        lx.pos = spec.posFix;
        lx.partOfSpeech = spec.posFix;
      }
      if (spec.enFix) {
        lx.en = spec.enFix;
        lx.translations = { ...(lx.translations || {}), en: spec.enFix };
        if (Array.isArray(lx.senses) && lx.senses.length > 0) {
          lx.senses[0] = { ...lx.senses[0], en: spec.enFix };
        }
      }
      if (spec.ruFix) {
        lx.ru = spec.ruFix;
        lx.translations = { ...(lx.translations || {}), ru: spec.ruFix };
        if (Array.isArray(lx.senses) && lx.senses.length > 0) {
          lx.senses[0] = { ...lx.senses[0], ru: spec.ruFix };
        }
      }
    }

    for (const nc of NEW_CONCEPTS) {
      concepts.push(nc);
    }

    writeCompactAtomic(LEX_PATH, lexemes);
    writeCompactAtomic(CONCEPTS_PATH, concepts);

    console.log(
      JSON.stringify(
        {
          mode: 'APPLY',
          sixConceptMembersAudited: sixCount,
          sixConceptRelinksApplied: sixRelinkCount,
          derivedAudited: derivedTotal,
          derivedFixesApplied: derivedFixCount,
          newConceptsAdded: NEW_CONCEPTS.length,
          totalConceptsNow: concepts.length,
          backups: [lexBackup, conBackup],
        },
        null,
        2,
      ),
    );
    console.log('Morfolojik onbellekler esitleniyor (sync-morphology-caches.ts --apply)...');
    execFileSync('npx', ['tsx', 'scripts/sync-morphology-caches.ts', '--apply', '--step=all'], {
      stdio: 'inherit',
      shell: true,
    });
  } else {
    console.log(
      JSON.stringify(
        {
          mode: 'DRY_RUN',
          sixConceptMembersAudited: sixCount,
          sixConceptRelinksPlanned: sixRelinkCount,
          derivedAudited: derivedTotal,
          derivedFixesPlanned: derivedFixCount,
          newConceptsPlanned: NEW_CONCEPTS.length,
          csvFiles: [SIX_CSV_PATH, DERIVED_CSV_PATH],
        },
        null,
        2,
      ),
    );
  }
}

main();
