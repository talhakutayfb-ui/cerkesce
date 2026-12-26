/**
 * AG-DICT-M3-CONSUMER-CONTRACT-030
 * M3 V1/V2 Morfem Referans Sözleşmesi (Saf, Bağımlılıksız, Runtime-İzole)
 *
 * Paket B'nin 8 kanonik kuralını ve Paket C'nin V2-only 11 ID uyumluluğunu uygular.
 * V1 `morphemes.json` dosyasını DEĞİŞTİRMEZ veya V2 ile otomatik birleştirmez.
 * M3 canlı entegrasyonu NO-GO olduğundan çalışma zamanı analizörleri tarafından import edilmez.
 */
import type {
  ConfirmedMorphemeV2,
  HoldMorphemeV2,
  LegacyMorphemeId,
  MorphemeId,
  MorphemeV2Record,
  ProposedMorphemeV2,
} from './MorphemeV2';
import {
  isConfirmedMorphemeV2,
  isHoldMorphemeV2,
  isProposedMorphemeV2,
} from './MorphemeV2';

export type MorphemeInventoryPresence = 'BOTH' | 'V2_ONLY' | 'V1_ONLY';

export type MorphemeContractViolationCode =
  | 'DUPLICATE_MORPHEME_ID'
  | 'UNKNOWN_MORPHEME_ID'
  | 'V1_CONSUMER_WOULD_DROP_V2_ID'
  | 'PROPOSED_MORPHEME_FORBIDDEN'
  | 'HOLD_MORPHEME_FORBIDDEN'
  | 'ROOT_OR_FREE_LEXICAL_FORBIDDEN'
  | 'COMPOSITE_PREVERB_NOT_ALLOWED'
  | 'DIALECT_MISMATCH'
  | 'MISSING_SOURCE_EVIDENCE';

export interface MorphemeContractIssue {
  code: MorphemeContractViolationCode | string;
  id: string;
  message: string;
}

export type MorphemeResolutionResult =
  | {
      status: 'RESOLVED';
      id: MorphemeId;
      presence: 'BOTH' | 'V2_ONLY';
      record: ConfirmedMorphemeV2;
    }
  | {
      status: 'REJECTED_PROPOSED';
      id: string;
      legacyId: LegacyMorphemeId;
      proposedId: MorphemeId;
    }
  | {
      status: 'REJECTED_HOLD';
      id: string;
      legacyId: LegacyMorphemeId;
      holdReason: string;
    }
  | {
      status: 'UNKNOWN_ID';
      id: string;
    };

export interface MorphemeReferenceRegistry {
  confirmedById: ReadonlyMap<MorphemeId, ConfirmedMorphemeV2>;
  proposedByKey: ReadonlyMap<string, ProposedMorphemeV2>;
  holdByLegacyId: ReadonlyMap<string, HoldMorphemeV2>;
  v1IdSet: ReadonlySet<string>;
}

export interface DerivationMorphemeValidationOptions {
  dialect: 'KBD' | 'ADY' | 'COMMON';
  allowCompositePreverbs?: boolean;
  requireEvidence?: boolean;
  evidenceSources?: readonly string[];
  v1ConsumerStrictCheck?: boolean;
}

export interface DerivationMorphemeValidationResult {
  valid: boolean;
  errors: MorphemeContractIssue[];
  warnings: MorphemeContractIssue[];
  atomicMorphemeIds: MorphemeId[];
  compositePreverbIds: MorphemeId[];
  v2OnlyIds: MorphemeId[];
}

export interface V1ConsumerAuditResult {
  resolvedInV1: string[];
  droppedByV1ButValidInV2: MorphemeId[];
  unknownInBoth: string[];
}

export interface V1MorphemeAdapterRecord {
  id: string;
  form: string;
  type: 'lexical' | 'grammatical';
}

