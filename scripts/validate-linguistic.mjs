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

const lexemeIdsByRoot = new Map();
const lexemeIdsByWf = new Map();

function setsEqual(aSet, arr) {
  const bSet = new Set(Array.isArray(arr) ? arr : []);
  if (aSet.size !== bSet.size) return false;
  for (const item of aSet) {
    if (!bSet.has(item)) return false;
  }
  return true;
}

for (const x of lexemes) {
  const id = x?.id;
  if (!id) {
    missingCore += 1;
    continue;
  }
  if (seenIds.has(id)) dupIds += 1;
  seenIds.add(id);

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
  }

  if (!rid && rids.length === 0) {
    rootEmpty += 1;
    // ADR-GOV-017: loanword, borrowed ve loan_compound yerli kok kuyruguna girmez
    if (x.etymologyType !== 'loanword' && x.etymologyType !== 'borrowed' && x.etymologyType !== 'loan_compound') {
      rootEmptyNative += 1;
    }
  }

  if (!x.wordFamilyId) {
    wfEmpty += 1;
  } else {
    if (!lexemeIdsByWf.has(x.wordFamilyId)) lexemeIdsByWf.set(x.wordFamilyId, new Set());
    lexemeIdsByWf.get(x.wordFamilyId).add(id);
  }
}

let rootMemberDrift = 0;
let rootWfMemberDrift = 0;
for (const r of roots) {
  const expected = lexemeIdsByRoot.get(r.id) || new Set();
  if (!setsEqual(expected, r.lexemeIds)) rootMemberDrift += 1;
  if (r.wordFamily && !setsEqual(expected, r.wordFamily.lexemeIds)) rootWfMemberDrift += 1;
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
  [`Bos POS (baseline <= ${MAX_POS_EMPTY})`, posEmpty, MAX_POS_EMPTY],
  [`Bos wordFamilyId (baseline <= ${MAX_WF_EMPTY})`, wfEmpty, MAX_WF_EMPTY],
  [`Bos rootId ham (baseline <= ${MAX_ROOT_EMPTY})`, rootEmpty, MAX_ROOT_EMPTY],
  [`Bos rootId native (baseline <= ${MAX_ROOT_EMPTY_NATIVE})`, rootEmptyNative, MAX_ROOT_EMPTY_NATIVE],
];

if (fs.existsSync(FAMILIES_PATH)) {
  const families = readJson(FAMILIES_PATH);
  const famIds = new Set(families.map((f) => f.id));
  const famOwnedIds = new Set(
    families
      .filter((f) => Boolean(f.rootId) || (Array.isArray(f.rootIds) && f.rootIds.length > 0))
      .map((f) => f.id),
  );
  let brokenWfRef = 0;
  let wfOwnedRootless = 0;
  let famMemberDrift = 0;
  for (const x of lexemes) {
    if (x.wordFamilyId && !famIds.has(x.wordFamilyId)) brokenWfRef += 1;
    if (x.wordFamilyId && famOwnedIds.has(x.wordFamilyId) && !x.rootId && !(Array.isArray(x.rootIds) && x.rootIds.length > 0)) {
      wfOwnedRootless += 1;
    }
  }
  for (const f of families) {
    const expected = lexemeIdsByWf.get(f.id) || new Set();
    if (!setsEqual(expected, f.lexemeIds)) famMemberDrift += 1;
  }
  checks.push(['Kirik wordFamilyId (families.json)', brokenWfRef, 0]);
  checks.push(['Sahipli WF bagli ama lexeme koksuz', wfOwnedRootless, 0]);
  checks.push(['families.lexemeIds <-> wordFamilyId sapmasi', famMemberDrift, 0]);
}

if (fs.existsSync(WORD_FAMILIES_PATH)) {
  const wfRaw = readJson(WORD_FAMILIES_PATH);
  const wfList = Array.isArray(wfRaw) ? wfRaw : (wfRaw.families || []);
  const wfIds = new Set(wfList.map((f) => f.id));
  let brokenLegacyWf = 0;
  let wfMemberDrift = 0;
  for (const x of lexemes) {
    if (x.wordFamilyId && !wfIds.has(x.wordFamilyId)) brokenLegacyWf += 1;
  }
  for (const f of wfList) {
    const expected = lexemeIdsByWf.get(f.id) || new Set();
    if (!setsEqual(expected, f.lexemeIds)) wfMemberDrift += 1;
  }
  checks.push(['Kirik wordFamilyId (word_families.json)', brokenLegacyWf, 0]);
  checks.push(['word_families.lexemeIds sapmasi', wfMemberDrift, 0]);
}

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
  for (const c of concepts) {
    const id = (c && typeof c.id === 'string') ? c.id.trim() : '';
    if (!id) { conceptDup += 1; continue; }
    if (conceptIds.has(id)) conceptDup += 1;
    conceptIds.add(id);
    if (typeof c.tr !== 'string' || !c.tr.trim()) conceptEmptyTr += 1;
    if (c.status !== 'active') conceptBadStatus += 1;
  }
  // Kural 1: her lexeme conceptId concepts.json icinde olmali
  let missingConceptRef = 0;
  const activeConceptIds = new Set();
  for (const x of lexemes) {
    const cid = typeof x.conceptId === 'string' ? x.conceptId.trim() : '';
    if (!cid) continue;
    activeConceptIds.add(cid);
    if (!conceptIds.has(cid)) missingConceptRef += 1;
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
console.log('\nSONUC: TUM KONTROLLER GECTI');
