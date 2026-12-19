import { BandBullets } from '../../components/charts/band-bullets/band-bullets';
import type { BandBullet } from '../../components/charts/band-bullets/band-bullets';
import { ChartLegend } from '../../components/charts/chart-legend/chart-legend';
import type { ChartLegendItem } from '../../components/charts/chart-legend/chart-legend';
import { chartPercent } from '../../components/charts/chart-scale';
import type { ChartStatus } from '../../components/charts/chart-scale';
import { CumulativeLine } from '../../components/charts/cumulative-line/cumulative-line';
import { DivergingBars } from '../../components/charts/diverging-bars/diverging-bars';
import { MirrorBars } from '../../components/charts/mirror-bars/mirror-bars';
import { PeriodBars } from '../../components/charts/period-bars/period-bars';
import { RankBars } from '../../components/charts/rank-bars/rank-bars';
import { TrendTiles } from '../../components/charts/trend-tiles/trend-tiles';
import type { TrendTile } from '../../components/charts/trend-tiles/trend-tiles';
import { formatNumber } from '../../format/numbers';
import type { ChatLabels } from '../labels';
import type { ChatChartBand, ChatChartData, ChatChartGroup, ChatChartPoint } from '../types';

/** The band a `band` chart reads when the answer names none: the usual 90 % to 110 % of an agreement. */
const USUAL_BAND: ChatChartBand = { floor: 90, ceiling: 110 };

/** The kinds Guadua draws itself, without recharts. */
export type DrawnKind = Exclude<ChatChartData['kind'], 'bar' | 'line' | 'breakdown'>;

/** Whether a chart is one Guadua draws itself. */
export function isDrawn(chart: ChatChartData): chart is ChatChartData & { kind: DrawnKind } {
  return chart.kind !== 'bar' && chart.kind !== 'line' && chart.kind !== 'breakdown';
}

/** A line's state against its band, from its percentage of what was expected. */
function statusOf(percent: number, band: ChatChartBand): Exclude<ChartStatus, 'small'> {
  if (percent < band.floor) {
    return 'under';
  }
  if (band.ceiling !== null && percent > band.ceiling) {
    return 'over';
  }
  return 'within';
}

/** A tile's change from its first figure to its last, written large: «×2,1» when it doubled or more, else «+12 %». */
function changeOf(first: number | undefined, last: number | undefined, locale: string): string {
  if (first === undefined || last === undefined || first === 0) {
    return '—';
  }
  const ratio = last / first;
  if (ratio >= 2) {
    return `×${formatNumber(ratio, { decimals: 1, locale })}`;
  }
  const percent = Math.round((ratio - 1) * 100);
  if (percent === 0) {
    return '0 %';
  }
  const sign = percent > 0 ? '+' : '−';
  return `${sign}${formatNumber(Math.abs(percent), { decimals: 0, locale })} %`;
}

/** One subject of a `tiles` chart as a tile: its change, the periods it spans and a bar per period. */
function tileOf(group: ChatChartGroup, place: number, unit: string, locale: string): TrendTile {
  const [first] = group.points;
  const last = group.points.at(-1);
  const written = (value: number) => `${formatNumber(value, { decimals: 2, locale })}${unit}`;
  return {
    key: `${place}:${group.title}`,
    title: group.title,
    detail: group.detail,
    change: changeOf(first?.value, last?.value, locale),
    span: first && last ? `${first.label} → ${last.label}` : '',
    periods: group.points.map((point, index) => ({
      key: `${index}:${point.label}`,
      value: point.value,
      description: `${group.title} · ${point.label}: ${written(point.value)}`,
    })),
    footnote: last ? `${last.label}: ${written(last.value)}` : undefined,
  };
}

/**
 * The shapes a comparison draws and their words: the figures, what they are compared with, the agreed band with its
 * range and the periods still to come. A chart that draws none of them has no legend.
 */
function legendOf(chart: ChatChartData, words: ChatLabels): ChartLegendItem[] {
  const items: ChartLegendItem[] = [];
  const comparing = chart.points.some((point) => point.versus !== undefined);
  if (chart.kind === 'periods') {
    items.push({ mark: 'bar', label: chart.names?.value ?? words.reportValue });
    if (comparing) {
      items.push({ mark: 'rule', label: chart.names?.versus ?? words.reportVersus });
    }
  }
  if (chart.kind === 'cumulative') {
    items.push({ mark: 'line', label: chart.names?.value ?? words.reportValue });
    if (comparing) {
      items.push({ mark: 'dashed', label: chart.names?.versus ?? words.reportVersus });
    }
  }
  const band = chart.kind === 'band' ? (chart.band ?? USUAL_BAND) : chart.band;
  if (band && (chart.kind === 'band' || comparing)) {
    items.push({ mark: 'band', label: words.chartBand(band.floor, band.ceiling) });
  }
  if (chart.kind === 'periods' && chart.points.some((point) => point.projected === true)) {
    items.push({ mark: 'hatch', label: words.chartProjected });
  }
  items.push(...standingItems(chart, band, words));
  return items;
}

/** A realized period's standing against its band, as PeriodBars marks it; a projected one is not judged. */
function periodStandingOf(point: ChatChartPoint, band: ChatChartBand): 'under' | 'over' | null {
  if (point.versus === undefined || point.projected === true || point.value <= 0) {
    return null;
  }
  if (point.value < (point.versus * band.floor) / 100) {
    return 'under';
  }
  if (band.ceiling !== null && point.value > (point.versus * band.ceiling) / 100) {
    return 'over';
  }
  return null;
}

