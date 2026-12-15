import type { ChatChartData, ChatChartPoint } from '../types';

/** One row of a chart's table: its label, its figure and, when it compares, the other figure and the gap. */
export interface ReportRow {
  label: string;
  value: number;
  versus: number | undefined;
  /** `value - versus`, when the row compares. */
  difference: number | undefined;
  /** The gap as a share of `versus`; undefined when there is nothing to divide by. */
  change: number | undefined;
  /** The row's share of the whole, for a breakdown. */
  share: number | undefined;
  /** A period still to come: listed, but out of the total. */
  projected: boolean;
}

/** Kinds whose figures never add up: a reading through time, a running total, percentages and differences. */
const NEVER_SUMS: ReadonlySet<ChatChartData['kind']> = new Set([
  'line',
  'cumulative',
  'band',
  'diverging',
  'tiles',
]);

/** Whether a chart's figures add up to a meaningful whole: counts do, a percentage or a reading never does. */
export function sumsUp(chart: ChatChartData): boolean {
  if (NEVER_SUMS.has(chart.kind)) {
    return false;
  }
  return chart.unit?.trim() !== '%';
}

/**
 * The points a chart's table lists. A `tiles` chart lists a row per subject: its last figure against its first, so
 * the gap and the change say how far each one moved.
 */
export function tablePoints(chart: ChatChartData): ChatChartPoint[] {
  if (chart.kind !== 'tiles') {
    return [...chart.points];
  }
  return (chart.groups ?? []).flatMap((group) => {
    const [first] = group.points;
    const last = group.points.at(-1);
    if (first === undefined || last === undefined) {
      return [];
    }
    return [{ label: group.title, value: last.value, versus: first.value }];
  });
}

/** Whether any point of the chart carries a figure to compare with. */
export function compares(chart: ChatChartData): boolean {
  return tablePoints(chart).some((point) => point.versus !== undefined);
}

/** The rows of a chart's table, in the chart's order. */
export function reportRows(chart: ChatChartData): ReportRow[] {
  const points = tablePoints(chart);
  const whole = sumsUp(chart) ? points.reduce((sum, point) => sum + point.value, 0) : 0;
  return points.map((point) => {
    const { versus } = point;
    const difference = versus === undefined ? undefined : point.value - versus;
    const change =
      versus === undefined || versus === 0 ? undefined : (point.value - versus) / Math.abs(versus);
    const share = chart.kind === 'breakdown' && whole > 0 ? point.value / whole : undefined;
    return {
      label: point.label,
      value: point.value,
      versus,
      difference,
      change,
      share,
      projected: point.projected === true,
    };
  });
}

/** The sum of the chart's figures and of what they compare with; only asked of a chart that `sumsUp`. */
export function reportTotal(chart: ChatChartData): { value: number; versus: number | undefined } {
  // A period still to come is a projection, not a figure: the total adds what happened.
  const counted = chart.points.filter((point) => point.projected !== true);
  const value = counted.reduce((sum, point) => sum + point.value, 0);
  if (!compares(chart)) {
    return { value, versus: undefined };
  }
  const versus = counted.reduce((sum, point) => sum + (point.versus ?? 0), 0);
  return { value, versus };
}

/** A field of a CSV line, quoted when it holds a separator, a quote or a line break. */
function csvField(value: string | number | undefined): string {
  if (value === undefined) {
    return '';
  }
  const text = String(value);
  if (!/[",\n\r]/u.test(text)) {
    return text;
  }
  return `"${text.replaceAll('"', '""')}"`;
}

/**
 * Every chart of an answer as one tidy CSV: a line per point with the chart it belongs to, so a spreadsheet filters
 * it. Figures keep a dot for decimals, as every spreadsheet reads them; the byte-order mark makes Excel read the
 * accents.
 */
export function reportCsv(
  charts: readonly ChatChartData[],
  header: { chart: string; label: string; value: string; versus: string }
): string {
  const lines = [[header.chart, header.label, header.value, header.versus].map(csvField).join(',')];
  for (const chart of charts) {
    for (const point of chart.points) {
      lines.push([chart.title, point.label, point.value, point.versus].map(csvField).join(','));
    }
    // A small multiple's figures are its subjects', each line named by its subject and its period.
    for (const group of chart.groups ?? []) {
      for (const point of group.points) {
        lines.push(
          [chart.title, `${group.title} · ${point.label}`, point.value, undefined].map(csvField).join(',')
        );
      }
    }
  }
  return `﻿${lines.join('\r\n')}\r\n`;
}

/** A file name from a title: lower case, no accents, words joined by hyphens. */
export function fileNameOf(title: string, fallback: string): string {
  const name = title
    .normalize('NFD')
    .replaceAll(/[̀-ͯ]/gu, '')
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, '-')
    .replaceAll(/^-+|-+$/gu, '')
    .slice(0, 60);
  return name || fallback;
}

/** Saves text as a file the browser downloads. */
export function saveText(text: string, fileName: string, type: string) {
  const blob = new Blob([text], { type });
  const address = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = address;
  link.download = fileName;
  link.click();
  // The click has handed the file to the browser; the address is no longer needed.
  setTimeout(() => {
    URL.revokeObjectURL(address);
  }, 0);
}
