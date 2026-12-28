/**
 * @file src/lib/dictionary/fullTextCopy.ts
 * @description AG-DICT-SHARE-COPY-084 — Sözlük detayı tam metin kopyalama yardımcısı.
 *
 * Client-safe: MUST NOT import fs/path or server-only loaders.
 */

import type { DictionaryEntry, SourceContent, WordFamilyInfo } from '@/types/dictionary';
import type { ResolvedLexemeSource } from '@/lib/normalizers/lexemeProvenanceResolver';
import { formatIpaProvenance } from '@/lib/normalizers/lexemeProvenanceResolver';
import {
  MISSING_TRANSLATION_TEXT,
  cleanDisplayText,
  type DrawerDisplayMetrics,
  type VerifiedTranslationCard,
} from '@/lib/dictionary/displayIntegrity';
import { resolveDialectVariantDisplay } from '@/lib/linguistic/dialectVariantsHelper';
import {
  cleanHtml,
  isValidYear,
  resolveVerifiedShareUrl,
  stripInvalidYearLabels,
} from '@/lib/paylasimGorseli';

export interface HierarchyConceptRef {
  conceptId: string;
  label?: string;
  source?: string;
}

export interface DeclensionSummaryRow {
  caseNameCircassian: string;
  caseNameTr: string;
  singularDefinite: string;
  pluralDefinite: string;
}

export interface VerbConjugationSummary {
  root: string;
  infinitive: string;
  rows: Array<{
    pronounCircassian: string;
    personLabelTr: string;
    present: string;
    past: string;
    future: string;
    negative: string;
  }>;
}

export interface FullTextCopyInput {
  entry: DictionaryEntry;
  translationCards: VerifiedTranslationCard[];
  metrics: DrawerDisplayMetrics;
  resolvedSources: ResolvedLexemeSource[];
  sourceContents: SourceContent[];
  conceptLabelTr?: string | null;
  hierarchy?: {
    hypernyms: HierarchyConceptRef[];
    hyponyms: HierarchyConceptRef[];
  } | null;
  cefrBadges?: Array<{ level: string; cefrId?: string }> | null;
  familyInfo?: WordFamilyInfo | null;
  declension?: DeclensionSummaryRow[] | null;
  verbConjugation?: VerbConjugationSummary | null;
  origin?: string;
}

export interface CopyResult {
  ok: boolean;
  method: 'clipboard' | 'execCommand' | 'manual';
  error?: string;
}

const LANG_LABEL_MAP: Record<VerifiedTranslationCard['key'], string> = {
  tr: 'TR',
  en: 'EN',
  ru: 'RU',
  ar: 'AR',
};

function sanitizeLine(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  return cleanHtml(String(raw)).replace(/\s+/g, ' ').trim();
}

function collectUniqueMeanings(
  entry: DictionaryEntry,
  translationCards: VerifiedTranslationCard[],
): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const push = (val: unknown) => {
    const cleaned = sanitizeLine(val);
    if (!cleaned || !cleanDisplayText(cleaned)) return;
    const key = cleaned.toLocaleLowerCase('tr-TR');
    if (seen.has(key)) return;
    seen.add(key);
    out.push(cleaned);
  };

  const rec = entry as Record<string, unknown>;
  if (Array.isArray(rec.senses) && rec.senses.length > 0) {
    for (const rawSense of rec.senses) {
      if (!rawSense || typeof rawSense !== 'object') continue;
      const s = rawSense as Record<string, unknown>;
      const tr = sanitizeLine(s.tr);
      const en = sanitizeLine(s.en);
      const ru = sanitizeLine(s.ru);
      const ar = sanitizeLine(s.ar);
      const primary = tr || en || ru || ar;
      if (primary) {
        const extras: string[] = [];
        if (tr && en) extras.push(`EN: ${en}`);
        if (tr && ru) extras.push(`RU: ${ru}`);
        if (tr && ar) extras.push(`AR: ${ar}`);
        const label = extras.length > 0 ? `${primary} (${extras.join(' | ')})` : primary;
        push(label);
      }
    }
  }

  if (out.length === 0) {
    const primaryCard =
      translationCards.find((c) => c.key === 'tr' && c.isVerified) ||
      translationCards.find((c) => c.isVerified);
    if (primaryCard?.value) {
      for (const part of primaryCard.value.split(/\s*;\s*/)) {
        push(part);
      }
    }
  }

  return out;
}

