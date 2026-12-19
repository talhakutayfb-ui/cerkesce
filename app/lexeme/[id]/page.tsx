import { notFound } from 'next/navigation';
import {
  getCanonicalLexemeById,
  getCanonicalRelatedLexemes,
} from '@/lib/linguistic/canonicalLexemesCache';
import { resolveDialectVariantDisplay } from '@/lib/linguistic/dialectVariantsHelper';
import { generateNounDeclension } from '@/lib/linguistic/declensionGenerator';
import { generateVerbConjugation } from '@/lib/linguistic/verbConjugationGenerator';
import LexemeDetailClient from './LexemeDetailClient';

function formatTr(val: any): string {
  if (!val) return '';
  if (Array.isArray(val)) return val.filter(Boolean).join(', ');
  return String(val).trim();
}

export default async function LexemePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  const lex = getCanonicalLexemeById(decodedId);
  if (!lex) notFound();

  const variants = resolveDialectVariantDisplay({
    form: lex.form,
    dialect: lex.dialect,
    dialectVariants: lex.dialectVariants,
  });

  const posLower = String(lex.partOfSpeech || '').toLowerCase();
  const isVerb =
    posLower.includes('verb') ||
    posLower.includes('глагол') ||
    (String(lex.form || '').endsWith('н') && String(lex.form || '').length >= 3 && !posLower.includes('noun'));
  const isNoun = !isVerb && (!posLower || posLower.includes('noun') || posLower.includes('щыӀэцӀэ'));
  const declension = isNoun ? generateNounDeclension(lex.form) : null;
  const verbConjugation = isVerb ? generateVerbConjugation(lex.form) : null;

  const relatedLexemes = getCanonicalRelatedLexemes(lex, 10).map((rel: any) => ({
    id: rel.id,
    form: rel.form,
    tr: formatTr(rel.translations?.tr) || rel.meaning || '',
    dialect: rel.dialect,
  }));

  const mergedSourceLabels = Array.from(
    new Set(
      [
        ...(Array.isArray(lex.sources) ? lex.sources : []),
        ...(Array.isArray(lex.dictionaryEvidence?.sources) ? lex.dictionaryEvidence.sources : []),
      ]
        .filter((s): s is string => typeof s === 'string')
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  );

  const normalizedLex = {
    ...lex,
    sources: mergedSourceLabels.length > 0 ? mergedSourceLabels : undefined,
    examples: Array.isArray(lex.examples) ? (lex.examples as any) : undefined,
    translations: {
      tr: formatTr(lex.translations?.tr),
      en: formatTr(lex.translations?.en),
      ru: formatTr(lex.translations?.ru),
      ar: formatTr(lex.translations?.ar),
    },
  };

  return (
    <>
      {lex.status === 'uncertain' && (
        <div className="mx-auto max-w-4xl px-4 pt-4">
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <strong>Doğrulama Bekliyor:</strong>{' '}
            {lex.uncertain_reason || 'Bu kayıt kaynak doğrulaması beklediği için genel arama listelerinden gizlenmiştir.'}
          </div>
        </div>
      )}
      <LexemeDetailClient
        lex={normalizedLex}
        variants={variants}
        verbConjugation={verbConjugation}
        declension={declension}
        relatedLexemes={relatedLexemes}
      />
    </>
  );
}
