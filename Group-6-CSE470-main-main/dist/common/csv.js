export function parseCsvLine(line) {
    const out = [];
    let field = '';
    let quoted = false;
    for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (quoted) {
            if (ch === '"' && line[i + 1] === '"') {
                field += '"';
                i += 1;
            }
            else if (ch === '"')
                quoted = false;
            else
                field += ch;
        }
        else if (ch === '"')
            quoted = true;
        else if (ch === ',') {
            out.push(field);
            field = '';
        }
        else
            field += ch;
    }
    out.push(field);
    return out.map((f) => f.trim());
}
export function parseCsv(text) {
    const lines = text.replace(/^﻿/, '').split(/\r?\n/);
    const headerIndex = lines.findIndex((l) => l.trim() !== '');
    if (headerIndex === -1)
        return { headers: [], rows: [] };
    const headers = parseCsvLine(lines[headerIndex]).map((h) => h.toLowerCase());
    const rows = [];
    for (let i = headerIndex + 1; i < lines.length; i += 1) {
        if (lines[i].trim() === '')
            continue;
        const cells = parseCsvLine(lines[i]);
        const values = {};
        headers.forEach((h, index) => (values[h] = cells[index] ?? ''));
        rows.push({ line: i + 1, values });
    }
    return { headers, rows };
}
export function csvCell(value) {
    const text = value === null || value === undefined ? '' : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
export function toCsv(headers, rows) {
    return [headers.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\n');
}
//# sourceMappingURL=csv.js.map