function collectExamples(
  entry: DictionaryEntry,
  sourceContents: SourceContent[],
): Array<{ text: string; tr?: string; source?: string }> {
  const out: Array<{ text: string; tr?: string; source?: string }> = [];
  const seen = new Set<string>();

  const push = (textRaw: unknown, trRaw?: unknown, sourceRaw?: unknown) => {
    const text = sanitizeLine(textRaw);
    if (!text) return;
    const key = text.toLocaleLowerCase('tr-TR');
    if (seen.has(key)) return;
    seen.add(key);
    const tr = trRaw ? sanitizeLine(trRaw) : undefined;
    const source = sourceRaw ? stripInvalidYearLabels(sanitizeLine(sourceRaw)) : undefined;
    out.push({
      text,
      ...(tr ? { tr } : {}),
      ...(source ? { source } : {}),
    });
  };

  const rec = entry as Record<string, unknown>;
  if (Array.isArray(rec.examples)) {
    for (const ex of rec.examples) {
      if (typeof ex === 'string') {
        push(ex);
      } else if (ex && typeof ex === 'object') {
        const e = ex as Record<string, unknown>;
        push(
          e.text ?? e.sentence ?? e.ady ?? e.kbd ?? e.circassian,
          e.tr ?? e.translation ?? e.meaningTr,
          e.source ?? e.sourceName ?? e.dictionary,
        );
      }
    }
  }

  if (Array.isArray(rec.senses)) {
    for (const rawSense of rec.senses) {
      if (!rawSense || typeof rawSense !== 'object') continue;
      const s = rawSense as Record<string, unknown>;
      if (Array.isArray(s.examples)) {
        for (const ex of s.examples) {
          if (typeof ex === 'string') push(ex);
          else if (ex && typeof ex === 'object') {
            const e = ex as Record<string, unknown>;
            push(e.text ?? e.sentence, e.tr ?? e.translation, e.source);
          }
        }
      }
    }
  }

  for (const src of sourceContents) {
    if (/^(?:lexeme-|default-)/i.test(String(src.sourceId || ''))) continue;
    const srcLabel = stripInvalidYearLabels(sanitizeLine(src.sourceName || src.title || ''));
    if (Array.isArray(src.sections)) {
      const walk = (secs: NonNullable<SourceContent['sections']>) => {
        for (const sec of secs) {
          if (sec.type === 'example' && sec.text) {
            push(sec.text, undefined, srcLabel || undefined);
          }
          if (sec.children?.length) walk(sec.children);
        }
      };
      walk(src.sections);
    }
  }

  return out;
}

function formatSourceLine(src: ResolvedLexemeSource): string {
  const title = stripInvalidYearLabels(sanitizeLine(src.title || src.rawLabel));
  const author = src.author ? sanitizeLine(src.author) : '';
  const year = isValidYear(src.year) ? String(src.year).trim() : '';
  const dialect = src.dialectLabel ? sanitizeLine(src.dialectLabel) : '';

  const parts: string[] = [];
  if (title) parts.push(title);
  if (author && year) parts.push(`${author} (${year})`);
  else if (author) parts.push(author);
  else if (year) parts.push(`(${year})`);
  if (dialect) parts.push(`[${dialect}]`);
  return parts.join(' — ');
}

/**
 * AG-DICT-SHARE-COPY-084: Lexeme kaydının doğrulanmış bütün bilgilerini
 * okunabilir, Unicode uyumlu, HTML'siz ve kesintisiz düz metin olarak üretir.
 */
