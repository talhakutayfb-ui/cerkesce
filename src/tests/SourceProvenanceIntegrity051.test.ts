import { describe, expect, it } from 'vitest';
import {
  auditDictionariesRegistry,
  countIndependentSourceFamilies,
  formatIpaProvenance,
  resolveLexemeSources,
} from '@/lib/normalizers/lexemeProvenanceResolver';
import {
  analyzeCanonicalChangeImpact,
  type CanonicalSnapshot,
} from '@/lib/governance/canonicalIntegrityGuard';

describe('TASK-051 — Source Provenance Integrity', () => {
  it('1) matches sources[] against dictionaries.json validating author, title, year, and dialect without fabrication', () => {
    const res = resolveLexemeSources([
      'Apazhev 2008',
      'Kokov (2008)',
      'Abaze (2005)',
      'Tharkaho (1991)',
      'AIG (2006)',
    ]);
    expect(res).toHaveLength(5);
    expect(res.every((r) => r.matched && r.metadataStatus === 'COMPLETE')).toBe(true);
    expect(res.find((r) => r.file === '1.Ady-Ady_AP.json')?.dialectLabel).toBe('Doğu (KBD)');
    expect(res.find((r) => r.file === '1.Ady-Ady_AP.json')?.year).toBe('2008');
    expect(res.find((r) => r.file === '7.Ady-Rus_Tharkaho.json')?.dialectLabel).toBe('Batı (ADY)');
  });

  it('2) Apaşev/Kokov/LSD and Jonty Yamisha variants are NOT double-counted as independent families', () => {
    const apashevSet = resolveLexemeSources([
      'Apashev (2008)',
      'Apazhev 2008',
      'Kokov (2008)',
      '36.Kbd-Rus-Aciklamali-LSD.json',
      '36_lsd',
    ]);
    expect(apashevSet.every((r) => r.sourceFamily === 'APAZHEV_KOKOV_2008')).toBe(true);
    expect(countIndependentSourceFamilies(apashevSet)).toBe(1);

    const jontySet = resolveLexemeSources([
      '11.En-Kbd-Jonty.json',
      '14.Kbd-En-2-Jonty.json',
      '15.Kbd-En-Jonty.json',
      '19.Kbd-Ru-2-Jonty.json',
      '20.Kbd-Ru-Jonty.json',
      '21.Kbd-Tu-Jonty.json',
      'Yamisha (2018)',
    ]);
    expect(jontySet.every((r) => r.sourceFamily === 'JONTY_YAMISHA')).toBe(true);
    expect(countIndependentSourceFamilies(jontySet)).toBe(1);

    const mixed = resolveLexemeSources([
      'Apashev (2008)',
      '36_lsd',
      '15.Kbd-En-Jonty.json',
      '20.Kbd-Ru-Jonty.json',
      'Tharkaho (1991)',
    ]);
    expect(countIndependentSourceFamilies(mixed)).toBe(3);
  });

  it('2b) TASK-090/088C: AIG 2006 + Şıgaje 1960 are ONE editorial tradition; ThreeVolumes 2011 is separate', () => {
    // AIG 2006 (Адыгабзэм изэхэф гущӀалъ) ve Şıgaje 1960 (Адыгейско-русский
    // словарь): 13.076 ortak madde, ~%91 5-gram paylaşımı -> tek gelenek.
    const oneTradition = resolveLexemeSources(['AIG (2006)', 'Şıgaje (1960)']);
    expect(oneTradition).toHaveLength(2);
    expect(oneTradition.every((r) => r.sourceFamily === 'AIG_SHIGAJE_1960_TRAD')).toBe(true);
    expect(countIndependentSourceFamilies(oneTradition)).toBe(1);

    // ThreeVolumes 2011 aynı enstitüde yayımlandı ama editoryal olarak bağımsız
    // (Jaccard ~0.16); ayrı gelenek sayılır ve ikinci bağımsız tanıklık sağlar.
    const withThreeVolumes = resolveLexemeSources([
      'AIG (2006)',
      'Şıgaje (1960)',
      'Enstitüsü (2011)',
    ]);
    expect(countIndependentSourceFamilies(withThreeVolumes)).toBe(2);
    expect(
      withThreeVolumes.find((r) => r.file === '30.Ady-Rus_ThreeVolumes.json')?.sourceFamily,
    ).not.toBe('AIG_SHIGAJE_1960_TRAD');

    // Aynı kurumda yayımlanmak tek başına bağımlılık kanıtı değildir:
    // ThreeVolumes kendi başına bağımsız bir ailedir.
    expect(countIndependentSourceFamilies(resolveLexemeSources(['Enstitüsü (2011)']))).toBe(1);
  });

  it('3) rule-based IPA (alphabet-ady-016) stays strictly separated from dictionary-attested IPA', () => {
    for (const ruleSrc of ['alphabet-ady-016', 'form-derived', 'root-derived', 'phonemic-ady']) {
      const info = formatIpaProvenance(ruleSrc);
      expect(info?.isRuleBased).toBe(true);
      expect(info?.tooltip).toContain('sözlük IPA tanıklığı değildir');
    }

    const topcu = formatIpaProvenance('cerkessozluk.com (Murat Topçu)');
    expect(topcu?.isRuleBased).toBe(false);
    expect(topcu?.label).toContain('Murat Topçu');

    const westCache = formatIpaProvenance('west-ipa-cache');
    expect(westCache?.isRuleBased).toBe(false);
  });

  it('4) missing metadata yields REVIEW without fabrication and triggers SOURCE_METADATA_REVIEW in guard', () => {
    const res = resolveLexemeSources([
      '3.Ady-En.json',
      'ALMATUS_KESHOKOV',
      '15.Kbd-En-Jonty.json',
      'Wiktionary (2023)',
    ]);
    expect(res).toHaveLength(4);
    for (const item of res) {
      expect(item.metadataStatus).toBe('REVIEW');
      expect(item.missingMetadataFields.length).toBeGreaterThan(0);
    }
    expect(res.find((r) => r.file === '3.Ady-En.json')?.year).toBeUndefined();
    expect(res.find((r) => r.rawLabel === 'ALMATUS_KESHOKOV')?.year).toBeUndefined();
    expect(res.find((r) => r.rawLabel === 'Wiktionary (2023)')?.matched).toBe(false);

    // TASK-057: 8.Ady-Tur_Huvaj.json now carries its attested year 2007
    const huvaj = resolveLexemeSources(['8.Ady-Tur_Huvaj.json'])[0];
    expect(huvaj.metadataStatus).toBe('COMPLETE');
    expect(huvaj.year).toBe('2007');

    const base: CanonicalSnapshot = {
      concepts: [{ id: 'EARTH', tr: 'toprak', status: 'active' }],
      lexemes: [],
    };
    const next: CanonicalSnapshot = {
      concepts: base.concepts,
      lexemes: [
        {
          id: 'L-NEW-SRC',
          form: 'чӀы',
          dialect: 'ADY',
          pos: 'noun',
          partOfSpeech: 'noun',
          conceptId: 'EARTH',
          senses: [{ tr: 'toprak', conceptId: 'EARTH', conceptIds: ['EARTH'] }],
          sources: ['Wiktionary (2023)'],
        },
      ],
    };
    const impact = analyzeCanonicalChangeImpact(base, next);
    expect(impact.verdict).toBe('REVIEW');
    expect(impact.changes[0].reasons.some((r) => r.includes('SOURCE_METADATA_REVIEW'))).toBe(true);
  });

  it('5) auditDictionariesRegistry verifies KBD dialect identity on historically misnamed files', () => {
    const audit = auditDictionariesRegistry();
    expect(audit.totalEntries).toBeGreaterThanOrEqual(35);
    expect(audit.completeCount + audit.reviewCount).toBe(audit.totalEntries);
    expect(audit.kbdDialectVerified).toHaveLength(4);
    for (const check of audit.kbdDialectVerified) {
      expect(check.ok).toBe(true);
      expect(check.dialectLabel).toBe('Doğu (KBD)');
    }
  });
});
