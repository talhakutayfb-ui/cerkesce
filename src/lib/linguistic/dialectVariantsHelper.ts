import {
  convertAdyToKbdDetailed,
  convertKbdToAdyDetailed,
  type DialectConversionLayer,
  type DialectConversionReliability,
} from '@/lib/dialectConverter';
import { normalizePalochka } from '@/domain/utils/normalizePalochka';

export interface CrossDialectEquivalents {
  adyghe?: string[];
  kabardian?: string[];
}

export interface DialectAlternativeDisplay {
  form: string;
  sourceLabel: string;
  layer?: DialectConversionLayer;
  reliability?: DialectConversionReliability;
}

export interface DialectVariantDisplay {
  adyghePrimary: string;
  adygheAlternatives: DialectAlternativeDisplay[];
  adygheSourceLayer?: DialectConversionLayer;
  kabardianPrimary: string;
  kabardianAlternatives: DialectAlternativeDisplay[];
  kabardianSourceLayer?: DialectConversionLayer;
  hasDifference: boolean;
}

function norm(s?: string | null): string {
  return s ? normalizePalochka(s).trim() : '';
}

function normList(items?: string[] | null): string[] {
  if (!Array.isArray(items)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of items) {
    const val = norm(raw);
    const key = val.toLocaleLowerCase('ru');
    if (val && !seen.has(key)) {
      seen.add(key);
      out.push(val);
    }
  }
  return out;
}

export function resolveDialectVariantDisplay(input: {
  form?: string | null;
  dialect?: string | null;
  dialectVariants?: { adyghe?: string; kabardian?: string } | null;
  crossDialectEquivalents?: CrossDialectEquivalents | null;
}): DialectVariantDisplay | null {
  const form = norm(input.form);
  const storedAdy = norm(input.dialectVariants?.adyghe);
  const storedKbd = norm(input.dialectVariants?.kabardian);
  const crossAdyList = normList(input.crossDialectEquivalents?.adyghe);
  const crossKbdList = normList(input.crossDialectEquivalents?.kabardian);
  const d = (input.dialect || '').toLowerCase();

  const isEastern = d === 'dogu' || d === 'eastern' || d === 'kbd' || d === 'kabardian';
  const isWestern = d === 'western' || d === 'bati' || d === 'ady' || d === 'adyghe';

  // Öncelik: dialectVariants -> aktif lehçenin kendi biçimi -> crossDialectEquivalents -> dönüştürücü fallback
  let kbdBase = storedKbd || (isEastern ? form : '') || crossKbdList[0] || '';
  let adyBase = storedAdy || (isWestern ? form : '') || crossAdyList[0] || '';
  let adygheSourceLayer: DialectConversionLayer | undefined;
  let kabardianSourceLayer: DialectConversionLayer | undefined;

  if (!kbdBase && adyBase) {
    const conv = convertAdyToKbdDetailed(adyBase);
    kbdBase = norm(conv.output);
    kabardianSourceLayer = conv.layer;
  }
  if (!adyBase && kbdBase) {
    const conv = convertKbdToAdyDetailed(kbdBase);
    adyBase = norm(conv.output);
    adygheSourceLayer = conv.layer;
  }
  if (!kbdBase && !adyBase && form) {
    kbdBase = form;
    const conv = convertKbdToAdyDetailed(form);
    adyBase = norm(conv.output);
    adygheSourceLayer = conv.layer;
  }

  if (!adyBase && !kbdBase) return null;

  // Kayitli dialectVariants ve crossDialectEquivalents (sozluk verisi) motordan once gelir; farkliysa alternatif olarak korunur
  const engineAdyDetail = kbdBase ? convertKbdToAdyDetailed(kbdBase) : null;
  const engineKbdDetail = adyBase ? convertAdyToKbdDetailed(adyBase) : null;
  const engineAdy = engineAdyDetail ? norm(engineAdyDetail.output) : '';
  const engineKbd = engineKbdDetail ? norm(engineKbdDetail.output) : '';

  const adyghePrimary = adyBase || engineAdy;
  const adygheAlternatives: DialectAlternativeDisplay[] = [];
  const adySeen = new Set<string>(adyghePrimary ? [adyghePrimary.toLocaleLowerCase('ru')] : []);

  for (const eq of crossAdyList) {
    const eqKey = eq.toLocaleLowerCase('ru');
    if (!adySeen.has(eqKey)) {
      adySeen.add(eqKey);
      adygheAlternatives.push({
        form: eq,
        sourceLabel: 'Sözlüksel Çapraz Lehçe Karşılığı',
      });
    }
  }

  if (
    engineAdy &&
    engineAdyDetail &&
    engineAdyDetail.layer !== 'PASSTHROUGH' &&
    adyghePrimary &&
    !adySeen.has(engineAdy.toLocaleLowerCase('ru'))
  ) {
    adySeen.add(engineAdy.toLocaleLowerCase('ru'));
    adygheAlternatives.push({
      form: engineAdy,
      sourceLabel: 'Dönüştürücü Karşılığı',
      layer: engineAdyDetail.layer,
      reliability: engineAdyDetail.reliability,
    });
  }

  const kabardianPrimary = kbdBase || engineKbd;
  const kabardianAlternatives: DialectAlternativeDisplay[] = [];
  const kbdSeen = new Set<string>(kabardianPrimary ? [kabardianPrimary.toLocaleLowerCase('ru')] : []);

  for (const eq of crossKbdList) {
    const eqKey = eq.toLocaleLowerCase('ru');
    if (!kbdSeen.has(eqKey)) {
      kbdSeen.add(eqKey);
      kabardianAlternatives.push({
        form: eq,
        sourceLabel: 'Sözlüksel Çapraz Lehçe Karşılığı',
      });
    }
  }

  if (
    engineKbd &&
    engineKbdDetail &&
    engineKbdDetail.layer !== 'PASSTHROUGH' &&
    kabardianPrimary &&
    !kbdSeen.has(engineKbd.toLocaleLowerCase('ru'))
  ) {
    kbdSeen.add(engineKbd.toLocaleLowerCase('ru'));
    kabardianAlternatives.push({
      form: engineKbd,
      sourceLabel: 'Dönüştürücü Karşılığı',
      layer: engineKbdDetail.layer,
      reliability: engineKbdDetail.reliability,
    });
  }

  return {
    adyghePrimary,
    adygheAlternatives,
    adygheSourceLayer,
    kabardianPrimary,
    kabardianAlternatives,
    kabardianSourceLayer,
    hasDifference:
      adyghePrimary !== kabardianPrimary ||
      adygheAlternatives.length > 0 ||
      kabardianAlternatives.length > 0,
  };
}