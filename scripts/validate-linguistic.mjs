#!/usr/bin/env node
/**
 * Linguistik Veri Dogrulama (CI & Lokal Kilidi)
 * =============================================
 * public/data/linguistic/{lexemes,roots,families}.json uzerinde
 * kanonik kurallari ve gerileme sinirlarini denetler.
 * Hata varsa exit code 1 ile cikar.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const LEXEMES_PATH = path.join(ROOT_DIR, 'public', 'data', 'linguistic', 'lexemes.json');
const ROOTS_PATH = path.join(ROOT_DIR, 'public', 'data', 'linguistic', 'roots.json');
const FAMILIES_PATH = path.join(ROOT_DIR, 'public', 'data', 'linguistic', 'families.json');
const WORD_FAMILIES_PATH = path.join(ROOT_DIR, 'public', 'data', 'linguistic', 'word_families.json');

const ALLOWED_POS = new Set([
  'noun', 'verb', 'adj', 'adv', 'phrase', 'propn', 'interj',
  'num', 'part', 'pron', 'prefix', 'adp', 'symbol', 'conj',
]);
const ALLOWED_DIALECTS = new Set(['KBD', 'ADY', 'COMMON']);

// Baseline ust sinirlari (gerilemeyi engeller)
// Not: 2026-11-25 05:25 civari paralel kurasyon +47 yeni lexeme (40842 -> 40889) ekledi;
// ROOT-AUGMENT-001 B2 (-36 root bos) sonrasi guncel baz cizgi asagidadir.
// 2026-11-25 05:50 (Bas Mimar talimati): paralel kurasyon baz cizgisi guncellendi.
const MAX_POS_EMPTY = 0;
const MAX_WF_EMPTY = 3246;
const MAX_ROOT_EMPTY = 7070;
const MAX_ROOT_EMPTY_NATIVE = 5061;

function readJson(filePath) {
  const raw = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '');
  return JSON.parse(raw);
}

const lexemes = readJson(LEXEMES_PATH);
const roots = readJson(ROOTS_PATH);
const rootIdSet = new Set(roots.map((r) => r.id));

const seenIds = new Set();
let dupIds = 0;
let missingCore = 0;
let badDialect = 0;
let badPos = 0;
let posMismatch = 0;
let posEmpty = 0;
let rootIdMissingWhenRids = 0;
let rootIdMismatch = 0;
let conceptIdMismatch = 0;
let conceptEmpty = 0;
let brokenRootRef = 0;
let wfEmpty = 0;
let rootEmpty = 0;
let rootEmptyNative = 0;
let independentAdyUnlinked = 0;

const lexemeIdsByRoot = new Map();
const lexemeIdsByWf = new Map();
const conceptsByRoot = new Map();
const lemmaCountByRoot = new Map();
const conceptsByWf = new Map();
const rootIdsByWf = new Map();
const dialectsByWf = new Map();
const lemmaCountByWf = new Map();
const CYRILLIC_IPA_RE = /[А-Яа-яЁёӀӏІі]/;
let legacyIdCollision = 0;
let ipaCyrillicLeak = 0;
let forbiddenFreqFieldCount = 0;

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function setsEqual(aSet, arr) {
  const bSet = new Set(Array.isArray(arr) ? arr : []);
  if (aSet.size !== bSet.size) return false;
  for (const item of aSet) {
    if (!bSet.has(item)) return false;
  }
  return true;
}

function arrayMatchesSet(aSet, arr) {
  if (!Array.isArray(arr)) return false;
  if (arr.length !== aSet.size) return false;
  const seen = new Set();
  for (const item of arr) {
    if (typeof item !== 'string' || !aSet.has(item) || seen.has(item)) return false;
    seen.add(item);
  }
  return seen.size === aSet.size;
}

function dialectsEqual(expectedMap, actualObj) {
  if (!isPlainObject(actualObj)) return false;
  const keys = Object.keys(actualObj);
  if (keys.length !== expectedMap.size) return false;
  for (const [k, v] of expectedMap.entries()) {
    if (actualObj[k] !== v) return false;
  }
  return true;
}

for (const x of lexemes) {
  const id = x?.id;
  if (!id) {
    missingCore += 1;
    continue;
  }
  for (const fk of ['corpusFrequency', 'frequency', 'freq', 'corpusFrequencyKbd', 'corpusFrequencyAdy']) {
    if (hasOwn(x, fk)) forbiddenFreqFieldCount += 1;
  }
  if (seenIds.has(id)) dupIds += 1;
  seenIds.add(id);

  if (typeof x.ipa === 'string' && x.ipa.trim() && CYRILLIC_IPA_RE.test(x.ipa)) {
    ipaCyrillicLeak += 1;
  }

  if (!x.form || !x.meaning || !Array.isArray(x.senses) || x.senses.length === 0) {
    missingCore += 1;
  }
  if (!ALLOWED_DIALECTS.has(x.dialect)) {
    badDialect += 1;
  }

  const p = x.pos;
  const po = x.partOfSpeech;
  if (!p && !po) {
    posEmpty += 1;
  } else {
    if (!ALLOWED_POS.has(p)) badPos += 1;
    if (p !== po) posMismatch += 1;
  }

  const rid = x.rootId;
  const rids = Array.isArray(x.rootIds) ? x.rootIds : [];
  if (rids.length > 0) {
    if (!rid) rootIdMissingWhenRids += 1;
    else if (rid !== rids[0]) rootIdMismatch += 1;
    for (const r of rids) {
      if (!rootIdSet.has(r)) brokenRootRef += 1;
    }
  }
  if (rid && !rootIdSet.has(rid)) {
    brokenRootRef += 1;
  }

  if (!x.conceptId || !String(x.conceptId).trim()) {
    conceptEmpty += 1;
  }
  const cids = Array.isArray(x.conceptIds) ? x.conceptIds : [];
  if (cids.length > 0 && x.conceptId !== cids[0]) {
    conceptIdMismatch += 1;
  }

  if (rid) {
    if (!lexemeIdsByRoot.has(rid)) lexemeIdsByRoot.set(rid, new Set());
    lexemeIdsByRoot.get(rid).add(id);
    if (typeof x.conceptId === 'string' && x.conceptId.trim()) {
      if (!conceptsByRoot.has(rid)) conceptsByRoot.set(rid, new Set());
      conceptsByRoot.get(rid).add(x.conceptId.trim());
    }
    if (x.isLemma === true) {
      lemmaCountByRoot.set(rid, (lemmaCountByRoot.get(rid) || 0) + 1);
    }
  }

  const isUnlinkedIndependentAdy =
    x.dialect === 'ADY' &&
    String(x.notes || '').startsWith('ADY ingestion pipeline') &&
    !rid &&
    rids.length === 0 &&
    !x.wordFamilyId;
  if (isUnlinkedIndependentAdy) {
    independentAdyUnlinked += 1;
  }

  if (!rid && rids.length === 0 && !isUnlinkedIndependentAdy) {
    rootEmpty += 1;
    // ADR-GOV-017: loanword, borrowed ve loan_compound yerli kok kuyruguna girmez
    if (x.etymologyType !== 'loanword' && x.etymologyType !== 'borrowed' && x.etymologyType !== 'loan_compound') {
      rootEmptyNative += 1;
    }
  }

  if (!x.wordFamilyId) {
    if (!isUnlinkedIndependentAdy) wfEmpty += 1;
  } else {
    const wfid = x.wordFamilyId;
    if (!lexemeIdsByWf.has(wfid)) lexemeIdsByWf.set(wfid, new Set());
    lexemeIdsByWf.get(wfid).add(id);

    if (typeof x.conceptId === 'string' && x.conceptId.trim()) {
      if (!conceptsByWf.has(wfid)) conceptsByWf.set(wfid, new Set());
      conceptsByWf.get(wfid).add(x.conceptId.trim());
    }
    if (x.dialect) {
      if (!dialectsByWf.has(wfid)) dialectsByWf.set(wfid, new Map());
      const dMap = dialectsByWf.get(wfid);
      dMap.set(x.dialect, (dMap.get(x.dialect) || 0) + 1);
    }
    if (x.isLemma === true) {
      lemmaCountByWf.set(wfid, (lemmaCountByWf.get(wfid) || 0) + 1);
    }
    if (!rootIdsByWf.has(wfid)) rootIdsByWf.set(wfid, new Set());
    const wfRootSet = rootIdsByWf.get(wfid);
    if (rids.length > 0) {
      for (const r of rids) {
        if (rootIdSet.has(r)) wfRootSet.add(r);
      }
    } else if (rid && rootIdSet.has(rid)) {
      wfRootSet.add(rid);
    }
  }
}

let rootMemberDrift = 0;
let rootWfMemberDrift = 0;
let rootWfConceptDrift = 0;
let rootWfTotalDrift = 0;
let rootWfLemmaDrift = 0;
for (const r of roots) {
  if (hasOwn(r, 'corpusFrequency')) forbiddenFreqFieldCount += 1;
  if (isPlainObject(r.productivity)) {
    for (const fk of ['corpusFrequency', 'adyFreq', 'kbdFreq']) {
      if (hasOwn(r.productivity, fk)) forbiddenFreqFieldCount += 1;
    }
  }
  const expected = lexemeIdsByRoot.get(r.id) || new Set();
  const expectedConcepts = conceptsByRoot.get(r.id) || new Set();
  if (!setsEqual(expected, r.lexemeIds)) rootMemberDrift += 1;
  if (isPlainObject(r.wordFamily)) {
    if (isPlainObject(r.wordFamily.productivity) && hasOwn(r.wordFamily.productivity, 'corpusFrequency')) {
      forbiddenFreqFieldCount += 1;
    }
    if (!setsEqual(expected, r.wordFamily.lexemeIds)) rootWfMemberDrift += 1;
    if (!arrayMatchesSet(expectedConcepts, r.wordFamily.conceptIds)) rootWfConceptDrift += 1;
    if (
      isPlainObject(r.wordFamily.productivity) &&
      'totalLexemes' in r.wordFamily.productivity &&
      r.wordFamily.productivity.totalLexemes !== expected.size
    ) {
      rootWfTotalDrift += 1;
    }
    if (
      isPlainObject(r.wordFamily.productivity) &&
      'lemmaCount' in r.wordFamily.productivity &&
      r.wordFamily.productivity.lemmaCount !== (lemmaCountByRoot.get(r.id) || 0)
    ) {
      rootWfLemmaDrift += 1;
    }
  }
}

const checks = [
  ['Mukerrer ID', dupIds, 0],
  ['Eksik cekirdek alan (id/form/meaning/senses)', missingCore, 0],
  ['Gecersiz dialect', badDialect, 0],
  ['Gecersiz POS etiketi', badPos, 0],
  ['POS catismasi (pos != partOfSpeech)', posMismatch, 0],
  ['rootId bos ama rootIds dolu', rootIdMissingWhenRids, 0],
  ['rootId != rootIds[0]', rootIdMismatch, 0],
  ['Bos conceptId', conceptEmpty, 0],
  ['conceptId != conceptIds[0] (conceptIds varsa)', conceptIdMismatch, 0],
  ['Kirik rootId/rootIds referansi', brokenRootRef, 0],
  ['roots.lexemeIds <-> lexemes.rootId sapmasi', rootMemberDrift, 0],
  ['roots.wordFamily.lexemeIds sapmasi', rootWfMemberDrift, 0],
  ['roots.wordFamily.conceptIds sapmasi', rootWfConceptDrift, 0],
  ['roots.wordFamily.productivity.totalLexemes', rootWfTotalDrift, 0],
  ['roots.wordFamily.productivity.lemmaCount', rootWfLemmaDrift, 0],
  [`Bos POS (baseline <= ${MAX_POS_EMPTY})`, posEmpty, MAX_POS_EMPTY],
  [`Bos wordFamilyId (baseline <= ${MAX_WF_EMPTY})`, wfEmpty, MAX_WF_EMPTY],
  [`Bos rootId ham (baseline <= ${MAX_ROOT_EMPTY})`, rootEmpty, MAX_ROOT_EMPTY],
  [`Bos rootId native (baseline <= ${MAX_ROOT_EMPTY_NATIVE})`, rootEmptyNative, MAX_ROOT_EMPTY_NATIVE],
];

let familiesList = null;
if (fs.existsSync(FAMILIES_PATH)) {
  const families = readJson(FAMILIES_PATH);
  familiesList = families;
  const famIds = new Set(families.map((f) => f.id));
  const famOwnedIds = new Set(
    families
      .filter((f) => Boolean(f.rootId) || (Array.isArray(f.rootIds) && f.rootIds.length > 0))
      .map((f) => f.id),
  );
  let brokenWfRef = 0;
  let wfOwnedRootless = 0;
  let famMemberDrift = 0;
  let famLexemeCountDrift = 0;
  let famDialectsDrift = 0;
  let famConceptIdsDrift = 0;
  let famRootIdsDrift = 0;
  let famRootCountDrift = 0;
  for (const x of lexemes) {
    if (x.wordFamilyId && !famIds.has(x.wordFamilyId)) brokenWfRef += 1;
    if (x.wordFamilyId && famOwnedIds.has(x.wordFamilyId) && !x.rootId && !(Array.isArray(x.rootIds) && x.rootIds.length > 0)) {
      wfOwnedRootless += 1;
    }
  }
  for (const f of families) {
    if (hasOwn(f, 'corpusFrequency')) forbiddenFreqFieldCount += 1;
    if (isPlainObject(f.productivity) && hasOwn(f.productivity, 'corpusFrequency')) forbiddenFreqFieldCount += 1;
    const expected = lexemeIdsByWf.get(f.id) || new Set();
    const expectedDialects = dialectsByWf.get(f.id) || new Map();
    const expectedConcepts = conceptsByWf.get(f.id) || new Set();
    const expectedRoots = rootIdsByWf.get(f.id) || new Set();
    if (!setsEqual(expected, f.lexemeIds)) famMemberDrift += 1;
    if (f.lexemeCount !== expected.size) famLexemeCountDrift += 1;
    if (!dialectsEqual(expectedDialects, f.dialects)) famDialectsDrift += 1;
    if (!arrayMatchesSet(expectedConcepts, f.conceptIds)) famConceptIdsDrift += 1;
    if (!arrayMatchesSet(expectedRoots, f.rootIds)) famRootIdsDrift += 1;
    if (typeof f.rootCount !== 'number' || f.rootCount !== expectedRoots.size) famRootCountDrift += 1;
  }
  checks.push(['Kirik wordFamilyId (families.json)', brokenWfRef, 0]);
  checks.push(['Sahipli WF bagli ama lexeme koksuz', wfOwnedRootless, 0]);
  checks.push(['families.lexemeIds <-> wordFamilyId sapmasi', famMemberDrift, 0]);
  checks.push(['families.lexemeCount sapmasi', famLexemeCountDrift, 0]);
  checks.push(['families.dialects sapmasi', famDialectsDrift, 0]);
  checks.push(['families.conceptIds sapmasi', famConceptIdsDrift, 0]);
  checks.push(['families.rootIds sapmasi', famRootIdsDrift, 0]);
  checks.push(['families.rootCount sapmasi', famRootCountDrift, 0]);
}

if (fs.existsSync(WORD_FAMILIES_PATH)) {
  const wfRaw = readJson(WORD_FAMILIES_PATH);
  const wfList = Array.isArray(wfRaw) ? wfRaw : (wfRaw.families || []);
  const wfIds = new Set(wfList.map((f) => f.id));
  const FAMILIES_ONLY_KEYS = ['kind', 'rootCount', 'lexemeCount', 'corpusFrequency', 'dialects'];
  let brokenLegacyWf = 0;
  let wfMemberDrift = 0;
  let wfTotalLexemesDrift = 0;
  let wfLemmaCountDrift = 0;
  let wfConceptIdsDrift = 0;
  let wfSchemaViolation = 0;
  for (const x of lexemes) {
    if (x.wordFamilyId && !wfIds.has(x.wordFamilyId)) brokenLegacyWf += 1;
  }
  for (const f of wfList) {
    if (hasOwn(f, 'corpusFrequency')) forbiddenFreqFieldCount += 1;
    if (isPlainObject(f.productivity)) {
      if (hasOwn(f.productivity, 'corpusFrequency')) forbiddenFreqFieldCount += 1;
      if (hasOwn(f.productivity, 'mostFrequentLexemeId')) forbiddenFreqFieldCount += 1;
    }
    const expected = lexemeIdsByWf.get(f.id) || new Set();
    const expectedConcepts = conceptsByWf.get(f.id) || new Set();
    const expectedLemmas = lemmaCountByWf.get(f.id) || 0;
    if (!setsEqual(expected, f.lexemeIds)) wfMemberDrift += 1;
    if (
      isPlainObject(f.productivity) &&
      'totalLexemes' in f.productivity &&
      f.productivity.totalLexemes !== expected.size
    ) {
      wfTotalLexemesDrift += 1;
    }
    if (
      isPlainObject(f.productivity) &&
      'lemmaCount' in f.productivity &&
      f.productivity.lemmaCount !== expectedLemmas
    ) {
      wfLemmaCountDrift += 1;
    }
    if (!arrayMatchesSet(expectedConcepts, f.conceptIds)) wfConceptIdsDrift += 1;
    const badSchema =
      typeof f?.id !== 'string' ||
      !f.id.trim() ||
      !Array.isArray(f.lexemeIds) ||
      !Array.isArray(f.conceptIds) ||
      FAMILIES_ONLY_KEYS.some((k) => k in f) ||
      ('productivity' in f && !isPlainObject(f.productivity)) ||
      (isPlainObject(f.productivity) && ('lexemeCount' in f.productivity || 'conceptCount' in f.productivity));
    if (badSchema) wfSchemaViolation += 1;
  }
  let famWfCrossDrift = 0;
  if (familiesList) {
    const famById = new Map(familiesList.map((f) => [f.id, f]));
    const wfById = new Map(wfList.map((f) => [f.id, f]));
    if (famById.size !== wfById.size) famWfCrossDrift += Math.abs(famById.size - wfById.size);
    for (const [id, famObj] of famById.entries()) {
      const wfObj = wfById.get(id);
      if (!wfObj) { famWfCrossDrift += 1; continue; }
      const famLexSet = new Set(Array.isArray(famObj.lexemeIds) ? famObj.lexemeIds : []);
      const famConSet = new Set(Array.isArray(famObj.conceptIds) ? famObj.conceptIds : []);
      if (!setsEqual(famLexSet, wfObj.lexemeIds) || !setsEqual(famConSet, wfObj.conceptIds)) {
        famWfCrossDrift += 1;
      }
    }
  }
  checks.push(['Kirik wordFamilyId (word_families.json)', brokenLegacyWf, 0]);
  checks.push(['word_families.lexemeIds sapmasi', wfMemberDrift, 0]);
  checks.push(['word_families.productivity.totalLexemes', wfTotalLexemesDrift, 0]);
  checks.push(['word_families.productivity.lemmaCount', wfLemmaCountDrift, 0]);
  checks.push(['word_families.conceptIds sapmasi', wfConceptIdsDrift, 0]);
  checks.push(['families <-> word_families capraz esitlik', famWfCrossDrift, 0]);
  checks.push(['word_families sema butunlugu ihlali', wfSchemaViolation, 0]);
}
checks.push(['Kanonik JSON yasakli frekans alani', forbiddenFreqFieldCount, 0]);
// TASK-CANONICAL-INTEGRITY-GUARD-046: legacyIds <-> aktif ID catismasi ve IPA Kiril sizintisi
for (const x of lexemes) {
  if (!x || !Array.isArray(x.legacyIds)) continue;
  for (const leg of x.legacyIds) {
    if (typeof leg === 'string' && leg !== x.id && seenIds.has(leg)) {
      legacyIdCollision += 1;
    }
  }
}
checks.push(['legacyIds <-> aktif ID catismasi', legacyIdCollision, 0]);
checks.push(['IPA alaninda Kiril karakter sizintisi', ipaCyrillicLeak, 0]);

// === P0: Concept Registry (concepts.json) kontrolleri ===
{
  const CONCEPTS_PATH = path.join(ROOT_DIR, 'public', 'data', 'linguistic', 'concepts.json');
  const CONCEPT_WHITELIST_PATH = path.join(ROOT_DIR, 'public', 'data', 'linguistic', 'concept-whitelist.json');
  if (!fs.existsSync(CONCEPTS_PATH)) {
    console.error('[FAIL] concepts.json bulunamadi: ' + CONCEPTS_PATH);
    process.exit(1);
  }
  const concepts = readJson(CONCEPTS_PATH);
  const conceptIds = new Set();
  let conceptDup = 0;
  let conceptEmptyTr = 0;
  let conceptBadStatus = 0;
  const activeConceptIdsInRegistry = new Set();
  for (const c of concepts) {
    const id = (c && typeof c.id === 'string') ? c.id.trim() : '';
    if (!id) { conceptDup += 1; continue; }
    if (conceptIds.has(id)) conceptDup += 1;
    conceptIds.add(id);
    if (c.status === 'active') activeConceptIdsInRegistry.add(id);
    if (typeof c.tr !== 'string' || !c.tr.trim()) conceptEmptyTr += 1;
    if (c.status !== 'active') conceptBadStatus += 1;
  }
  // Kural 1: her lexeme conceptId concepts.json icinde olmali
  let missingConceptRef = 0;
  let brokenSenseConceptRef = 0;
  let brokenSenseConceptIdsArrRef = 0;
  let senseConceptIdArrMismatch = 0;
  let singleSenseConceptMismatch = 0;
  let multiSenseTopConceptMissing = 0;
  const activeConceptIds = new Set();
  for (const x of lexemes) {
    const cid = typeof x.conceptId === 'string' ? x.conceptId.trim() : '';
    if (cid) {
      activeConceptIds.add(cid);
      if (!conceptIds.has(cid)) missingConceptRef += 1;
    }
    const senses = Array.isArray(x.senses) ? x.senses : [];
    const senseCids = [];
    for (const s of senses) {
      if (!s || typeof s !== 'object') continue;
      const sc = typeof s.conceptId === 'string' ? s.conceptId.trim() : '';
      if (sc) {
        senseCids.push(sc);
        if (!activeConceptIdsInRegistry.has(sc)) brokenSenseConceptRef += 1;
      }
      if (Array.isArray(s.conceptIds)) {
        const arr = s.conceptIds.map((v) => String(v || '').trim()).filter(Boolean);
        for (const sc2 of arr) {
          if (!activeConceptIdsInRegistry.has(sc2)) brokenSenseConceptIdsArrRef += 1;
        }
        if (sc && arr.length > 0 && arr[0] !== sc) senseConceptIdArrMismatch += 1;
      }
    }
    if (senses.length === 1 && senseCids.length === 1 && cid && senseCids[0] !== cid) {
      singleSenseConceptMismatch += 1;
    }
    if (senses.length > 1 && senseCids.length > 0 && cid && !senseCids.includes(cid)) {
      multiSenseTopConceptMissing += 1;
    }
  }
  // Kural 2: concepts.json kayitlari aktif veya whitelist'te olmali
  const whitelistIds = new Set();
  if (fs.existsSync(CONCEPT_WHITELIST_PATH)) {
    const wl = readJson(CONCEPT_WHITELIST_PATH);
    for (const w of wl) {
      const wid = (w && typeof w === 'object') ? String(w.id || '').trim() : String(w || '').trim();
      if (wid) whitelistIds.add(wid);
    }
  }
  let orphanConcepts = 0;
  for (const id of conceptIds) {
    if (!activeConceptIds.has(id) && !whitelistIds.has(id)) orphanConcepts += 1;
  }
  checks.push(['Kirik conceptId (concepts.json eksigi)', missingConceptRef, 0]);
  checks.push(['Yetim concept (whitelist disi, kullanilmayan)', orphanConcepts, 0]);
  checks.push(['Mukerrer concept id (concepts.json)', conceptDup, 0]);
  checks.push(['Bos TR / gecersiz status (concepts.json)', conceptEmptyTr + conceptBadStatus, 0]);
  checks.push(['Tek-anlamli sense.conceptId != conceptId', singleSenseConceptMismatch, 0]);
  checks.push(['Cok-anlamli lexeme ust conceptId sense eksigi', multiSenseTopConceptMissing, 0]);
  checks.push(['Kirik senses[].conceptId (concepts.json eksigi)', brokenSenseConceptRef, 0]);
  checks.push(['senses[].conceptId != senses[].conceptIds[0]', senseConceptIdArrMismatch, 0]);
  checks.push(['Kirik senses[].conceptIds[] (concepts.json eksigi)', brokenSenseConceptIdsArrRef, 0]);

  // SPRINT-CE-ENRICH-01: cok dilli etiket kapsamasi (gerileme sinirlari)
  // Baseline (2026-12-11): EN 11.111 / RU 10.935 / AR 9.609 dolu kayit.
  // Eksik sayilari ust sinir olarak izleriz; kapsam buyudukce limitler
  // asagi cekilir (veri kaybini gerileme olarak yakalar).
  const conceptTotal = concepts.length;
  let enMissing = 0;
  let ruMissing = 0;
  let arMissing = 0;
  for (const c of concepts) {
    if (typeof c.en !== 'string' || !c.en.trim()) enMissing += 1;
    if (typeof c.ru !== 'string' || !c.ru.trim()) ruMissing += 1;
    if (typeof c.ar !== 'string' || !c.ar.trim()) arMissing += 1;
  }
  // Izin verilen maksimum eksik: baseline eksigi + %1 serbesti (yeni kayitlar
  // ilk anda etiketsiz gelebilir; ayni anda kucuk kayiplari yakalar)
  const slack = Math.ceil(conceptTotal * 0.01);
  checks.push([`EN etiketi eksik kavram (${conceptTotal - enMissing} dolu)`, enMissing, conceptTotal - 11111 + slack]);
  checks.push([`RU etiketi eksik kavram (${conceptTotal - ruMissing} dolu)`, ruMissing, conceptTotal - 10935 + slack]);
  checks.push([`AR etiketi eksik kavram (${conceptTotal - arMissing} dolu)`, arMissing, conceptTotal - 9609 + slack]);

  // === TASK-TAXO-V2-IMPLEMENT: Taksonomi V2 (taxonomy_v2.json) kontrolleri ===
  // K8 sözleşmesi: kavram düzeyi HYPONYM→HYPERNYM kenarları; registry referansı,
  // self-link, mükerrer, döngü ve kanıtsız kenar denetimi. Dosya yoksa atlanır
  // (V2 opsiyonel katmandır; apply onayıyla oluşur).
  const TAXO_V2_PATH = path.join(ROOT_DIR, 'public', 'data', 'linguistic', 'taxonomy_v2.json');
  if (fs.existsSync(TAXO_V2_PATH)) {
    const taxo = readJson(TAXO_V2_PATH);
    const edges = Array.isArray(taxo?.edges) ? taxo.edges : [];
    let taxoBrokenRef = 0;
    let taxoSelfLink = 0;
    let taxoDuplicate = 0;
    let taxoNoEvidence = 0;
    const seenPairs = new Set();
    const childrenOf = new Map(); // hypernym -> Set<hyponym> (döngü tespiti için)
    for (const e of edges) {
      const hy = typeof e?.hyponymConceptId === 'string' ? e.hyponymConceptId.trim() : '';
      const pe = typeof e?.hypernymConceptId === 'string' ? e.hypernymConceptId.trim() : '';
      if (!hy || !pe) { taxoBrokenRef += 1; continue; }
      if (!conceptIds.has(hy) || !conceptIds.has(pe)) taxoBrokenRef += 1;
      if (hy === pe) taxoSelfLink += 1;
      const pairKey = `${hy}\u0000${pe}`;
      if (seenPairs.has(pairKey)) taxoDuplicate += 1;
      seenPairs.add(pairKey);
      // K8: her canlı kenarın kanıt kaydı olmalı (class + source)
      const ev = e.evidence;
      if (!ev || typeof ev.class !== 'string' || !ev.class.trim() || typeof ev.source !== 'string' || !ev.source.trim()) {
        taxoNoEvidence += 1;
      }
      if (!childrenOf.has(pe)) childrenOf.set(pe, new Set());
      childrenOf.get(pe).add(hy);
    }
    // Döngü: DFS — bir kenar (üst→alt) eklenince döngü oluşur ancak alt zaten üst'e ulaşıyorsa
    let taxoCycles = 0;
    const reaches = (from, to, visited = new Set()) => {
      if (from === to) return true;
      visited.add(from);
      for (const child of childrenOf.get(from) || []) {
        if (!visited.has(child) && reaches(child, to, visited)) return true;
      }
      return false;
    };
    for (const pairKey of seenPairs) {
      const [hy, pe] = pairKey.split('\u0000');
      // kenar hariç tutulmadan: alt'tan üst'e başka yol var mı?
      const savedChild = childrenOf.get(pe);
      savedChild.delete(hy);
      const cyc = reaches(hy, pe);
      savedChild.add(hy);
      if (cyc) taxoCycles += 1;
    }
    checks.push(['Taksonomi V2 kirik concept referansi', taxoBrokenRef, 0]);
    checks.push(['Taksonomi V2 self-link', taxoSelfLink, 0]);
    checks.push(['Taksonomi V2 mukerrer kenar', taxoDuplicate, 0]);
    checks.push(['Taksonomi V2 dongu', taxoCycles, 0]);
    checks.push(['Taksonomi V2 kanitsiz canli kenar', taxoNoEvidence, 0]);

    // UI-map senkronu: taxonomy_v2_uimap.json (KelimeDetayDrawer tüketiyor) SSOT ile
    // aynı olmalı — sapma varsa `node scripts/build_taxonomy_v2_uimap.mjs` yeniden koşulmalı.
    const UIMAP_PATH = path.join(ROOT_DIR, 'public', 'data', 'linguistic', 'taxonomy_v2_uimap.json');
    if (fs.existsSync(UIMAP_PATH)) {
      const trMap = readJson(path.join(ROOT_DIR, 'public', 'data', 'linguistic', 'concept-tr.json'));
      const expected = {};
      const push = (cid, bag, item) => {
        const rec = (expected[cid] ??= { hypernyms: [], hyponyms: [] });
        if (!rec[bag].some((x) => x.id === item.id)) rec[bag].push(item);
      };
      for (const e of edges) {
        const hy = String(e?.hyponymConceptId || '').trim();
        const pe = String(e?.hypernymConceptId || '').trim();
        if (!hy || !pe || hy === pe) continue;
        push(hy, 'hypernyms', { id: pe, tr: trMap[pe] || pe });
        push(pe, 'hyponyms', { id: hy, tr: trMap[hy] || hy });
      }
      let uimapDrift = 0;
      try {
        const uimap = readJson(UIMAP_PATH);
        const got = JSON.stringify(uimap?.concepts ?? {});
        uimapDrift = got === JSON.stringify(expected) ? 0 : 1;
      } catch {
        uimapDrift = 1;
      }
      checks.push(['Taksonomi V2 UI-map sapmasi (yeni uretim gerekli)', uimapDrift, 0]);
    }
  }
}

console.log('='.repeat(60));
console.log(`VALIDATE LINGUISTIC (${lexemes.length} lexeme, ${roots.length} root)`);
console.log('='.repeat(60));

let failed = false;
for (const [label, val, limit] of checks) {
  const ok = val <= limit;
  if (!ok) failed = true;
  console.log(`  [${ok ? 'PASS' : 'FAIL'}] ${label.padEnd(48)}: ${val} (limit <= ${limit})`);
}

if (failed) {
  console.error('\nSONUC: BASARISIZ');
  process.exit(1);
}
  {
    const _fs = await import("node:fs");
    const _path = await import("node:path");
    const _cwd = process.cwd();
    const _bad = [];
    const _scan = (d) => {
      if (!_fs.existsSync(d)) return;
      for (const e of _fs.readdirSync(d, { withFileTypes: true })) {
        if (e.name === "node_modules" || e.name === ".next" || e.name === ".git") continue;
        const f = _path.join(d, e.name);
        if (e.isDirectory()) _scan(f);
        else if (/\.(ts|tsx|js|jsx|mjs)$/.test(e.name) && !/syncWordFamilies|\.(test|spec)\./i.test(e.name)) {
          const c = _fs.readFileSync(f, "utf8");
          const directWfWrite = /(?:writeFileSync|writeFile|writeArrayFile)\s*\(\s*(?:famPath|FAM_PATH|ff\b|familiesFile\s*\(|wordFamiliesPath|['"`][^'"`]*word_families\.json)/.test(c) || /saveWordFamily\s*\(/.test(c);
          if (directWfWrite) _bad.push(_path.relative(_cwd, f).replace(/\\/g, "/"));
        }
      }
    };
    _scan(_path.join(_cwd, "app"));
    _scan(_path.join(_cwd, "src"));
    const _lbl = "ADR-GOV-018 dogrudan WF yazim ihlali".padEnd(47);
    if (_bad.length > 0) {
      console.log("  [FAIL] " + _lbl + " : " + _bad.length + " (limit <= 0) -> " + _bad.join(", "));
      console.log("\nSONUC: KONTROLLER BASARISIZ (ADR-GOV-018)");
      process.exit(1);
    } else {
      console.log("  [PASS] " + _lbl + " : 0 (limit <= 0)");
    }
  }
  // TASK-CEFR-UI-005: cefr_uimap.json senkronu — istemci tüketimi (Drawer,
  // /explorer) storage'daki CEFR master envanteriyle aynı olmalı. Sapma varsa
  // `node scripts/build_cefr_uimap.mjs` yeniden koşulmalı.
  {
    const CEFR_MASTER = path.join(ROOT_DIR, 'storage', 'cefr_a1_c2_master.json');
    const CEFR_UIMAP = path.join(ROOT_DIR, 'public', 'data', 'linguistic', 'cefr_uimap.json');
    if (fs.existsSync(CEFR_MASTER) && fs.existsSync(CEFR_UIMAP)) {
      const LEVEL_RE = /^[A-C][12]$/;
      const master = readJson(CEFR_MASTER);
      const items = Array.isArray(master?.items) ? master.items : [];
      const expected = {};
      for (const item of items) {
        if (item === null || typeof item !== 'object') continue;
        const cid = String(item.canonicalConceptId ?? '').trim().toUpperCase();
        const level = String(item.cefrLevel ?? '').trim().toUpperCase();
        if (!cid || !LEVEL_RE.test(level)) continue;
        const arr = (expected[cid] ??= []);
        arr.push({
          level,
          cefrId: String(item.cefrId ?? '') || undefined,
          section: String(item.section ?? '') || undefined,
          firstAppearedLevel: String(item.firstAppearedLevel ?? '') || undefined,
          isCrossLevelRepeat: item.isCrossLevelRepeat === true,
          taxonomyStatus: String(item.taxonomyStatus ?? '') || undefined,
          taxonomyExclusionReason: String(item.taxonomyExclusionReason ?? '') || undefined,
        });
      }
      let cefrDrift = 0;
      try {
        const uimap = readJson(CEFR_UIMAP);
        cefrDrift = JSON.stringify(uimap?.concepts ?? {}) === JSON.stringify(expected) ? 0 : 1;
      } catch {
        cefrDrift = 1;
      }
      const lbl = 'CEFR UI-map sapmasi (yeni uretim gerekli)'.padEnd(47);
      if (cefrDrift > 0) {
        console.log('  [FAIL] ' + lbl + ' : ' + cefrDrift + ' (limit <= 0)');
        console.log('\nSONUC: KONTROLLER BASARISIZ (CEFR UI-map)');
        process.exit(1);
      }
      console.log('  [PASS] ' + lbl + ' : 0 (limit <= 0)');
    }
  }
console.log(`  [INFO] Bagimsiz ADY (kok/WF bilincli bos, ADR-ROOTS-007): ${independentAdyUnlinked}`);
console.log('\nSONUC: TUM KONTROLLER GECTI');
