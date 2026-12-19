import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const PIPELINE = path.join(process.cwd(), 'scripts', 'ady_ingestion_pipeline.py');

function sha256(filePath: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex').toUpperCase();
}

function createSyntheticFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ady-pipeline-042-'));
  const dataDir = path.join(root, 'data');
  const lingDir = path.join(root, 'ling');
  const outDir = path.join(root, 'out');
  const backupDir = path.join(root, 'backup');
  fs.mkdirSync(dataDir, { recursive: true });
  fs.mkdirSync(lingDir, { recursive: true });

  const dicts = [
    { file: 'd1.json', title: 'ADY Dict 1', shortLabel: 'ADY1', sourceLanguage: 'ady', targetLanguage: 'ru', dialect: 'western' },
    { file: 'd2.json', title: 'ADY Dict 2', shortLabel: 'ADY2', sourceLanguage: 'ady', targetLanguage: 'en', dialect: 'western' },
    { file: 'd3.json', title: 'ADY Dict 3', shortLabel: 'ADY3', sourceLanguage: 'ady', targetLanguage: 'ar', dialect: 'western' },
    { file: 'd4.json', title: 'ADY Dict 4', shortLabel: 'ADY4', sourceLanguage: 'ady', targetLanguage: 'ady', dialect: 'western' },
    { file: '1.Ady-Ady_AP.json', title: 'KBD AP', shortLabel: 'AP', sourceLanguage: 'kbd', targetLanguage: 'ru', dialect: 'DOGU' },
  ];
  fs.writeFileSync(path.join(dataDir, 'dictionaries.json'), JSON.stringify(dicts), 'utf-8');
  for (const fn of ['d1.json', 'd2.json', 'd3.json', 'd4.json']) {
    fs.writeFileSync(
      path.join(dataDir, fn),
      JSON.stringify([{ word: 'тестчӀы', meaning: 'test earth' }]),
      'utf-8',
    );
  }
  fs.writeFileSync(
    path.join(dataDir, '1.Ady-Ady_AP.json'),
    JSON.stringify([{ word: 'тестщӀы', meaning: 'kbd earth' }]),
    'utf-8',
  );

  const concepts = [
    { id: 'TEST_EARTH', tr: 'test toprak', status: 'active' },
    { id: 'RETIRED_TEST', tr: 'emekli', status: 'retired' },
  ];
  fs.writeFileSync(path.join(lingDir, 'concepts.json'), JSON.stringify(concepts), 'utf-8');

  const lexemes = [
    {
      id: 'L-KBD-TEST',
      form: 'тестщӀы',
      dialect: 'KBD',
      pos: 'noun',
      partOfSpeech: 'noun',
      conceptId: 'TEST_EARTH',
      tr: 'test toprak',
      dialectVariants: { kabardian: 'тестщӀы', adyghe: 'тестчӀы' },
    },
  ];
  fs.writeFileSync(path.join(lingDir, 'lexemes.json'), JSON.stringify(lexemes), 'utf-8');

  const decisionsCsv = path.join(root, 'decisions.csv');
  fs.writeFileSync(
    decisionsCsv,
    [
      'id,form,pos,conceptId,kbdId,decision,tr,en,ru,ar,etymologyType',
      'L-ADY-GOOD,тестчӀы,noun,TEST_EARTH,L-KBD-TEST,APPROVE,test toprak,test earth,тест земля,,native',
      'L-ADY-UNATTESTED,ысысыс,noun,TEST_EARTH,L-KBD-TEST,APPROVE,hayali,fake,фейк,,native',
      'L-ADY-KBDGRAPHEME,тестщӀых,noun,TEST_EARTH,L-KBD-TEST,APPROVE,kbd,kbd,kbd,,native',
      'L-ADY-RETIRED,тестчӀых,noun,VILLIAN,L-KBD-TEST,APPROVE,kötü,villain,злодей,,native',
      'L-ADY-REVIEW,тестчӀы,noun,TEST_EARTH,L-KBD-TEST,REVIEW,bekle,wait,ждать,,native',
    ].join('\n'),
    'utf-8',
  );

  return { root, dataDir, lingDir, outDir, backupDir, decisionsCsv };
}

