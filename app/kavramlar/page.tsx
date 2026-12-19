import React from 'react';
import fs from 'fs';
import path from 'path';
import type { Metadata } from 'next';
import KavramlarExplorer from '@/components/dictionary/KavramlarExplorer';
import {
  buildConceptTitleTr,
  computeHasBothDialects,
  computeUniqueLexemeCount,
  sanitizeConceptGlosses,
  selectTitleCircassianForms,
  type ConceptMemberLexeme,
  type ConceptTranslationGroup,
} from '@/lib/concept/kavramlarModel';
import { getHypernymIndex } from '@/domain/concept/ConceptExplorerService';
import { getConceptDisplayNameTr } from '@/domain/concept/ConceptRegistry';
import {
  getCanonicalLexemes,
  getCanonicalLexemesMtime,
  type CanonicalLexemeRecord,
} from '@/lib/linguistic/canonicalLexemesCache';
import { normalizePalochka } from '@/domain/utils/normalizePalochka';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Kavram ve Çeviri Grupları | Çerkesce Sözlük',
  description: 'Adıgece ve Kabardeyce kelimeleri ortak Türkçe ve çok dilli kavram çekirdekleri altında karşılaştırın.',
};

type RawLexeme = CanonicalLexemeRecord;

interface CachedKavramlarProjection {
  lexMtime: number;
  conceptWordsMtime: number;
  groups: ConceptTranslationGroup[];
  totalLexemeCount: number;
  hypernymsByConcept: Record<string, { id: string; tr: string }[]>;
}

const ADY_EXCLUSIVE_GRAPHEMES = /(?:чъ|жъ|шъ|чӀ|шӀ)/i;
const KBD_EXCLUSIVE_GRAPHEMES = /(?:кхъ|щӀ|фӀ)/i;
const CROSS_SUFFIX_ID_RE = /-(?:ady|kbd)(?:-\d+)?$/i;

let cachedProjection: CachedKavramlarProjection | null = null;

function toStringArray(val?: string | string[]): string[] {
  if (!val) return [];
  if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
  return String(val).split(/[,;]/).map((v) => v.trim()).filter(Boolean);
}

function normalizeFormKey(value: string): string {
  return normalizePalochka(value).trim().toLocaleLowerCase('ru');
}

function isVerifiedCrossDialectForm(
  candidate: string,
  primaryForm: string,
  targetDialect: 'ADY' | 'KBD',
): boolean {
  if (!candidate) return false;
  const candidateKey = normalizeFormKey(candidate);
  const primaryKey = normalizeFormKey(primaryForm);
  if (!candidateKey || candidateKey === primaryKey) return false;
  if (targetDialect === 'KBD' && ADY_EXCLUSIVE_GRAPHEMES.test(candidate)) return false;
  if (targetDialect === 'ADY' && KBD_EXCLUSIVE_GRAPHEMES.test(candidate)) return false;
  return true;
}

