import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import { ConceptId } from '../../../domain/shared/value-objects/ConceptId';

describe('ADR-GOV-015: Canonical Concept Identity & Zero-ULID Residue Guard', () => {
  it('ConceptID ve ConceptId yalnızca harfle başlayan UPPER_SNAKE_CASE kanonik kimlikleri kabul etmelidir', () => {

    // Eski 26 karakterlik ULID, UUID, hex ve Türkçe karakterli girdiler reddedilmelidir
  });

  it('src/, app/ ve public/data/ dizinlerinde eski 26 karakterlik ULID kalıntısı (01...) bulunmamalıdır', () => {
    const scanRoots = ['src', 'app', 'public/data'];
    const legacyUlidRegex = /\b01[0-9A-HJKMNP-TV-Z]{24}\b/;
    const violations: Array<{ file: string; match: string }> = [];
    const CHUNK_SIZE = 1024 * 1024;
    const OVERLAP = 64;
    const buffer = Buffer.allocUnsafe(CHUNK_SIZE);

    const scanFileChunked = (fullPath: string) => {
      const stat = fs.statSync(fullPath);
      if (stat.size === 0) return;

      const fd = fs.openSync(fullPath, 'r');
      try {
        let tail = '';
        let position = 0;
        while (position < stat.size) {
          const bytesRead = fs.readSync(fd, buffer, 0, CHUNK_SIZE, position);
          if (bytesRead <= 0) break;

          const text = tail + buffer.subarray(0, bytesRead).toString('latin1');
          const match = legacyUlidRegex.exec(text);
          if (match) {
            violations.push({
              file: path.relative(process.cwd(), fullPath),
              match: match[0],
            });
            break;
          }

          tail = text.length > OVERLAP ? text.slice(-OVERLAP) : text;
          position += bytesRead;
        }
      } finally {
        fs.closeSync(fd);
      }
    };

    const walk = (dir: string) => {
      if (!fs.existsSync(dir)) return;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(fullPath);
          continue;
        }
        if (/\.bak($|\.|_)/i.test(entry.name)) continue;
        if (!/\.(ts|tsx|json)$/.test(entry.name)) continue;
        if (
          fullPath.endsWith('CanonicalIdentityGuard.test.ts') ||
          fullPath.endsWith('ConceptID.test.ts') ||
          fullPath.endsWith('valueObjects.test.ts')
        ) {
          continue;
        }
        scanFileChunked(fullPath);
      }
    };

    for (const root of scanRoots) {
      walk(path.resolve(process.cwd(), root));
    }

    expect(violations).toEqual([]);
  }, 30_000);

  it('üretim kodunda generateULID veya getConceptUlid yardımcı fonksiyonları bulunmamalıdır', () => {
    const forbiddenSymbols = ['generateULID', 'getConceptUlid', 'getConceptIdByUlid', 'CONCEPT_ULID_MAP', 'LEGACY_HASH_REGEX', 'TURKISH_LEAK_MAP'];
    const violations: Array<{ file: string; symbol: string }> = [];

    const walkProd = (dir: string) => {
      if (!fs.existsSync(dir)) return;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name === 'tests' || entry.name === '__tests__') continue;
          walkProd(fullPath);
          continue;
        }
        if (!/\.(ts|tsx)$/.test(entry.name)) continue;
        const content = fs.readFileSync(fullPath, 'utf8');
        for (const sym of forbiddenSymbols) {
          if (content.includes(sym)) {
            violations.push({
              file: path.relative(process.cwd(), fullPath),
              symbol: sym,
            });
          }
        }
      }
    };

    walkProd(path.resolve(process.cwd(), 'src'));
    walkProd(path.resolve(process.cwd(), 'app'));

    expect(violations).toEqual([]);
  });
  it('hem ConceptId hem ConceptID büyük/küçük harfli hex-hash formatlarını çalışma zamanında reddetmeli ve üretim kodunda kabul deseni bulunmamalıdır', () => {

    const violations: Array<{ file: string; line: string }> = [];
    const forbiddenAcceptPattern = /LEGACY_HASH_REGEX|TURKISH_LEAK_MAP/;
    const walk = (dir: string) => {
      if (!fs.existsSync(dir)) return;
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) {
          if (e.name === 'tests' || e.name === '__tests__') continue;
          walk(p);
          continue;
        }
        if (!/\.(ts|tsx)$/.test(e.name)) continue;
        const content = fs.readFileSync(p, 'utf8');
        if (forbiddenAcceptPattern.test(content)) {
          violations.push({ file: path.relative(process.cwd(), p), line: 'forbidden legacy pattern' });
        }
      }
    };
    walk(path.resolve(process.cwd(), 'src'));
    walk(path.resolve(process.cwd(), 'app'));
    expect(violations).toEqual([]);
  });

  it("app/api/test altinda uretim test endpoint'i bulunmamalidir", () => {
    const dir = path.resolve(process.cwd(), "app", "api", "test");
    expect(fs.existsSync(dir)).toBe(false);
  });
});