/** A month outside its band carries a dot of its standing (PeriodBars' `statusWords`): each one drawn is named. */
function standingItems(
  chart: ChatChartData,
  band: ChatChartBand | undefined,
  words: ChatLabels
): ChartLegendItem[] {
  if (chart.kind !== 'periods' || !band) {
    return [];
  }
  const drawn = new Set(chart.points.map((point) => periodStandingOf(point, band)));
  const items: ChartLegendItem[] = [];
  if (drawn.has('under')) {
    items.push({ mark: 'dot', status: 'under', label: words.bandUnder });
  }
  if (drawn.has('over')) {
    items.push({ mark: 'dot', status: 'over', label: words.bandOver });
  }
  return items;
}

/** The keys of a chart's points: a chart's points never change order, and two may share a label. */
function keyOf(point: ChatChartPoint, index: number): string {
  return `${index}:${point.label}`;
}

/**
 * The plot of a drawn chart, without recharts: a ranking, periods or a running total against what was expected,
 * lines against an agreed band, differences from a reference, two mirrored series, or a small multiple per subject.
 * Every figure is written in the chat's locale and every mark keeps its words for the keyboard and a screen reader.
 */
function DrawnPlot({
  chart,
  locale,
  words,
}: {
  chart: ChatChartData & { kind: DrawnKind };
  locale: string;
  words: ChatLabels;
}) {
  const unit = chart.unit?.trim() ? ` ${chart.unit.trim()}` : '';
  const format = (value: number) => formatNumber(value, { decimals: 2, locale });
  const written = (value: number) => `${format(value)}${unit}`;
  const { points, title } = chart;

  if (chart.kind === 'rank') {
    return (
      <RankBars
        label={title}
        rows={points.map((point, index) => ({
          key: keyOf(point, index),
          label: point.label,
          value: point.value,
          // A number carries its unit: «64 %», not «64» under a caption that says «%».
          valueText: written(point.value),
          tip: `${point.label}: ${written(point.value)}`,
        }))}
      />
    );
  }
  if (chart.kind === 'periods') {
    return (
      <PeriodBars
        label={title}
        band={chart.band}
        format={format}
        statusWords={{ under: words.bandUnder, over: words.bandOver }}
        points={points.map((point, index) => ({
          key: keyOf(point, index),
          label: point.label,
          value: point.value,
          expected: point.versus ?? null,
          projected: point.projected === true,
          description:
            point.versus === undefined
              ? `${point.label}: ${written(point.value)}`
              : `${point.label}: ${written(point.value)} · ${chart.names?.versus ?? words.reportVersus} ${written(point.versus)}`,
        }))}
      />
    );
  }
  if (chart.kind === 'cumulative') {
    const { band } = chart;
    return (
      <CumulativeLine
        label={title}
        format={format}
        points={points.map((point, index) => {
          const target = point.versus ?? null;
          const floor = band && target !== null ? (target * band.floor) / 100 : null;
          const top = band ? band.ceiling : null;
          const ceiling = top !== null && target !== null ? (target * top) / 100 : null;
          return {
            key: keyOf(point, index),
            label: point.label,
            value: point.value,
            target,
            floor,
            ceiling,
            description:
              target === null
                ? `${point.label}: ${written(point.value)}`
                : `${point.label}: ${written(point.value)} · ${chart.names?.versus ?? words.reportVersus} ${written(target)}`,
          };
        })}
      />
    );
  }
  if (chart.kind === 'band') {
    const band = chart.band ?? USUAL_BAND;
    const said: Record<Exclude<ChartStatus, 'small'>, string> = {
      within: words.bandWithin,
      under: words.bandUnder,
      over: words.bandOver,
    };
    const rows: BandBullet[] = points.map((point, index) => {
      const status = statusOf(point.value, band);
      return {
        key: keyOf(point, index),
        label: point.label,
        percent: point.value,
        status,
        statusText: said[status],
        tip: `${point.label}: ${chartPercent(point.value, locale)} · ${said[status]}`,
      };
    });
    return (
      <BandBullets
        label={title}
        rows={rows}
        floor={band.floor}
        ceiling={band.ceiling}
        percentText={(percent) => chartPercent(percent, locale)}
      />
    );
  }
  if (chart.kind === 'diverging') {
    return (
      <DivergingBars
        label={title}
        labels={{ less: words.divergingLess, more: words.divergingMore }}
        rows={points.map((point, index) => ({
          key: keyOf(point, index),
          label: point.label,
          value: point.value,
          emphasis: point.highlight === true,
          description: `${point.label}: ${point.value > 0 ? '+' : ''}${written(point.value)}`,
        }))}
      />
    );
  }
  if (chart.kind === 'mirror') {
    return (
      <MirrorBars
        label={title}
        format={format}
        names={{
          left: chart.names?.value ?? words.reportValue,
          right: chart.names?.versus ?? words.reportVersus,
        }}
        rows={points.map((point, index) => ({
          key: keyOf(point, index),
          label: point.label,
          left: point.value,
          right: point.versus ?? 0,
        }))}
      />
    );
  }
  return (
    <TrendTiles
      label={title}
      tiles={(chart.groups ?? []).map((group, place) => tileOf(group, place, unit, locale))}
    />
  );
}

/**
 * A chart of an answer drawn by Guadua's own charts, with the legend of its shapes over it when it compares against
 * what was expected or agreed.
 */
export function DrawnChart({
  chart,
  locale,
  words,
}: {
  chart: ChatChartData & { kind: DrawnKind };
  locale: string;
  words: ChatLabels;
}) {
  const legend = legendOf(chart, words);
  if (legend.length === 0) {
    return <DrawnPlot chart={chart} locale={locale} words={words} />;
  }
  return (
    <div className="grid min-w-0 gap-3">
      <ChartLegend items={legend} label={words.chartLegend} />
      <DrawnPlot chart={chart} locale={locale} words={words} />
    </div>
  );
}
