// src/domain/linguistic/DialectConverter.ts



export type DialectPair = readonly [adyghe: string, kabardian: string];

export type DialectConversionLayer =
  | "EXACT"
  | "REV"
  | "LEXICON"
  | "RULE"
  | "PASSTHROUGH";

export type DialectConversionReliability =
  | "verified"
  | "lexicon"
  | "rule"
  | "passthrough";

export interface DialectConversionResult {
  output: string;
  layer: DialectConversionLayer;
  reliability: DialectConversionReliability;
  sourceLabel: string;
}

export interface DialectConverterStats {
  exactCount: number;
  revCount: number;
  huvajAdyToKbdCount: number;
  huvajKbdToAdyCount: number;
  verifiedPairsCount: number;
}

export interface VerifiedPairEvidence {
  adyghe: string;
  kabardian: string;
  source: string;
  standardAdygheNote?: string;
}

import { HUVAJ_ADY_TO_KBD, HUVAJ_KBD_TO_ADY } from "./huvajLexicon";

const PALOCHKA = "\u04C0"; // Ӏ

/**
 * Doğrulanmış Adıgece–Kabardeyce çekirdek çiftleri.
 */
export const VERIFIED_PAIRS: readonly DialectPair[] = [
  ["о", "уэ"], ["тэ", "дэ"], ["шъо", "фэ"], ["цу", "вы"], 
  ["шӀуэ", "фӀы"], ["машӀуэ", "мафӀэ"], ["фабэ", "хуабэ"], 
  ["мафэ", "махуэ"], ["Ӏуфын", "Ӏухун"]
] as const;

export const PAIR_SOURCES: readonly string[] = [
  "ADR-GOV-014 Doğrulanmış Çekirdek Çiftler (EXACT/REV)",
  "Huvaj Paralel Sözlük (huvajLexicon.ts)",
  "Fonetik Kural Motoru (Fallback)",
];

export const VERIFIED_PAIR_EVIDENCE: readonly VerifiedPairEvidence[] = [
  { adyghe: "о", kabardian: "уэ", source: "Huvaj Paralel Sözlük + EXACT/REV" },
  { adyghe: "тэ", kabardian: "дэ", source: "ADR-GOV-014 Çekirdek Çiftler (EXACT/REV)" },
  { adyghe: "шъо", kabardian: "фэ", source: "Huvaj Paralel Sözlük + EXACT/REV" },
  { adyghe: "цу", kabardian: "вы", source: "Huvaj Paralel Sözlük + EXACT/REV" },
  {
    adyghe: "шӀуэ",
    kabardian: "фӀы",
    source: "ADR-GOV-014 Çekirdek Çiftler (EXACT/REV)",
    standardAdygheNote: "Standart ADY biçimi шӀу (L-SH1U-ADY); geriye dönük test uyumluluğu için korunuyor.",
  },
  {
    adyghe: "машӀуэ",
    kabardian: "мафӀэ",
    source: "ADR-GOV-014 Çekirdek Çiftler (EXACT/REV)",
    standardAdygheNote: "Standart ADY biçimi машӀо (L-MAF1E dv.adyghe); geriye dönük test uyumluluğu için korunuyor.",
  },
  { adyghe: "фабэ", kabardian: "хуабэ", source: "Huvaj Paralel Sözlük" },
  { adyghe: "мафэ", kabardian: "махуэ", source: "Huvaj Paralel Sözlük" },
  { adyghe: "Ӏуфын", kabardian: "Ӏухун", source: "ADR-GOV-014 Çekirdek Çiftler / Kural Motoru" },
] as const;

const LAYER_META: Record<
  DialectConversionLayer,
  { reliability: DialectConversionReliability; sourceLabel: string }
> = {
  EXACT: { reliability: "verified", sourceLabel: "Doğrulanmış Harita (EXACT)" },
  REV: { reliability: "verified", sourceLabel: "Doğrulanmış Harita (REV)" },
  LEXICON: { reliability: "lexicon", sourceLabel: "Huvaj Paralel Sözlük" },
  RULE: { reliability: "rule", sourceLabel: "Fonetik Kural Motoru (Tahmin)" },
  PASSTHROUGH: { reliability: "passthrough", sourceLabel: "Ortak / Değişmedi" },
};

function makeResult(output: string, layer: DialectConversionLayer): DialectConversionResult {
  const meta = LAYER_META[layer];
  return {
    output,
    layer,
    reliability: meta.reliability,
    sourceLabel: meta.sourceLabel,
  };
}

