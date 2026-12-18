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

const rootOps = [];

// 1) Grup kokleri (check-loan-roots.mjs G1 uyumlu: form: "", etymologyType, donorLanguage)
const groupSpecs = [
  { id: 'R-BORROWED-AR', primaryMeaning: 'Arapça tarihsel alıntı (1864 sürgün öncesi grup kökü)', etymologyType: 'borrowed', donorLanguage: 'ar', integrationPeriod: 'pre_diaspora', source: 'karar18-layer-curation-2026' },
  { id: 'R-BORROWED-TUR', primaryMeaning: 'Türkçe tarihsel alıntı (1864 sürgün öncesi grup kökü)', etymologyType: 'borrowed', donorLanguage: 'tur', integrationPeriod: 'pre_diaspora', source: 'karar18-layer-curation-2026' },
  { id: 'R-LOAN-RUS', primaryMeaning: 'Rusça / uluslararası alıntı (1864 sonrası grup kökü)', etymologyType: 'loanword', donorLanguage: 'rus', integrationPeriod: 'post_diaspora', source: 'karar18-layer-curation-2026' },
  { id: 'R-LOAN-TUR', primaryMeaning: 'Türkçe bölgesel alıntı (1864 sonrası grup kökü)', etymologyType: 'loanword', donorLanguage: 'tur', integrationPeriod: 'post_diaspora', source: 'karar18-layer-curation-2026' },
  { id: 'R-LOAN-ENG', primaryMeaning: 'İngilizce / küresel alıntı (1864 sonrası grup kökü)', etymologyType: 'loanword', donorLanguage: 'eng', integrationPeriod: 'post_diaspora', source: 'karar18-layer-curation-2026' },
];

for (const gs of groupSpecs) {
  let r = roots.find((x) => x.id === gs.id);
  if (!r) {
    r = {
      id: gs.id,
      form: '',
      ipa: null,
      primaryMeaning: gs.primaryMeaning,
      secondaryMeanings: [],
      semanticDomains: [],
      etymologyType: gs.etymologyType,
      donorLanguage: gs.donorLanguage,
      integrationPeriod: gs.integrationPeriod,
      source: gs.source,
      wordFamily: null,
      lexemeIds: [],
      productivity: { lemmaCount: 0 },
    };
    roots.push(r);
    rootOps.push({ id: gs.id, action: 'YENI_OLUSTURULACAK', form: '""', ety: gs.etymologyType, donor: gs.donorLanguage });
  } else {
    r.form = '';
    r.etymologyType = gs.etymologyType;
    r.donorLanguage = gs.donorLanguage;
    r.integrationPeriod = gs.integrationPeriod;
    if (!r.source) r.source = gs.source;
    rootOps.push({ id: gs.id, action: 'MEVCUT_GUNCELLENECEK', form: '""', ety: gs.etymologyType, donor: gs.donorLanguage });
  }
}

// Yerli kok: R-YAPER (япэ "ilk") yoksa ekle
let rYaper = roots.find((x) => x.id === 'R-YAPER' || x.form === 'япэ');
if (!rYaper) {
  rYaper = {
    id: 'R-YAPER',
    form: 'япэ',
    ipa: null,
    primaryMeaning: 'ilk, ön, birinci',
    secondaryMeanings: [],
    semanticDomains: [],
    etymologyType: 'native',
    source: 'karar18-layer-curation-2026',
    wordFamily: { id: 'WF-YAPER', lexemeIds: [] },
    lexemeIds: [],
    productivity: { lemmaCount: 0 },
  };
  roots.push(rYaper);
  rootOps.push({ id: 'R-YAPER', action: 'YENI_OLUSTURULACAK', form: 'япэ', ety: 'native', donor: '-' });
} else {
  rootOps.push({ id: rYaper.id, action: 'MEVCUT_KORUNACAK', form: rYaper.form, ety: rYaper.etymologyType || 'native', donor: '-' });
}

// Aile kayitlari kontrolu (families.json & word_families.json)
const wfList = Array.isArray(wordFamilies) ? wordFamilies : (wordFamilies.families || []);
const ensureFamily = (wfId, headword, meaning, rootId = null) => {
  if (!families.some((f) => f.id === wfId)) {
    families.push({ id: wfId, rootId, headword, primaryMeaning: meaning, lexemeIds: [], lexemeCount: 0 });
  }
  if (!wfList.some((f) => f.id === wfId)) {
    wfList.push({ id: wfId, rootId, headword, primaryMeaning: meaning, lexemeIds: [], productivity: { totalLexemes: 0 } });
  }
};
ensureFamily('WF-LOAN-RUS', 'Rusça / uluslararası alıntı', '1864 sonrası Rusça / uluslararası alıntı ailesi', null);
ensureFamily('WF-YAPER', 'япэ', 'ilk, ön, birinci', rYaper.id);

