/**
 * @file src/lib/normalizers/lexemeProvenanceResolver.ts
 * @description TASK-LEXEME-SOURCE-PROVENANCE-041
 * Resolves canonical lexeme `sources[]` labels against `public/data/dictionaries.json`
 * without fabricating missing author/year metadata, and formats `ipaSource` separately
 * from dictionary-attested IPA.
 */

import dictionariesRaw from '../../../public/data/dictionaries.json';

export interface ResolvedLexemeSource {
  key: string;
  rawLabel: string;
  title: string;
  author?: string;
  year?: string;
  dialectLabel?: string;
  file?: string;
  matched: boolean;
}

export interface IpaProvenanceInfo {
  label: string;
  isRuleBased: boolean;
  tooltip: string;
}

interface RawDictEntry {
  file?: string;
  sourceId?: string;
  title?: string;
  originalTitle?: string;
  author?: string;
  year?: string | number;
  dialect?: string;
  shortLabel?: string;
  shortLabelKiril?: string;
}

const KNOWN_SOURCE_ALIASES: Record<string, string> = {
  'aig (adığece açıklamalı sözlük)': '0.Ady-Ady_AIG.json',
  'adıgece açıklamalı sözlük (aig) (2006)': '0.Ady-Ady_AIG.json',
  'адыгабзэм изэхэф гущыӀалъ (1960/2006)': '0.Ady-Ady_AIG.json',
  'aig (2006)': '0.Ady-Ady_AIG.json',
  'apaşev 2008': '1.Ady-Ady_AP.json',
  'apashev (2008)': '1.Ady-Ady_AP.json',
  'adığece-arapça sözlük': '2.Ady-Ara.json',
  'adıgece-arapça sözlük': '2.Ady-Ara.json',
  'lash (2013)': '2.Ady-Ara.json',
  'adığece-i̇ngilizce sözlük': '3.Ady-En.json',
  'adığece-ingilizce sözlük': '3.Ady-En.json',
  'adam (adyghe-english)': '4.Ady-En_Adam.json',
  'adam shagash (2020)': '4.Ady-En_Adam.json',
  'shagash (2020)': '4.Ady-En_Adam.json',
  'kardanov (1957)': '5.Ady-Rus_Qarden.json',
  'qarden (1957)': '5.Ady-Rus_Qarden.json',
  'çerkes (1994)': '6.Ady-Rus_Sherdjes.json',
  'sherdjes (1994)': '6.Ady-Rus_Sherdjes.json',
  'tharkaho (1991)': '7.Ady-Rus_Tharkaho.json',
  'тхьаркъуахъо (1991)': '7.Ady-Rus_Tharkaho.json',
  'huvaj (2007)': '8.Ady-Tur_Huvaj.json',
  'fahri huvaj (circassian to turkish 2007)': '8.Ady-Tur_Huvaj.json',
  'huvaj tr-ady (2007)': '28.Tur-Ady_Huvaj.json',
  'fahri huvaj (türkçe-adıgece sözlük)': '28.Tur-Ady_Huvaj.json',
  'tharkaho & teshu tr-ady': '29.Tur-Ady_Teshu.json',
  'hasan (1991)': '29.Tur-Ady_Teshu.json',
  'üç ciltlik adığece-rusça sözlük': '30.Ady-Rus_ThreeVolumes.json',
  'enstitüsü (2011)': '30.Ady-Rus_ThreeVolumes.json',
  'adıgey enstitüsü (2011)': '30.Ady-Rus_ThreeVolumes.json',
  'açumıj hilmi tr-ady': '31.Tu-Ady_Hilmi.json',
  'hilmi (2013)': '31.Tu-Ady_Hilmi.json',
  'adığece-rusça sözlük (1960)': '33.Ady-Rus-1960.json',
  'şıgaje (1960)': '33.Ady-Rus-1960.json',
  'sukunov (1998)': '34.Kbd-Ru&En&Tr_Sukunov.json',
  'apazhev-kokov lsd (2008)': '36.Kbd-Rus-Aciklamali-LSD.json',
  'almatus_keshokov': 'ALMATUS_KESHOKOV',
  'almatus_keshokov — alim keşokov dili sözlüğü (amaltus.com)': 'ALMATUS_KESHOKOV',
};

function cleanYear(year: unknown): string | undefined {
  if (year === null || year === undefined) return undefined;
  const s = String(year).trim();
  if (!s || s === '—' || s === '-' || s === 'unknown') return undefined;
  return s;
}

