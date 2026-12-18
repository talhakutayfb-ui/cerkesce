import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const APPLY = process.argv.includes('--apply');
const CWD = process.cwd();
const DIR = path.join(CWD, 'public/data/linguistic');

function detectFmt(raw) {
  const hasBom = raw.charCodeAt(0) === 0xfeff;
  const clean = hasBom ? raw.slice(1) : raw;
  const crlf = clean.includes('\r\n');
  const norm = crlf ? clean.replace(/\r\n/g, '\n') : clean;
  const trailingNl = norm.endsWith('\n');
  const body = trailingNl ? norm.slice(0, -1) : norm;
  const parsed = JSON.parse(body);
  if (body === JSON.stringify(parsed)) return { style: 'compact', hasBom, crlf, trailingNl };
  if (body === JSON.stringify(parsed, null, 2)) return { style: 'indent2', hasBom, crlf, trailingNl };
  const m = body.match(/^\s*\[\n(\s+)/);
  if (m && body === JSON.stringify(parsed, null, m[1].length)) return { style: 'indentN', spaces: m[1].length, hasBom, crlf, trailingNl };
  throw new Error('JSON bicimi taninamadi — islem durduruldu.');
}

function serializeFmt(data, fmt) {
  let out = fmt.style === 'compact' ? JSON.stringify(data) : fmt.style === 'indent2' ? JSON.stringify(data, null, 2) : JSON.stringify(data, null, fmt.spaces);
  if (fmt.trailingNl) out += '\n';
  if (fmt.crlf) out = out.replace(/\n/g, '\r\n');
  if (fmt.hasBom) out = '\uFEFF' + out;
  return out;
}

const files = ['lexemes.json', 'roots.json', 'families.json', 'word_families.json'];
const raws = {}, fmts = {}, db = {};
for (const f of files) {
  const raw = fs.readFileSync(path.join(DIR, f), 'utf8');
  raws[f] = raw;
  fmts[f] = detectFmt(raw);
  db[f] = JSON.parse(raw.replace(/^\uFEFF/, ''));
}

const lexemes = db['lexemes.json'];
const roots = db['roots.json'];
const families = db['families.json'];
const wordFamilies = db['word_families.json'];
const wfList = Array.isArray(wordFamilies) ? wordFamilies : (wordFamilies.families || []);

// 1) Grup koklerini dogrula / yoksa olustur (G1 uyumlu)
const groupSpecs = [
  { id: 'R-BORROWED-AR', primaryMeaning: 'Arapça tarihsel alıntı (1864 sürgün öncesi grup kökü)', etymologyType: 'borrowed', donorLanguage: 'ar', integrationPeriod: 'pre_diaspora' },
  { id: 'R-BORROWED-TUR', primaryMeaning: 'Türkçe tarihsel alıntı (1864 sürgün öncesi grup kökü)', etymologyType: 'borrowed', donorLanguage: 'tur', integrationPeriod: 'pre_diaspora' },
  { id: 'R-LOAN-RUS', primaryMeaning: 'Rusça / uluslararası alıntı (1864 sonrası grup kökü)', etymologyType: 'loanword', donorLanguage: 'rus', integrationPeriod: 'post_diaspora' },
  { id: 'R-LOAN-TUR', primaryMeaning: 'Türkçe bölgesel alıntı (1864 sonrası grup kökü)', etymologyType: 'loanword', donorLanguage: 'tur', integrationPeriod: 'post_diaspora' },
  { id: 'R-LOAN-ENG', primaryMeaning: 'İngilizce / küresel alıntı (1864 sonrası grup kökü)', etymologyType: 'loanword', donorLanguage: 'eng', integrationPeriod: 'post_diaspora' },
];

const rootOps = [];
for (const gs of groupSpecs) {
  let r = roots.find((x) => x.id === gs.id);
  if (!r) {
    roots.push({
      id: gs.id,
      form: '',
      ipa: null,
      primaryMeaning: gs.primaryMeaning,
      secondaryMeanings: [],
      semanticDomains: [],
      etymologyType: gs.etymologyType,
      donorLanguage: gs.donorLanguage,
      integrationPeriod: gs.integrationPeriod,
      source: 'karar18-layer-curation-2026',
      wordFamily: null,
      lexemeIds: [],
      productivity: { lemmaCount: 0 },
    });
    rootOps.push({ id: gs.id, durum: 'YENI_OLUSTURULACAK', donor: gs.donorLanguage });
  } else {
    r.form = '';
    r.etymologyType = gs.etymologyType;
    r.donorLanguage = gs.donorLanguage;
    r.integrationPeriod = gs.integrationPeriod;
    if (!r.source) r.source = 'karar18-layer-curation-2026';
    rootOps.push({ id: gs.id, durum: 'MEVCUT_OK', donor: gs.donorLanguage });
  }
}

if (!families.some((f) => f.id === 'WF-LOAN-RUS')) {
  families.push({ id: 'WF-LOAN-RUS', rootId: null, headword: 'Rusça / uluslararası alıntı', primaryMeaning: '1864 sonrası Rusça / uluslararası alıntı ailesi', lexemeIds: [], lexemeCount: 0 });
}
if (!wfList.some((f) => f.id === 'WF-LOAN-RUS')) {
  wfList.push({ id: 'WF-LOAN-RUS', rootId: null, headword: 'Rusça / uluslararası alıntı', primaryMeaning: '1864 sonrası Rusça / uluslararası alıntı ailesi', lexemeIds: [], productivity: { totalLexemes: 0 } });
}

// 2) Sadece eksik/hatali 14 pilot kaydini hedefleyen liste (null kontrollu)
const deltaPlan = [
  // 7 Duzeltme (ozel WF korunur!)
  ...['L-XOBBI', 'L-BOKS', 'L-BLOG', 'L-BLOGER', 'L-BREND', 'L-DIZAYN']
    .map((id) => ({ id, action: 'FIX_ENG', targetRoot: 'R-LOAN-ENG', ety: 'loanword' })),
  { id: 'L-GHEZET', action: 'FIX_TUR', targetRoot: 'R-LOAN-TUR', ety: 'loanword' },

  // 7 Eksik Pilot Kaydi
  { id: 'L-ZHINTYNSHE', action: 'ADD_A2_BLEND', targetRoot: 'R-LOAN-RUS', ety: 'loan_compound' },
  ...['L-ZIFT', 'L-MUT-AFIV', 'L-LAHXEM', 'L-WIKT-KBD-30318']
    .map((id) => ({ id, action: 'ADD_B_AR', targetRoot: 'R-BORROWED-AR', ety: 'borrowed' })),
  ...['L-KBDNEW-40975', 'L-WIKT-KBD-29781']
    .map((id) => ({ id, action: 'ADD_B_TUR', targetRoot: 'R-BORROWED-TUR', ety: 'borrowed' })),
];

const lexById = new Map(lexemes.map((l) => [l.id, l]));
const missingIds = deltaPlan.filter((p) => !lexById.has(p.id)).map((p) => p.id);
if (missingIds.length > 0) {
  console.error('KRITIK HATA — Bulunamayan ID(ler):', missingIds);
  process.exit(1);
}

const deltaRows = [];
for (const item of deltaPlan) {
  const l = lexById.get(item.id);
  const prevRoot = l.rootId || '(bos)';
  l.rootId = item.targetRoot;
  l.rootIds = [item.targetRoot];
  l.etymologyType = item.ety;
  deltaRows.push({ action: item.action, id: l.id, form: l.form, prevRoot, newRoot: l.rootId, ety: l.etymologyType, wf: l.wordFamilyId || '-' });
}

// 3) WF teklestirme: SADECE R-LOAN-RUS altinda WF-LOAN-RUSSIAN veya bos olanlar (33 ozel WF korunur!)
const wfUnifiedRows = [];
let preservedCustomWf = 0;
for (const l of lexemes) {
  if (l.rootId === 'R-LOAN-RUS') {
    if (!l.wordFamilyId || l.wordFamilyId === 'WF-LOAN-RUSSIAN') {
      const oldWf = l.wordFamilyId || '(bos)';
      l.wordFamilyId = 'WF-LOAN-RUS';
      wfUnifiedRows.push({ id: l.id, form: l.form, oldWf, newWf: 'WF-LOAN-RUS' });
    } else if (l.wordFamilyId !== 'WF-LOAN-RUS') {
      preservedCustomWf++;
    }
  }
}

// 4) Reconcile
const byRoot = new Map();
const byWf = new Map();
for (const l of lexemes) {
  if (l.rootId) {
    if (!byRoot.has(l.rootId)) byRoot.set(l.rootId, []);
    byRoot.get(l.rootId).push(l.id);
  }
  if (l.wordFamilyId) {
    if (!byWf.has(l.wordFamilyId)) byWf.set(l.wordFamilyId, []);
    byWf.get(l.wordFamilyId).push(l.id);
  }
}
for (const r of roots) {
  const list = byRoot.get(r.id) || [];
  r.lexemeIds = list;
  if (r.wordFamily) r.wordFamily.lexemeIds = [...list];
  if (r.productivity) r.productivity.lemmaCount = list.length;
}
for (const f of families) {
  const list = byWf.get(f.id) || [];
  f.lexemeIds = list;
  if (typeof f.lexemeCount === 'number') f.lexemeCount = list.length;
}
for (const wf of wfList) {
  const list = byWf.get(wf.id) || [];
  wf.lexemeIds = list;
  if (wf.productivity && typeof wf.productivity.totalLexemes === 'number') wf.productivity.totalLexemes = list.length;
}

const remainingRootless = lexemes.filter((l) => !l.rootId && (!Array.isArray(l.rootIds) || l.rootIds.length === 0)).length;

console.log(`=== GRUP KOK DURUMU | MOD: ${APPLY ? 'APPLY (YAZIM)' : 'DRY-RUN (SALT OKUMA)'} ===`);
console.table(rootOps);

console.log(`=== 14 PILOT FARK ISLEMI (7 Duzeltme + 7 Eksik) ===`);
console.table(deltaRows);

console.log(`=== WF TEKLESTIRME OZETI ===`);
console.log(`  WF-LOAN-RUSSIAN -> WF-LOAN-RUS donusturulen : ${wfUnifiedRows.length}`);
console.log(`  Ozel WF'si korunan (dokunulmayan)           : ${preservedCustomWf}`);
console.log(`  Islem sonrasi Bos rootId ham                : ${remainingRootless} (beklenen: 2307)`);

if (!APPLY) {
  console.log('\nDRY-RUN tamamlandi. Hicbir dosyaya yazilmadi. Onayladiginda: node scripts/complete-pilot-56.mjs --apply');
  process.exit(0);
}

const ts = new Date().toISOString().replace(/[:.]/g, '-');
const snapDir = path.join(CWD, 'storage/snapshots', `complete-pilot-56-${ts}`);
fs.mkdirSync(snapDir, { recursive: true });
for (const f of files) fs.writeFileSync(path.join(snapDir, f), raws[f], 'utf8');
console.log(`\nSnapshot alindi: ${path.relative(CWD, snapDir)}`);

for (const f of files) {
  fs.writeFileSync(path.join(DIR, f), serializeFmt(db[f], fmts[f]), 'utf8');
}
console.log('4 dilbilim dosyasi bicimleri korunarak guncellendi.');

console.log('\n=== validate:data ===');
console.log(execSync('npm run validate:data', { encoding: 'utf8' }));

console.log('=== check-loan-roots (5 hedef grup koku) ===');
console.log(execSync('node scripts/check-loan-roots.mjs R-BORROWED-AR R-BORROWED-TUR R-LOAN-RUS R-LOAN-ENG R-LOAN-TUR', { encoding: 'utf8' }));
