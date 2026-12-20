import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SCRIPTS_DIR = path.join(process.cwd(), 'scripts');

function runPy(code: string): Record<string, any> {
  const out = execFileSync('python', ['-c', code], {
    encoding: 'utf-8',
    env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
  });
  return JSON.parse(out);
}

describe('TASK-102 — Huvaj ADY Headword Indexing & Work Deduplication', () => {
  it('1) synthetic Huvaj fixture extracts ADY headwords from top-level spelling and meaning.spelling while excluding bold KBD & substrings', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'huvaj-idx-102-'));
    try {
      const huvajPath = path.join(tmp, '8.Ady-Tur_Huvaj.json');
      fs.writeFileSync(
        huvajPath,
        JSON.stringify({
          words: {
            'чӀы': {
              spelling: 'чӀы / щӀы',
              full_definition_in_html: "<div><b>щӀы</b> / чӀы</div><div><i>TOPRAK</i></div>",
            },
            'къэлъыхъон': {
              meaning: {
                spelling: 'къэлъыхъон / къэлъыхъуэн',
                full_definition_in_html: "<div><b>къэлъыхъуэн</b> / къэлъыхъон</div><div><i>еплъ</i> &lt;&lt;лъыхъон&gt;&gt;</div>",
              },
            },
            'Ӏазэ': {
              spelling: 'Ӏазэ / Ӏэзэ',
              full_definition_in_html: "<div> (eastern)</div><div><b>Ӏэзэ</b> / Ӏазэ</div><div><i>USTA</i></div>",
            },
            'гунэкӀ': {
              spelling: 'гунэкӀ / гунэщӀ',
              full_definition_in_html: "<div><b>гунэщӀ /</b> гунэкӀ</div><div><i>AÇ</i></div>",
            },
            'щӀыхъ': {
              spelling: 'щӀыхъ',
              full_definition_in_html: "<div><b>щӀыхъ</b></div><div><i>KBD ONLY</i></div>",
            },
            'plain_meaning_sp': {
              meaning: {
                spelling: 'шъоф',
                definition: 'plain field',
              },
            },
          },
        }),
        'utf-8',
      );

      const res = runPy(`
import json, sys
from pathlib import Path
sys.path.insert(0, ${JSON.stringify(SCRIPTS_DIR)})
import ady_ingestion_pipeline as pipe

idx = pipe.index_pure_ady_headwords([
    {"file": "8.Ady-Tur_Huvaj.json", "label": "Huvaj (2007)", "sourceLang": "ady", "targetLang": "tr", "path": Path(${JSON.stringify(huvajPath)})}
])
print(json.dumps({
    "keys": sorted(idx.keys()),
    "gloss_plain": idx.get("шъоф", [{}])[0].get("gloss", ""),
    "gloss_meaning_sp": idx.get("къэлъыхъон", [{}])[0].get("gloss", ""),
}, ensure_ascii=False))
`);

      expect(res.keys).toEqual(['гунэкӀ', 'къэлъыхъон', 'чӀы', 'шъоф', 'Ӏазэ']);
      expect(res.keys).not.toContain('щӀы');
      expect(res.keys).not.toContain('къэлъыхъуэн');
      expect(res.keys).not.toContain('лъыхъон');
      expect(res.keys).not.toContain('Ӏэзэ');
      expect(res.keys).not.toContain('гунэщӀ');
      expect(res.keys).not.toContain('щӀыхъ');
      expect(res.gloss_plain).toContain('plain field');
      expect(res.gloss_meaning_sp).toContain('къэлъыхъон');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('2) bi-directional Huvaj files (8.Ady-Tur_Huvaj.json + 28.Tur-Ady_Huvaj.json) are never double-counted', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'huvaj-dedup-102-'));
    try {
      const f1 = path.join(tmp, '8.Ady-Tur_Huvaj.json');
      const f2 = path.join(tmp, '28.Tur-Ady_Huvaj.json');
      const payload = JSON.stringify({
        words: {
          'абадзэ': {
            spelling: 'абадзэ',
            full_definition_in_html: '<div>Адзыгъэ / Абадзэ / <b>Абазэ</b></div><div><i>ABAZA</i></div>',
          },
        },
      });
      fs.writeFileSync(f1, payload, 'utf-8');
      fs.writeFileSync(f2, payload, 'utf-8');

      // Even if both are mislabeled ady/western in dictionaries.json, classify_pure_ady_dicts keeps only one
      const dictsJson = path.join(tmp, 'dictionaries.json');
      fs.writeFileSync(
        dictsJson,
        JSON.stringify([
          { file: '8.Ady-Tur_Huvaj.json', shortLabel: 'Huvaj (2007)', sourceLanguage: 'ady', targetLanguage: 'tr', dialect: 'western' },
          { file: '28.Tur-Ady_Huvaj.json', shortLabel: 'Huvaj (2007)', sourceLanguage: 'ady', targetLanguage: 'ady', dialect: 'western' },
        ]),
        'utf-8',
      );

      const res = runPy(`
import json, sys
from pathlib import Path
sys.path.insert(0, ${JSON.stringify(SCRIPTS_DIR)})
import ady_ingestion_pipeline as pipe

pure, excl = pipe.classify_pure_ady_dicts(Path(${JSON.stringify(tmp)}), Path(${JSON.stringify(dictsJson)}))
idx_direct = pipe.index_pure_ady_headwords([
    {"file": "8.Ady-Tur_Huvaj.json", "label": "Huvaj (2007)", "sourceLang": "ady", "targetLang": "tr", "path": Path(${JSON.stringify(f1)})},
    {"file": "28.Tur-Ady_Huvaj.json", "label": "Huvaj (2007)", "sourceLang": "tr", "targetLang": "ady", "path": Path(${JSON.stringify(f2)})},
])
print(json.dumps({
    "pureFiles": [d["file"] for d in pure],
    "excludedReasons": [e["reason"] for e in excl],
    "directAbadzeCount": len(idx_direct.get("абадзэ", [])),
    "directAbazeCount": len(idx_direct.get("абазэ", [])),
}, ensure_ascii=False))
`);

      expect(res.pureFiles).toEqual(['8.Ady-Tur_Huvaj.json']);
      expect(res.excludedReasons[0]).toContain('Duplicate work direction');
      expect(res.directAbadzeCount).toBe(1);
      expect(res.directAbazeCount).toBe(0);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('3) live public/data preserves all 7 pure-ADY dictionary counts and integrates 8.Ady-Tur_Huvaj.json cleanly', () => {
    const res = runPy(`
import json, sys
from collections import defaultdict
from pathlib import Path
sys.path.insert(0, ${JSON.stringify(SCRIPTS_DIR)})
import ady_ingestion_pipeline as pipe

pure, excl = pipe.classify_pure_ady_dicts(Path("public/data"), Path("public/data/dictionaries.json"))
idx = pipe.index_pure_ady_headwords(pure)
per_dict = defaultdict(int)
for hw, hits in idx.items():
    for h in hits:
        per_dict[h["file"]] += 1

print(json.dumps({
    "pureFiles": [d["file"] for d in pure],
    "excludedFiles": [e["file"] for e in excl],
    "perDict": dict(sorted(per_dict.items())),
    "uniqueTotal": len(idx),
    "postingsTotal": sum(per_dict.values()),
    "checks": {w: [h["file"] for h in idx.get(w, [])] for w in [
        "абадзэ", "абазэ", "къэлъыхъон", "къэлъыхъуэн", "гунэкӀ", "гунэщӀ", "чӀы", "щӀы", "мэзытхь"
    ]},
}, ensure_ascii=False))
`);

    expect(res.pureFiles).toHaveLength(8);
    expect(res.pureFiles).toContain('8.Ady-Tur_Huvaj.json');
    expect(res.excludedFiles).toContain('28.Tur-Ady_Huvaj.json');
    expect(res.excludedFiles).toContain('1.Ady-Ady_AP.json');

    expect(res.perDict['0.Ady-Ady_AIG.json']).toBe(15124);
    expect(res.perDict['2.Ady-Ara.json']).toBe(12113);
    expect(res.perDict['3.Ady-En.json']).toBe(3041);
    expect(res.perDict['30.Ady-Rus_ThreeVolumes.json']).toBe(33414);
    expect(res.perDict['33.Ady-Rus-1960.json']).toBe(15210);
    expect(res.perDict['4.Ady-En_Adam.json']).toBe(6062);
    expect(res.perDict['7.Ady-Rus_Tharkaho.json']).toBe(8617);
    expect(res.perDict['8.Ady-Tur_Huvaj.json']).toBe(8231);

    expect(res.checks['абадзэ']).toContain('8.Ady-Tur_Huvaj.json');
    expect(res.checks['къэлъыхъон']).toContain('8.Ady-Tur_Huvaj.json');
    expect(res.checks['гунэкӀ']).toContain('8.Ady-Tur_Huvaj.json');
    expect(res.checks['чӀы']).toContain('8.Ady-Tur_Huvaj.json');

    expect(res.checks['абазэ']).toEqual([]);
    expect(res.checks['къэлъыхъуэн']).toEqual([]);
    expect(res.checks['гунэщӀ']).toEqual([]);
    expect(res.checks['щӀы']).toEqual([]);
    expect(res.checks['мэзытхь']).not.toContain('8.Ady-Tur_Huvaj.json');
  }, 30000);
});
