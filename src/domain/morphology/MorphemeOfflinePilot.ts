export type OfflinePilotMorphemeId = 'M-LHE-ROOT' | 'M-LHE-SFX';

export interface OfflinePilotInput {
  form: string;
  dialect: string;
}

export type OfflinePilotSegment =
  | {
      kind: 'morpheme';
      morphemeId: OfflinePilotMorphemeId;
      surfaceForm: string;
    }
  | {
      kind: 'opaque';
      surfaceForm: string;
    };

export interface OfflinePilotResult {
  form: string;
  dialect: string;
  segments: OfflinePilotSegment[];
}

interface CandidateRecord {
  id: OfflinePilotMorphemeId;
  form: string;
}

interface ExpectedCandidate {
  form: string;
  ipa: string;
  role: string;
  attachment: string;
}

const EXPECTED_CANDIDATES: Record<OfflinePilotMorphemeId, ExpectedCandidate> = {
  'M-LHE-ROOT': {
    form: 'лъэ',
    ipa: '/ɬa/',
    role: 'lexical_root',
    attachment: 'free',
  },
  'M-LHE-SFX': {
    form: '-лъэ',
    ipa: '/-ɬa/',
    role: 'derivational',
    attachment: 'suffix',
  },
};

const PILOT_IDS = ['M-LHE-ROOT', 'M-LHE-SFX'] as const;

/**
 * `лъэ` is recognized as a root only as an exact KBD form. Neither `лъа` as an
 * allomorph nor a root split in `лъагъун` is supported by this pilot.
 * Suffix recognition is limited to the verified KBD forms below.
 */
const VERIFIED_SUFFIX_ANALYSES: ReadonlyMap<string, { stem: string; suffixSurface: string }> =
  new Map([
    ['пшахъуалъэ', { stem: 'пшахъуа', suffixSurface: 'лъэ' }],
    ['гулъэ', { stem: 'гу', suffixSurface: 'лъэ' }],
  ]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPilotId(value: unknown): value is OfflinePilotMorphemeId {
  return value === 'M-LHE-ROOT' || value === 'M-LHE-SFX';
}

function loadCandidates(inventory: readonly unknown[]): Record<OfflinePilotMorphemeId, CandidateRecord> {
  const records = new Map<OfflinePilotMorphemeId, Record<string, unknown>>();

  for (const value of inventory) {
    if (!isRecord(value) || !isPilotId(value.id)) continue;
    if (records.has(value.id)) {
      throw new Error(`V2 envanterinde yinelenen pilot kimliği: ${value.id}`);
    }
    records.set(value.id, value);
  }

  const candidates = new Map<OfflinePilotMorphemeId, CandidateRecord>();

  for (const id of PILOT_IDS) {
    const record = records.get(id);
    const expected = EXPECTED_CANDIDATES[id];

    if (
      !record ||
      record.idStatus !== 'CONFIRMED' ||
      record.form !== expected.form ||
      record.ipa !== expected.ipa ||
      record.role !== expected.role ||
      record.attachment !== expected.attachment ||
      record.dialectScope !== 'kabardian'
    ) {
      throw new Error(`V2 pilot kaydı ${id}, onaylı pilot önkoşullarını karşılamıyor.`);
    }

    candidates.set(id, {
      id,
      form: expected.form,
    });
  }

  const root = candidates.get('M-LHE-ROOT');
  const suffix = candidates.get('M-LHE-SFX');
  if (!root || !suffix) {
    throw new Error('V2 envanterinde iki zorunlu pilot kaydı da bulunamadı.');
  }

  return { 'M-LHE-ROOT': root, 'M-LHE-SFX': suffix };
}

function morphemeSegment(
  morphemeId: OfflinePilotMorphemeId,
  surfaceForm: string
): OfflinePilotSegment {
  return { kind: 'morpheme', morphemeId, surfaceForm };
}

function opaqueSegment(surfaceForm: string): OfflinePilotSegment {
  return { kind: 'opaque', surfaceForm };
}

export function createMorphemeOfflinePilot(inventory: readonly unknown[]) {
  const candidates = loadCandidates(inventory);
  const root = candidates['M-LHE-ROOT'];
  const suffix = candidates['M-LHE-SFX'];
  const suffixSurface = suffix.form.slice(1);

  return {
    parse(input: OfflinePilotInput): OfflinePilotResult {
      const { form, dialect } = input;

      if (dialect !== 'KBD' || form.length === 0) {
        return { form, dialect, segments: form ? [opaqueSegment(form)] : [] };
      }

      if (form === root.form) {
        return { form, dialect, segments: [morphemeSegment(root.id, form)] };
      }

      const verifiedSuffix = VERIFIED_SUFFIX_ANALYSES.get(form);
      if (verifiedSuffix && verifiedSuffix.suffixSurface === suffixSurface) {
        return {
          form,
          dialect,
          segments: [
            opaqueSegment(verifiedSuffix.stem),
            morphemeSegment(suffix.id, verifiedSuffix.suffixSurface),
          ],
        };
      }

      // Doğrulanmamış eşsesli/biçimler (палъэ, tireli biçimler, лъатэ vb.) bilinçli olarak opak bırakılır.
      return { form, dialect, segments: [opaqueSegment(form)] };
    },
  };
}
