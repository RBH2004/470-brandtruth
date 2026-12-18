/**
 * Tiny CSV reader for brand uploads (B2 price feeds, B6 order history).
 * Handles quoted fields ("a, b"), escaped quotes ("") and CRLF line ends.
 * Header names are lower-cased and trimmed so "SKU" and " sku " both work.
 */
export interface ParsedCsv {
  headers: string[];
  /** One object per data row, keyed by header. `line` is the 1-based line number in the file. */
  rows: Array<{ line: number; values: Record<string, string> }>;
}

export function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      out.push(field);
      field = '';
    } else field += ch;
  }
  out.push(field);
  return out.map((f) => f.trim());
}

export function parseCsv(text: string): ParsedCsv {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/);
  const headerIndex = lines.findIndex((l) => l.trim() !== '');
  if (headerIndex === -1) return { headers: [], rows: [] };
  const headers = parseCsvLine(lines[headerIndex]).map((h) => h.toLowerCase());
  const rows: ParsedCsv['rows'] = [];
  for (let i = headerIndex + 1; i < lines.length; i += 1) {
    if (lines[i].trim() === '') continue;
    const cells = parseCsvLine(lines[i]);
    const values: Record<string, string> = {};
    headers.forEach((h, index) => (values[h] = cells[index] ?? ''));
    rows.push({ line: i + 1, values });
  }
  return { headers, rows };
}

/** Quotes a value for CSV export when it contains a comma, quote or line break. */
export function csvCell(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(headers: string[], rows: unknown[][]): string {
  return [headers.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\n');
}
