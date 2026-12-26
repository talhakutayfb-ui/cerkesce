/**
 * Linguistic Dataset Layer - Barrel Export
 *
 * ADR-ROOT-001 geregi:
 * - Bu katman runtime'dan IZOLE
 * - Tum tipler buradan export edilir
 * - Runtime import YASAK
 */

// Tip modelleri
export type { Root, SemanticDomain } from './Root';
export type { Morpheme, MorphemeType, DialectMark } from './Morpheme';
export type { Lexeme } from './Lexeme';

// MorphemeV2 — sürümlü morfem veri sözleşmesi (MSD-1 + MSD-1.1, MORPHEME-SCHEMA-DESIGN-001)
// Bağımsız tip katmanı: mevcut Morpheme tüketicileri V2'ye geçirilmez.
export type {
  MorphemeV2,
  MorphemeV2Base,
  ConfirmedMorphemeV2,
  ProposedMorphemeV2,
  HoldMorphemeV2,
  MorphemeV2Record,
  MorphemeIdStatus,
  MorphemeCollisionType,
  MorphemeId,
  RootId,
  LegacyMorphemeId,
  MorphologicalRole,
  MorphemeAutonomy,
  MorphemeAttachment,
  MorphemeWordClass,
  MorphemeDialectScope,
  MorphemeSourceRef,
  MorphemeSourceId,
  MorphemeSourceRegistryEntry,
  SourceEvidenceType,
  SourceVerificationStatus,
  MorphemeAllomorph,
  AllomorphCertainty,
  AllomorphConditionType,
  MorphemeLegacy,
} from './MorphemeV2';
export {
  isMorphemeId,
  isRootId,
  isLegacyMorphemeId,
  isConfirmedMorphemeV2,
  isProposedMorphemeV2,
  isHoldMorphemeV2,
  getMorphemeRecordKey,
} from './MorphemeV2';

// MorphemeReferenceContract — M3 V1/V2 referans sözleşmesi (AG-DICT-M3-CONSUMER-CONTRACT-030)
export type {
  MorphemeInventoryPresence,
  MorphemeContractViolationCode,
  MorphemeContractIssue,
  MorphemeResolutionResult,
  MorphemeReferenceRegistry,
  DerivationMorphemeValidationOptions,
  DerivationMorphemeValidationResult,
  V1ConsumerAuditResult,
  V1MorphemeAdapterRecord,
} from './MorphemeReferenceContract';
export {
  createMorphemeReferenceRegistry,
  resolveMorphemeReference,
  validateDerivationMorphemeIds,
  auditV1ConsumerResolution,
  projectConfirmedToV1Adapter,
} from './MorphemeReferenceContract';

// Diyalekt donusturucu (veri uretimi icin)
export { DialectConverter } from './DialectConverter';