/**
 * Kiril bağlamında Palochka varyantlarını (ӏ U+04CF, Ukraynaca І U+0406,
 * ve Kiril kelimelerdeki Latin I) standart Palochka (Ӏ U+04C0) biçimine getirir.
 * Saf Latin metinlere dokunmaz (Latin arama/girdi bozulmaz).
 */
function normalizeCyrillicPalochka(input: string): string {
  const nfc = input.normalize("NFC");
  if (!/[\u0400-\u04FF]/.test(nfc)) {
    return nfc;
  }
  return nfc.replace(/[\u04CF\u0406\u0456]/g, PALOCHKA).replace(/I/g, PALOCHKA);
}

/**
 * Lookup haritaları için normalizasyon anahtarı.
 */
function normalizeKey(input: string): string {
  const nfc = input.normalize("NFC").trim();
  if (!/[\u0400-\u04FF]/.test(nfc)) {
    return nfc.toLowerCase();
  }
  return nfc
    .replace(/[iI\u0406\u0456\u04CF]/g, PALOCHKA)
    .toLowerCase()
    .replace(/\u04CF/g, PALOCHKA);
}

function buildNormalizedMap(source: Record<string, string>): Map<string, string> {
  const map = new Map<string, string>();
  for (const [k, v] of Object.entries(source)) {
    const nk = normalizeKey(k);
    if (!map.has(nk)) map.set(nk, v);
  }
  return map;
}

interface LexiconLookupHit {
  output: string;
  layer: DialectConversionLayer;
}

function lookupLexiconWithLayer(
  w: string,
  primaryLayer: "EXACT" | "REV",
  rawPrimary: Record<string, string>,
  normPrimary: Map<string, string>,
  rawSecondary: Record<string, string>,
  normSecondary: Map<string, string>
): LexiconLookupHit | null {
  if (rawPrimary[w]) return { output: rawPrimary[w], layer: primaryLayer };
  if (!/[\u0400-\u04FF]/.test(w)) return { output: w, layer: "PASSTHROUGH" };

  const key = normalizeKey(w);
  const primaryHit = normPrimary.get(key);
  if (primaryHit) {
    return { output: matchPalochkaAndCase(w, primaryHit), layer: primaryLayer };
  }

  if (rawSecondary[w]) return { output: rawSecondary[w], layer: "LEXICON" };
  const secondaryHit = normSecondary.get(key);
  if (secondaryHit) {
    return { output: matchPalochkaAndCase(w, secondaryHit), layer: "LEXICON" };
  }

  return null;
}

export class DialectConverter {
  private readonly adyToKbd = new Map<string, string>();
  private readonly kbdToAdy = new Map<string, string>();

  constructor(pairs: readonly DialectPair[] = VERIFIED_PAIRS) {
    for (const [ady, kbd] of pairs) {
      this.adyToKbd.set(normalizeKey(ady), kbd);
      const kbdKey = normalizeKey(kbd);
      if (!this.kbdToAdy.has(kbdKey)) {
        this.kbdToAdy.set(kbdKey, ady);
      }
    }
  }

  convertWord(word: string): string {
    // ADY -> KBD
    const key = normalizeKey(word);
    const exactMatch = this.adyToKbd.get(key);
    if (exactMatch) return exactMatch;
    return convertAdyToKbd(word);
  }

  convertWordReverse(word: string): string {
    // KBD -> ADY
    const key = normalizeKey(word);
    const exactMatch = this.kbdToAdy.get(key);
    if (exactMatch) return exactMatch;
    return convertKbdToAdy(word);
  }
}

// ---------------------------------------------------------
// HİBRİT (HUVAJ LEXICON + KURAL MOTORU)
// ---------------------------------------------------------

