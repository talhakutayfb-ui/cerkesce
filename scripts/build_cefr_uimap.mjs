#!/usr/bin/env node
/**
 * CEFR UI-map üretici (TASK-CEFR-UI-005)
 * =======================================
 * `storage/cefr_a1_c2_master.json` (SSOT değil; paralel oturumun pedagojik
 * envanteri) üzerinden, istemci tarafının (KelimeDetayDrawer, /explorer)
 * doğrudan çekebileceği kompakt bir türetim üretir:
 *   `public/data/linguistic/cefr_uimap.json`
 *
 * Neden: storage/ public değildir; istemci bileşenleri statik /data
 * dosyalarını kullanır (taxonomy_v2_uimap deseni — build_taxonomy_v2_uimap.mjs).
 * Bu dosya GÖRÜNÜM modelidir — CEFR SSOT'u master envanteridir; master her
 * değiştiğinde yeniden üretilmelidir (`node scripts/build_cefr_uimap.mjs`).
 * CEFR pedagojik katmandır: Lexeme'e yazılmaz, taksonomi kenarına dönüşmez.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const MASTER_PATH = path.join(ROOT, 'storage', 'cefr_a1_c2_master.json');
const OUT_PATH = path.join(ROOT, 'public', 'data', 'linguistic', 'cefr_uimap.json');

const LEVEL_RE = /^[A-C][12]$/;

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf-8').replace(/^﻿/, ''));
}

const master = readJson(MASTER_PATH);
const items = Array.isArray(master?.items) ? master.items : [];

/** conceptId -> kayıt listesi (tüm düzeyler VE aynı düzeydeki farklı temalar korunur) */
const concepts = {};
let recordCount = 0;
for (const item of items) {
  if (item === null || typeof item !== 'object') continue;
  const cid = String(item.canonicalConceptId ?? '').trim().toUpperCase();
  const level = String(item.cefrLevel ?? '').trim().toUpperCase();
  if (!cid || !LEVEL_RE.test(level)) continue;
  const arr = (concepts[cid] ??= []);
  arr.push({
    level,
    cefrId: String(item.cefrId ?? '') || undefined,
    section: String(item.section ?? '') || undefined,
    firstAppearedLevel: String(item.firstAppearedLevel ?? '') || undefined,
    isCrossLevelRepeat: item.isCrossLevelRepeat === true,
    taxonomyStatus: String(item.taxonomyStatus ?? '') || undefined,
    taxonomyExclusionReason: String(item.taxonomyExclusionReason ?? '') || undefined,
  });
  recordCount++;
}

const out = {
  schemaVersion: '1.0.0',
  derivedFrom: 'storage/cefr_a1_c2_master.json',
  note: 'Görünüm modeli — SSOT değildir; CEFR master envanteri değişince yeniden üretin (scripts/build_cefr_uimap.mjs). CEFR pedagojik katmandır; taksonomi kenarı değildir.',
  recordCount,
  conceptCount: Object.keys(concepts).length,
  concepts,
};

fs.writeFileSync(OUT_PATH, JSON.stringify(out, null, 1) + '\n', 'utf-8');
console.log(`OK: ${path.relative(ROOT, OUT_PATH)} — ${recordCount} kayıt, ${Object.keys(concepts).length} kavram`);
