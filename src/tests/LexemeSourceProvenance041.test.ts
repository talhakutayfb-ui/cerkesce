import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  formatIpaProvenance,
  resolveLexemeSources,
} from '@/lib/normalizers/lexemeProvenanceResolver';

describe('TASK-LEXEME-SOURCE-PROVENANCE-041 — Sözlük Metadata ve IPA Köken Gösterimi', () => {
  it('1) tüm birincil ADY kaynak etiketleri dictionaries.json metadata ile eşleşir', () => {
    const resolved = resolveLexemeSources([
      'AIG (Adığece Açıklamalı Sözlük)',
      'Adığece-Arapça Sözlük',
      'Adığece-İngilizce Sözlük',
      'Adam (Adyghe-English)',
      'Tharkaho (1991)',
      'Üç Ciltlik Adığece-Rusça Sözlük',
      'Adığece-Rusça Sözlük (1960)',
      'Huvaj (2007)',
      'Huvaj TR-ADY (2007)',
      'Tharkaho & Teshu TR-ADY',
      'Açumıj Hilmi TR-ADY',
    ]);
    expect(resolved).toHaveLength(11);
    expect(resolved.every((r) => r.matched)).toBe(true);
    expect(resolved.find((r) => r.file === '7.Ady-Rus_Tharkaho.json')?.year).toBe('1991');
    expect(resolved.find((r) => r.file === '7.Ady-Rus_Tharkaho.json')?.dialectLabel).toBe('Batı (ADY)');
    expect(resolved.find((r) => r.file === '0.Ady-Ady_AIG.json')?.year).toBe('2006');
  });

  it('2) mükerrer eser adlarını tekilleştirir; farklı yönlü eserleri ayrı tutar', () => {
    const dedup = resolveLexemeSources([
      'Tharkaho (1991)',
      '7.Ady-Rus_Tharkaho.json',
      'Тхьаркъуахъо (1991)',
      'Huvaj (2007)',
      'Huvaj TR-ADY (2007)',
    ]);
    expect(dedup).toHaveLength(3); // Tharkaho (1), Huvaj ADY->TR (1), Huvaj TR->ADY (1)
  });

  it('3) eksik yazar veya yıl bilgisini uydurmaz', () => {
    const missing = resolveLexemeSources(['3.Ady-En.json', 'Wiktionary (2023)', 'ALMATUS_KESHOKOV']);
    const en3 = missing.find((r) => r.file === '3.Ady-En.json');
    expect(en3?.matched).toBe(true);
    expect(en3?.year).toBeUndefined();

    const wikt = missing.find((r) => r.rawLabel === 'Wiktionary (2023)');
    expect(wikt?.matched).toBe(false);
    expect(wikt?.author).toBeUndefined();
    expect(wikt?.year).toBeUndefined();

    const kesh = missing.find((r) => r.rawLabel === 'ALMATUS_KESHOKOV');
    expect(kesh?.matched).toBe(true);
    expect(kesh?.year).toBeUndefined();
  });

  it('4) alphabet-ady-016 ve kural tabanlı ipaSource değerlerini sözlük IPA olarak sunmaz', () => {
    const a16 = formatIpaProvenance('alphabet-ady-016');
    expect(a16?.isRuleBased).toBe(true);
    expect(a16?.label).toContain('Kural tabanlı IPA');
    expect(a16?.label).toContain('alphabet-ady-016');
    expect(a16?.tooltip).toContain('sözlük IPA tanıklığı değildir');

    expect(formatIpaProvenance('form-derived')?.isRuleBased).toBe(true);
    expect(formatIpaProvenance('root-derived')?.isRuleBased).toBe(true);
    expect(formatIpaProvenance(null)).toBeNull();
  });

  it('5) gerçek kanonik ADY kayıtlarının kaynakları eksiksiz çözülür', () => {
    const lex = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'public/data/linguistic/lexemes.json'), 'utf-8'),
    ) as Array<Record<string, any>>;
    const byId = new Map(lex.map((l) => [String(l.id), l]));
    for (const lid of ['L-ADY-MASH1O', 'L-ADY-PSHWASHWE', 'L-ADY-CH1Y']) {
      const lx = byId.get(lid);
      expect(lx).toBeDefined();
      const res = resolveLexemeSources(lx?.sources);
      expect(res.length).toBeGreaterThanOrEqual(2);
      expect(res.some((r) => r.matched && r.author)).toBe(true);
    }
  });
});