export function createMorphemeReferenceRegistry(
  v2Records: readonly MorphemeV2Record[],
  v1Records?: readonly { id: string }[],
): MorphemeReferenceRegistry {
  const confirmedById = new Map<MorphemeId, ConfirmedMorphemeV2>();
  const proposedByKey = new Map<string, ProposedMorphemeV2>();
  const holdByLegacyId = new Map<string, HoldMorphemeV2>();
  const v1IdSet = new Set<string>((v1Records ?? []).map((r) => String(r.id)));

  for (const rec of v2Records) {
    if (isConfirmedMorphemeV2(rec)) {
      if (confirmedById.has(rec.id)) {
        throw new Error(`Yinelenen CONFIRMED morfem kimliği: ${rec.id}`);
      }
      confirmedById.set(rec.id, rec);
    } else if (isProposedMorphemeV2(rec)) {
      proposedByKey.set(rec.legacyId, rec);
      proposedByKey.set(rec.proposedId, rec);
    } else if (isHoldMorphemeV2(rec)) {
      holdByLegacyId.set(rec.legacyId, rec);
    }
  }

  return { confirmedById, proposedByKey, holdByLegacyId, v1IdSet };
}

export function resolveMorphemeReference(
  registry: MorphemeReferenceRegistry,
  id: string,
): MorphemeResolutionResult {
  const confirmed = registry.confirmedById.get(id as MorphemeId);
  if (confirmed) {
    const presence: 'BOTH' | 'V2_ONLY' = registry.v1IdSet.has(id) ? 'BOTH' : 'V2_ONLY';
    return { status: 'RESOLVED', id: confirmed.id, presence, record: confirmed };
  }

  const hold = registry.holdByLegacyId.get(id);
  if (hold) {
    return {
      status: 'REJECTED_HOLD',
      id,
      legacyId: hold.legacyId,
      holdReason: hold.holdReason,
    };
  }

  const proposed = registry.proposedByKey.get(id);
  if (proposed) {
    return {
      status: 'REJECTED_PROPOSED',
      id,
      legacyId: proposed.legacyId,
      proposedId: proposed.proposedId,
    };
  }

  return { status: 'UNKNOWN_ID', id };
}

function isDialectCompatible(
  morphemeScope: string | undefined,
  lexemeDialect: 'KBD' | 'ADY' | 'COMMON',
): boolean {
  if (lexemeDialect === 'COMMON') return true;
  if (!morphemeScope || morphemeScope === 'both' || morphemeScope === 'unspecified') return true;
  if (lexemeDialect === 'KBD' && morphemeScope === 'adyghe') return false;
  if (lexemeDialect === 'ADY' && morphemeScope === 'kabardian') return false;
  return true;
}