// 2) 56 Kayitlik Pilot Listesi (4 A1_NATIVE + 5 A2_LOANBLEND + 26 B_PRE_1864 + 21 C_POST_1864)
const pilotPlan = [
  // [A1] 4 Yerli
  { id: 'L-TEREZ-2', targetRoot: 'R-TEREZ', ety: 'native', wfOverride: 'WF-TEREZ', group: 'A1_NATIVE' },
  { id: 'L-AUTO-01432', targetRoot: 'R-SEB', ety: 'native', group: 'A1_NATIVE' },
  { id: 'L-AUTO-00067', targetRoot: rYaper.id, ety: 'native', wfOverride: 'WF-YAPER', group: 'A1_NATIVE' },
  { id: 'L-AUTO-01243', targetRoot: rYaper.id, ety: 'native', wfOverride: 'WF-YAPER', group: 'A1_NATIVE' },

  // [A2] 5 Melez (Loanblend: alinti govde + yerli ek)
  ...['L-PRINTSIPYNSHE', 'L-KULTURNAGHE', 'L-USLOVNAGHE', 'L-FORMENSHE', 'L-ZHINTYNSHE']
    .map((id) => ({ id, targetRoot: 'R-LOAN-RUS', ety: 'loan_compound', group: 'A2_LOANBLEND' })),

  // [B1] 16 Pre-Diaspora Arapca (R-BORROWED-AR)
  ...['L-DZHUMHURIET','L-SHCHAFI','L-AKLYK','L-AFERYM-2','L-DARBYSHCH','L-KEDER','L-MEDET','L-NEBAKHTE','L-DZHEZYL','L-KHEBESH','L-KHEDZHEZ','L-USTAZ','L-ZIFT','L-MUT-AFIV','L-LAHXEM','L-WIKT-KBD-30318']
    .map((id) => ({ id, targetRoot: 'R-BORROWED-AR', ety: 'borrowed', group: 'B_PRE_1864_AR' })),

  // [B2] 10 Pre-Diaspora Turkce (R-BORROWED-TUR)
  ...['L-TOLHKUEN','L-AUTO-01573','L-AUTO-00597','L-ASKALE','L-KULTYKU','L-KHURYSH','L-KEZERKHEM','L-MEZHERKHEM','L-KBDNEW-40975','L-WIKT-KBD-29781']
    .map((id) => ({ id, targetRoot: 'R-BORROWED-TUR', ety: 'borrowed', group: 'B_PRE_1864_TUR' })),

  // [C1] 13 Post-Diaspora Rusca (12 grup koku R-LOAN-RUS + WF-LOAN-RUS teklesmis, 1 tekil kok R-LOAN-KROLIK)
  ...['L-DOKUMENT','L-DOKTOR','L-DOKLAD','L-ZHURNAL','L-ZAKON','L-ZAKAZ','L-VERIFIED-01881','L-VERIFIED-02195','L-VERIFIED-02206','L-EXTRA-00015','L-KBD-03491','L-FONAR']
    .map((id) => ({ id, targetRoot: 'R-LOAN-RUS', ety: 'loanword', wfOverride: 'WF-LOAN-RUS', group: 'C_POST_1864_RUS' })),
  { id: 'L-KROLIK', targetRoot: 'R-LOAN-KROLIK', ety: 'loanword', group: 'C_POST_1864_RUS' },

  // [C2] 6 Post-Diaspora Ingilizce (R-LOAN-ENG)
  ...['L-XOBBI','L-BOKS','L-BLOG','L-BLOGER','L-BREND','L-DIZAYN']
    .map((id) => ({ id, targetRoot: 'R-LOAN-ENG', ety: 'loanword', group: 'C_POST_1864_ENG' })),

  // [C3] 2 Post-Diaspora Turkce (R-LOAN-TUR)
  ...['L-GHEZET','L-TURKUAZ']
    .map((id) => ({ id, targetRoot: 'R-LOAN-TUR', ety: 'loanword', group: 'C_POST_1864_TUR' })),
];

const lexById = new Map(lexemes.map((l) => [l.id, l]));
const rootIdsSet = new Set(roots.map((r) => r.id));
const appliedRows = [];

for (const item of pilotPlan) {
  const l = lexById.get(item.id);
  if (!l) throw new Error(`Lexeme bulunamadi: ${item.id}`);
  if (!rootIdsSet.has(item.targetRoot)) throw new Error(`Hedef kok bulunamadi: ${item.targetRoot}`);
  l.rootId = item.targetRoot;
  l.rootIds = [item.targetRoot];
  l.etymologyType = item.ety;
  if (item.wfOverride) l.wordFamilyId = item.wfOverride;
  appliedRows.push({ group: item.group, id: l.id, form: l.form, dialect: l.dialect, rootId: l.rootId, ety: l.etymologyType, wf: l.wordFamilyId });
}

// 3) Reconcile roots.lexemeIds, families.lexemeIds, word_families.lexemeIds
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

console.log(`=== KOK YARATMA / GUNCELLEME KONTROLU ===`);
console.table(rootOps);

console.log(`=== PILOT PLAN (${appliedRows.length} kayit) | MOD: ${APPLY ? 'APPLY (YAZIM)' : 'DRY-RUN (SALT OKUMA)'} ===`);
const grpCount = {};
for (const r of appliedRows) grpCount[r.group] = (grpCount[r.group] || 0) + 1;
console.log('Grup dagilimi:', grpCount);
console.table(appliedRows);

if (!APPLY) {
  console.log('\nDRY-RUN tamamlandi. Hicbir dosyaya yazilmadi. Onayladiginda: node scripts/pilot-loan-roots.mjs --apply');
  process.exit(0);
}

// 4) Timestamped Snapshot
const ts = new Date().toISOString().replace(/[:.]/g, '-');
const snapDir = path.join(CWD, 'storage/snapshots', `pilot-loan-roots-${ts}`);
fs.mkdirSync(snapDir, { recursive: true });
for (const f of files) fs.writeFileSync(path.join(snapDir, f), raws[f], 'utf8');
console.log(`\nSnapshot alindi: ${path.relative(CWD, snapDir)}`);

// 5) Write with round-trip formatting
for (const f of files) {
  fs.writeFileSync(path.join(DIR, f), serializeFmt(db[f], fmts[f]), 'utf8');
}
console.log('4 dilbilim dosyasi bicimleri korunarak guncellendi.');

console.log('\n=== validate:data ===');
console.log(execSync('npm run validate:data', { encoding: 'utf8' }));
