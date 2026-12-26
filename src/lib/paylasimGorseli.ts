/**
 * @file src/lib/paylasimGorseli.ts
 * @description Canvas API ile kelime kartı görseli oluşturur.
 *              Pastel mavi zemin, belirgin Çerkes köşe süslemesi,
 *              yüksek kontrastlı metin, doğrulanmış QR bağlantısı.
 */

import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import QRCode from 'qrcode';

export interface PaylasimOrnekCifti {
  metin: string;
  ceviri?: string | null;
  kaynak?: string | null;
}

export interface PaylasimGorseliOptions {
  id?: string;
  url?: string;
  baslik?: string;
  cerkesce?: string;
  kaynak?: string | null;
  kaynaklar?: string[];
  kelime: string;
  anlam: string;
  ornekler?: string[];
  ornekCiftleri?: PaylasimOrnekCifti[];
  lehce?: string;
  boyut?: 'kare' | 'story';
  tarih?: string;
}

export interface ShareCardLayout {
  boyut: 'kare' | 'story';
  width: number;
  height: number;
  gradientStops: ReadonlyArray<{ offset: number; color: string }>;
  card: { x: number; y: number; width: number; height: number; radius: number };
  header: { logoSize: number; logoX: number; logoY: number; titleX: number; dateX: number };
  content: {
    innerPaddingX: number;
    maxWidth: number;
    meaningMaxLines: number;
    exampleMaxCount: number;
    bottomSafeY: number;
  };
  footer: {
    qrSize: number;
    qrBoxY: number;
    urlY: number;
    showQr: boolean;
    verifiedUrl: string | null;
  };
}

const DEFAULT_SITE_ORIGIN = 'https://acikmektep.com';
const CANONICAL_LEXEME_ID_RE = /^(?:L-|ADY-|KBD-|LEX-)[A-Za-z0-9._-]+$/i;
const INVALID_YEAR_PAREN_RE = /\s*\((?:0+|unknown|—|-)\)\s*/gi;

export const SHARE_PALETTE = {
  gradient: [
    { offset: 0, color: '#BFE3F7' },
    { offset: 0.35, color: '#8FC7EE' },
    { offset: 0.72, color: '#5FA8DD' },
    { offset: 1, color: '#3E84C4' },
  ],
  cardFill: 'rgba(255, 255, 255, 0.16)',
  cardBorder: 'rgba(255, 255, 255, 0.75)',
  motifStroke: 'rgba(255, 255, 255, 0.60)',
  inkPrimary: '#FFFFFF',
  inkSecondary: '#FFFFFF',
  inkMuted: 'rgba(255, 255, 255, 0.94)',
  accentBadgeBg: '#173A5E',
  accentBadgeBorder: '#173A5E',
  accentBadgeText: '#FFFFFF',
  exampleBoxFill: 'rgba(232, 244, 252, 0.85)',
  exampleBoxBorder: 'rgba(255, 255, 255, 0.72)',
  exampleAccentBar: '#2F7FC1',
  qrDark: '#173A5E',
  qrLight: '#FFFFFF',
} as const;

const BOYUTLAR = {
  kare: { width: 1080, height: 1080 },
  story: { width: 1080, height: 1920 },
} as const;

export function cleanHtml(html: string): string {
  if (!html) return '';
  let text = String(html);
  for (let i = 0; i < 2; i++) {
    text = text.replace(/&lt;.*?&gt;/gi, ' ');
    text = text.replace(/<[^>]+>/g, ' ');
    text = text
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'");
  }
  return text.replace(/\s+/g, ' ').trim();
}

export function isValidYear(year: unknown): boolean {
  if (year === null || year === undefined) return false;
  const raw = String(year).trim();
  if (!/^\d{4}$/.test(raw)) return false;
  if (/^0+$/.test(raw)) return false;
  const n = Number(raw);
  return n >= 1800 && n <= 2100;
}

export function stripInvalidYearLabels(text: string): string {
  if (!text) return '';
  return text.replace(INVALID_YEAR_PAREN_RE, ' ').replace(/\s+/g, ' ').trim();
}