export function validateDerivationMorphemeIds(
  registry: MorphemeReferenceRegistry,
  ids: readonly string[],
  options: DerivationMorphemeValidationOptions,
): DerivationMorphemeValidationResult {
  const errors: MorphemeContractIssue[] = [];
  const warnings: MorphemeContractIssue[] = [];
  const atomicMorphemeIds: MorphemeId[] = [];
  const compositePreverbIds: MorphemeId[] = [];
  const v2OnlyIds: MorphemeId[] = [];
  const seen = new Set<string>();

  const allowComposite = options.allowCompositePreverbs ?? true;

  // Rule 8: Source evidence requirement
  if (options.requireEvidence) {
    const validSources = (options.evidenceSources ?? []).filter(
      (s) => typeof s === 'string' && s.trim().length > 0,
    );
    if (validSources.length === 0) {
      errors.push({
        code: 'MISSING_SOURCE_EVIDENCE',
        id: ids.join(';') || '(empty)',
        message: 'Kaynak kanıtı olmadan derivation.morphemeIds bağlantısı oluşturulamaz.',
      });
    }
  }

  for (const rawId of ids) {
    // Rule 1: Uniqueness
    if (seen.has(rawId)) {
      errors.push({
        code: 'DUPLICATE_MORPHEME_ID',
        id: rawId,
        message: `Mükerrer morfem kimliği: ${rawId}`,
      });
      continue;
    }
    seen.add(rawId);

    // Rules 2 & 4: Resolve in V2 canonical inventory; block PROPOSED & HOLD
    const resolved = resolveMorphemeReference(registry, rawId);
    if (resolved.status === 'UNKNOWN_ID') {
      errors.push({
        code: 'UNKNOWN_MORPHEME_ID',
        id: rawId,
        message: `V2 kanonik envanterinde bulunmayan morfem kimliği: ${rawId}`,
      });
      continue;
    }
    if (resolved.status === 'REJECTED_PROPOSED') {
      errors.push({
        code: 'PROPOSED_MORPHEME_FORBIDDEN',
        id: rawId,
        message: `PROPOSED morfem otomatik bağlanamaz: ${resolved.legacyId} → ${resolved.proposedId}`,
      });
      continue;
    }
    if (resolved.status === 'REJECTED_HOLD') {
      errors.push({
        code: 'HOLD_MORPHEME_FORBIDDEN',
        id: rawId,
        message: `HOLD morfem otomatik bağlanamaz (${resolved.legacyId}): ${resolved.holdReason}`,
      });
      continue;
    }

    const rec = resolved.record;

    // Rule 3: Explicitly surface V2-only IDs so V1-only consumers never silently drop them
    if (resolved.presence === 'V2_ONLY') {
      v2OnlyIds.push(rec.id);
      const issue: MorphemeContractIssue = {
        code: 'V1_CONSUMER_WOULD_DROP_V2_ID',
        id: rec.id,
        message: `${rec.id} V1 morphemes.json içinde yoktur; V1-only tüketici adaptör olmadan sessizce düşürür.`,
      };
      if (options.v1ConsumerStrictCheck) {
        errors.push(issue);
      } else {
        warnings.push(issue);
      }
    }

    // Rule 5: Lexical roots and free words cannot be used as affix derivation morphemes
    if (
      rec.role === 'lexical_root' ||
      rec.role === 'lexical_word' ||
      rec.attachment === 'free'
    ) {
      errors.push({
        code: 'ROOT_OR_FREE_LEXICAL_FORBIDDEN',
        id: rec.id,
        message: `Kök/serbest sözcük (${rec.role}/${rec.attachment}) ek morfemi gibi bağlanamaz: ${rec.id}`,
      });
      continue;
    }

    // Rule 7: Dialect compatibility
    if (!isDialectCompatible(rec.dialectScope, options.dialect)) {
      errors.push({
        code: 'DIALECT_MISMATCH',
        id: rec.id,
        message: `Lehçe uyumsuzluğu: ${rec.id} (${rec.dialectScope}) ↔ lexeme (${options.dialect})`,
      });
      continue;
    }

    // Rule 6: Isolate composite preverbs from atomic morphemes
    if (rec.role === 'compound_prefix') {
      if (!allowComposite) {
        errors.push({
          code: 'COMPOSITE_PREVERB_NOT_ALLOWED',
          id: rec.id,
          message: `Bileşik preverb (${rec.id}) atomik morfem listesine eklenemez.`,
        });
        continue;
      }
      compositePreverbIds.push(rec.id);
    } else {
      atomicMorphemeIds.push(rec.id);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    atomicMorphemeIds,
    compositePreverbIds,
    v2OnlyIds,
  };
}

/**
 * V1-only tüketici için sessiz düşürme denetçisi.
 */
export function auditV1ConsumerResolution(
  registry: MorphemeReferenceRegistry,
  v1Records: readonly { id: string }[],
  ids: readonly string[],
): V1ConsumerAuditResult {
  const v1Set = new Set(v1Records.map((r) => String(r.id)));
  const resolvedInV1: string[] = [];
  const droppedByV1ButValidInV2: MorphemeId[] = [];
  const unknownInBoth: string[] = [];

  for (const id of ids) {
    if (v1Set.has(id)) {
      resolvedInV1.push(id);
    } else if (registry.confirmedById.has(id as MorphemeId)) {
      droppedByV1ButValidInV2.push(id as MorphemeId);
    } else {
      unknownInBoth.push(id);
    }
  }

  return { resolvedInV1, droppedByV1ButValidInV2, unknownInBoth };
}

/**
 * Bellek-içi salt-okunur V2 CONFIRMED → V1 adaptörü (morphemes.json dosyasını değiştirmez).
 */
export function projectConfirmedToV1Adapter(
  v2Records: readonly MorphemeV2Record[],
): V1MorphemeAdapterRecord[] {
  const out: V1MorphemeAdapterRecord[] = [];
  for (const rec of v2Records) {
    if (!isConfirmedMorphemeV2(rec)) continue;
    const type: 'lexical' | 'grammatical' =
      rec.role === 'lexical_root' || rec.role === 'lexical_word'
        ? 'lexical'
        : 'grammatical';
    out.push({ id: rec.id, form: rec.form, type });
  }
  return out;
}
