#!/usr/bin/env node
/**
 * Taksonomi V2 UI-map üretici (TASK-TAXO-V2 UI bağlantısı)
 * ========================================================
 * `public/data/linguistic/taxonomy_v2.json` (SSOT) + `concept-tr.json`
 * etiketlerinden, istemci tarafının (KelimeDetayDrawer) doğrudan çekebileceği
 * kompakt bir türetim üretir:
 *   `public/data/linguistic/taxonomy_v2_uimap.json`
 *
 * Neden: production'da `/api/*` istekleri express-api'ye rewrite edilir
 * (next.config.ts); istemci bileşenleri statik `/data/...` dosyalarını kullanır
 * (dictionaries.json deseni). Bu dosya GÖRÜNÜM modelidir — SSOT değildir;
 * taxonomy_v2.json her değiştiğinde yeniden üretilmelidir
 * (`node scripts/build_taxonomy_v2_uimap.mjs`). Sapma validate:data'da denetlenir.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TAXO_PATH = path.join(ROOT, 'public', 'data', 'linguistic', 'taxonomy_v2.json');
const TR_PATH = path.join(ROOT, 'public', 'data', 'linguistic', 'concept-tr.json');
const OUT_PATH = path.join(ROOT, 'public', 'data', 'linguistic', 'taxonomy_v2_uimap.json');

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf-8').replace(/^﻿/, ''));
}

const taxo = readJson(TAXO_PATH);
const trMap = readJson(TR_PATH);
const edges = Array.isArray(taxo?.edges) ? taxo.edges : [];

/** conceptId -> { hypernyms: [{id,tr}], hyponyms: [{id,tr}] } (yalnız kenarlı kavramlar) */
const concepts = {};
const push = (cid, bag, item) => {
  const rec = (concepts[cid] ??= { hypernyms: [], hyponyms: [] });
  const seen = new Set(rec[bag].map((x) => x.id));
  if (!seen.has(item.id)) rec[bag].push(item);
};

for (const e of edges) {
  const hy = String(e?.hyponymConceptId || '').trim();
  const pe = String(e?.hypernymConceptId || '').trim();
  if (!hy || !pe || hy === pe) continue;
  push(hy, 'hypernyms', { id: pe, tr: trMap[pe] || pe });
  push(pe, 'hyponyms', { id: hy, tr: trMap[hy] || hy });
}

const out = {
  schemaVersion: '2.0.0',
  derivedFrom: 'taxonomy_v2.json + concept-tr.json',
  note: 'Görünüm modeli — SSOT değildir; taxonomy_v2.json değişince yeniden üretin (scripts/build_taxonomy_v2_uimap.mjs)',
  edgeCount: edges.length,
  conceptCount: Object.keys(concepts).length,
  concepts,
};

fs.writeFileSync(OUT_PATH, JSON.stringify(out, null, 1) + '\n', 'utf-8');
console.log(`OK: ${path.relative(ROOT, OUT_PATH)} — ${edges.length} kenar, ${Object.keys(concepts).length} kavram`);