function getBaseOrigin(originOverride?: string): string {
  if (originOverride) {
    try {
      const parsed = new URL(originOverride);
      if (parsed.protocol === 'https:' && parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
        return parsed.origin;
      }
    } catch {
      // yoksay
    }
  }
  const envUrl =
    typeof process !== 'undefined' && process.env
      ? process.env.NEXT_PUBLIC_SITE_URL
      : undefined;
  if (envUrl) {
    try {
      const parsed = new URL(envUrl);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // yoksay
    }
  }
  return DEFAULT_SITE_ORIGIN;
}

export function resolveVerifiedShareUrl(
  options: { id?: string; url?: string },
  origin?: string,
): string | null {
  if (typeof options.url === 'string' && options.url.trim()) {
    try {
      const u = new URL(options.url.trim());
      if (u.protocol === 'https:' || u.protocol === 'http:') {
        return u.toString();
      }
    } catch {
      return null;
    }
  }
  const rawId = typeof options.id === 'string' ? options.id.trim() : '';
  if (!rawId || rawId.toUpperCase().startsWith('DICT-')) return null;
  if (!CANONICAL_LEXEME_ID_RE.test(rawId)) return null;
  return `${getBaseOrigin(origin)}/lexeme/${encodeURIComponent(rawId)}`;
}

export function computeShareCardLayout(options: PaylasimGorseliOptions): ShareCardLayout {
  const boyut = options.boyut === 'story' ? 'story' : 'kare';
  const { width, height } = BOYUTLAR[boyut];
  const isStory = boyut === 'story';
  const verifiedUrl = resolveVerifiedShareUrl({ id: options.id, url: options.url });

  const sideMargin = isStory ? 68 : 60;
  const headerLogoSize = isStory ? 78 : 68;
  const headerLogoY = isStory ? 90 : 54;
  const cardY = isStory ? 236 : 160;
  const footerHeight = isStory ? 280 : 210;
  const cardHeight = height - cardY - footerHeight;
  const innerPaddingX = isStory ? 64 : 58;
  const qrSize = isStory ? 168 : 132;
  const qrBoxY = height - footerHeight + (isStory ? 44 : 26);

  return {
    boyut,
    width,
    height,
    gradientStops: SHARE_PALETTE.gradient,
    card: {
      x: sideMargin,
      y: cardY,
      width: width - sideMargin * 2,
      height: cardHeight,
      radius: isStory ? 40 : 34,
    },
    header: {
      logoSize: headerLogoSize,
      logoX: sideMargin,
      logoY: headerLogoY,
      titleX: sideMargin + headerLogoSize + 18,
      dateX: width - sideMargin,
    },
    content: {
      innerPaddingX,
      maxWidth: width - sideMargin * 2 - innerPaddingX * 2,
      meaningMaxLines: isStory ? 4 : 3,
      exampleMaxCount: 3,
      bottomSafeY: cardY + cardHeight - (isStory ? 56 : 42),
    },
    footer: {
      qrSize,
      qrBoxY,
      urlY: height - (isStory ? 48 : 34),
      showQr: Boolean(verifiedUrl),
      verifiedUrl,
    },
  };
}

export interface MeasuredExampleItem {
  metinLines: string[];
  trLines: string[];
  kaynak: string | null;
  height: number;
}

export interface MeasuredExampleBox {
  radius: number;
  padTop: number;
  padBottom: number;
  headerFontSize: number;
  headerFont: string;
  headerBottomGap: number;
  accentBarOffsetX: number;
  accentBarWidth: number;
  textOffsetX: number;
  textMaxWidth: number;
  exFontSize: number;
  exFont: string;
  exLineHeight: number;
  trFontSize: number;
  trFont: string;
  trLineHeight: number;
  trTopGap: number;
  srcFontSize: number;
  srcFont: string;
  srcLineHeight: number;
  srcTopGap: number;
  itemGap: number;
  items: MeasuredExampleItem[];
  boxHeight: number;
}

function wrapLongToken(
  token: string,
  maxWidth: number,
  measure: (text: string) => number,
): string[] {
  if (!token || measure(token) <= maxWidth) return [token];
  const chunks: string[] = [];
  let chunk = '';
  for (const ch of Array.from(token)) {
    const next = chunk + ch;
    if (chunk && measure(next) > maxWidth) {
      chunks.push(chunk);
      chunk = ch;
    } else {
      chunk = next;
    }
  }
  if (chunk) chunks.push(chunk);
  return chunks;
}

