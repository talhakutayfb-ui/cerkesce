import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { isNavigableLexemeId } from '../../app/arama/AramaClient';

describe('TASK-SEARCH-DETAIL-ROUTING-FIX-039B — DICT-* 404 Bağlantı Koruması', () => {
  it('1) isNavigableLexemeId kanonik L-* kimliklerini kabul eder, DICT-* ve boş kimlikleri reddeder', () => {
    expect(isNavigableLexemeId('L-GU')).toBe(true);
    expect(isNavigableLexemeId('L-ADY-MASH1O')).toBe(true);
    expect(isNavigableLexemeId('L-WIKT-KBD-30310')).toBe(true);
    expect(isNavigableLexemeId('  L-PSHY  ')).toBe(true);

    expect(isNavigableLexemeId('DICT-123')).toBe(false);
    expect(isNavigableLexemeId('DICT-0.Ady-Ady_AIG-1')).toBe(false);
    expect(isNavigableLexemeId(' DICT-999 ')).toBe(false);
    expect(isNavigableLexemeId('')).toBe(false);
    expect(isNavigableLexemeId('   ')).toBe(false);
  });

  it('2) AramaClient.tsx kanonik L-* kartlarını <Link href="/lexeme/..."> ile, DICT-* kartlarını bağlantısız render eder', () => {
    const src = fs.readFileSync(path.join(process.cwd(), 'app', 'arama', 'AramaClient.tsx'), 'utf-8');
    expect(src).toContain('const canOpenDetail = isNavigableLexemeId(result.id);');
    expect(src).toContain('canOpenDetail ? (');
    expect(src).toContain('<Link href={`/lexeme/${result.id}`}');
    expect(src).toContain('data-dict-only="true"');
    expect(src).toContain('Sözlük kaydı');
    // Favori düğmesi koşullu bloğun dışında, her iki kart türünde de korunur
    const favIdx = src.indexOf('toggleFavorite(result.id)');
    const dictIdx = src.indexOf('data-dict-only="true"');
    expect(dictIdx).toBeGreaterThan(-1);
    expect(favIdx).toBeGreaterThan(dictIdx);
  });
});
