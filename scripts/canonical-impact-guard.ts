#!/usr/bin/env npx tsx
/**
 * TASK-CANONICAL-INTEGRITY-GUARD-046
 * STRICT READ-ONLY canonical change-impact checker.
 *
 * Usage:
 *   npm run guard:impact
 *   npx tsx scripts/canonical-impact-guard.ts --base-ref HEAD --json
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  analyzeCanonicalChangeImpact,
  scanTestContractReferences,
  type CanonicalSnapshot,
} from '../src/lib/governance/canonicalIntegrityGuard';

function getArg(flag: string, fallback: string): string {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) return process.argv[idx + 1];
  return fallback;
}

function readJsonClean(filePath: string): Array<Record<string, any>> {
  const raw = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '');
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : (parsed.families ?? parsed.lexemes ?? []);
}

function readGitJson(ref: string, repoRelPath: string): Array<Record<string, any>> {
  const normalized = repoRelPath.replace(/\\/g, '/');
  const raw = execFileSync('git', ['show', `${ref}:${normalized}`], {
    encoding: 'utf-8',
    maxBuffer: 180 * 1024 * 1024,
  }).replace(/^\uFEFF/, '');
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : (parsed.families ?? parsed.lexemes ?? []);
}

function main() {
  const baseRef = getArg('--base-ref', 'HEAD');
  const lingDir = path.resolve(process.cwd(), getArg('--ling-dir', 'public/data/linguistic'));
  const testsDir = path.resolve(process.cwd(), getArg('--tests-dir', 'src/tests'));
  const asJson = process.argv.includes('--json');

  const relLing = path.relative(process.cwd(), lingDir).replace(/\\/g, '/');

  const baseSnapshot: CanonicalSnapshot = {
    lexemes: readGitJson(baseRef, `${relLing}/lexemes.json`),
    concepts: readGitJson(baseRef, `${relLing}/concepts.json`),
    roots: readGitJson(baseRef, `${relLing}/roots.json`),
    families: readGitJson(baseRef, `${relLing}/families.json`),
    wordFamilies: readGitJson(baseRef, `${relLing}/word_families.json`),
  };

  const nextSnapshot: CanonicalSnapshot = {
    lexemes: readJsonClean(path.join(lingDir, 'lexemes.json')),
    concepts: readJsonClean(path.join(lingDir, 'concepts.json')),
    roots: readJsonClean(path.join(lingDir, 'roots.json')),
    families: readJsonClean(path.join(lingDir, 'families.json')),
    wordFamilies: readJsonClean(path.join(lingDir, 'word_families.json')),
  };

  const testContractIndex = scanTestContractReferences(testsDir);
  const report = analyzeCanonicalChangeImpact(baseSnapshot, nextSnapshot, { testContractIndex });

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log('='.repeat(60));
    console.log(`CANONICAL IMPACT GUARD (STRICT READ-ONLY) — base=${baseRef}`);
    console.log('='.repeat(60));
    console.log(`VERDICT: ${report.verdict}`);
    console.log(
      `Lexemes: ${report.summary.baseLexemeCount} -> ${report.summary.nextLexemeCount} | added=${report.summary.addedCount} modified=${report.summary.modifiedCount} removed=${report.summary.removedCount}`,
    );
    console.log(
      `Classes: SAFE=${report.summary.safeCount} REVIEW=${report.summary.reviewCount} BLOCK=${report.summary.blockCount} | newViolations=${report.summary.invariantViolationCount}`,
    );
    if (report.summary.affectedTestFiles.length > 0) {
      console.log(`Affected tests (${report.summary.affectedTestFiles.length}): ${report.summary.affectedTestFiles.join(', ')}`);
    }
    for (const c of report.changes.slice(0, 20)) {
      console.log(`  [${c.verdict}] ${c.changeKind} ${c.id} (${c.changedFields.join(', ')}) -> ${c.reasons.join('; ')}`);
    }
    for (const v of report.violations.slice(0, 20)) {
      console.log(`  [${v.severity}] ${v.code} ${v.lexemeId ?? v.field ?? ''}: ${v.message}`);
    }
  }

  if (report.verdict === 'BLOCK') {
    process.exit(1);
  }
}

main();