const EXACT: Record<string, string> = {
  "мэшӀоку": "мафӀэгу",
  "зэхэшъэн": "зэхэщэн",
  "шъэф": "щэху", "нафэ": "нахуэ",
  "пкӏэ": "пщӏэ", "хьакъ": "хьэкъ",
  "нахь": "нэхъ", "анахь": "я нэхъ",
  "шэн": "хьэл",
  
  "гоӏун": "гуӏу", "псынжъ": "псыжь",
  "хэлъхьагъэу": "хэлъхьауэ", "хэлъхьау": "хэлъхьауэ", "хэлъхьан": "хэлъхьэн",
  "хэгущыӏыхьан": "хэпсэлъыхьын",
  "гущыӏэгъу": "псалъэмакъ",
  "лъэшы": "лъэщ",
  "гуетыныгъэ": "гуетыныгъэ", "гуетыныгъэшхо": "гуетыныгъэшхуэ",
  "адыгабзэ": "адыгэбзэ", "бай": "бей", "аслъан": "аслъэн", "къэплъан": "къаплъэн", "дунай": "дуней", "тхьакӀум": "тхьэкӀумэ", "тхьакӀумэ": "тхьэкӀумэ", "хьарыф": "хьэрф", "тхьаркъо": "тхьэрыкъуэ",
  "унэпчъэ": "унэбжэ", "пчъэ": "бжэ", "къэлэпчъэ": "къэлабжэ", "шъхьаныгъупчъэ": "щхьэгъубжэ",
  "о": "уэ", "тэ": "дэ", "шъо": "фэ", "цуы": "вы", "цу": "вы",
  "цуынды": "вынд", "жъуагъуэ": "вагъуэ", "куэцы": "гуэдз",
  "гъупчъэ": "гъубжэ", "хьандзу": "хьэвэ", "шӀуэ": "фӀы", "машӀуэ": "мафӀэ",
  "чъыгы": "жыг", "гъо": "гъуэ", "ко": "куэ", "мэлы": "мэл",
  "гукӀэгъу": "гущӀэгъу", "гупшысэ": "гупсысэ", "шъхьащэ": "щхьэшэ",
  "нэшъу": "нэф", "гушӀо": "гуфӀэ", "фыжьы": "хужь", "машӀо": "мафӀэ",
  "къэушъорэзыхь": "къэуфэрэзыхь", "амдэз": "андез",
  "абэдзабзэ": "абазэбзэ", "абдзах": "абэдзэхэ", "хьаолый": "хьэулей",
  "тецохъон": "тепщхьэн", "егъэлые": "егъэлей", "егъэлыен": "егъэлеин",
  "гуао": "гуауэ", "фэмыӏаз": "хуэмыӏэзэ", "фэмысагъ": "хуэмыса",
  "тегъолъхьан": "тегъуэлъхьэн", "абадзэ": "абазэ", "къэуцухь": "къэувыхь",
  "хыгучӏ": "хыгущӏ", "лыпцэ": "лыпцӏэ", "цэ": "дзэ",
  "мэлэкӏэн": "мэжэлӏэн", "пчъагъ": "бжыгъэ", "пкъыцэ": "хьэдзэ",
  "пӏэлъэгъурыщэф": "пӏалъэгъурыщэху",
   "къоеплъыжь": "кхъуейплъыжь", "мэтэкъуай": "матэкхъуей",
  "цӏэпапкӏ": "цӏэпапщӏэ", "фэгъэгъу": "хуэгъэгъу", "зэтедыен": "зэтедиен",
  "афэгъэгъун": "яхуэгъэгъун",
  "къо": "кхъуэ", "къухьэ": "кхъухь", "къухьэлъатэ": "кхъухьлъатэ",
  "къухьэтет": "кхъухьтет", "лъэгъун": "лъагъун", "лъэгъуныгъэ": "лъагъуныгъэ",
  "фэгъэгъун": "хуэгъэгъун", "ныбджэгъу": "ныбжьэгъу",
  "кӏэтых": "щӏэтхэщ", "шэнышӏу": "щэныфӏэ", "шэнышӏуагъ": "щэныфӏагъэ",
  "нэхъой": "нэхъуей", "адыгэй": "адыгей", "гъэшӏэгъоны": "гъэщӏэгъуэн",
  "унагъо": "унагъуэ", "иеу": "ейуэ", "ий": "ейщ",
  "шэныдж": "щэныджэ", "шэный": "щэнӏей", "нэпэнчъ": "напэншэ",
  "нэхъоинчъ": "нэхъуеиншэ", "тегы": "тегъуэ",
  "фэшӏ": "хуэщӏ", "фэшӏу": "хуэфӏ", "фэшӏэу": "хуэщӏыу", "фэшӏоу": "хуэфӏыу",
  "лӏыкӏо": "лӏыкӏуэ", "тӏэсхъэчӏэх": "тӏасхъэщӏэх",
  "теуфагъ": "теухуа", "теуфагъэу": "теухуауэ",
  "къысфэжъугъэгъу": "къысхуэвгъэгъу",
  "гупшыс": "гупсысэ",
  "шъхьэгъус": "щхьэгъусэ",
  "къухьэзеф": "кхъухьзехуэ",
  "чъыгае": "жыгей",
  "шъхьацы": "щхьэц",
  "къухьэлъат": "кхъухьлъатэ",
  "нэпсы": "нэпс", "машӀу": "мафӀэ", "хыкъо": "хыкхъуэ", "къошыгъэ": "къуэшыгъэ",  "атэшыпхъу": "адэшыпхъу", "ӀэпыӀэгъу": "дэӀэпыкъуныгъэ", "Ӏэзэгъу": "хущхъуэ", "лъэмыдж": "лъэмыж", "къопэзад": "къуапэзадэ", "цый": "цей", "пкъыгъу": "пкъыгъуэ", "гузэвакӀуэ": "гузэвэгъуэ", "унэкӀуэцӀ": "унэщӀэлъ", "чъыгай": "жыгей", "кӀэтыу": "джэду", "мэхъу": "хъун", "кӀэ": "щӀэ"
};