function formatDialectLabel(dialect?: string): string | undefined {
  const d = String(dialect || '').trim().toLowerCase();
  if (!d) return undefined;
  if (d === 'western' || d === 'ady' || d === 'bati' || d === 'batı') return 'Batı (ADY)';
  if (d === 'dogu' || d === 'doğu' || d === 'kbd' || d === 'eastern') return 'Doğu (KBD)';
  return undefined;
}

function buildLookupIndex(): Map<string, RawDictEntry> {
  const map = new Map<string, RawDictEntry>();
  const list = Array.isArray(dictionariesRaw) ? (dictionariesRaw as RawDictEntry[]) : [];
  for (const item of list) {
    if (item.file) {
      map.set(item.file.trim().toLowerCase(), item);
      map.set(item.file.trim().toLowerCase().replace(/\.json$/, ''), item);
    }
    if (item.sourceId) {
      map.set(item.sourceId.trim().toLowerCase(), item);
    }
    if (item.shortLabel) {
      const k = item.shortLabel.trim().toLowerCase();
      if (!map.has(k)) map.set(k, item);
    }
  }
  return map;
}

let cachedIndex: Map<string, RawDictEntry> | null = null;

function getIndex(): Map<string, RawDictEntry> {
  if (!cachedIndex) cachedIndex = buildLookupIndex();
  return cachedIndex;
}

export function resolveLexemeSources(sources?: string[] | null): ResolvedLexemeSource[] {
  if (!Array.isArray(sources) || sources.length === 0) return [];
  const index = getIndex();
  const seenKeys = new Set<string>();
  const out: ResolvedLexemeSource[] = [];

  for (const raw of sources) {
    if (typeof raw !== 'string') continue;
    const rawLabel = raw.trim();
    if (!rawLabel) continue;
    const lower = rawLabel.toLowerCase();
    const aliasTarget = KNOWN_SOURCE_ALIASES[lower];
    const match =
      (aliasTarget ? index.get(aliasTarget.toLowerCase()) : undefined) ||
      index.get(lower) ||
      index.get(lower.replace(/\.json$/, ''));

    if (match) {
      const dedupKey = (match.file || match.sourceId || match.title || rawLabel).trim().toLowerCase();
      if (seenKeys.has(dedupKey)) continue;
      seenKeys.add(dedupKey);
      out.push({
        key: dedupKey,
        rawLabel,
        title: match.title || rawLabel,
        author: match.author ? String(match.author).trim() || undefined : undefined,
        year: cleanYear(match.year),
        dialectLabel: formatDialectLabel(match.dialect),
        file: match.file,
        matched: true,
      });
    } else {
      const dedupKey = `raw:${lower}`;
      if (seenKeys.has(dedupKey)) continue;
      seenKeys.add(dedupKey);
      out.push({
        key: dedupKey,
        rawLabel,
        title: rawLabel,
        matched: false,
      });
    }
  }

  return out;
}

export function formatIpaProvenance(ipaSource?: string | null): IpaProvenanceInfo | null {
  if (typeof ipaSource !== 'string') return null;
  const key = ipaSource.trim().toLowerCase();
  if (!key) return null;

  if (key === 'alphabet-ady-016') {
    return {
      label: 'Kural tabanlı IPA (alphabet-ady-016)',
      isRuleBased: true,
      tooltip: 'Adığece alfabe-grafem kurallarından üretilmiştir; sözlük IPA tanıklığı değildir.',
    };
  }
  if (key === 'form-derived') {
    return {
      label: 'Biçim tabanlı IPA',
      isRuleBased: true,
      tooltip: 'Yazılı biçimden türetilmiştir; sözlük IPA tanıklığı değildir.',
    };
  }
  if (key === 'root-derived') {
    return {
      label: 'Kök tabanlı IPA',
      isRuleBased: true,
      tooltip: 'Kök verisinden türetilmiştir; sözlük IPA tanıklığı değildir.',
    };
  }
  if (key === 'phonemic-ady') {
    return {
      label: 'Fonemik IPA (ADY)',
      isRuleBased: true,
      tooltip: 'Adığece fonemik dönüşümle üretilmiştir; doğrudan sözlük IPA tanıklığı değildir.',
    };
  }
  if (key === 'west-ipa-cache') {
    return {
      label: 'Batı IPA önbelleği',
      isRuleBased: false,
      tooltip: 'Önceden doğrulanmış Batı Çerkesçesi IPA önbelleğinden alınmıştır.',
    };
  }
  return {
    label: `IPA kaynağı: ${ipaSource.trim()}`,
    isRuleBased: false,
    tooltip: 'Kayıt üzerinde belirtilen IPA kaynağı.',
  };
}
