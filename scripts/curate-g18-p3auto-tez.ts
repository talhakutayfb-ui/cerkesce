#!/usr/bin/env npx tsx
/**
 * TASK-CORPUS-REMAINING-CURATION-002 | G18: P3 Otomatik Lemma ve R-TEZ Kurasyonu (10 aday)
 *
 * Kullanim:
 *   npx tsx scripts/curate-g18-p3auto-tez.ts          (dry-run + karar CSV)
 *   npx tsx scripts/curate-g18-p3auto-tez.ts --apply  (yedekle + uygula + morfolojik onbellek esitle)
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const APPLY = process.argv.includes('--apply');
const ROOT_DIR = process.cwd();
const LING_DIR = path.join(ROOT_DIR, 'public', 'data', 'linguistic');
const OUT_DIR = path.join(ROOT_DIR, 'storage', 'curation_final_002');
const BACKUP_ROOT = path.join(OUT_DIR, 'backups');

const LEX_PATH = path.join(LING_DIR, 'lexemes.json');
const CONCEPTS_PATH = path.join(LING_DIR, 'concepts.json');
const CSV_PATH = path.join(OUT_DIR, 'g18_decision.csv');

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

interface G18DecisionSpec {
  lexemeId: string;
  category: 'P3_AUTO_UNVERIFIED' | 'R_TEZ_MEMBER';
  decision: 'APPLY' | 'KEEP' | 'REVIEW';
  subDecision: string;
  evidence: string;
  rationale: string;
  expectedBefore?: {
    meaning?: string;
    conceptId?: string;
    tr?: string;
    en?: string;
  };
  applyFix?: (lx: any, activeConceptIds: Set<string>) => string[];
}

const G18_SPECS: G18DecisionSpec[] = [
  {
    lexemeId: 'L-FOSH',
    category: 'P3_AUTO_UNVERIFIED',
    decision: 'REVIEW',
    subDecision: 'KEEP_REVIEW_NO_DELETE',
    evidence: 'Yerel sozluklerde bagimsiz madde basi tanigi yok; kanonik karsilik L-FOSHYGHU (фошыгъу, R-FO).',
    rationale: 'P3_AUTO uretimi; silme yasagi uyarinca korunur, kaynak tanigi olmadan degistirilmez.',
  },
  {
    lexemeId: 'L-DEL',
    category: 'P3_AUTO_UNVERIFIED',
    decision: 'REVIEW',
    subDecision: 'KEEP_REVIEW_NO_DELETE',
    evidence: 'Yerel sozluklerde delegasyon/madde basi tanigi yok; kanonik sozcuk L-DELE (делэ).',
    rationale: 'P3_AUTO uretimi; silme yasagi uyarinca inceleme kuyrugunda korunur.',
  },
  {
    lexemeId: 'L-KHUERE',
    category: 'P3_AUTO_UNVERIFIED',
    decision: 'REVIEW',
    subDecision: 'KEEP_REVIEW_NO_DELETE',
    evidence: 'Yerel sozluklerde хъуэрэ madde basi bulunamadi; P3_AUTO orphan uretim.',
    rationale: 'Bagimsiz kaynak tanigi olmadan silinmez ve birlestirilmez.',
  },
  {
    lexemeId: 'L-IUZH',
    category: 'P3_AUTO_UNVERIFIED',
    decision: 'REVIEW',
    subDecision: 'KEEP_REVIEW_NO_DELETE',
    evidence: 'Yerel sozluklerde иужьы madde basi yok; kanonik bicimler L-IUZH-2 (иужь) / L-IUZHK-E (иужькӀэ).',
    rationale: 'Mevcut pos=noun ("sonra, ardindan") supheli; kaynak tanigi bekleniyor.',
  },
  {
    lexemeId: 'L-NOS',
    category: 'P3_AUTO_UNVERIFIED',
    decision: 'REVIEW',
    subDecision: 'KEEP_REVIEW_NO_DELETE',
    evidence: '22/23/24/25/32 sozluklerde нос yalnizca Rusca "burun (пэ)" anlaminda; kanonik "ulasmak" L-NESYN2 (нэсын).',
    rationale: 'Rusca madde basi ile Cerkesce anlam birlesimi supheli; silme yasagi nedeniyle incelemede korunur.',
  },
  {
    lexemeId: 'L-VERIFIED-01435',
    category: 'R_TEZ_MEMBER',
    decision: 'APPLY',
    subDecision: 'APPLY_VERIFIED_GLOSS_CONCEPT',
    evidence:
      '30.Ady-Rus_ThreeVolumes ("1. Повалить толпой... 2. Навалиться, напасть..."), 7.Ady-Rus_Tharkaho ("обрушиться, напасть, навалиться"), 2.Ady-Ara ("يتدافع على، يتزاحم على"), canli ru.',
    rationale:
      'Bozuk TR/EN/Concept ("istilâi"/"table"/"TABLE") kaynak kanitiyla "topluca saldırmak, üşüşmek, üzerine çullanmak" ve CROWD_PILE_ON_ATTACK olarak duzeltildi; R-TEZ notu korundu.',
    expectedBefore: {
      meaning: 'istilâi',
      conceptId: 'TABLE',
      tr: 'istilâi',
      en: 'table',
    },
    applyFix: (lx, activeConceptIds) => {
      if (!activeConceptIds.has('CROWD_PILE_ON_ATTACK')) {
        throw new Error('Aktif concept bulunamadi: CROWD_PILE_ON_ATTACK');
      }
      const nextTr = 'topluca saldırmak, üşüşmek, üzerine çullanmak';
      const nextEn = 'rush upon, pounce on, crowd onto (of many)';
      lx.meaning = nextTr;
      lx.tr = nextTr;
      lx.en = nextEn;
      lx.translations = { ...(lx.translations || {}), tr: nextTr, en: nextEn };
      if (Array.isArray(lx.senses) && lx.senses.length > 0) {
        lx.senses[0] = { ...lx.senses[0], tr: nextTr, en: nextEn };
      }
      lx.conceptId = 'CROWD_PILE_ON_ATTACK';
      if ('concept' in lx) {
        lx.concept = 'CROWD_PILE_ON_ATTACK';
      }
      return ['meaning', 'tr', 'en', 'translations.tr', 'translations.en', 'senses[0].tr', 'senses[0].en', 'conceptId', 'concept'];
    },
  },
  {
    lexemeId: 'L-KBD-04291',
    category: 'R_TEZ_MEMBER',
    decision: 'APPLY',
    subDecision: 'APPLY_VERIFIED_TR_GLOSS',
    evidence:
      '36.Kbd-Rus-Aciklamali-LSD ("располагаться, находиться где-л., на поверхности чего-л. (о множестве...)"), 18.Kbd-Ru&En, canli EN/RU.',
    rationale: 'Bozuk TR gloss ("rengi") Rusca/Ingilizce kaynak tanigiyla duzeltildi; SURFACE kavram ve kok korundu.',
    expectedBefore: {
      meaning: 'rengi',
      conceptId: 'SURFACE',
      tr: 'rengi',
    },
    applyFix: (lx) => {
      const nextTr = 'bir yüzeyde topluca bulunmak, yer almak';
      lx.meaning = nextTr;
      lx.tr = nextTr;
      lx.translations = { ...(lx.translations || {}), tr: nextTr };
      if (Array.isArray(lx.senses) && lx.senses.length > 0) {
        lx.senses[0] = { ...lx.senses[0], tr: nextTr };
      }
      return ['meaning', 'tr', 'translations.tr', 'senses[0].tr'];
    },
  },
  {
    lexemeId: 'L-TEZYR',
    category: 'R_TEZ_MEMBER',
    decision: 'APPLY',
    subDecision: 'APPLY_VERIFIED_MEANING_TYPO',
    evidence: '36.Kbd-Rus-Aciklamali-LSD ("1. наказание; штраф"), 18.Kbd-Ru&En, canli translations.tr ("ceza, para cezası").',
    rationale: 'Yazim hatasi meaning/tr/senses[0].tr "cezali" -> "ceza, para cezası"; Turkce/Arapca alinti (ta\'zir) notu korundu.',
    expectedBefore: {
      meaning: 'cezali',
      conceptId: 'FINE',
    },
    applyFix: (lx) => {
      const nextTr = 'ceza, para cezası';
      lx.meaning = nextTr;
      lx.tr = nextTr;
      if (Array.isArray(lx.senses) && lx.senses.length > 0) {
        lx.senses[0] = { ...lx.senses[0], tr: nextTr };
      }
      return ['meaning', 'tr', 'senses[0].tr'];
    },
  },
  {
    lexemeId: 'L-TEZ',
    category: 'R_TEZ_MEMBER',
    decision: 'REVIEW',
    subDecision: 'KEEP_REVIEW_FALSE_COGNATE',
    evidence: '17.Kbd-En_Amjad ("тез: full"), 5.Ady-Rus_Qarden ("прил. полный"); canli L-TEZ: "tez, çabuk, hızlı" (QUICK, noun).',
    rationale: 'Kaynaklarda Cerkesce "dolu (adj)" madde basi mevcut; canli kayit P3_AUTO sahte eslesme supheli oldugu icin otomatik degistirilmedi.',
  },
  {
    lexemeId: 'L-KBD-04293',
    category: 'R_TEZ_MEMBER',
    decision: 'KEEP',
    subDecision: 'SOURCE_VERIFIED_KEEP',
    evidence: '36.Kbd-Rus-Aciklamali-LSD, 18.Kbd-Ru&En, 1.Ady-Ady_AP ("оказывать давление на кого-л. (о многих)").',
    rationale: 'Mevcut meaning, tr, en, ru ve conceptId (PRESSURE) kaynakla uyumlu; R-TEZ/R-ZERYH kok ayristirma notu korundu.',
  },
];

function main(): void {
  const lexemes = readJsonClean<any[]>(LEX_PATH);
  const conceptsRaw = readJsonClean<any>(CONCEPTS_PATH);
  const activeConceptIds = new Set<string>(
    Array.isArray(conceptsRaw)
      ? conceptsRaw.map((c) => String(c.id))
      : Object.keys(conceptsRaw || {}),
  );

  const byId = new Map<string, any>();
  for (const lx of lexemes) {
    byId.set(String(lx.id), lx);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const csvLines: string[] = [
    ['lexemeId', 'form', 'dialect', 'pos', 'category', 'decision', 'subDecision', 'changedFields', 'evidence', 'rationale'].join(','),
  ];

  let applyCount = 0;
  let keepCount = 0;
  let reviewCount = 0;
  let modifiedLexemes = 0;

  for (const spec of G18_SPECS) {
    const lx = byId.get(spec.lexemeId);
    if (!lx) {
      throw new Error(`Hedef lexeme bulunamadi: ${spec.lexemeId}`);
    }
    if (spec.lexemeId === 'L-SHE') {
      throw new Error('L-SHE karantina koruma ihlali!');
    }

    let changedFields: string[] = [];
    if (spec.decision === 'APPLY') {
      applyCount += 1;
      if (spec.expectedBefore) {
        if (spec.expectedBefore.meaning !== undefined && lx.meaning !== spec.expectedBefore.meaning) {
          throw new Error(`${spec.lexemeId} meaning beklenen degerle uyusmuyor: ${lx.meaning}`);
        }
        if (spec.expectedBefore.conceptId !== undefined && lx.conceptId !== spec.expectedBefore.conceptId) {
          throw new Error(`${spec.lexemeId} conceptId beklenen degerle uyusmuyor: ${lx.conceptId}`);
        }
        if (spec.expectedBefore.tr !== undefined && lx.translations?.tr !== spec.expectedBefore.tr) {
          throw new Error(`${spec.lexemeId} translations.tr beklenen degerle uyusmuyor: ${lx.translations?.tr}`);
        }
        if (spec.expectedBefore.en !== undefined && lx.translations?.en !== spec.expectedBefore.en) {
          throw new Error(`${spec.lexemeId} translations.en beklenen degerle uyusmuyor: ${lx.translations?.en}`);
        }
      }
      if (spec.applyFix) {
        if (APPLY) {
          changedFields = spec.applyFix(lx, activeConceptIds);
          modifiedLexemes += 1;
        } else {
          // Dry-run clone check
          const clone = JSON.parse(JSON.stringify(lx));
          changedFields = spec.applyFix(clone, activeConceptIds);
        }
      }
    } else if (spec.decision === 'KEEP') {
      keepCount += 1;
    } else {
      reviewCount += 1;
    }

    csvLines.push(
      [
        spec.lexemeId,
        lx.form || '',
        lx.dialect || '',
        lx.pos || '',
        spec.category,
        spec.decision,
        spec.subDecision,
        changedFields.join('|'),
        spec.evidence,
        spec.rationale,
      ]
        .map(csvCell)
        .join(','),
    );
  }

  fs.writeFileSync(CSV_PATH, '\uFEFF' + csvLines.join('\n') + '\n', 'utf-8');

  if (APPLY) {
    fs.mkdirSync(BACKUP_ROOT, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = path.join(BACKUP_ROOT, `lexemes_pre_g18_${stamp}.json`);
    fs.copyFileSync(LEX_PATH, backupFile);
    writeCompactAtomic(LEX_PATH, lexemes);

    console.log(
      `[G18 APPLY] Toplam=${G18_SPECS.length} | APPLY=${applyCount} (${modifiedLexemes} lexeme guncellendi) | KEEP=${keepCount} | REVIEW=${reviewCount}`,
    );
    console.log(`Yedek: ${backupFile}`);
    console.log('Morfolojik onbellekler esitleniyor (sync-morphology-caches.ts --apply)...');
    execFileSync('npx', ['tsx', 'scripts/sync-morphology-caches.ts', '--apply', '--step=all'], {
      stdio: 'inherit',
      shell: true,
    });
  } else {
    console.log(
      `[G18 DRY-RUN] Toplam=${G18_SPECS.length} | APPLY=${applyCount} | KEEP=${keepCount} | REVIEW=${reviewCount}`,
    );
    console.log(`Karar CSV yazildi: ${CSV_PATH}`);
  }
}

main();
