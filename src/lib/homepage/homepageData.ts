import { loadDataHealthV2Report } from '@/infra/governance/govReports';
import {
  getCanonicalLexemes,
  type CanonicalLexemeRecord,
} from '@/lib/linguistic/canonicalLexemesCache';
import { cyrillicToLatin } from '@/lib/scriptConverter';
import type {
  HomepageCorpusStats,
  HomepageDialectScope,
  HomepageFeaturedLexeme,
  HomepageInitialData,
  HomepageLanguageCoverage,
  PosFilterValue,
} from '@/types/dictionary';

import { normalizePosCategory } from '@/lib/homepage/posUtils';
export { normalizePosCategory };

function formatTextField(val: unknown): string {
  if (!val) return '';
  if (Array.isArray(val)) {
    const first = val.find((item) => typeof item === 'string' && item.trim().length > 0);
    return typeof first === 'string' ? first.trim() : '';
  }
  return typeof val === 'string' ? val.trim() : '';
}

function resolveDialectCode(lex: CanonicalLexemeRecord): 'ADY' | 'KBD' | 'COMMON' {
  const raw = String(lex.dialect || '').trim().toUpperCase();
  if (raw === 'ADY') return 'ADY';
  if (raw === 'KBD') return 'KBD';
  if (raw === 'COMMON') return 'COMMON';
  const id = String(lex.id || '');
  if (id.includes('ADY')) return 'ADY';
  if (id.includes('KBD')) return 'KBD';
  return 'COMMON';
}

function extractExample(lex: CanonicalLexemeRecord): { text: string; translation?: string | null } | null {
  const tryItem = (item: unknown): { text: string; translation?: string | null } | null => {
    if (typeof item === 'string') {
      const cleaned = item.replace(/\s+/g, ' ').trim();
      if (cleaned.length >= 4 && cleaned.length <= 160 && !/[<>]/.test(cleaned)) {
        return { text: cleaned, translation: null };
      }
      return null;
    }
    if (item && typeof item === 'object') {
      const rec = item as Record<string, unknown>;
      const rawText = formatTextField(rec.sentence ?? rec.text ?? rec.metin ?? rec.example);
      const rawTr = formatTextField(rec.translation ?? rec.ceviri ?? rec.tr);
      const cleaned = rawText.replace(/\s+/g, ' ').trim();
      if (cleaned.length >= 4 && cleaned.length <= 160 && !/[<>]/.test(cleaned)) {
        return { text: cleaned, translation: rawTr || null };
      }
    }
    return null;
  };

  if (Array.isArray(lex.examples)) {
    for (const item of lex.examples) {
      const parsed = tryItem(item);
      if (parsed) return parsed;
    }
  }
  if (Array.isArray(lex.senses)) {
    for (const s of lex.senses) {
      if (s && typeof s === 'object' && Array.isArray((s as { examples?: unknown[] }).examples)) {
        for (const item of (s as { examples: unknown[] }).examples) {
          const parsed = tryItem(item);
          if (parsed) return parsed;
        }
      }
    }
  }
  return null;
}

function toFeaturedDto(lex: CanonicalLexemeRecord): HomepageFeaturedLexeme {
  const dialect = resolveDialectCode(lex);
  const tr = formatTextField(lex.translations?.tr ?? lex.tr ?? lex.meaning);
  const en = formatTextField(lex.translations?.en ?? lex.en) || undefined;
  const ru = formatTextField(lex.translations?.ru ?? lex.ru) || undefined;
  const ar = formatTextField(lex.translations?.ar ?? lex.ar) || undefined;
  const rawPos = typeof (lex.partOfSpeech ?? lex.pos) === 'string'
    ? String(lex.partOfSpeech ?? lex.pos).trim()
    : null;
  const form = String(lex.form || lex.headword || '').trim();
  const latin = form ? cyrillicToLatin(form, dialect === 'ADY' ? 'ADY' : 'KBD') : null;
  const ipa = typeof lex.ipa === 'string' && lex.ipa.trim() ? lex.ipa.trim() : null;

  return {
    id: lex.id,
    form,
    dialect,
    partOfSpeech: rawPos,
    posCategory: normalizePosCategory(rawPos),
    tr,
    ...(en ? { en } : {}),
    ...(ru ? { ru } : {}),
    ...(ar ? { ar } : {}),
    ipa,
    latin: latin && latin !== form ? latin : null,
    example: extractExample(lex),
    conceptId: typeof lex.conceptId === 'string' && lex.conceptId.trim() ? lex.conceptId.trim() : null,
    rootIds: Array.isArray(lex.rootIds) ? lex.rootIds.map(String) : [],
    wordFamilyId: typeof lex.wordFamilyId === 'string' && lex.wordFamilyId.trim() ? lex.wordFamilyId.trim() : null,
    etymologyType: typeof lex.etymologyType === 'string' && lex.etymologyType.trim() ? lex.etymologyType.trim() : null,
    dialectVariants: lex.dialectVariants ?? null,
  };
}

function scoreFeaturedCandidate(lex: CanonicalLexemeRecord): number {
  const form = String(lex.form || '').trim();
  if (!form || form.length < 2 || form.length > 18 || /\s/.test(form)) return -1;
  const tr = formatTextField(lex.translations?.tr ?? lex.tr ?? lex.meaning);
  if (!tr || tr.length < 2 || tr.length > 80) return -1;
  const rawPos = lex.partOfSpeech ?? lex.pos;
  if (!rawPos || typeof rawPos !== 'string') return -1;
  const ipa = typeof lex.ipa === 'string' ? lex.ipa.trim() : '';
  if (!ipa) return -1;

  let score = 0;
  if (lex.isLemma === true) score += 10;
  if (formatTextField(lex.translations?.en ?? lex.en)) score += 4;
  if (formatTextField(lex.translations?.ru ?? lex.ru)) score += 4;
  if (formatTextField(lex.translations?.ar ?? lex.ar)) score += 4;
  if (extractExample(lex)) score += 8;
  if (Array.isArray(lex.sources) && lex.sources.length >= 2) score += 3;
  if (form.length <= 10) score += 2;
  return score;
}