export function formatLexemeFullText(input: FullTextCopyInput): string {
  const {
    entry,
    translationCards,
    metrics,
    resolvedSources,
    sourceContents,
    conceptLabelTr,
    hierarchy,
    cefrBadges,
    familyInfo,
    declension,
    verbConjugation,
    origin,
  } = input;

  const rec = entry as Record<string, unknown>;
  const headword = sanitizeLine(entry.cerkesce || entry.word || rec.form || entry.lemma || '');
  const sections: string[] = [];

  // 1. Sözcük ve Lehçe
  const headerLines = [`${headword || '—'} (${metrics.dialect.label})`];
  const variantDisplay = resolveDialectVariantDisplay({
    form: headword,
    dialect: entry.dialect,
    dialectVariants: entry.dialectVariants,
  });
  if (variantDisplay && variantDisplay.hasDifference) {
    const adyAlts = variantDisplay.adygheAlternatives
      .map((a) => `${sanitizeLine(a.form)} (${stripInvalidYearLabels(sanitizeLine(a.sourceLabel))})`)
      .filter(Boolean);
    headerLines.push(
      `Diyalekt Karşılıkları: ADY: ${sanitizeLine(variantDisplay.adyghePrimary)}${adyAlts.length ? ` [alt: ${adyAlts.join(', ')}]` : ''} | KBD: ${sanitizeLine(variantDisplay.kabardianPrimary)}`,
    );
  }
  sections.push(headerLines.join('\n'));

  // 2. Sözcük Türü ve Telaffuz
  const metaLines: string[] = [];
  if (entry.partOfSpeech) metaLines.push(`Sözcük Türü: ${sanitizeLine(entry.partOfSpeech)}`);
  if (entry.ipa) {
    const ipaProv = formatIpaProvenance((rec.ipaSource as string) || null);
    metaLines.push(
      `Telaffuz (IPA): [${sanitizeLine(entry.ipa)}]${ipaProv ? ` (${ipaProv.label})` : ''}`,
    );
  }
  const translit = sanitizeLine(rec.transliteration || rec.latin);
  if (translit) metaLines.push(`Transliterasyon: ${translit}`);
  if (metaLines.length > 0) sections.push(metaLines.join('\n'));

  // 3. Dört Dilli Karşılıklar (kesin ayrım, TR fallback yasak)
  const langLines = ['Karşılıklar:'];
  for (const card of translationCards) {
    const code = LANG_LABEL_MAP[card.key];
    const value = card.isVerified && card.value ? sanitizeLine(card.value) : MISSING_TRANSLATION_TEXT;
    langLines.push(`  ${code}: ${value}`);
  }
  sections.push(langLines.join('\n'));

  // 4. Anlam ve Kavram
  const meaningLines: string[] = [];
  const uniqueMeanings = collectUniqueMeanings(entry, translationCards);
  if (uniqueMeanings.length > 0) {
    meaningLines.push(`Anlam (${uniqueMeanings.length} benzersiz):`);
    uniqueMeanings.forEach((m, i) => {
      meaningLines.push(`  ${i + 1}. ${m}`);
    });
  }
  const literal = sanitizeLine(rec.literalMeaning);
  if (literal) meaningLines.push(`Sözcük Anlamı (Literal): ${literal}`);

  const conceptId = entry.conceptId ? sanitizeLine(entry.conceptId) : '';
  const conceptName = conceptLabelTr
    ? sanitizeLine(conceptLabelTr)
    : sanitizeLine(rec.conceptLabelTr);
  if (conceptId || conceptName) {
    const conceptText =
      conceptName && conceptId && conceptName.toUpperCase() !== conceptId.toUpperCase()
        ? `${conceptName} (${conceptId})`
        : conceptName || conceptId;
    meaningLines.push(`Kavram: ${conceptText}`);
  }
  if (hierarchy?.hypernyms?.length) {
    const up = hierarchy.hypernyms
      .map((h) => (h.label ? `${sanitizeLine(h.label)} (${h.conceptId})` : h.conceptId))
      .join(', ');
    meaningLines.push(`Üst Kavramlar: ${up}`);
  }
  if (hierarchy?.hyponyms?.length) {
    const down = hierarchy.hyponyms
      .map((h) => (h.label ? `${sanitizeLine(h.label)} (${h.conceptId})` : h.conceptId))
      .join(', ');
    meaningLines.push(`Alt Kavramlar: ${down}`);
  }
  if (cefrBadges && cefrBadges.length > 0) {
    const levels = Array.from(new Set(cefrBadges.map((b) => sanitizeLine(b.level)).filter(Boolean)));
    if (levels.length > 0) {
      meaningLines.push(`Dil Öğrenme Düzeyi (CEFR): ${levels.join(', ')}`);
    }
  }
  if (meaningLines.length > 0) sections.push(meaningLines.join('\n'));

  // 5. Morfoloji (kapalı akordeonlardaki mevcut veriler dahil)
  const morphLines: string[] = [];
  if (Array.isArray(entry.rootIds) && entry.rootIds.length > 0) {
    const rootForm = familyInfo?.rootForm || (rec.rootForm as string) || '';
    morphLines.push(
      `Kök: ${rootForm ? `${sanitizeLine(rootForm)} ` : ''}(${entry.rootIds.join(', ')})`,
    );
  }
  if (entry.wordFamilyId) {
    morphLines.push(`Sözcük Ailesi: ${sanitizeLine(entry.wordFamilyId)}`);
  }
  if (familyInfo?.members && familyInfo.members.length > 0) {
    const memberList = familyInfo.members
      .map((m) => {
        const f = sanitizeLine(m.form);
        const lit = m.literalMeaning ? sanitizeLine(m.literalMeaning) : '';
        return lit ? `${f} (${lit})` : f;
      })
      .filter(Boolean);
    if (memberList.length > 0) {
      morphLines.push(`Aile Üyeleri (${memberList.length}): ${memberList.join(', ')}`);
    }
  }
  if (rec.derivation && typeof rec.derivation === 'object') {
    const drv = rec.derivation as Record<string, unknown>;
    if (Array.isArray(drv.components) && drv.components.length > 0) {
      morphLines.push(`Türetim Bileşenleri: ${drv.components.map(sanitizeLine).filter(Boolean).join(' + ')}`);
    }
    if (drv.root) {
      morphLines.push(`Türetim Kökü: ${sanitizeLine(drv.root)}`);
    }
    if (drv.note || drv.notes) {
      morphLines.push(`Türetim Notu: ${sanitizeLine(drv.note ?? drv.notes)}`);
    }
  }
  if (declension && declension.length > 0) {
    morphLines.push('İsim Çekimi:');
    for (const row of declension) {
      morphLines.push(
        `  • ${sanitizeLine(row.caseNameCircassian)} (${sanitizeLine(row.caseNameTr)}): Tekil ${sanitizeLine(row.singularDefinite)} | Çoğul ${sanitizeLine(row.pluralDefinite)}`,
      );
    }
  }
  if (verbConjugation && verbConjugation.rows?.length > 0) {
    morphLines.push(
      `Fiil Çekimi (Kök: ${sanitizeLine(verbConjugation.root)}, Mastar: ${sanitizeLine(verbConjugation.infinitive)}):`,
    );
    for (const row of verbConjugation.rows) {
      morphLines.push(
        `  • ${sanitizeLine(row.pronounCircassian)} (${sanitizeLine(row.personLabelTr)}): Şimdiki ${sanitizeLine(row.present)} | Geçmiş ${sanitizeLine(row.past)} | Gelecek ${sanitizeLine(row.future)} | Olumsuz ${sanitizeLine(row.negative)}`,
      );
    }
  }
  if (morphLines.length > 0) {
    sections.push(`Morfoloji:\n${morphLines.map((l) => (l.startsWith('  ') ? l : `  ${l}`)).join('\n')}`);
  }

  // 6. Kullanım Örnekleri
  const examples = collectExamples(entry, sourceContents);
  if (examples.length > 0) {
    const exLines = ['Örnek Kullanımlar:'];
    examples.forEach((ex, i) => {
      let line = `  ${i + 1}. ${ex.text}`;
      if (ex.tr) line += ` — ${ex.tr}`;
      if (ex.source) line += ` [${ex.source}]`;
      exLines.push(line);
    });
    sections.push(exLines.join('\n'));
  }

  // 7. Kaynaklar (tekilleştirilmiş, geçersiz 0000 yıllar hariç)
  const sourceLines: string[] = [];
  const seenSrc = new Set<string>();
  for (const src of resolvedSources) {
    const formatted = formatSourceLine(src);
    if (!formatted) continue;
    const key = formatted.toLocaleLowerCase('tr-TR');
    if (seenSrc.has(key)) continue;
    seenSrc.add(key);
    sourceLines.push(`  • ${formatted}`);
  }
  if (sourceLines.length === 0) {
    for (const src of sourceContents) {
      if (/^(?:lexeme-|default-)/i.test(String(src.sourceId || ''))) continue;
      const title = stripInvalidYearLabels(sanitizeLine(src.sourceName || src.title || ''));
      const author = src.author ? sanitizeLine(src.author) : '';
      const year = isValidYear(src.year) ? String(src.year).trim() : '';
      const dialect = src.dialect ? sanitizeLine(src.dialect) : '';
      const line = [title, author && year ? `${author} (${year})` : author || (year ? `(${year})` : ''), dialect ? `[${dialect}]` : '']
        .filter(Boolean)
        .join(' — ');
      if (!line) continue;
      const key = line.toLocaleLowerCase('tr-TR');
      if (seenSrc.has(key)) continue;
      seenSrc.add(key);
      sourceLines.push(`  • ${line}`);
    }
  }
  if (sourceLines.length > 0) {
    sections.push(
      `Kaynaklar (${sourceLines.length} kaynak sözlük):\n${sourceLines.join('\n')}`,
    );
  }

  // 8. Gerçek Sözlük Bağlantısı (doğrulanmamışsa eklenmez)
  const verifiedUrl = resolveVerifiedShareUrl({ id: entry.id }, origin);
  if (verifiedUrl) {
    sections.push(`Bağlantı: ${verifiedUrl}`);
  }

  return sections.join('\n\n').trim();
}

/**
 * Clipboard API → execCommand fallback → manuel kopyalama bildirimi.
 */
export async function copyTextWithFallback(text: string): Promise<CopyResult> {
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return { ok: true, method: 'clipboard' };
    } catch {
      // execCommand yedeğine geç
    }
  }

  if (typeof document !== 'undefined' && typeof document.execCommand === 'function') {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    try {
      ta.focus();
      ta.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(ta);
      if (copied) {
        return { ok: true, method: 'execCommand' };
      }
    } catch {
      document.body.removeChild(ta);
    }
  }

  return {
    ok: false,
    method: 'manual',
    error: 'Panoya otomatik erişim desteklenmiyor. Aşağıdaki metni seçip manuel olarak kopyalayabilirsiniz.',
  };
}
