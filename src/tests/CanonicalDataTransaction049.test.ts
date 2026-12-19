import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const PIPELINE_PATH = path.resolve(process.cwd(), 'scripts', 'ady_ingestion_pipeline.py');
const tmpDirs: string[] = [];

function sha256(filePath: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex').toUpperCase();
}

function makeFixture() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'tx049-'));
  tmpDirs.push(base);
  const lingDir = path.join(base, 'ling');
  const backupDir = path.join(base, 'backup');
  fs.mkdirSync(lingDir, { recursive: true });

  const files: Record<string, unknown> = {
    'concepts.json': [
      { id: 'EARTH', tr: 'toprak', status: 'active' },
      { id: 'WATER', tr: 'su', status: 'active' },
    ],
    'lexemes.json': [
      {
        id: 'L-SH1Y',
        form: 'щӀы',
        dialect: 'KBD',
        pos: 'noun',
        partOfSpeech: 'noun',
        conceptId: 'EARTH',
        rootId: 'R-SH1Y',
        rootIds: ['R-SH1Y'],
        wordFamilyId: 'WF-SH1Y',
        senses: [{ tr: 'toprak', conceptId: 'EARTH', conceptIds: ['EARTH'] }],
      },
    ],
    'roots.json': [{ id: 'R-SH1Y', form: 'щӀы', lexemeIds: ['L-SH1Y'] }],
    'families.json': [{ id: 'WF-SH1Y', rootId: 'R-SH1Y', lexemeIds: ['L-SH1Y'] }],
    'word_families.json': [{ id: 'WF-SH1Y', rootId: 'R-SH1Y', lexemeIds: ['L-SH1Y'] }],
  };

  for (const [name, data] of Object.entries(files)) {
    fs.writeFileSync(path.join(lingDir, name), JSON.stringify(data), 'utf-8');
  }
  return { base, lingDir, backupDir, files };
}

function runPy(code: string, env: Record<string, string>) {
  return execFileSync('python', ['-c', code], {
    encoding: 'utf-8',
    env: { ...process.env, PYTHONUTF8: '1', ...env },
  });
}

afterEach(() => {
  for (const d of tmpDirs.splice(0, tmpDirs.length)) {
    fs.rmSync(d, { recursive: true, force: true });
  }
});