const HUVAJ_ADY_TO_KBD_NORM = buildNormalizedMap(HUVAJ_ADY_TO_KBD);
const EXACT_NORM = buildNormalizedMap(EXACT);

function matchPalochkaAndCase(original: string, target: string): string {
  if (!original || !target) return target;
  let out = original.includes("\u04CF")
    ? target.replace(/[\u04C0\u0406\u0456]/g, "\u04CF")
    : target.replace(/[\u04CF\u0406\u0456]/g, PALOCHKA);
  const first = original[0];
  if (first !== PALOCHKA && first === first.toUpperCase() && first !== first.toLowerCase()) {
    out = out[0].toUpperCase() + out.slice(1);
  }
  return out;
}

export function convertAdyToKbdDetailed(word: string): DialectConversionResult {
  const w = word.trim();
  if (!w) return makeResult(w, "PASSTHROUGH");

  // ADR-GOV-014: once EXACT, sonra Huvaj LEXICON, sonra kural motoru
  const hit = lookupLexiconWithLayer(
    w,
    "EXACT",
    EXACT,
    EXACT_NORM,
    HUVAJ_ADY_TO_KBD,
    HUVAJ_ADY_TO_KBD_NORM
  );
  if (hit !== null) return makeResult(hit.output, hit.layer);

  // Palochka birlestirme (ӏ U+04CF / І U+0406 / Kiril ici Latin I -> Ӏ U+04C0)
  const normalizedInput = normalizeCyrillicPalochka(w);
  let c = normalizedInput;
  
  // 1. KORUMALI MASKELER (Spesifik olanlar önce çalışmalı)
  c = c.replace(/ч[Ӏӏ]/g, "щӀ"); // чӏ -> щӏ (genel kural, kelime basi + ortasi)
  c = c.replace(/^фэ(?=[птщшчцкбгдзжх])/, "___MASK_FE___");
  c = c.replace(/^шъо(?=[-кӀщшф])/, "___MASK_SHO___");
  
  // YENİ: шӀо -> фӀэ (Eskiden шӀ kuralına takılıp щӀо oluyordu)
  c = c.replace(/шӀо/g, "___MASK_F1E___"); 
  
  // YENİ: Ortadaki шъо -> фэ (Raw 'фэ' bırakırsak aşağıdaki /ф/ kuralı bunu 'хуэ' yapar)
  c = c.replace(/шъо/g, "___MASK_FE_MID___"); 
  
  c = c.replace(/^шъуы(?=[-кӀщшф])/, "___MASK_SHU___");
  c = c.replace(/^ты(?=[-кӀщшф])/, "___MASK_TY___");
  
  // YENİ: шъу -> ф (Raw 'ф' bırakırsak ху olur, o yüzden maskeliyoruz)
  c = c.replace(/шъуызы$/, "___MASK_FYZ___"); // шъузы -> фыз
  c = c.replace(/оин/g, "уеин");
   c = c.replace(/шъуы/g, "___MASK_FY___");
  c = c.replace(/шъук([Ӏӏ])/g, "___MASK_FY___к$1");
  c = c.replace(/шъу/g, "___MASK_F___");

  // шӀу -> фӀы vb.
  c = c.replace(/шӀуэ/g, "___MASK_F1Y___");
  c = c.replace(/шӀу/g, "___MASK_F1Y___");
  c = c.replace(/шӀэ/g, "___MASK_S1E___");
  c = c.replace(/шӀы/g, "___MASK_S1Y___");
  c = c.replace(/шӀ/g, "___MASK_S1___");

  // HUVAJ: guvenli kurallar (2026-11-10)
  // 1) чъ -> ж (9 cift, or: чъэхын -> жэхын). Ters yon genel yapilmaz (KBD ж cogunlukla ж kalir).
  c = c.replace(/чъ/g, "ж");
  // 2) шы -> щы (16 cift, or: ӏушы -> ӏущ, пшын -> пщын).
  c = c.replace(/шы$/g, "щ"); // HUVAJ: kelime sonu шы -> щ (or: ӏушы -> ӏущ)
  c = c.replace(/шы/g, "щы"); // HUVAJ: ortadaki шы -> щы (or: пшын -> пщын)

  // 2. STANDART DÖNÜŞÜMLER
  c = c.replace(/фын$/, "хун");
   c = c.replace(/ыхьан$/g, "ыхьэн");
  c = c.replace(/агъ$/, "ащ");
  c = c.replace(/жъуэ/g, "вэ");
  c = c.replace(/жъу/g, "в");
  c = c.replace(/\bцуы\b/g, "вы");
  c = c.replace(/\bцу\b/g, "вы");
  c = c.replace(/-щт$/, "-нщ");
  c = c.replace(/щт$/, "нщ");
  
  c = c.replace(/къухьэ/g, "кхъухь");
  c = c.replace(/къо/g, "къуэ");
  c = c.replace(/ао/g, "эу");
  c = c.replace(/тӀо(?=[щч][Ӏӏ]|щы[щч])/g, "___MASK_T1O___");
  const isRussianLoan = /(?:[ёю]|^обшъ|^фдож|ственн|технолог|ци[еяи]|пропаганд|ионер$)/i.test(c);
  if (!isRussianLoan) {
    c = c.replace(/о(?=[ндбгтпзсжкщш])/g, "уэ");
    c = c.replace(/о$/g, "уэ");
  }
  c = c.replace(/офы$/, "уэху");

  // 'ф' ezici kuralı. (Maskelediğimiz yeni 'ф'ler ve фӀ korunacak)
  c = c.replace(/фы$/, "ху");
  c = c.replace(/ф(?![Ӏӏ])/g, "ху");

  // 3. KALINTI VE GENEL KURALLAR
  c = c.replace(/шъ/g, "щ"); // шъу artık maskelendiği için buraya sadece yalın шъ takılır
  c = c.replace(/мд/g, "нд");
  c = c.replace(/хъщ/g, "хъш");
  c = c.replace(/пӀ$/g, "пӀэ");
  c = c.replace(/^ты(?=гъ|жь|хь|м|пӀ)/, "ды");
  c = c.replace(/цие$/, "цэ");
  c = c.replace(/оцӀ/g, "уэцӀ");
  if (normalizedInput.endsWith("жьын")) c = c.replace(/жьын$/, "жын");
  c = c.replace(/жъ/g, "жь");

  // 4. MASKELERİ ÇÖZ
  c = c.replace(/___MASK_F1Y___/g, "фӀы");
  c = c.replace(/___MASK_F1E___/g, "фӀэ"); // Çözüm: шӀо -> фӀэ
  c = c.replace(/___MASK_S1E___/g, "щӀэ");
  c = c.replace(/___MASK_S1Y___/g, "щӀы");
  c = c.replace(/___MASK_S1___/g, "щӀ");
  c = c.replace(/___MASK_FE___/g, "фӀэ");
  c = c.replace(/___MASK_FE_MID___/g, "фэ"); // Çözüm: шъо -> фэ
  c = c.replace(/___MASK_SHO___/g, "фэ");
  c = c.replace(/___MASK_SHU___/g, "фы");
  c = c.replace(/___MASK_FYZ___/g, "фыз");   // Çözüm: шъузы -> фыз
  c = c.replace(/___MASK_FY___/g, "фы");
  c = c.replace(/___MASK_F___/g, "ф");       // Çözüm: шъу -> ф
  c = c.replace(/___MASK_TY___/g, "ды");
  c = c.replace(/___MASK_T1O___/g, "тӀо");

  c = c.replace(/хуы(?=[нмзстдкпбг]|$)/g, "ху");
   c = c.replace(/уы/g, "у");

  return makeResult(c, c === normalizedInput ? "PASSTHROUGH" : "RULE");
}