function wrapTextWithMeasurer(
  text: string,
  maxWidth: number,
  measure: (text: string) => number,
  maxLines?: number,
): string[] {
  const rawWords = text.split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return [];
  const words = rawWords.flatMap((w) => wrapLongToken(w, maxWidth, measure));
  const lines: string[] = [];
  let currentLine = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (measure(testLine) > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
      if (maxLines && lines.length >= maxLines) {
        break;
      }
    } else {
      currentLine = testLine;
    }
  }

  if (currentLine && (!maxLines || lines.length < maxLines)) {
    lines.push(currentLine);
  } else if (maxLines && lines.length === maxLines && currentLine) {
    const lastIdx = lines.length - 1;
    let last = lines[lastIdx];
    while (last.length > 3 && measure(`${last}…`) > maxWidth) {
      last = last.slice(0, -1).trimEnd();
    }
    if (!last.endsWith('…')) lines[lastIdx] = `${last}…`;
  }

  return lines;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines?: number,
): string[] {
  return wrapTextWithMeasurer(text, maxWidth, (s) => ctx.measureText(s).width, maxLines);
}

/**
 * AG-DICT-SHARE-VISUAL-086 — Örnek kullanım kutusu için içerik tabanlı iki geçişli ölçüm.
 * Kutu yüksekliğini yalnızca gerçekten sığan ve çizilen örneklerin toplam yüksekliğine göre üretir.
 */