describe('TASK-049 — Canonical Data Transaction Safety', () => {
  it('1) dry-run validates multi-file updates and leaves all fixture SHA-256 hashes untouched', () => {
    const { lingDir, backupDir } = makeFixture();
    const before = Object.fromEntries(
      ['lexemes.json', 'concepts.json', 'roots.json', 'families.json', 'word_families.json'].map((f) => [
        f,
        sha256(path.join(lingDir, f)),
      ]),
    );

    const out = runPy(
      `
import json, pathlib, sys
sys.path.insert(0, r"${path.dirname(PIPELINE_PATH)}")
import ady_ingestion_pipeline as p
tx = p.CanonicalTransaction(pathlib.Path(r"${lingDir}"))
updates = {
  "concepts.json": [{"id":"EARTH","tr":"toprak","status":"active"},{"id":"WATER","tr":"su","status":"active"},{"id":"FIRE","tr":"ateş","status":"active"}],
  "lexemes.json": [
    {"id":"L-SH1Y","form":"щӀы","dialect":"KBD","pos":"noun","partOfSpeech":"noun","conceptId":"EARTH","rootId":"R-SH1Y","rootIds":["R-SH1Y"],"wordFamilyId":"WF-SH1Y","senses":[{"tr":"toprak","conceptId":"EARTH","conceptIds":["EARTH"]}]},
    {"id":"L-MAFE","form":"мафэ","dialect":"ADY","pos":"noun","partOfSpeech":"noun","conceptId":"FIRE","senses":[{"tr":"ateş","conceptId":"FIRE","conceptIds":["FIRE"]}]},
  ],
}
print(json.dumps(tx.execute(updates, pathlib.Path(r"${backupDir}"), dry_run=True)))
`,
      {},
    );

    const parsed = JSON.parse(out.trim());
    expect(parsed.mode).toBe('DRY_RUN');
    expect(parsed.readOnly).toBe(true);
    expect(fs.existsSync(backupDir)).toBe(false);
    for (const [f, h] of Object.entries(before)) {
      expect(sha256(path.join(lingDir, f))).toBe(h);
    }
  });

  it('2) happy-path multi-file commit creates verified v2 manifest, BOM-free minified JSON & passes ADR-GOV-018', () => {
    const { lingDir, backupDir } = makeFixture();
    const out = runPy(
      `
import json, pathlib, sys
sys.path.insert(0, r"${path.dirname(PIPELINE_PATH)}")
import ady_ingestion_pipeline as p
tx = p.CanonicalTransaction(pathlib.Path(r"${lingDir}"))
updates = {
  "concepts.json": [{"id":"EARTH","tr":"toprak","status":"active"},{"id":"WATER","tr":"su","status":"active"},{"id":"SOIL","tr":"toprak","status":"active"}],
  "lexemes.json": [
    {"id":"L-SH1Y","form":"щӀы","dialect":"KBD","pos":"noun","partOfSpeech":"noun","conceptId":"EARTH","rootId":"R-SH1Y","rootIds":["R-SH1Y"],"wordFamilyId":"WF-SH1Y","senses":[{"tr":"toprak","conceptId":"EARTH","conceptIds":["EARTH"]}]},
    {"id":"L-SH1Y-2","form":"щӀыгу","dialect":"KBD","pos":"noun","partOfSpeech":"noun","conceptId":"SOIL","rootId":"R-SH1Y","rootIds":["R-SH1Y"],"wordFamilyId":"WF-SH1Y","senses":[{"tr":"toprak","conceptId":"SOIL","conceptIds":["SOIL"]}]},
  ],
  "roots.json": [{"id":"R-SH1Y","form":"щӀы","lexemeIds":["L-SH1Y","L-SH1Y-2"]}],
  "families.json": [{"id":"WF-SH1Y","rootId":"R-SH1Y","lexemeIds":["L-SH1Y","L-SH1Y-2"]}],
  "word_families.json": [{"id":"WF-SH1Y","rootId":"R-SH1Y","lexemeIds":["L-SH1Y","L-SH1Y-2"]}],
}
print(json.dumps(tx.execute(updates, pathlib.Path(r"${backupDir}"), dry_run=False)))
`,
      {},
    );

    const parsed = JSON.parse(out.trim());
    expect(parsed.mode).toBe('APPLY');
    expect(parsed.backupVerified).toBe(true);
    expect(parsed.updatedFiles).toHaveLength(5);

    const manifest = JSON.parse(fs.readFileSync(path.join(backupDir, 'manifest_sha256.json'), 'utf-8'));
    expect(manifest.transactionVersion).toBe(2);
    expect(Object.keys(manifest.files).sort()).toEqual([
      'concepts.json',
      'families.json',
      'lexemes.json',
      'roots.json',
      'word_families.json',
    ]);
    for (const f of ['lexemes.json', 'concepts.json', 'roots.json', 'families.json', 'word_families.json']) {
      const raw = fs.readFileSync(path.join(lingDir, f));
      expect(raw.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf]))).toBe(false);
      expect(raw.includes(0x0a)).toBe(false);
    }
  });

  it('3) mid-transaction failure rolls back ALL files to exact pre-transaction SHA-256 with 0 .tx.tmp leftovers', () => {
    const { lingDir, backupDir } = makeFixture();
    const managed = ['lexemes.json', 'concepts.json', 'roots.json', 'families.json', 'word_families.json'];
    const before = Object.fromEntries(managed.map((f) => [f, sha256(path.join(lingDir, f))]));

    const out = runPy(
      `
import json, pathlib, sys
sys.path.insert(0, r"${path.dirname(PIPELINE_PATH)}")
import ady_ingestion_pipeline as p
tx = p.CanonicalTransaction(pathlib.Path(r"${lingDir}"))
updates = {
  "lexemes.json": [
    {"id":"L-SH1Y","form":"щӀы","dialect":"KBD","pos":"noun","partOfSpeech":"noun","conceptId":"EARTH","rootId":"R-SH1Y","rootIds":["R-SH1Y"],"wordFamilyId":"WF-SH1Y","senses":[{"tr":"toprak","conceptId":"EARTH","conceptIds":["EARTH"]}]},
    {"id":"L-SH1Y-2","form":"щӀыгу","dialect":"KBD","pos":"noun","partOfSpeech":"noun","conceptId":"WATER","rootId":"R-SH1Y","rootIds":["R-SH1Y"],"wordFamilyId":"WF-SH1Y","senses":[{"tr":"su","conceptId":"WATER","conceptIds":["WATER"]}]},
  ],
  "concepts.json": [{"id":"EARTH","tr":"toprak","status":"active"},{"id":"WATER","tr":"su","status":"active"},{"id":"AIR","tr":"hava","status":"active"}],
  "roots.json": [{"id":"R-SH1Y","form":"щӀы","lexemeIds":["L-SH1Y","L-SH1Y-2"]}],
  "families.json": [{"id":"WF-SH1Y","rootId":"R-SH1Y","lexemeIds":["L-SH1Y","L-SH1Y-2"]}],
  "word_families.json": [{"id":"WF-SH1Y","rootId":"R-SH1Y","lexemeIds":["L-SH1Y","L-SH1Y-2"]}],
}
try:
  tx.execute(updates, pathlib.Path(r"${backupDir}"), dry_run=False, fail_after_file="lexemes.json")
  print("NO_ERROR")
except RuntimeError as e:
  print(str(e))
`,
      {},
    );

    expect(out).toContain('rolled_back=True');
    for (const f of managed) {
      expect(sha256(path.join(lingDir, f))).toBe(before[f]);
    }
    const leftovers = fs.readdirSync(lingDir).filter((n) => n.endsWith('.tmp'));
    expect(leftovers).toEqual([]);
  });

  it('4) pre-commit Concept or ADR-GOV-018 drift violation aborts BEFORE mutating any file', () => {
    const { lingDir, backupDir } = makeFixture();
    const beforeLex = sha256(path.join(lingDir, 'lexemes.json'));

    const out = runPy(
      `
import pathlib, sys
sys.path.insert(0, r"${path.dirname(PIPELINE_PATH)}")
import ady_ingestion_pipeline as p
tx = p.CanonicalTransaction(pathlib.Path(r"${lingDir}"))
bad_concept = {"lexemes.json": [{"id":"L-BAD","form":"щӀы","dialect":"KBD","pos":"noun","partOfSpeech":"noun","conceptId":"NO_SUCH_CONCEPT","senses":[{"tr":"x","conceptId":"NO_SUCH_CONCEPT"}]}]}
bad_cache = {"lexemes.json": [{"id":"L-SH1Y","form":"щӀы","dialect":"KBD","pos":"noun","partOfSpeech":"noun","conceptId":"EARTH","rootId":"R-SH1Y","rootIds":["R-SH1Y"],"wordFamilyId":"WF-SH1Y","senses":[{"tr":"toprak","conceptId":"EARTH"}]},{"id":"L-EXTRA","form":"псы","dialect":"KBD","pos":"noun","partOfSpeech":"noun","conceptId":"WATER","rootId":"R-SH1Y","rootIds":["R-SH1Y"],"wordFamilyId":"WF-SH1Y","senses":[{"tr":"su","conceptId":"WATER"}]}]}
errs = []
for label, payload in (("concept", bad_concept), ("cache", bad_cache)):
  try:
    tx.execute(payload, pathlib.Path(r"${backupDir}"), dry_run=False)
  except ValueError as e:
    errs.append(f"{label}:{e}")
print("\\n".join(errs))
`,
      {},
    );

    expect(out).toContain('concept:Inactive or missing conceptId');
    expect(out).toContain('cache:ADR-GOV-018 roots.json drift');
    expect(fs.existsSync(backupDir)).toBe(false);
    expect(sha256(path.join(lingDir, 'lexemes.json'))).toBe(beforeLex);
  });

  it('5) multi-file rollback restores cleanly and rejects a tampered backup file', () => {
    const { lingDir, backupDir } = makeFixture();
    const beforeLex = sha256(path.join(lingDir, 'lexemes.json'));
    const beforeRoot = sha256(path.join(lingDir, 'roots.json'));

    const rbOut = runPy(
      `
import json, pathlib, sys
sys.path.insert(0, r"${path.dirname(PIPELINE_PATH)}")
import ady_ingestion_pipeline as p
tx = p.CanonicalTransaction(pathlib.Path(r"${lingDir}"))
updates = {
  "lexemes.json": [
    {"id":"L-SH1Y","form":"щӀы","dialect":"KBD","pos":"noun","partOfSpeech":"noun","conceptId":"EARTH","rootId":"R-SH1Y","rootIds":["R-SH1Y"],"wordFamilyId":"WF-SH1Y","senses":[{"tr":"toprak","conceptId":"EARTH","conceptIds":["EARTH"]}]},
    {"id":"L-NEW","form":"псы","dialect":"KBD","pos":"noun","partOfSpeech":"noun","conceptId":"WATER","rootId":"R-SH1Y","rootIds":["R-SH1Y"],"wordFamilyId":"WF-SH1Y","senses":[{"tr":"su","conceptId":"WATER","conceptIds":["WATER"]}]},
  ],
  "roots.json": [{"id":"R-SH1Y","form":"щӀы","lexemeIds":["L-SH1Y","L-NEW"]}],
  "families.json": [{"id":"WF-SH1Y","rootId":"R-SH1Y","lexemeIds":["L-SH1Y","L-NEW"]}],
  "word_families.json": [{"id":"WF-SH1Y","rootId":"R-SH1Y","lexemeIds":["L-SH1Y","L-NEW"]}],
}
tx.execute(updates, pathlib.Path(r"${backupDir}"), dry_run=False)
res = p.rollback_from_backup(pathlib.Path(r"${lingDir}"), pathlib.Path(r"${backupDir}"))
print(json.dumps(res))
`,
      {},
    );

    const parsed = JSON.parse(rbOut.trim());
    expect(parsed.mode).toBe('ROLLBACK');
    expect(parsed.restoredFiles).toEqual([
      'concepts.json',
      'families.json',
      'lexemes.json',
      'roots.json',
      'word_families.json',
    ]);
    expect(sha256(path.join(lingDir, 'lexemes.json'))).toBe(beforeLex);
    expect(sha256(path.join(lingDir, 'roots.json'))).toBe(beforeRoot);

    // Tamper with backup file and ensure rollback aborts
    fs.writeFileSync(path.join(backupDir, 'roots.json'), '[]', 'utf-8');
    const tamperOut = runPy(
      `
import pathlib, sys
sys.path.insert(0, r"${path.dirname(PIPELINE_PATH)}")
import ady_ingestion_pipeline as p
try:
  p.rollback_from_backup(pathlib.Path(r"${lingDir}"), pathlib.Path(r"${backupDir}"))
  print("NO_ERROR")
except ValueError as e:
  print(str(e))
`,
      {},
    );
    expect(tamperOut).toContain('Backup SHA-256 mismatch for roots.json');
  });
});
