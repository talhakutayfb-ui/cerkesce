/**
 * @file src/domain/morphology/MorphologyEvidence.ts
 * @description AG-DICT-133 — Morfoloji analiz motoru için güven düzeyi, lehçe imzası
 * ve akademik kaynak kanıtı sözleşmesi.
 *
 * M3 canlı entegrasyonu bu modülde de NO-GO durumundadır; bu dosya yalnızca
 * kural ve sözlük temelli analiz sonuçlarının dayandığı akademik kaynakları
 * şeffaf biçimde raporlamak için kullanılır.
 */

export type ConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW' | 'UNVERIFIED';

export type DetectedDialect = 'ADY' | 'KBD' | 'COMMON' | 'UNDETERMINED';

export interface MorphologyEvidenceItem {
  category: 'lexical' | 'root' | 'affix' | 'phonology' | 'guard';
  morpheme?: string;
  summaryTr: string;
  sourceRef: string;
}

export const SOURCE_REFS = {
  KUMAKHOV_1989:
    'Kumakhov (1989), Morfologiya adygskikh yazykov / Sravnitelno-istoricheskaya fonetika',
  KUMAKHOV_2013: 'Kumakhov (ed., 2013), Kabardino-cherkesskiy yazyk',
  KUMAKHOV_VAMLING_1995: 'Kumakhov & Vamling (1995), Lund Working Papers 44',
  ROGAVA_KERASHEVA_1966: 'Rogava & Kerasheva (1966), Grammatika adygeyskogo yazyka',
  GUNCHOKOVA_TERCHUKOVA_2010:
    'Gunchokova & Terchukova (2010), Izuchaem adygeyskiy yazyk',
  ARKADIEV_2020: 'Arkadiev (2020), Kabardian verbal morphology',
  AMALTUS_MORF: 'Amaltus MORFEM Sözlüğü (KBD)',
  CANONICAL_LEXICON: 'Kanonik Sözlük Envanteri (lexemes.json / roots.json)',
} as const;

export function toConfidenceLevel(
  confidence: number,
  isVerified: boolean,
): ConfidenceLevel {
  if (!isVerified || confidence < 0.5) return 'UNVERIFIED';
  if (confidence >= 0.85) return 'HIGH';
  if (confidence >= 0.65) return 'MEDIUM';
  return 'LOW';
}
