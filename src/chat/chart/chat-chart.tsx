import { lazy, Suspense } from 'react';

import { BreakdownList } from '../../blocks/breakdown-list/breakdown-list';
import { Skeleton } from '../../components/skeleton/skeleton';
import { useChatSettings } from '../chat-context';
import type { ChatChartData } from '../types';
import { DrawnChart, isDrawn } from './drawn-chart';

const ChartPlot = lazy(async () => await import('./chart-figure'));

/** The height of a plot, which its placeholder holds while recharts loads so the answer never jumps. */
const PLOT_HEIGHT = 224;
/** The height of a plot in a report. */
const TALL_PLOT_HEIGHT = 320;

/**
 * A chart an answer draws from numbers it was given: bars for labels, or a line through time, the latest point in ink
 * and the rest quieter, with the value under the pointer named in Guadua's tip. A line that compares draws what it is
 * compared with as a second, quieter line, each with its name at its end. A `breakdown` is a row for each label with
 * its figure and a bar, for names too long to stand under a bar. The kinds that compare against what was expected or
 * agreed (`rank`, `periods`, `cumulative`, `band`, `diverging`, `mirror`, `tiles`) are Guadua's drawn charts and need
 * no recharts. recharts loads with the first bar or line, never with the chat: a product that draws one installs
 * `recharts` (an optional peer).
 *
 * @example
 * <ChatChart chart={{ kind: 'line', title: 'Presión sistólica', unit: 'mmHg', points }} />
 */
export function ChatChart({
  chart,
  tall = false,
  bare = false,
}: {
  /** What to draw. */
  chart: ChatChartData;
  /** A taller plot, for a report with a page's room. Default false. */
  tall?: boolean;
  /** Without its caption, where a heading above already names it. Default false. */
  bare?: boolean;
}) {
  const { labels, locale } = useChatSettings();
  const unit = chart.unit?.trim();
  if (isDrawn(chart)) {
    return (
      <figure className="min-w-0" data-chart-tone={chart.tone}>
        <figcaption className={bare ? 'sr-only' : 'text-ink mb-3 text-[14px] font-medium'}>
          {chart.title}
          {/* A ranking writes its unit beside each value, so its caption does not repeat it. */}
          {unit && chart.kind !== 'rank' && <span className="text-muted font-normal"> · {unit}</span>}
        </figcaption>
        <DrawnChart chart={chart} locale={locale} words={labels} />
      </figure>
    );
  }
  if (chart.kind === 'breakdown') {
    return (
      <figure className="min-w-0" data-chart-tone={chart.tone}>
        <figcaption className={bare ? 'sr-only' : 'text-ink mb-2 text-[14px] font-medium'}>
          {chart.title}
          {/* A row has no pointer to ask its unit, so the caption says it. */}
          {unit && <span className="text-muted font-normal"> · {unit}</span>}
        </figcaption>
        <BreakdownList
          label={chart.title}
          locale={locale}
          decimals={2}
          labels={{ empty: labels.emptyChart, noValue: labels.emptyChart }}
          items={chart.points.map((point, row) => ({
            id: `${row}`,
            label: point.label,
            value: point.value,
          }))}
        />
      </figure>
    );
  }
  return (
    <figure className="min-w-0" data-chart-tone={chart.tone}>
      <figcaption className={bare ? 'sr-only' : 'text-ink mb-3 text-[14px] font-medium'}>
        {chart.title}
      </figcaption>
      <Suspense
        fallback={
          <div role="status" aria-label={labels.loadingChart}>
            <Skeleton height={tall ? TALL_PLOT_HEIGHT : PLOT_HEIGHT} className="block rounded-lg" />
          </div>
        }
      >
        <ChartPlot chart={chart} locale={locale} tall={tall} />
      </Suspense>
    </figure>
  );
}

/**
 * The charts of one answer. One stands across the answer. Several stand two abreast where the answer is wide enough
 * to read two, each a small picture of one question, and one under another where it is not: on a phone and in a
 * drawer.
 *
 * @example
 * <ChatCharts charts={[byDay, byOutcome, bySite]} />
 */
export function ChatCharts({
  charts,
}: {
  /** What to draw, in the order the answer gave them. */
  charts: readonly ChatChartData[];
}) {
  const [only] = charts;
  if (only === undefined) {
    return null;
  }
  if (charts.length === 1) {
    return <ChatChart chart={only} />;
  }
  return (
    <div className="@container min-w-0">
      <div className="grid gap-x-8 gap-y-7 @2xl:grid-cols-2 @2xl:[&>:last-child:nth-child(odd)]:col-span-2">
        {charts.map((chart, place) => (
          // An answer's charts never change order, and two may share a title.
          <ChatChart key={`${place}:${chart.title}`} chart={chart} />
        ))}
      </div>
    </div>
  );
}
