// app/api/translation/route.ts - Concept-mediated multilingual translation lookup API
import { NextRequest, NextResponse } from 'next/server';
import {
  extractStructuredSenses,
  resolveCanonicalLexemeSources,
  searchMultilingualCrossDialect,
} from '@/lib/search/multilingualSearchEngine';

function formatField(val: unknown): string {
  if (!val) return '';
  if (Array.isArray(val)) return val.map((v) => String(v || '').trim()).filter(Boolean).join(', ');
  return String(val).trim();
}

export async function GET(req: NextRequest) {
  try {
    const query = (req.nextUrl.searchParams.get('q') || '').trim();
    const limit = Math.max(1, Math.min(100, parseInt(req.nextUrl.searchParams.get('limit') || '25', 10)));
    if (!query) {
      return NextResponse.json({
        success: true,
        query: '',
        count: 0,
        data: [],
        conceptMatches: [],
      });
    }

    const searchRes = searchMultilingualCrossDialect(query, { mode: 'baslayan', limit });
    const data = searchRes.lexemeMatches.map((lex) => {
      const tr = formatField(lex.translations?.tr ?? lex.tr ?? lex.meaning);
      const en = formatField(lex.translations?.en ?? lex.en);
      const ru = formatField(lex.translations?.ru ?? lex.ru);
      const ar = formatField(lex.translations?.ar ?? lex.ar);
      const resolvedSources = resolveCanonicalLexemeSources(lex);
      const meanings = [
        ...(tr ? [{ id: `${lex.id}-tr`, language: 'TR', text: tr, value: tr }] : []),
        ...(en ? [{ id: `${lex.id}-en`, language: 'EN', text: en, value: en }] : []),
        ...(ru ? [{ id: `${lex.id}-ru`, language: 'RU', text: ru, value: ru }] : []),
        ...(ar ? [{ id: `${lex.id}-ar`, language: 'AR', text: ar, value: ar }] : []),
      ];

      const matchMeta = searchRes.lexemeMatchMeta.get(lex.id);
      return {
        id: lex.id,
        lemma: lex.form,
        word: lex.form,
        dialect: lex.dialect || 'COMMON',
        conceptId: lex.conceptId,
        partOfSpeech: lex.partOfSpeech ?? lex.pos,
        ipa: lex.ipa,
        meanings,
        senses: extractStructuredSenses(lex),
        kaynaklar: resolvedSources.map((s) => ({
          kelime: lex.form,
          sözlük: s.title || s.rawLabel,
          anlam: tr || en || ru || '',
          author: s.author,
          year: s.year,
          dialect: s.dialectLabel,
          sourceFile: s.file,
        })),
        resolvedSources,
        matchType: matchMeta?.matchType ?? 'concept_counterpart',
        confidence: matchMeta?.confidence ?? 'low',
        matchedSense: matchMeta?.matchedSense ?? null,
        provenance: matchMeta?.provenance ?? 'direct',
      };
    });

    return NextResponse.json({
      success: true,
      query,
      count: data.length,
      data,
      conceptMatches: searchRes.conceptMatches,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Translation API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        query: req.nextUrl.searchParams.get('q') || '',
      },
      { status: 500 },
    );
  }
}