describe('TASK-ADY-INGESTION-PIPELINE-042 — Sentetik Fixture Üzerinde 3 Mod Doğrulaması', () => {
  it('1) AUDIT ve DRY_RUN kanonik fixture dosyasına dokunmaz', () => {
    const fx = createSyntheticFixture();
    const lexPath = path.join(fx.lingDir, 'lexemes.json');
    const hashBefore = sha256(lexPath);

    try {
      const auditOut = execFileSync(
        'python',
        [
          PIPELINE, 'audit',
          '--data-dir', fx.dataDir,
          '--ling-dir', fx.lingDir,
          '--dictionaries-json', path.join(fx.dataDir, 'dictionaries.json'),
          '--out-dir', fx.outDir,
        ],
        { encoding: 'utf-8' },
      );
      const auditJson = JSON.parse(auditOut);
      expect(auditJson.mode).toBe('AUDIT');
      expect(auditJson.readOnly).toBe(true);
      expect(auditJson.pureAdyDictionaries).toHaveLength(4);
      expect(auditJson.candidateCount).toBe(1);
      expect(sha256(lexPath)).toBe(hashBefore);

      const dryOut = execFileSync(
        'python',
        [
          PIPELINE, 'dry-run',
          '--data-dir', fx.dataDir,
          '--ling-dir', fx.lingDir,
          '--dictionaries-json', path.join(fx.dataDir, 'dictionaries.json'),
          '--out-dir', fx.outDir,
          '--decisions', fx.decisionsCsv,
        ],
        { encoding: 'utf-8' },
      );
      const dryJson = JSON.parse(dryOut);
      expect(dryJson.mode).toBe('DRY_RUN');
      expect(dryJson.approvedReadyCount).toBe(1);
      expect(dryJson.rejectedCount).toBe(4);
      expect(sha256(lexPath)).toBe(hashBefore);
    } finally {
      fs.rmSync(fx.root, { recursive: true, force: true });
    }
  });

  it('2) APPLY yedek+SHA256 doğrular, yalnız onaylı+tanıklı kaydı ekler ve tekrar koşuda idempotenttir', () => {
    const fx = createSyntheticFixture();
    const lexPath = path.join(fx.lingDir, 'lexemes.json');

    try {
      const apply1Out = execFileSync(
        'python',
        [
          PIPELINE, 'apply',
          '--data-dir', fx.dataDir,
          '--ling-dir', fx.lingDir,
          '--dictionaries-json', path.join(fx.dataDir, 'dictionaries.json'),
          '--out-dir', fx.outDir,
          '--decisions', fx.decisionsCsv,
          '--backup-dir', fx.backupDir,
        ],
        { encoding: 'utf-8' },
      );
      const r1 = JSON.parse(apply1Out);
      expect(r1.mode).toBe('APPLY');
      expect(r1.backupVerified).toBe(true);
      expect(r1.addedCount).toBe(1);
      expect(r1.afterCount).toBe(2);
      expect(fs.existsSync(path.join(fx.backupDir, 'manifest_sha256.json'))).toBe(true);

      const written = JSON.parse(fs.readFileSync(lexPath, 'utf-8')) as Array<Record<string, any>>;
      expect(written[0].id).toBe('L-KBD-TEST');
      expect(written[1].id).toBe('L-ADY-GOOD');
      expect(written[1].ipaSource).toBe('alphabet-ady-016');
      expect(written[1].sources).toEqual(['ADY1', 'ADY2', 'ADY3', 'ADY4']);
      expect(written[1].rootId).toBeUndefined();
      expect(written[1].wordFamilyId).toBeUndefined();

      // Second run must be 100% idempotent
      const apply2Out = execFileSync(
        'python',
        [
          PIPELINE, 'apply',
          '--data-dir', fx.dataDir,
          '--ling-dir', fx.lingDir,
          '--dictionaries-json', path.join(fx.dataDir, 'dictionaries.json'),
          '--out-dir', fx.outDir,
          '--decisions', fx.decisionsCsv,
          '--backup-dir', fx.backupDir,
        ],
        { encoding: 'utf-8' },
      );
      const r2 = JSON.parse(apply2Out);
      expect(r2.addedCount).toBe(0);
      expect(r2.skippedExistingCount).toBe(1);
      expect(r2.afterCount).toBe(2);
    } finally {
      fs.rmSync(fx.root, { recursive: true, force: true });
    }
  });

  it('3) gerçek kanonik lexemes.json üzerinde Görev 042 yeni ADY kaydı üretmemiştir', () => {
    const realLex = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'public/data/linguistic/lexemes.json'), 'utf-8'),
    ) as Array<Record<string, any>>;
    expect(realLex).toHaveLength(42424);
    expect(realLex.filter((l) => l.dialect === 'ADY')).toHaveLength(3009);
  });
});