function selectFeaturedLexemes(all: CanonicalLexemeRecord[]): HomepageFeaturedLexeme[] {
  const slots: Array<{ dialect: 'ADY' | 'KBD' | 'COMMON'; pos: Exclude<PosFilterValue, 'ALL'> }> = [
    { dialect: 'ADY', pos: 'noun' },
    { dialect: 'KBD', pos: 'verb' },
    { dialect: 'COMMON', pos: 'noun' },
    { dialect: 'KBD', pos: 'adjective' },
    { dialect: 'ADY', pos: 'verb' },
    { dialect: 'KBD', pos: 'adverb' },
  ];

  const buckets = new Map<string, Array<{ lex: CanonicalLexemeRecord; score: number }>>();
  for (const lex of all) {
    if (!lex || lex.status === 'uncertain') continue;
    const score = scoreFeaturedCandidate(lex);
    if (score < 14) continue;
    const dialect = resolveDialectCode(lex);
    const pos = normalizePosCategory(typeof (lex.partOfSpeech ?? lex.pos) === 'string' ? String(lex.partOfSpeech ?? lex.pos) : null);
    const key = `${dialect}|${pos}`;
    let arr = buckets.get(key);
    if (!arr) {
      arr = [];
      buckets.set(key, arr);
    }
    if (arr.length < 40 || score > arr[arr.length - 1].score) {
      arr.push({ lex, score });
      arr.sort((a, b) => b.score - a.score || (a.lex.id < b.lex.id ? -1 : 1));
      if (arr.length > 40) arr.pop();
    }
  }

  const picked: HomepageFeaturedLexeme[] = [];
  const usedIds = new Set<string>();
  const usedForms = new Set<string>();

  for (const slot of slots) {
    const exactBucket = buckets.get(`${slot.dialect}|${slot.pos}`) ?? [];
    let chosen: CanonicalLexemeRecord | null = null;
    for (const c of exactBucket) {
      if (usedIds.has(c.lex.id) || usedForms.has(c.lex.form)) continue;
      chosen = c.lex;
      break;
    }
    if (!chosen) {
      for (const fallbackDialect of ['KBD', 'ADY', 'COMMON'] as const) {
        const fbBucket = buckets.get(`${fallbackDialect}|${slot.pos}`) ?? [];
        const found = fbBucket.find((c) => !usedIds.has(c.lex.id) && !usedForms.has(c.lex.form));
        if (found) {
          chosen = found.lex;
          break;
        }
      }
    }
    if (chosen) {
      usedIds.add(chosen.id);
      usedForms.add(chosen.form);
      picked.push(toFeaturedDto(chosen));
    }
  }

  return picked;
}

/**
 * AG-DICT-HOMEPAGE-DESIGN-081 — Ana sayfa için doğrulanmış canlı verileri yükler.
 * Hiçbir sözlük/kök/aile sayacı sabit kodlanmaz.
 */
export function getHomepageInitialData(): HomepageInitialData {
  const { report } = loadDataHealthV2Report();
  const allFill = report?.byDialect?.ALL?.fill;

  const languages: HomepageLanguageCoverage[] = report && allFill
    ? [
        {
          code: 'TR',
          label: 'Türkçe',
          nativeLabel: 'Türkçe',
          filled: allFill.tr.filled,
          fillPct: allFill.tr.fillPct,
          sampleQuery: 'su',
          sampleLabel: 'su',
        },
        {
          code: 'EN',
          label: 'İngilizce',
          nativeLabel: 'English',
          filled: allFill.en.filled,
          fillPct: allFill.en.fillPct,
          sampleQuery: 'water',
          sampleLabel: 'water',
        },
        {
          code: 'RU',
          label: 'Rusça',
          nativeLabel: 'Русский',
          filled: allFill.ru.filled,
          fillPct: allFill.ru.fillPct,
          sampleQuery: 'вода',
          sampleLabel: 'вода',
        },
        {
          code: 'AR',
          label: 'Arapça',
          nativeLabel: 'العربية',
          filled: allFill.ar.filled,
          fillPct: allFill.ar.fillPct,
          sampleQuery: 'ماء',
          sampleLabel: 'ماء',
        },
      ]
    : [];

  const dialects: HomepageDialectScope[] = report
    ? [
        {
          code: 'ADY',
          label: 'Batı Adığece',
          shortLabel: 'ADY',
          count: report.byDialect.ADY.lexemes,
        },
        {
          code: 'KBD',
          label: 'Doğu Çerkesçesi / Kabardeyce',
          shortLabel: 'KBD',
          count: report.byDialect.KBD.lexemes,
        },
        {
          code: 'COMMON',
          label: 'Ortak (ADY + KBD)',
          shortLabel: 'COMMON',
          count: report.byDialect.COMMON.lexemes,
        },
      ]
    : [];

  const stats: HomepageCorpusStats = {
    generatedAt: report?.generatedAt ?? null,
    lexemes: report?.lexemes ?? null,
    roots: report?.roots ?? null,
    wordFamilies: report?.wordFamilies ?? null,
    activeConcepts: report?.activeConcepts ?? null,
    languages,
    dialects,
  };

  let featured: HomepageFeaturedLexeme[] = [];
  try {
    featured = selectFeaturedLexemes(getCanonicalLexemes());
  } catch {
    featured = [];
  }

  return { stats, featured };
}