function humanizeConceptId(conceptId: string): string {
  return conceptId.replace(/^C[-_]/, '').replace(/[_-]+/g, ' ').toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/** TASK-CONCEPT-LEXICAL-CLASSIFICATION-002: Önekler ve çekimli/varyant biçimler ana kavram kartlarından ayrılır (sözlükte korunur). */
function isExcludedFromConceptCards(item: RawLexeme): boolean {
  const pos = String(item.pos || item.partOfSpeech || '').trim().toLowerCase();
  if (pos === 'prefix' || pos === 'symbol') return true;
  const etym = String(item.etymologyType || '').trim().toLowerCase();
  if (etym === 'affix' || etym === 'variant') return true;
  return false;
}

function getLexemePriority(item: RawLexeme): number {
  let score = 0;
  if (item.isLemma === true) score += 100;
  if (item.id.startsWith('L-VERIFIED-')) score += 50;
  else if (!item.id.startsWith('L-KBDNEW-') && !item.id.startsWith('L-AUTO-')) score += 20;
  return score;
}

function buildCompactTranslations(
  trArr: string[],
  enArr: string[],
  ruArr: string[],
  arArr: string[],
): ConceptMemberLexeme['translations'] {
  return arArr.length > 0
    ? { tr: trArr, en: enArr, ru: ruArr, ar: arArr }
    : { tr: trArr, en: enArr, ru: ruArr };
}

function buildCompactMember(
  base: {
    id: string;
    form: string;
    dialect: 'ADY' | 'KBD' | 'COMMON';
    partOfSpeech: string;
    ipa?: string;
    wordFamilyId?: string;
    rootIds?: string[];
    etymologyType?: string;
    translations: ConceptMemberLexeme['translations'];
    dialectVariants?: { adyghe?: string; kabardian?: string };
    provenance: 'direct' | 'cross_dialect_verified';
    sourceLexemeId?: string;
    isLemma: boolean;
    sourceCount: number;
  },
): ConceptMemberLexeme {
  const entry: ConceptMemberLexeme = {
    id: base.id,
    form: base.form,
    dialect: base.dialect,
    partOfSpeech: base.partOfSpeech,
    translations: base.translations,
    provenance: base.provenance,
  };
  if (base.ipa) entry.ipa = base.ipa;
  if (base.wordFamilyId) entry.wordFamilyId = base.wordFamilyId;
  if (base.rootIds && base.rootIds.length > 0) entry.rootIds = base.rootIds;
  if (base.etymologyType) entry.etymologyType = base.etymologyType;
  if (base.isLemma) entry.isLemma = true;
  if (base.sourceCount > 0) entry.sourceCount = base.sourceCount;
  // Preserve sourceLexemeId for cross-dialect entries AND direct IDs ending in -ady/-kbd to prevent regex stripping collisions
  if (base.provenance !== 'direct' || (base.sourceLexemeId && CROSS_SUFFIX_ID_RE.test(base.id))) {
    entry.sourceLexemeId = base.sourceLexemeId;
  }
  if (
    base.dialectVariants &&
    (base.provenance !== 'direct' ||
      (base.dialect === 'ADY' && base.dialectVariants.kabardian) ||
      (base.dialect === 'KBD' && base.dialectVariants.adyghe))
  ) {
    entry.dialectVariants = base.dialectVariants;
  }
  return entry;
}

function getFileMtime(filePath: string): number {
  try {
    return fs.statSync(filePath).mtimeMs;
  } catch {
    return 0;
  }
}

function getKavramlarProjection(): CachedKavramlarProjection {
  const conceptWordsPath = path.join(process.cwd(), 'public', 'data', 'linguistic', 'concept-words.json');
  const lexMtime = getCanonicalLexemesMtime();
  const conceptWordsMtime = getFileMtime(conceptWordsPath);

  if (
    cachedProjection &&
    cachedProjection.lexMtime === lexMtime &&
    cachedProjection.conceptWordsMtime === conceptWordsMtime
  ) {
    return cachedProjection;
  }

  let conceptWordsMap: Record<string, { words?: string[] }> = {};
  try {
    if (conceptWordsMtime > 0) {
      conceptWordsMap = JSON.parse(fs.readFileSync(conceptWordsPath, 'utf-8').replace(/^\uFEFF/, ''));
    }
  } catch {
    conceptWordsMap = {};
  }

  let rawList: RawLexeme[] = [];
  try {
    const allItems = getCanonicalLexemes();
    rawList = allItems
      .filter((l) => l?.status !== 'uncertain' && !isExcludedFromConceptCards(l))
      .sort((a, b) => getLexemePriority(b) - getLexemePriority(a));
  } catch {
    rawList = [];
  }

  const groupMap = new Map<string, {
    conceptId: string;
    trSet: Set<string>;
    enSet: Set<string>;
    ruSet: Set<string>;
    adyLexemes: ConceptMemberLexeme[];
    kbdLexemes: ConceptMemberLexeme[];
    commonLexemes: ConceptMemberLexeme[];
    seenForms: Set<string>;
    uniqueLexemeIds: Set<string>;
  }>();

  const indexedLexemeIds = new Set<string>();

  for (const item of rawList) {
    const cid = String(item.conceptId || '').trim();
    const form = normalizePalochka(String(item.form || '').trim());
    if (!cid || !form) continue;
    indexedLexemeIds.add(item.id);

    let bucket = groupMap.get(cid);
    if (!bucket) {
      bucket = {
        conceptId: cid,
        trSet: new Set<string>(),
        enSet: new Set<string>(),
        ruSet: new Set<string>(),
        adyLexemes: [],
        kbdLexemes: [],
        commonLexemes: [],
        seenForms: new Set<string>(),
        uniqueLexemeIds: new Set<string>(),
      };
      groupMap.set(cid, bucket);
    }
    bucket.uniqueLexemeIds.add(item.id);

    const trArr = toStringArray(item.translations?.tr);
    const enArr = toStringArray(item.translations?.en);
    const ruArr = toStringArray(item.translations?.ru);
    const arArr = toStringArray(item.translations?.ar);
    trArr.forEach((t) => bucket!.trSet.add(t));
    enArr.forEach((t) => bucket!.enSet.add(t));
    ruArr.forEach((t) => bucket!.ruSet.add(t));

    const etymologyType = String(item.etymologyType || '').trim().toLowerCase() || undefined;
    const rawDialect = String(item.dialect || 'COMMON').toUpperCase();
    const baseDialect: 'ADY' | 'KBD' | 'COMMON' = rawDialect === 'ADY' ? 'ADY' : rawDialect === 'KBD' ? 'KBD' : 'COMMON';
    const partOfSpeech = String(item.pos || item.partOfSpeech || '').trim();
    const translations = buildCompactTranslations(trArr, enArr, ruArr, arArr);
    const evidenceCount = typeof item.dictionaryEvidence?.sourceCount === 'number'
      ? item.dictionaryEvidence.sourceCount
      : Array.isArray(item.dictionaryEvidence?.sources)
        ? item.dictionaryEvidence.sources.length
        : 0;
    const directSourcesCount = Array.isArray(item.sources) ? item.sources.length : 0;
    const sourceCount = Math.max(evidenceCount, directSourcesCount);
    const isLemma = item.isLemma === true;

    const crossAdyList = Array.isArray(item.crossDialectEquivalents?.adyghe)
      ? item.crossDialectEquivalents!.adyghe
        .map((v) => normalizePalochka(String(v || '').trim()))
        .filter((v) => isVerifiedCrossDialectForm(v, form, 'ADY'))
      : [];
    const crossKbdList = Array.isArray(item.crossDialectEquivalents?.kabardian)
      ? item.crossDialectEquivalents!.kabardian
        .map((v) => normalizePalochka(String(v || '').trim()))
        .filter((v) => isVerifiedCrossDialectForm(v, form, 'KBD'))
      : [];

    if (baseDialect === 'ADY') {
      const adyNorm = normalizeFormKey(form);
      const adyKey = `ADY:${adyNorm}`;
      const nextAdyEntry = buildCompactMember({
        id: item.id,
        form,
        dialect: 'ADY',
        partOfSpeech,
        ipa: item.ipa,
        wordFamilyId: item.wordFamilyId,
        rootIds: item.rootIds,
        etymologyType,
        translations,
        dialectVariants: {
          adyghe: form,
          kabardian: crossKbdList[0] || undefined,
        },
        provenance: 'direct',
        sourceLexemeId: item.id,
        isLemma,
        sourceCount,
      });
      if (!bucket.seenForms.has(adyKey)) {
        bucket.seenForms.add(adyKey);
        bucket.adyLexemes.push(nextAdyEntry);
      } else {
        const crossIdx = bucket.adyLexemes.findIndex(
          (l) => normalizeFormKey(l.form) === adyNorm && l.provenance === 'cross_dialect_verified',
        );
        if (crossIdx !== -1) {
          bucket.adyLexemes[crossIdx] = nextAdyEntry;
        }
      }
    } else if (baseDialect === 'KBD') {
      const kbdNorm = normalizeFormKey(form);
      const kbdKey = `KBD:${kbdNorm}`;
      const nextKbdEntry = buildCompactMember({
        id: item.id,
        form,
        dialect: 'KBD',
        partOfSpeech,
        ipa: item.ipa,
        wordFamilyId: item.wordFamilyId,
        rootIds: item.rootIds,
        etymologyType,
        translations,
        dialectVariants: {
          adyghe: crossAdyList[0] || undefined,
          kabardian: form,
        },
        provenance: 'direct',
        sourceLexemeId: item.id,
        isLemma,
        sourceCount,
      });
      if (!bucket.seenForms.has(kbdKey)) {
        bucket.seenForms.add(kbdKey);
        bucket.kbdLexemes.push(nextKbdEntry);
      } else {
        const crossIdx = bucket.kbdLexemes.findIndex(
          (l) => normalizeFormKey(l.form) === kbdNorm && l.provenance === 'cross_dialect_verified',
        );
        if (crossIdx !== -1) {
          bucket.kbdLexemes[crossIdx] = nextKbdEntry;
        }
      }
    } else {
      const commonKey = `COMMON:${normalizeFormKey(form)}`;
      if (!bucket.seenForms.has(commonKey)) {
        bucket.seenForms.add(commonKey);
        bucket.commonLexemes.push(
          buildCompactMember({
            id: item.id,
            form,
            dialect: 'COMMON',
            partOfSpeech,
            ipa: item.ipa,
            wordFamilyId: item.wordFamilyId,
            rootIds: item.rootIds,
            etymologyType,
            translations,
            provenance: 'direct',
            sourceLexemeId: item.id,
            isLemma,
            sourceCount,
          }),
        );
      }
    }

    // Yalnızca kaynaklı crossDialectEquivalents çapraz lehçe sütununa yansıtılır;
    // doğrulanmamış sentetik dialectVariants kesin ADY/KBD karşılığı olarak eklenmez.
    if (baseDialect !== 'ADY') {
      crossAdyList.forEach((eq, idx) => {
        const eqKey = `ADY:${normalizeFormKey(eq)}`;
        if (!bucket!.seenForms.has(eqKey)) {
          bucket!.seenForms.add(eqKey);
          bucket!.adyLexemes.push(
            buildCompactMember({
              id: idx === 0 ? `${item.id}-ady` : `${item.id}-ady-${idx}`,
              form: eq,
              dialect: 'ADY',
              partOfSpeech,
              ipa: item.ipa,
              wordFamilyId: item.wordFamilyId,
              rootIds: item.rootIds,
              etymologyType,
              translations,
              dialectVariants: { adyghe: eq, kabardian: form },
              provenance: 'cross_dialect_verified',
              sourceLexemeId: item.id,
              isLemma,
              sourceCount,
            }),
          );
        }
      });
    }

    if (baseDialect !== 'KBD') {
      crossKbdList.forEach((eq, idx) => {
        const eqKey = `KBD:${normalizeFormKey(eq)}`;
        if (!bucket!.seenForms.has(eqKey)) {
          bucket!.seenForms.add(eqKey);
          bucket!.kbdLexemes.push(
            buildCompactMember({
              id: idx === 0 ? `${item.id}-kbd` : `${item.id}-kbd-${idx}`,
              form: eq,
              dialect: 'KBD',
              partOfSpeech,
              ipa: item.ipa,
              wordFamilyId: item.wordFamilyId,
              rootIds: item.rootIds,
              etymologyType,
              translations,
              dialectVariants: { adyghe: form, kabardian: eq },
              provenance: 'cross_dialect_verified',
              sourceLexemeId: item.id,
              isLemma,
              sourceCount,
            }),
          );
        }
      });
    }
  }

  const groups: ConceptTranslationGroup[] = [];
  for (const bucket of groupMap.values()) {
    const rawTr = Array.from(bucket.trSet);
    const sanitizedTr = sanitizeConceptGlosses(rawTr);
    const cleanTr = (sanitizedTr.length > 0 ? sanitizedTr : rawTr).filter((t) => !/\d/.test(t));
    const fallbackTr = sanitizedTr.length > 0 ? sanitizedTr : rawTr;
    const canonicalTr = getConceptDisplayNameTr(bucket.conceptId);

    const rawEn = Array.from(bucket.enSet);
    const rawRu = Array.from(bucket.ruSet);
    const enList = sanitizeConceptGlosses(rawEn);
    const ruList = sanitizeConceptGlosses(rawRu);
    const titleTr = buildConceptTitleTr(
      canonicalTr,
      bucket.conceptId,
      cleanTr.length > 0 ? cleanTr : fallbackTr,
      enList.length > 0 ? enList : rawEn,
      humanizeConceptId(bucket.conceptId),
      3,
    );
    const totalCount = bucket.adyLexemes.length + bucket.kbdLexemes.length + bucket.commonLexemes.length;
    const uniqueLexemeCount = computeUniqueLexemeCount(
      bucket.adyLexemes,
      bucket.kbdLexemes,
      bucket.commonLexemes,
    );
    const hasBothDialects = computeHasBothDialects(bucket.adyLexemes, bucket.kbdLexemes, bucket.commonLexemes);
    const allMembers = [...bucket.adyLexemes, ...bucket.kbdLexemes, ...bucket.commonLexemes];

    const curatedWords = Array.isArray(conceptWordsMap[bucket.conceptId]?.words)
      ? conceptWordsMap[bucket.conceptId].words!.map((w) => normalizePalochka(String(w).trim())).filter(Boolean)
      : [];
    const selectedTitleForms = selectTitleCircassianForms(allMembers, {
      curatedWords,
      canonicalTr: canonicalTr && canonicalTr !== bucket.conceptId ? canonicalTr : undefined,
      maxCount: 3,
    });
    const titleCircassian = selectedTitleForms.join(' • ') || humanizeConceptId(bucket.conceptId);

    // searchBlob omitted from SSR payload — lazily constructed client-side via getGroupSearchBlob()
    const group: ConceptTranslationGroup = {
      conceptId: bucket.conceptId,
      titleTr,
      titleCircassian,
      subtitleEn: (enList.length > 0 ? enList : rawEn).slice(0, 3).join(', '),
      subtitleRu: (ruList.length > 0 ? ruList : rawRu).slice(0, 3).join(', '),
      adyLexemes: bucket.adyLexemes,
      kbdLexemes: bucket.kbdLexemes,
      commonLexemes: bucket.commonLexemes,
      totalCount,
      uniqueLexemeCount,
      hasBothDialects,
      isBroadBucket: uniqueLexemeCount > 50,
    };
    if (canonicalTr && canonicalTr !== bucket.conceptId) {
      group.canonicalTr = canonicalTr;
    }
    groups.push(group);
  }

  // Taksonomi V2 (TASK-TAXO-V2): kavram başına üst kavram çipleri (kanıtlı is_a).
  const hypernymsByConcept: Record<string, { id: string; tr: string }[]> = {};
  try {
    for (const [cid, items] of getHypernymIndex()) {
      hypernymsByConcept[cid] = items.map((h) => ({
        id: h.conceptId,
        tr: getConceptDisplayNameTr(h.conceptId) || h.conceptId,
      }));
    }
  } catch {
    // V2 katmanı opsiyonel: dosya yoksa çip gösterilmez
  }

  cachedProjection = {
    lexMtime,
    conceptWordsMtime,
    groups,
    totalLexemeCount: indexedLexemeIds.size,
    hypernymsByConcept,
  };
  return cachedProjection;
}

export default function KavramlarPage() {
  const projection = getKavramlarProjection();
  return (
    <main className="min-h-screen">
      <KavramlarExplorer
        groups={projection.groups}
        totalLexemeCount={projection.totalLexemeCount}
        hypernymsByConcept={projection.hypernymsByConcept}
      />
    </main>
  );
}
