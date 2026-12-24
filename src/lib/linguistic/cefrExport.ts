/** Saf + istemci-güvenli. node:fs içermez. Elle ZIP/CRC32 YOK (karar #7). */
import type { CefrInventoryRow } from './cefrInventoryModel';

export const CEFR_EXPORT_HEADERS = [
  'CEFR Seviyesi', 'Bölüm', 'Taksonomi Durumu', 'Kavram ID',
  'Türkçe Karşılık', 'İngilizce Karşılık',
  'KBD (Kabardey)', 'ADY (Adıge)',
  'Çapraz Seviye Tekrarı', 'Bağlı Lexeme Sayısı',
  'TR Kaynağı', 'EN Kaynağı', 'KBD Kaynağı', 'ADY Kaynağı',
];

const list = (v: string[]) => v.join(' | ');

/** CSV/XLSX formül enjeksiyonu: = + - @ ve sekme/CR öneklerini nötrleştir. */
function guardCell(v: string): string {
  return /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
}

/** CSV ve XLSX TEK kaynaktan beslenir → kabul #9 yapısal garanti. */
export function toMatrix(rows: CefrInventoryRow[]): string[][] {
  return rows.map((r) => [
    guardCell(r.level), guardCell(r.section), guardCell(r.taxonomyStatus), guardCell(r.conceptId),
    guardCell(r.tr), guardCell(r.en),
    guardCell(list(r.kbd)), guardCell(list(r.ady)),
    r.isCrossLevelRepeat ? 'Evet' : 'Hayır',
    String(r.lexemeCount),
    r.trSource ?? '-', r.enSource ?? '-', r.kbdSource ?? '-', r.adySource ?? '-',
  ]);
}

const quote = (v: string) => `"${guardCell(v).replace(/"/g, '""')}"`;

/** Karar #6: UTF-8 BOM + CRLF. */
export function buildCsv(rows: CefrInventoryRow[]): string {
  const body = [CEFR_EXPORT_HEADERS, ...toMatrix(rows)]
    .map((line) => line.map(quote).join(','))
    .join('\r\n');
  return `\uFEFF${body}\r\n`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Karar #4: exceljs YALNIZCA export anında dinamik import edilir.
 * Build 'fs/stream' hatası verirse → 'exceljs/dist/exceljs.min.js' (tek satır dikiş).
 */
export async function exportXlsx(rows: CefrInventoryRow[], filename: string): Promise<void> {
  const mod = await import('exceljs');
  const ExcelJS: any = (mod as any).default ?? mod;

  const wb = new ExcelJS.Workbook();
  wb.creator = 'Cerkesce Admin';
  wb.created = new Date();

  const ws = wb.addWorksheet('CEFR Envanteri');
  ws.views = [{ state: 'frozen', ySplit: 1 }];
  ws.columns = CEFR_EXPORT_HEADERS.map((header, i) => ({
    header, key: `c${i}`, width: i < 4 ? 22 : 26,
  }));
  ws.getRow(1).font = { bold: true };

  for (const cells of toMatrix(rows)) ws.addRow(cells);

  const buffer = await wb.xlsx.writeBuffer();
  downloadBlob(
    new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
    filename,
  );
}