export function convertAdyToKbd(word: string): string {
  return convertAdyToKbdDetailed(word).output;
}

const REV: Record<string, string> = {
  "зэхэщэн": "зэхэшъэн", "уэ": "о", "дэ": "тэ", "фэ": "шъо", "вы": "цу", "мафӀэ": "машӀо", "фы": "шы",
  "андез": "амдэз", "абэдзэхэ": "абдзах",
  "хьэулей": "хьаолый", "тепщхьэн": "тецохъон", "егъэлей": "егъэлые",
  "егъэлеин": "егъэлыен", "къэуфэрэзыхь": "къэушъорэзыхь",
  "гуауэ": "гуао", "хуэмыӏэзэ": "фэмыӏаз", "хуэмыса": "фэмысагъ",
  "тегъуэлъхьэн": "тегъолъхьан", "абазэ": "абадзэ", "къэувыхь": "къэуцухь",
  "хыгущӏ": "хыгучӏ", "лыпцӏэ": "лыпцэ", "дзэ": "цэ",
  "мэжэлӏэн": "мэлэкӏэн", "бжыгъэ": "пчъагъ", "хьэдзэ": "пкъыцэ",
  "пӏалъэгъурыщэху": "пӏэлъэгъурыщэф", "жыг": "чъыгы", "гъуэ": "гъо", "куэ": "ко", "мэл": "мэлы",
  "гущӀэгъу": "гукӀэгъу",  "щхьэшэ": "шъхьащэ",
  "нэф": "нэшъу", "гуфӀэ": "гушӀо", "хужь": "фыжьы",  "кхъуейплъыжь": "къоеплъыжь", "матэкхъуей": "мэтэкъуай",
  "цӏэпапщӏэ": "цӏэпапкӏ", "хуэгъэгъу": "фэгъэгъу", "зэтедиен": "зэтедыен",
  "яхуэгъэгъун": "афэгъэгъун",
  "кхъуэ": "къо", "кхъухь": "къухьэ", 
  "кхъухьтет": "къухьэтет", "лъагъун": "лъэгъун", "лъагъуныгъэ": "лъэгъуныгъэ",
  "хуэгъэгъун": "фэгъэгъун", "ныбжьэгъу": "ныбджэгъу",
  "щӏэтхэщ": "кӏэтых", "щэныфӏэ": "шэнышӏу", "щэныфӏагъэ": "шэнышӏуагъ",
  "нэхъуей": "нэхъой", "адыгей": "адыгэй", "гъэщӏэгъуэн": "гъэшӏэгъоны",
  "абазэбзэ": "абэдзабзэ",
  "унагъуэ": "унагъо", "ейуэ": "иеу", "ейщ": "ий",
  "щэныджэ": "шэныдж", "щэнӏей": "шэный", "напэншэ": "нэпэнчъ",
  "нэхъуеиншэ": "нэхъоинчъ",
  "хуэщӏ": "фэшӏ", "хуэфӏ": "фэшӏу", "хуэщӏыу": "фэшӏэу", "хуэфӏыу": "фэшӏоу",
  "лӏыкӏуэ": "лӏыкӏо", "тӏасхъэщӏэх": "тӏэсхъэчӏэх",
  "теухуа": "теуфагъ", "теухуауэ": "теуфагъэу",
  "къысхуэвгъэгъу": "къысфэжъугъэгъу",
  "нэпс": "нэпсы", "щхьэхуитыныгъэ": "шъхьэхуитыныгъэ", "ӀуфыкӀын": "ӀушъукӀын", "хыкхъуэ": "хыкъо", "мафӀэгу": "мэшӀоку", "къуэшыгъэ": "къошыгъэ", "адэ къуэш": "ятэш", "дэӀэпыкъуныгъэ": "ӀэпыӀэгъу", "лъэмыж": "лъэмыдж", "лъэныкъуэ": "лъэныкъо", "къуапэзадэ": "къопэзад", "цыгъуэ": "цыгъо", "унэщӀэлъ": "унэкӀуэцӀ",
  "хьэкъ": "хьакъ", "нэхъ": "нахь", "хьэл": "шэн", "гуӀу": "гоӀун", "псыжь": "псынжъ", "хэлъхьауэ": "хэлъхьагъэу", "хэпсэлъыхьын": "хэгущыӀыхьан", "псалъэмакъ": "гущыӀэгъу", "адыгэбзэ": "адыгабзэ", "аслъэн": "аслъан", "тхьэкӀумэ": "тхьакӀумэ", "хьэрф": "хьарыф", "унэбжэ": "унэпчъэ", "бжэ": "пчъэ", "къэлабжэ": "къэлэпчъэ", "вынд": "цуынды", "гъубжэ": "гъупчъэ", "хьэвэ": "хьандзу"
};

