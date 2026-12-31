/** What a cell holds; nothing leaves it empty. */
type Cell = string | number | undefined;

/**
 * What a spreadsheet runs as a formula. An answer repeats what patients and pages wrote, so its words are only ever
 * read: a sign before a figure or a telephone starts none.
 */
const FORMULA = /^(?:[=@]|[+-](?![\d\s().,%-]*$))/u;

/** A cell as text, with plain spaces: an apostrophe before what would run, as a spreadsheet writes a text itself. */
function asText(cell: Cell): string {
  const text = String(cell ?? '')
    .replaceAll('\u00A0', ' ')
    .trim();
  return FORMULA.test(text) ? `'${text}` : text;
}

function csvField(cell: Cell): string {
  const text = asText(cell);
  return /[",\n\r]/u.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/**
 * Rows as a CSV file. Figures keep a dot for decimals, as every spreadsheet reads them; the byte-order mark makes Excel
 * read the accents.
 */
export function csvFile(rows: readonly (readonly Cell[])[]): Blob {
  const lines = rows.map((row) => row.map(csvField).join(','));
  return new Blob([`﻿${lines.join('\r\n')}\r\n`], { type: 'text/csv;charset=utf-8' });
}

/** Rows as a spreadsheet takes them when pasted: a cell for each. */
export function pastedCells(rows: readonly (readonly Cell[])[]): string {
  return rows.map((row) => row.map((cell) => asText(cell).replaceAll(/\s+/gu, ' ')).join('\t')).join('\n');
}
