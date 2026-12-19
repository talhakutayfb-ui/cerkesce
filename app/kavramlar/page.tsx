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
import { normalizePalochka } from '@/domain/utils/normalizePalochka';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Kavram ve Çeviri Grupları | Çerkesce Sözlük',
  description: 'Adıgece ve Kabardeyce kelimeleri ortak Türkçe ve çok dilli kavram çekirdekleri altında karşılaştırın.',
};

interface RawLexeme {
  id: string;
  form: string;
  status?: string;
  isLemma?: boolean;
  dialect?: string;
  pos?: string;
  partOfSpeech?: string;
  ipa?: string;
  conceptId?: string;
  wordFamilyId?: string;
  rootIds?: string[];
  etymologyType?: string;
  translations?: { tr?: string | string[]; en?: string | string[]; ru?: string | string[]; ar?: string | string[] };
  dialectVariants?: { adyghe?: string; kabardian?: string };
  crossDialectEquivalents?: { adyghe?: string[]; kabardian?: string[] };
  sources?: unknown[];
  dictionaryEvidence?: { sourceCount?: number; sources?: unknown[] };
}

function toStringArray(val?: string | string[]): string[] {
  if (!val) return [];
  if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
  return String(val).split(/[,;]/).map((v) => v.trim()).filter(Boolean);
}

const ADY_EXCLUSIVE_GRAPHEMES = /(?:чъ|жъ|шъ|чӀ|шӀ)/i;
const KBD_EXCLUSIVE_GRAPHEMES = /(?:кхъ|щӀ|фӀ)/i;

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

export default function KavramlarPage() {
  const conceptWordsPath = path.join(process.cwd(), 'public', 'data', 'linguistic', 'concept-words.json');
  let conceptWordsMap: Record<string, { words?: string[] }> = {};
  try {
    if (fs.existsSync(conceptWordsPath)) {
      conceptWordsMap = JSON.parse(fs.readFileSync(conceptWordsPath, 'utf-8').replace(/^\uFEFF/, ''));
    }
  } catch { conceptWordsMap = {}; }

  const lexPath = path.join(process.cwd(), 'public', 'data', 'linguistic', 'lexemes.json');
  let rawList: RawLexeme[] = [];
  try {
    if (fs.existsSync(lexPath)) {
      const parsed = JSON.parse(fs.readFileSync(lexPath, 'utf-8').replace(/^\uFEFF/, ''));
      const allItems: RawLexeme[] = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.lexemes) ? parsed.lexemes : [];
      rawList = allItems
        .filter((l) => l?.status !== 'uncertain' && !isExcludedFromConceptCards(l))
        .sort((a, b) => getLexemePriority(b) - getLexemePriority(a));
    }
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
    const translations = { tr: trArr, en: enArr, ru: ruArr, ar: arArr };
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
      const nextAdyEntry: ConceptMemberLexeme = {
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
      };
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
      const nextKbdEntry: ConceptMemberLexeme = {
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
      };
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
        bucket.commonLexemes.push({
          id: item.id,
          form,
          dialect: 'COMMON',
          partOfSpeech,
          ipa: item.ipa,
          wordFamilyId: item.wordFamilyId,
          rootIds: item.rootIds,
          etymologyType,
          translations,
          dialectVariants: { adyghe: form, kabardian: form },
          provenance: 'direct',
          sourceLexemeId: item.id,
          isLemma,
          sourceCount,
        });
      }
    }

    // Yalnızca kaynaklı crossDialectEquivalents çapraz lehçe sütununa yansıtılır;
    // doğrulanmamış sentetik dialectVariants kesin ADY/KBD karşılığı olarak eklenmez.
    if (baseDialect !== 'ADY') {
      crossAdyList.forEach((eq, idx) => {
        const eqKey = `ADY:${normalizeFormKey(eq)}`;
        if (!bucket!.seenForms.has(eqKey)) {
          bucket!.seenForms.add(eqKey);
          bucket!.adyLexemes.push({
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
          });
        }
      });
    }

    if (baseDialect !== 'KBD') {
      crossKbdList.forEach((eq, idx) => {
        const eqKey = `KBD:${normalizeFormKey(eq)}`;
        if (!bucket!.seenForms.has(eqKey)) {
          bucket!.seenForms.add(eqKey);
          bucket!.kbdLexemes.push({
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
          });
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
    const allForms = allMembers.map((l) => l.form);

    const curatedWords = Array.isArray(conceptWordsMap[bucket.conceptId]?.words)
      ? conceptWordsMap[bucket.conceptId].words!.map((w) => normalizePalochka(String(w).trim())).filter(Boolean)
      : [];
    const selectedTitleForms = selectTitleCircassianForms(allMembers, {
      curatedWords,
      canonicalTr: canonicalTr && canonicalTr !== bucket.conceptId ? canonicalTr : undefined,
      maxCount: 3,
    });
    const titleCircassian = selectedTitleForms.join(' • ') || humanizeConceptId(bucket.conceptId);

    groups.push({
      conceptId: bucket.conceptId,
      canonicalTr: canonicalTr && canonicalTr !== bucket.conceptId ? canonicalTr : undefined,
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
      searchBlob: [bucket.conceptId, canonicalTr, ...rawTr, ...rawEn, ...rawRu, ...allForms].filter(Boolean).join(' ').toLowerCase(),
    });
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
  } catch { /* V2 katmanı opsiyonel: dosya yoksa çip gösterilmez */ }

  return (
    <main className="min-h-screen">
      <KavramlarExplorer
        groups={groups}
        totalLexemeCount={indexedLexemeIds.size}
        hypernymsByConcept={hypernymsByConcept}
      />
    </main>
  );
}
