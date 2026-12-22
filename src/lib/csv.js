function escapeCell(value) {
  const text = value == null ? '' : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * Builds a CSV (opens directly in Excel) from report tables:
 * [{ title, columns: [{ key, label }], rows, total }]
 */
export function tablesToCsv(tables) {
  const lines = [];
  tables.forEach((table, index) => {
    if (index > 0) lines.push('');
    if (table.title) lines.push(escapeCell(table.title));
    lines.push(table.columns.map((c) => escapeCell(c.label)).join(','));
    const rows = table.total ? [...table.rows, table.total] : table.rows;
    rows.forEach((row) => {
      lines.push(table.columns.map((c) => escapeCell(row[c.key])).join(','));
    });
  });
  // BOM so Excel reads ₹ and other UTF-8 characters correctly.
  return `﻿${lines.join('\r\n')}`;
}

export function downloadFile(filename, content, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