export function measureExampleBoxLayout(params: {
  examples: ReadonlyArray<PaylasimOrnekCifti>;
  isStory: boolean;
  boxWidth: number;
  maxCount: number;
  maxBoxHeight: number;
  measureTextWidth: (text: string, font: string) => number;
}): MeasuredExampleBox | null {
  const { examples, isStory, boxWidth, maxCount, maxBoxHeight, measureTextWidth } = params;
  if (!examples.length || maxCount <= 0) return null;

  const radius = 24;
  const padTop = isStory ? 24 : 18;
  const padBottom = isStory ? 22 : 16;
  const accentBarOffsetX = 16;
  const accentBarWidth = 5;
  const textOffsetX = 34;
  const padRight = 24;
  const textMaxWidth = Math.max(120, boxWidth - textOffsetX - padRight);

  const headerFontSize = isStory ? 21 : 18;
  const headerFont = `800 ${headerFontSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  const headerBottomGap = isStory ? 18 : 14;

  const exFontSize = isStory ? 29 : 23;
  const exFont = `600 ${exFontSize}px Georgia, "Times New Roman", serif`;
  const exLineHeight = Math.round(exFontSize * 1.3);

  const trFontSize = isStory ? 24 : 20;
  const trFont = `italic 600 ${trFontSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  const trLineHeight = Math.round(trFontSize * 1.26);
  const trTopGap = 4;

  const srcFontSize = isStory ? 19 : 17;
  const srcFont = `600 ${srcFontSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  const srcLineHeight = isStory ? 24 : 22;
  const srcTopGap = 4;

  const itemGap = isStory ? 18 : 12;

  const minRequired = padTop + headerFontSize + headerBottomGap + exLineHeight + padBottom;
  if (maxBoxHeight < minRequired) return null;

  const isSingleExample = examples.length === 1;
  const metinMaxLines = isSingleExample ? (isStory ? 6 : 4) : isStory ? 3 : 2;
  const trMaxLines = isSingleExample ? (isStory ? 4 : 3) : 2;

  const measureEx = (s: string) => measureTextWidth(s, exFont);
  const measureTr = (s: string) => measureTextWidth(s, trFont);

  const items: MeasuredExampleItem[] = [];
  let usedHeight = padTop + headerFontSize + headerBottomGap;

  for (let i = 0; i < Math.min(examples.length, maxCount); i++) {
    const ex = examples[i];
    const metinLines = wrapTextWithMeasurer(ex.metin, textMaxWidth, measureEx, metinMaxLines);
    if (metinLines.length === 0) continue;

    const trLines = ex.ceviri
      ? wrapTextWithMeasurer(ex.ceviri, textMaxWidth, measureTr, trMaxLines)
      : [];
    const kaynak = ex.kaynak ? ex.kaynak.trim() || null : null;

    const itemHeight =
      metinLines.length * exLineHeight +
      (trLines.length > 0 ? trTopGap + trLines.length * trLineHeight : 0) +
      (kaynak ? srcTopGap + srcLineHeight : 0);

    const gapBefore = items.length > 0 ? itemGap : 0;

    if (usedHeight + gapBefore + itemHeight + padBottom <= maxBoxHeight) {
      items.push({ metinLines, trLines, kaynak, height: itemHeight });
      usedHeight += gapBefore + itemHeight;
      continue;
    }

    if (items.length === 0) {
      const available = maxBoxHeight - usedHeight - padBottom;
      const fitMetinCount = Math.max(1, Math.min(metinMaxLines, Math.floor(available / exLineHeight)));
      const clampedMetin = wrapTextWithMeasurer(ex.metin, textMaxWidth, measureEx, fitMetinCount);
      let clampedHeight = clampedMetin.length * exLineHeight;
      const clampedTr: string[] = [];

      if (trLines.length > 0 && available - clampedHeight >= trTopGap + trLineHeight) {
        const fitTrCount = Math.min(
          trMaxLines,
          Math.floor((available - clampedHeight - trTopGap) / trLineHeight),
        );
        if (fitTrCount > 0) {
          clampedTr.push(...wrapTextWithMeasurer(ex.ceviri!, textMaxWidth, measureTr, fitTrCount));
          clampedHeight += trTopGap + clampedTr.length * trLineHeight;
        }
      }

      let clampedKaynak: string | null = null;
      if (kaynak && available - clampedHeight >= srcTopGap + srcLineHeight) {
        clampedKaynak = kaynak;
        clampedHeight += srcTopGap + srcLineHeight;
      }

      items.push({
        metinLines: clampedMetin,
        trLines: clampedTr,
        kaynak: clampedKaynak,
        height: clampedHeight,
      });
      usedHeight += clampedHeight;
    }
    break;
  }

  if (items.length === 0) return null;

  return {
    radius,
    padTop,
    padBottom,
    headerFontSize,
    headerFont,
    headerBottomGap,
    accentBarOffsetX,
    accentBarWidth,
    textOffsetX,
    textMaxWidth,
    exFontSize,
    exFont,
    exLineHeight,
    trFontSize,
    trFont,
    trLineHeight,
    trTopGap,
    srcFontSize,
    srcFont,
    srcLineHeight,
    srcTopGap,
    itemGap,
    items,
    boxHeight: Math.min(maxBoxHeight, Math.ceil(usedHeight + padBottom)),
  };
}

function drawCircassianMotifBand(
  ctx: CanvasRenderingContext2D,
  y: number,
  width: number,
  step: number,
  radius: number,
) {
  ctx.save();
  ctx.strokeStyle = SHARE_PALETTE.motifStroke;
  ctx.lineWidth = 3;
  for (let x = step / 2; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    ctx.lineTo(x + radius, y);
    ctx.lineTo(x, y + radius);
    ctx.lineTo(x - radius, y);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y - radius * 0.45);
    ctx.lineTo(x + radius * 0.45, y);
    ctx.lineTo(x, y + radius * 0.45);
    ctx.lineTo(x - radius * 0.45, y);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fill();
  }
  ctx.restore();
}

function drawCornerMedallion(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 4;
  for (const scale of [1, 0.68, 0.38]) {
    const s = r * scale;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s);
    ctx.lineTo(cx + s, cy);
    ctx.lineTo(cx, cy + s);
    ctx.lineTo(cx - s, cy);
    ctx.closePath();
    ctx.stroke();
  }
  // Koçboynuzu spirali
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.18, 0, Math.PI * 1.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.09, 0, Math.PI * 1.6);
  ctx.stroke();
  ctx.restore();
}

function yukleResim(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function loadBrandLogo(): Promise<HTMLImageElement | null> {
  for (const src of ['/icons/icon-192.png', '/icons/favicon.svg']) {
    try {
      return await yukleResim(src);
    } catch {
      // sonraki gerçek proje logosunu dene
    }
  }
  return null;
}

function resolveExamplePairs(options: PaylasimGorseliOptions): PaylasimOrnekCifti[] {
  if (Array.isArray(options.ornekCiftleri) && options.ornekCiftleri.length > 0) {
    return options.ornekCiftleri
      .map((item) => ({
        metin: cleanHtml(item.metin),
        ceviri: item.ceviri ? cleanHtml(item.ceviri) : null,
        kaynak: item.kaynak ? stripInvalidYearLabels(cleanHtml(item.kaynak)) : null,
      }))
      .filter((item) => item.metin.length > 0);
  }
  if (Array.isArray(options.ornekler) && options.ornekler.length > 0) {
    return options.ornekler
      .map((raw) => ({ metin: cleanHtml(raw), ceviri: null, kaynak: null }))
      .filter((item) => item.metin.length > 0);
  }
  return [];
}

function resolvePrimarySourceLabel(options: PaylasimGorseliOptions): string | null {
  if (options.kaynak) {
    const cleaned = stripInvalidYearLabels(cleanHtml(options.kaynak));
    if (cleaned) return cleaned;
  }
  if (Array.isArray(options.kaynaklar)) {
    const unique = Array.from(
      new Set(
        options.kaynaklar
          .map((s) => stripInvalidYearLabels(cleanHtml(s)))
          .filter(Boolean),
      ),
    );
    if (unique.length > 0) {
      return unique.length === 1 ? unique[0] : `${unique[0]} +${unique.length - 1} kaynak`;
    }
  }
  return null;
}

export async function olusturPaylasimGorseli(
  options: PaylasimGorseliOptions,
): Promise<Blob> {
  const layout = computeShareCardLayout(options);
  const isStory = layout.boyut === 'story';
  const { width, height } = layout;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context oluşturulamadı');

  // 1. PASTEL MAVİ GRADYAN
  const gradient = ctx.createLinearGradient(0, 0, width * 0.45, height);
  for (const stop of layout.gradientStops) {
    gradient.addColorStop(stop.offset, stop.color);
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(
    width * 0.8, height * 0.14, 30,
    width * 0.8, height * 0.14, width * 0.62,
  );
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // 2. BELİRGİN ÇERKES KÖŞE SÜSLEMELERİ
  drawCornerMedallion(ctx, 90, 110, isStory ? 130 : 105);
  drawCornerMedallion(ctx, width - 85, 110, isStory ? 130 : 105);
  drawCornerMedallion(ctx, 90, height - 110, isStory ? 145 : 115);
  drawCornerMedallion(ctx, width - 85, height - 110, isStory ? 145 : 115);
  drawCornerMedallion(ctx, width - 85, height - 110, isStory ? 235 : 175);
  drawCircassianMotifBand(ctx, isStory ? 204 : 136, width, 64, 12);
  drawCircassianMotifBand(ctx, layout.card.y + layout.card.height + (isStory ? 22 : 14), width, 64, 12);

  // 3. ÜST ÇUBUK: LOGO + MARKA + TARİH (koyu yazı, pastel üstünde okunur)
  const logo = await loadBrandLogo();
  const logoMidY = layout.header.logoY + layout.header.logoSize / 2;
  if (logo) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(
      layout.header.logoX + layout.header.logoSize / 2,
      logoMidY,
      layout.header.logoSize / 2,
      0, Math.PI * 2,
    );
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(
      logo,
      layout.header.logoX,
      layout.header.logoY,
      layout.header.logoSize,
      layout.header.logoSize,
    );
    ctx.restore();
    ctx.beginPath();
    ctx.arc(
      layout.header.logoX + layout.header.logoSize / 2,
      logoMidY,
      layout.header.logoSize / 2 + 2,
      0, Math.PI * 2,
    );
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  const brandTextX = logo ? layout.header.titleX : layout.card.x;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0F2B4D';
  ctx.font = `800 ${isStory ? 30 : 27}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.fillText('Çerkesçe Sözlük', brandTextX, logoMidY - 12);
  ctx.fillStyle = 'rgba(15, 43, 77, 0.85)';
  ctx.font = `600 ${isStory ? 20 : 18}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.fillText('ve Dil Korpusu', brandTextX, logoMidY + 16);

  const tarihStr =
    options.tarih ||
    new Date().toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  ctx.textAlign = 'right';
  ctx.fillStyle = '#0F2B4D';
  ctx.font = `700 ${isStory ? 24 : 21}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.fillText(cleanHtml(tarihStr), layout.header.dateX, logoMidY);

  // 4. CAM KART
  const { card, content } = layout;
  ctx.save();
  ctx.shadowColor = 'rgba(15, 43, 77, 0.28)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = SHARE_PALETTE.cardFill;
  ctx.beginPath();
  ctx.roundRect(card.x, card.y, card.width, card.height, card.radius);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = SHARE_PALETTE.cardBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(card.x, card.y, card.width, card.height, card.radius);
  ctx.stroke();

  let cursorY = card.y + (isStory ? 74 : 56);
  const centerX = width / 2;
  const leftX = card.x + content.innerPaddingX;

  const kickerText = cleanHtml(options.baslik || 'GÜNÜN KELİMESİ').toUpperCase();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0F2B4D';
  ctx.font = `800 ${isStory ? 23 : 20}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.fillText(kickerText, leftX, cursorY);

  if (options.lehce && cleanHtml(options.lehce)) {
    const lehceText = cleanHtml(options.lehce);
    ctx.font = `700 ${isStory ? 22 : 19}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    const badgeW = Math.min(ctx.measureText(lehceText).width + 34, content.maxWidth * 0.48);
    const badgeH = isStory ? 44 : 38;
    const badgeX = card.x + card.width - content.innerPaddingX - badgeW;
    const badgeY = cursorY - badgeH / 2;

    ctx.fillStyle = SHARE_PALETTE.accentBadgeBg;
    ctx.strokeStyle = SHARE_PALETTE.accentBadgeBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeW, badgeH, badgeH / 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = SHARE_PALETTE.accentBadgeText;
    ctx.textAlign = 'center';
    ctx.fillText(lehceText, badgeX + badgeW / 2, cursorY + 1, badgeW - 20);
  }

  cursorY += isStory ? 60 : 44;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftX, cursorY);
  ctx.lineTo(card.x + card.width - content.innerPaddingX, cursorY);
  ctx.stroke();

  cursorY += isStory ? 84 : 64;

  const wordText = cleanHtml(options.kelime) || '—';
  let wordFontSize = isStory ? 104 : 88;
  while (wordFontSize > 50) {
    ctx.font = `800 ${wordFontSize}px Georgia, "Times New Roman", serif`;
    if (ctx.measureText(wordText).width <= content.maxWidth) break;
    wordFontSize -= 6;
  }
  const wordLines = wrapText(ctx, wordText, content.maxWidth, 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(15, 43, 77, 0.45)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = SHARE_PALETTE.inkPrimary;
  for (let i = 0; i < wordLines.length; i++) {
    ctx.fillText(wordLines[i], centerX, cursorY);
    cursorY += wordFontSize * 1.12;
  }
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  cursorY += isStory ? 28 : 16;

  const meaningText = cleanHtml(options.anlam);
  if (meaningText) {
    const meaningFontSize = isStory ? 44 : 36;
    ctx.font = `700 ${meaningFontSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.shadowColor = 'rgba(15, 43, 77, 0.45)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = SHARE_PALETTE.inkSecondary;
    const meaningLines = wrapText(ctx, meaningText, content.maxWidth, content.meaningMaxLines);
    for (const line of meaningLines) {
      if (cursorY + meaningFontSize > content.bottomSafeY) break;
      ctx.fillText(line, centerX, cursorY);
      cursorY += meaningFontSize * 1.28;
    }
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
  }

  // ÖRNEKLER: buz mavisi yarı saydam cam kutu, içeriğe göre tam boyut
  const examples = resolveExamplePairs(options);
  const primarySource = resolvePrimarySourceLabel(options);

  if (examples.length > 0) {
    const boxX = leftX;
    const boxY = cursorY + (isStory ? 28 : 18);
    const boxW = content.maxWidth;
    const maxBoxBottom = primarySource
      ? card.y + card.height - (isStory ? 74 : 58)
      : content.bottomSafeY;
    const measured = measureExampleBoxLayout({
      examples,
      isStory,
      boxWidth: boxW,
      maxCount: content.exampleMaxCount,
      maxBoxHeight: maxBoxBottom - boxY,
      measureTextWidth: (text, font) => {
        ctx.font = font;
        return ctx.measureText(text).width;
      },
    });

    if (measured) {
      ctx.save();
      ctx.fillStyle = SHARE_PALETTE.exampleBoxFill;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, measured.boxHeight, measured.radius);
      ctx.fill();
      ctx.strokeStyle = SHARE_PALETTE.exampleBoxBorder;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      let innerY = boxY + measured.padTop;
      const textX = boxX + measured.textOffsetX;

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = measured.headerFont;
      ctx.fillStyle = '#173A5E';
      ctx.fillText('ÖRNEK KULLANIM', textX, innerY);
      innerY += measured.headerFontSize + measured.headerBottomGap;

      for (let i = 0; i < measured.items.length; i++) {
        const item = measured.items[i];
        const barStartY = innerY;

        ctx.font = measured.exFont;
        ctx.fillStyle = '#0F2B4D';
        for (const ln of item.metinLines) {
          ctx.fillText(ln, textX, innerY);
          innerY += measured.exLineHeight;
        }

        if (item.trLines.length > 0) {
          innerY += measured.trTopGap;
          ctx.font = measured.trFont;
          ctx.fillStyle = '#33506E';
          for (const ln of item.trLines) {
            ctx.fillText(ln, textX, innerY);
            innerY += measured.trLineHeight;
          }
        }

        if (item.kaynak) {
          innerY += measured.srcTopGap;
          ctx.font = measured.srcFont;
          ctx.fillStyle = '#173A5E';
          ctx.fillText(`— ${item.kaynak}`, textX, innerY, measured.textMaxWidth);
          innerY += measured.srcLineHeight;
        }

        ctx.fillStyle = SHARE_PALETTE.exampleAccentBar;
        ctx.fillRect(
          boxX + measured.accentBarOffsetX,
          barStartY + 3,
          measured.accentBarWidth,
          Math.max(20, item.height - 6),
        );

        if (i < measured.items.length - 1) {
          innerY += measured.itemGap;
        }
      }

      cursorY = boxY + measured.boxHeight;
    }
  }

  if (primarySource && cursorY <= content.bottomSafeY) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 ${isStory ? 22 : 19}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.fillText(
      `Kaynak: ${primarySource}`,
      centerX,
      card.y + card.height - (isStory ? 34 : 26),
      content.maxWidth,
    );
  }

  // 5. QR + ALAN ADI
  if (layout.footer.showQr && layout.footer.verifiedUrl) {
    try {
      const qrDataUrl = await QRCode.toDataURL(layout.footer.verifiedUrl, {
        width: layout.footer.qrSize * 2,
        margin: 1,
        color: {
          dark: SHARE_PALETTE.qrDark,
          light: SHARE_PALETTE.qrLight,
        },
      });
      const qrImg = await yukleResim(qrDataUrl);
      const qrX = layout.card.x + layout.card.width - layout.footer.qrSize - 16;
      const qrY = layout.footer.qrBoxY;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.beginPath();
      ctx.roundRect(qrX - 10, qrY - 10, layout.footer.qrSize + 20, layout.footer.qrSize + 20, 16);
      ctx.fill();
      ctx.drawImage(qrImg, qrX, qrY, layout.footer.qrSize, layout.footer.qrSize);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${isStory ? 28 : 24}px system-ui, -apple-system, "Segoe UI", sans-serif`;
      ctx.fillText('acikmektep.com', layout.card.x + 8, qrY + layout.footer.qrSize * 0.36);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.font = `600 ${isStory ? 21 : 18}px system-ui, -apple-system, "Segoe UI", sans-serif`;
      ctx.fillText(
        'Madde sayfasını açmak için QR kodu okutun',
        layout.card.x + 8,
        qrY + layout.footer.qrSize * 0.68,
        layout.card.width - layout.footer.qrSize - 56,
      );
    } catch (err) {
      console.warn('QR kod oluşturulamadı:', err);
    }
  } else {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${isStory ? 28 : 24}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.fillText(
      'acikmektep.com · Çerkesçe Sözlük ve Dil Korpusu',
      centerX,
      layout.footer.urlY - (isStory ? 70 : 54),
    );
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Blob oluşturulamadı'));
    }, 'image/png');
  });
}

export async function indirBlob(blob: Blob, dosyaAdi: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      const base64 = await blobToBase64(blob);
      const base64Data = base64.split(',')[1];
      await Filesystem.writeFile({
        path: dosyaAdi,
        data: base64Data,
        directory: Directory.Documents,
        recursive: true,
      });
      return;
    } catch (err) {
      console.error('Filesystem yazma hatası:', err);
      throw err;
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = dosyaAdi;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}