const HUVAJ_KBD_TO_ADY_NORM = buildNormalizedMap(HUVAJ_KBD_TO_ADY);
const REV_NORM = buildNormalizedMap(REV);

export function convertKbdToAdyDetailed(word: string): DialectConversionResult {
  const w = word.trim();
  if (!w) return makeResult(w, "PASSTHROUGH");

  // ADR-GOV-014: once REV, sonra Huvaj LEXICON (ters yon), sonra kural motoru
  const hit = lookupLexiconWithLayer(
    w,
    "REV",
    REV,
    REV_NORM,
    HUVAJ_KBD_TO_ADY,
    HUVAJ_KBD_TO_ADY_NORM
  );
  if (hit !== null) return makeResult(hit.output, hit.layer);

  // Palochka birlestirme (ӏ U+04CF / І U+0406 / Kiril ici Latin I -> Ӏ U+04C0)
  const normalizedInput = normalizeCyrillicPalochka(w);
  let c = normalizedInput;
  c = c.replace(/нэужь/g, "___MASK_NEUZH_SOFT___"); // нэужь istisna, эу->ао bozmasin
  c = c.replace(/нэуж/g, "___MASK_NEUZH___"); // нэуж istisna, эу->ао bozmasin
  c = c.replace(/къэу/g, "___MASK_QEU___"); // къэу iki lehcede ayni, эу->ао bozmasin
  c = c.replace(/эу/g, "ао");
  c = c.replace(/нд/g, "мд");
  c = c.replace(/уэ(?=[ндбгтпзсжк])/g, "о");
  c = c.replace(/^ва/, "жъуа"); 
  c = c.replace(/хуабэ/g, "фабэ");
  c = c.replace(/махуэ/g, "мафэ");
  c = c.replace(/хун$/g, "фын");
   c = c.replace(/ыхьэн$/g, "ыхьан");

  // YENİ: Ters yönde desteklenmeyen senaryolar onarıldı
  c = c.replace(/фӀэ/g, "шӀо"); // Kbd: фӀэ -> Ady: шӀо
  c = c.replace(/фыз/g, "шъуз");
  c = c.replace(/уеин/g, "оин");
   c = c.replace(/фы$/g, "шъуы");

  c = c.replace(/щ[Ӏӏ]э/g, "чӀэ"); // HUVAJ-180: KBD щӏэ -> ADY чӏэ
  c = c.replace(/щ[Ӏӏ]ы/g, "чӀы"); // HUVAJ-180: KBD щӏы -> ADY чӏы
  c = c.replace(/щ[Ӏӏ]/g, "чӀ"); // HUVAJ-180: KBD щӏ -> ADY чӏ (щ->шъ kuralindan ONCE)
  c = c.replace(/фӀы/g, "шӀуэ");
  // HUVAJ TERS: жын->чъын (7/0), жэхын->чъэхын (4), щы->шы (12). Hepsi щ->шъ'den ONCE.
  c = c.replace(/жэхын/g, "чъэхын");
  c = c.replace(/жэх/g, "чъэх");
  c = c.replace(/жын/g, "чъын");
  c = c.replace(/щы/g, "шы");

  c = c.replace(/щ/g, "шъ");
  c = c.replace(/жь/g, "жъ");
  c = c.replace(/ху/g, "ф");
  c = c.replace(/нщ$/g, "щт");
  c = c.replace(/^ды/g, "ты");
  c = c.replace(/___MASK_QEU___/g, "къэу");
  c = c.replace(/___MASK_NEUZH_SOFT___/g, "нэужь"); // maskeyi ac
  c = c.replace(/___MASK_NEUZH___/g, "нэуж"); // maskeyi ac // maskeyi ac
  c = c.replace(/^фэ/g, "шъо");
  
  return makeResult(c, c === normalizedInput ? "PASSTHROUGH" : "RULE");
}

