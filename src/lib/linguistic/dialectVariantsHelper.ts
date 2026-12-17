import {
  convertAdyToKbdDetailed,
  convertKbdToAdyDetailed,
  type DialectConversionLayer,
  type DialectConversionReliability,
} from '@/lib/dialectConverter';
import { normalizePalochka } from '@/domain/utils/normalizePalochka';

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

export function resolveDialectVariantDisplay(input: {
  form?: string | null;
  dialect?: string | null;
  dialectVariants?: { adyghe?: string; kabardian?: string } | null;
}): DialectVariantDisplay | null {
  const form = norm(input.form);
  const storedAdy = norm(input.dialectVariants?.adyghe);
  const storedKbd = norm(input.dialectVariants?.kabardian);
  const d = (input.dialect || '').toLowerCase();

  const isEastern = d === 'dogu' || d === 'eastern' || d === 'kbd' || d === 'kabardian';
  const isWestern = d === 'western' || d === 'bati' || d === 'ady' || d === 'adyghe';

  let kbdBase = storedKbd || (isEastern ? form : '');
  let adyBase = storedAdy || (isWestern ? form : '');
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

  // Kayitli dialectVariants (sozluk verisi) motordan once gelir; motor ciktisi farkliysa alternatif olarak korunur
  const engineAdyDetail = kbdBase ? convertKbdToAdyDetailed(kbdBase) : null;
  const engineKbdDetail = adyBase ? convertAdyToKbdDetailed(adyBase) : null;
  const engineAdy = engineAdyDetail ? norm(engineAdyDetail.output) : '';
  const engineKbd = engineKbdDetail ? norm(engineKbdDetail.output) : '';

  const adyghePrimary = adyBase || engineAdy;
  const adygheAlternatives: DialectAlternativeDisplay[] = [];

  if (engineAdy && engineAdyDetail && adyghePrimary && engineAdy !== adyghePrimary) {
    adygheAlternatives.push({
      form: engineAdy,
      sourceLabel: 'Dönüştürücü Karşılığı',
      layer: engineAdyDetail.layer,
      reliability: engineAdyDetail.reliability,
    });
  }

  const kabardianPrimary = kbdBase || engineKbd;
  const kabardianAlternatives: DialectAlternativeDisplay[] = [];

  if (engineKbd && engineKbdDetail && kabardianPrimary && engineKbd !== kabardianPrimary) {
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