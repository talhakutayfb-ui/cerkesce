import type { LexemeEditInitial } from "../../../app/admin/curation/[id]/EditForm";

export function toEditStr(val: unknown): string {
  if (Array.isArray(val)) return val.map((v) => String(v ?? "").trim()).filter(Boolean).join(", ");
  return typeof val === "string" ? val : val != null ? String(val) : "";
}

export function buildLexemeEditInitial(
  raw: Record<string, any>,
  opts?: {
    resolvedRootForm?: string;
    resolvedFamily?: LexemeEditInitial["resolvedFamily"];
  }
): LexemeEditInitial {
  const translationsObj = raw.translations && typeof raw.translations === "object" ? raw.translations : {};
  const dialectVariantsObj = raw.dialectVariants && typeof raw.dialectVariants === "object" ? raw.dialectVariants : {};
  const derivationObj = raw.derivation && typeof raw.derivation === "object" ? raw.derivation : {};

  return {
    form: toEditStr(raw.form),
    ipa: toEditStr(raw.ipa),
    dialect: toEditStr(raw.dialect ?? raw.lehce),
    partOfSpeech: toEditStr(raw.partOfSpeech ?? raw.pos),
    status: toEditStr(raw.status),
    etymologyType: toEditStr(raw.etymologyType),
    isLemma: Boolean(raw.isLemma),
    corpusFrequency: raw.corpusFrequency != null ? String(raw.corpusFrequency) : "",
    meaning: toEditStr(raw.meaning),
    literalMeaning: toEditStr(raw.literalMeaning),
    circassianDefinition: toEditStr(raw.circassianDefinition),
    translations: {
      tr: toEditStr(translationsObj.tr ?? raw.tr),
      en: toEditStr(translationsObj.en ?? raw.en),
      ru: toEditStr(translationsObj.ru),
      ar: toEditStr(translationsObj.ar),
    },
    senses: Array.isArray(raw.senses) ? raw.senses : [],
    examples: Array.isArray(raw.examples) ? raw.examples : [],
    wordFamilyId: toEditStr(raw.wordFamilyId),
    resolvedFamily: opts?.resolvedFamily,
    conceptId: toEditStr(raw.conceptId),
    rootIds: Array.isArray(raw.rootIds)
      ? raw.rootIds.join(", ")
      : toEditStr(raw.rootId ?? raw.rootIds),
    root: toEditStr(raw.root ?? raw.rootForm),
    resolvedRootForm: opts?.resolvedRootForm,
    dialectVariants: {
      ...dialectVariantsObj,
      adyghe: toEditStr(dialectVariantsObj.adyghe),
      kabardian: toEditStr(dialectVariantsObj.kabardian),
    },
    derivation: {
      ...derivationObj,
      rule: toEditStr(derivationObj.rule),
      rootIds: Array.isArray(derivationObj.rootIds) ? derivationObj.rootIds.join(", ") : toEditStr(derivationObj.rootIds),
      morphemeIds: Array.isArray(derivationObj.morphemeIds)
        ? derivationObj.morphemeIds.join(", ")
        : toEditStr(derivationObj.morphemeIds),
    },
    notes: toEditStr(raw.notes ?? raw.note),
    dialectNote: toEditStr(raw.dialectNote),
    etymology: toEditStr(raw.etymology),
    source: toEditStr(raw.source),
    sources: Array.isArray(raw.sources) ? raw.sources.map((s: any) => String(s)) : [],
    audioUrl: toEditStr(raw.audioUrl),
    scientificName: toEditStr(raw.scientificName),
    tags: Array.isArray(raw.tags) ? raw.tags.join(", ") : toEditStr(raw.tags),
    rawRecord: raw,
  };
}
