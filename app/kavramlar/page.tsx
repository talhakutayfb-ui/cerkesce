import React from 'react';
import fs from 'fs';
import path from 'path';
import type { Metadata } from 'next';
import KavramlarExplorer, {
  ConceptTranslationGroup,
  ConceptMemberLexeme,
} from '@/components/dictionary/KavramlarExplorer';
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

  for (const item of rawList) {
    const cid = String(item.conceptId || '').trim();
    const form = normalizePalochka(String(item.form || '').trim());
    if (!cid || !form) continue;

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

    const dbAdy = normalizePalochka(
      String(item.dialectVariants?.adyghe || item.crossDialectEquivalents?.adyghe?.[0] || '').trim(),
    );
    const dbKbd = normalizePalochka(
      String(item.dialectVariants?.kabardian || item.crossDialectEquivalents?.kabardian?.[0] || '').trim(),
    );

    const adyForm = baseDialect === 'COMMON'
      ? (dbAdy || form)
      : baseDialect === 'ADY'
        ? (dbAdy || form)
        : (isVerifiedCrossDialectForm(dbAdy, form, 'ADY') ? dbAdy : '');

    const kbdForm = baseDialect === 'COMMON'
      ? (dbKbd || form)
      : baseDialect === 'KBD'
        ? (dbKbd || form)
        : (isVerifiedCrossDialectForm(dbKbd, form, 'KBD') ? dbKbd : '');

    const resolvedVariants = {
      adyghe: adyForm || undefined,
      kabardian: kbdForm || undefined,
    };

    if (adyForm) {
      const adyNorm = normalizeFormKey(adyForm);
      const adyKey = `ADY:${adyNorm}`;
      const isDirectAdy = baseDialect === 'ADY';
      const nextAdyEntry: ConceptMemberLexeme = {
        id: isDirectAdy ? item.id : `${item.id}-ady`,
        form: adyForm,
        dialect: 'ADY',
        partOfSpeech: String(item.pos || item.partOfSpeech || '').trim(),
        ipa: item.ipa,
        wordFamilyId: item.wordFamilyId,
        rootIds: item.rootIds,
        etymologyType,
        translations: { tr: trArr, en: enArr, ru: ruArr, ar: arArr },
        dialectVariants: resolvedVariants,
      };
      if (!bucket.seenForms.has(adyKey)) {
        bucket.seenForms.add(adyKey);
        bucket.adyLexemes.push(nextAdyEntry);
      } else if (isDirectAdy) {
        const syntheticIdx = bucket.adyLexemes.findIndex(
          (l) => normalizeFormKey(l.form) === adyNorm && l.id.endsWith('-ady'),
        );
        if (syntheticIdx !== -1) {
          bucket.adyLexemes[syntheticIdx] = nextAdyEntry;
        }
      }
    }

    if (kbdForm) {
      const kbdNorm = normalizeFormKey(kbdForm);
      const kbdKey = `KBD:${kbdNorm}`;
      const isDirectKbd = baseDialect === 'KBD';
      const nextKbdEntry: ConceptMemberLexeme = {
        id: isDirectKbd ? item.id : `${item.id}-kbd`,
        form: kbdForm,
        dialect: 'KBD',
        partOfSpeech: String(item.pos || item.partOfSpeech || '').trim(),
        ipa: item.ipa,
        wordFamilyId: item.wordFamilyId,
        rootIds: item.rootIds,
        etymologyType,
        translations: { tr: trArr, en: enArr, ru: ruArr, ar: arArr },
        dialectVariants: resolvedVariants,
      };
      if (!bucket.seenForms.has(kbdKey)) {
        bucket.seenForms.add(kbdKey);
        bucket.kbdLexemes.push(nextKbdEntry);
      } else if (isDirectKbd) {
        const syntheticIdx = bucket.kbdLexemes.findIndex(
          (l) => normalizeFormKey(l.form) === kbdNorm && l.id.endsWith('-kbd'),
        );
        if (syntheticIdx !== -1) {
          bucket.kbdLexemes[syntheticIdx] = nextKbdEntry;
        }
      }
    }

    const commonKey = `COMMON:${normalizeFormKey(form)}`;
    if (baseDialect === 'COMMON' && !bucket.seenForms.has(commonKey)) {
      bucket.seenForms.add(commonKey);
      bucket.commonLexemes.push({
        id: item.id,
        form,
        dialect: 'COMMON',
        partOfSpeech: String(item.pos || item.partOfSpeech || '').trim(),
        ipa: item.ipa,
        wordFamilyId: item.wordFamilyId,
        rootIds: item.rootIds,
        etymologyType,
        translations: { tr: trArr, en: enArr, ru: ruArr, ar: arArr },
        dialectVariants: resolvedVariants,
      });
    }
  }

  const groups: ConceptTranslationGroup[] = [];
  for (const bucket of groupMap.values()) {
    const cleanTr = Array.from(bucket.trSet).filter((t) => !/\d/.test(t));
    const fallbackTr = Array.from(bucket.trSet);
    const enList = Array.from(bucket.enSet);
    const ruList = Array.from(bucket.ruSet);
    const titleTr = (cleanTr.length > 0 ? cleanTr : fallbackTr).slice(0, 3).join(', ')
      || enList.slice(0, 2).join(', ')
      || humanizeConceptId(bucket.conceptId);
    const totalCount = bucket.adyLexemes.length + bucket.kbdLexemes.length;
    const uniqueLexemeCount = bucket.uniqueLexemeIds.size;
    const hasBothDialects = bucket.adyLexemes.length > 0 && bucket.kbdLexemes.length > 0;
    const allForms = [...bucket.adyLexemes, ...bucket.kbdLexemes, ...bucket.commonLexemes].map((l) => l.form);

    const curatedWords = Array.isArray(conceptWordsMap[bucket.conceptId]?.words)
      ? conceptWordsMap[bucket.conceptId].words!.map((w) => normalizePalochka(String(w).trim())).filter(Boolean)
      : [];
    const fallbackCirc = Array.from(new Set(allForms)).slice(0, 3);
    const titleCircassian = (curatedWords.length > 0 ? curatedWords : fallbackCirc).slice(0, 3).join(' • ')
      || humanizeConceptId(bucket.conceptId);

    groups.push({
      conceptId: bucket.conceptId,
      titleTr,
      titleCircassian,
      subtitleEn: enList.slice(0, 3).join(', '),
      subtitleRu: ruList.slice(0, 3).join(', '),
      adyLexemes: bucket.adyLexemes,
      kbdLexemes: bucket.kbdLexemes,
      commonLexemes: bucket.commonLexemes,
      totalCount,
      uniqueLexemeCount,
      hasBothDialects,
      isBroadBucket: uniqueLexemeCount > 50,
      searchBlob: [bucket.conceptId, ...fallbackTr, ...enList, ...ruList, ...allForms].join(' ').toLowerCase(),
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
        totalLexemeCount={rawList.length}
        hypernymsByConcept={hypernymsByConcept}
      />
    </main>
  );
}