export function convertKbdToAdy(word: string): string {
  return convertKbdToAdyDetailed(word).output;
}

export interface DialectTextTokenResult {
  token: string;
  output: string;
  layer: DialectConversionLayer;
  reliability: DialectConversionReliability;
  sourceLabel: string;
}

export interface DetectedSentenceHomonym {
  form: string;
  note: string;
}

export interface DialectTextConversionResult {
  output: string;
  tokens: DialectTextTokenResult[];
  reliabilityCounts: Record<DialectConversionReliability, number>;
  isSentence: boolean;
  hasRuleFallback: boolean;
  usedPhraseMatch: boolean;
  detectedHomonyms: DetectedSentenceHomonym[];
}

export const AMBIGUOUS_SENTENCE_HOMONYMS: Readonly<Record<string, string>> = {
  "къо": "oğul (ADY) / domuz (KBD)",
  "упщӀэ": "soru / keçe",
  "шэ": "süt / kurşun / götür (emir)",
  "фэ": "siz (KBD) / deri / renk",
  "нэф": "kör (KBD) / ışık (ADY)",
  "псы": "su / akarsu",
};

const AMBIGUOUS_HOMONYM_LOOKUP = new Map<string, { form: string; note: string }>(
  Object.entries(AMBIGUOUS_SENTENCE_HOMONYMS).map(([form, note]) => [
    normalizeKey(form),
    { form, note },
  ])
);

function normalizeSentencePalochka(text: string): string {
  return text
    .normalize("NFC")
    .replace(/[\u0406\u0456]/g, PALOCHKA)
    .replace(/(?<=[\u0400-\u04FF])[1Il|]|[1Il|](?=[\u0400-\u04FF])/g, PALOCHKA);
}

function applyTokenCasePattern(sourceToken: string, converted: string): string {
  if (!converted) return converted;
  const isAllUpper =
    sourceToken.length > 1 &&
    sourceToken === sourceToken.toUpperCase() &&
    sourceToken !== sourceToken.toLowerCase();
  if (isAllUpper) return converted.toUpperCase();

  const first = sourceToken[0];
  const isCapitalized =
    first !== PALOCHKA &&
    first !== "\u04CF" &&
    first === first.toUpperCase() &&
    first !== first.toLowerCase();
  if (isCapitalized) {
    return converted[0].toUpperCase() + converted.slice(1);
  }
  return converted;
}

/**
 * Tek kelime veya çok kelimeli metni noktalama ve büyük/küçük harf biçimini
 * koruyarak dönüştürür; her birim için katman ve güvenilirlik dökümü üretir.
 * 2 kelimelik noktalama içermeyen girdilerde yalnızca doğrulanmış sözlük/harita
 * (EXACT/REV/LEXICON) eşleşmeleri tam öbek olarak önceliklendirilir.
 */
export function convertDialectTextDetailed(
  rawText: string,
  direction: "W2E" | "E2W"
): DialectTextConversionResult {
  const text = normalizeSentencePalochka(rawText);
  const leading = text.match(/^\s*/)?.[0] ?? "";
  const trailing = text.match(/\s*$/)?.[0] ?? "";
  const trimmed = text.trim();

  const emptyCounts = (): Record<DialectConversionReliability, number> => ({
    verified: 0,
    lexicon: 0,
    rule: 0,
    passthrough: 0,
  });

  if (!trimmed) {
    return {
      output: text,
      tokens: [],
      reliabilityCounts: emptyCounts(),
      isSentence: false,
      hasRuleFallback: false,
      usedPhraseMatch: false,
      detectedHomonyms: [],
    };
  }

  const convertSingle = (token: string): DialectConversionResult =>
    direction === "W2E" ? convertAdyToKbdDetailed(token) : convertKbdToAdyDetailed(token);

  const hasPunctuation = /[.,!?;:"()«»—–-]/.test(trimmed);
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (!hasPunctuation && !trimmed.includes("\n") && words.length === 2) {
    const direct = convertSingle(trimmed);
    const isLexicalPhrase =
      direct.layer === "EXACT" || direct.layer === "REV" || direct.layer === "LEXICON";
    if (isLexicalPhrase && direct.output.toLowerCase() !== trimmed.toLowerCase()) {
      const cased = applyTokenCasePattern(trimmed, direct.output);
      const counts = emptyCounts();
      counts[direct.reliability] = 1;
      return {
        output: leading + cased + trailing,
        tokens: [
          {
            token: trimmed,
            output: cased,
            layer: direct.layer,
            reliability: direct.reliability,
            sourceLabel: direct.sourceLabel,
          },
        ],
        reliabilityCounts: counts,
        isSentence: false,
        hasRuleFallback: false,
        usedPhraseMatch: true,
        detectedHomonyms: [],
      };
    }
  }

  const tokens: DialectTextTokenResult[] = [];
  const counts = emptyCounts();
  const output = text
    .split(/(\s+|[.,!?;:"()«»—–-]+)/)
    .map((part) => {
      if (!part || /^(\s+|[.,!?;:"()«»—–-]+)$/.test(part)) return part;
      const res = convertSingle(part);
      const cased = applyTokenCasePattern(part, res.output);
      counts[res.reliability] += 1;
      tokens.push({
        token: part,
        output: cased,
        layer: res.layer,
        reliability: res.reliability,
        sourceLabel: res.sourceLabel,
      });
      return cased;
    })
    .join("");

  const isSentence = tokens.length >= 2;
  const detectedHomonyms: DetectedSentenceHomonym[] = [];
  if (isSentence) {
    const seenHomonyms = new Set<string>();
    for (const item of tokens) {
      const key = normalizeKey(item.token);
      const hit = AMBIGUOUS_HOMONYM_LOOKUP.get(key);
      if (hit && !seenHomonyms.has(key)) {
        seenHomonyms.add(key);
        detectedHomonyms.push({ form: item.token, note: hit.note });
      }
    }
  }

  return {
    output,
    tokens,
    reliabilityCounts: counts,
    isSentence,
    hasRuleFallback: counts.rule > 0,
    usedPhraseMatch: false,
    detectedHomonyms,
  };
}

export function getDialectConverterStats(): DialectConverterStats {
  return {
    exactCount: Object.keys(EXACT).length,
    revCount: Object.keys(REV).length,
    huvajAdyToKbdCount: Object.keys(HUVAJ_ADY_TO_KBD).length,
    huvajKbdToAdyCount: Object.keys(HUVAJ_KBD_TO_ADY).length,
    verifiedPairsCount: VERIFIED_PAIRS.length,
  };
}
