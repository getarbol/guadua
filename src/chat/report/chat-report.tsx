import { Dialog, DialogClose, DialogContent, DialogTitle } from '@ui-sdk/react/dialog';
import { useRef, useState } from 'react';

import { Icon } from '../../components/icon/icon';
import { button, iconButton } from '../../components/recipes';
import { formatNumber } from '../../format/numbers';
import { ChatChart, ChatCharts } from '../chart/chat-chart';
import { useChatSettings } from '../chat-context';
import type { ChatLabels } from '../labels';
import { saveFile } from '../save-file';
import type { ChatChartData } from '../types';
import { compares, fileNameOf, reportCsv, reportRows, reportTotal, sumsUp } from './report-data';

/** A figure with its sign, so a gap reads as one: «+12», «−3». Never coloured: a rise is not good by itself. */
function signed(value: number, locale: string): string {
  const written = value.toLocaleString(locale, { maximumFractionDigits: 2, signDisplay: 'exceptZero' });
  return written.replace('-', '\u2212');
}

/** A share as a percentage in the locale: «8 %», «+8 %». */
function percent(value: number, locale: string, sign = false): string {
  const written = value.toLocaleString(locale, {
    style: 'percent',
    maximumFractionDigits: 1,
    signDisplay: sign ? 'exceptZero' : 'auto',
  });
  // The typographic minus, as wide as the plus, so a column of changes lines up.
  return written.replace('-', '\u2212');
}

/** Saves the charts' figures as one CSV named after the report. */
function saveCsv(charts: readonly ChatChartData[], title: string, words: ChatLabels) {
  const text = reportCsv(charts, {
    chart: words.reportChart,
    label: words.reportLabel,
    value: words.reportValue,
    versus: words.reportVersus,
  });
  saveFile(new Blob([text], { type: 'text/csv;charset=utf-8' }), `${fileNameOf(title, 'informe')}.csv`);
}

/**
 * Gives the copy's ids names of their own. A plot clips its lines with an id it points to (`url(#…)`), and the first
 * element with that id is the hidden original's: a copy that kept the names would print its plots empty.
 */
function renameIds(copy: HTMLElement) {
  const named = copy.querySelectorAll('[id]');
  const renamed = new Map<string, string>();
  for (const element of named) {
    const name = `${element.id}-print`;
    renamed.set(element.id, name);
    element.id = name;
  }
  for (const element of copy.querySelectorAll('*')) {
    for (const attribute of element.attributes) {
      const pointed = /^url\(#(.+)\)$/u.exec(attribute.value)?.[1];
      const name = pointed === undefined ? undefined : renamed.get(pointed);
      if (name !== undefined) {
        attribute.value = `url(#${name})`;
      }
    }
  }
}

/**
 * Lets the copy's plots narrow to the paper: each was measured for the screen, in pixels, and keeps its drawing
 * (its `viewBox`) when told to take the page's width and the height that goes with it.
 */
function fitPlots(copy: HTMLElement) {
  for (const plot of copy.querySelectorAll<SVGSVGElement>('svg.recharts-surface')) {
    plot.setAttribute('width', '100%');
    plot.removeAttribute('height');
    plot.style.height = 'auto';
    let frame = plot.parentElement;
    // The plot's frames, up to the figure, held its screen size: they take the plot's instead.
    while (frame && frame.tagName !== 'FIGURE') {
      frame.style.width = '100%';
      frame.style.height = 'auto';
      frame = frame.parentElement;
    }
  }
}

/**
 * Prints the report alone. The dialog is drawn inside the page, so a copy of the report goes to the end of the
 * body, where the print sheet keeps it and leaves everything else off the paper; it leaves once printed.
 */
function printReport(report: HTMLElement | null) {
  if (!report) {
    return;
  }
  const copy = report.cloneNode(true);
  if (!(copy instanceof HTMLElement)) {
    return;
  }
  copy.classList.add('ui-report-print');
  // The copy leaves the page's tree, so it carries the tone its charts took from the container they were in.
  const holder = report.closest<HTMLElement>('[data-chart-tone]');
  const tone = holder?.dataset.chartTone;
  if (tone && copy.dataset.chartTone === undefined) {
    copy.dataset.chartTone = tone;
  }
  renameIds(copy);
  fitPlots(copy);
  // In a guest the look reaches only what is inside one, so the copy goes in one of its own.
  const sheet = report.closest('[data-guadua-guest]') ? document.createElement('div') : copy;
  if (sheet !== copy) {
    sheet.dataset.guaduaGuest = '';
    sheet.append(copy);
  }
  document.body.append(sheet);
  const printed = () => {
    sheet.remove();
    window.removeEventListener('afterprint', printed);
  };
  window.addEventListener('afterprint', printed);
  window.print();
}

/**
 * An answer's charts with a way to open them as a report: the charts as the answer draws them and, under them, the
 * button that opens the report and the one that saves their figures as a CSV.
 *
 * @example
 * <ChatChartsReport charts={turn.charts} />
 */
export function ChatChartsReport({
  charts,
  title,
  labels,
}: {
  /** What to draw, in the order the answer gave them. */
  charts: readonly ChatChartData[];
  /** The report's title; by default the chart's own when there is one, `labels.report` when there are several. */
  title?: string | undefined;
  labels?: Partial<ChatLabels> | undefined;
}) {
  const { labels: words } = useChatSettings(labels);
  const [open, setOpen] = useState(false);
  const [first] = charts;
  if (first === undefined) {
    return null;
  }
  const named = title ?? (charts.length === 1 ? first.title : words.report);
  return (
    <div className="min-w-0">
      <ChatCharts charts={charts} />
      <div className="text-muted -ms-2 mt-3 flex items-center gap-1">
        <button
          type="button"
          className={button({ tone: 'ghost', size: 'xs' })}
          onClick={() => {
            setOpen(true);
          }}
        >
          <Icon name="maximize-2" />
          {words.openReport}
        </button>
        <button
          type="button"
          className={button({ tone: 'ghost', size: 'xs' })}
          onClick={() => {
            saveCsv(charts, named, words);
          }}
        >
          <Icon name="download" />
          {words.reportCsv}
        </button>
      </div>
      <ChatReport open={open} onOpenChange={setOpen} title={named} charts={charts} labels={labels} />
    </div>
  );
}

/**
 * An answer's charts as a report of their own, over the whole screen like an artifact: each chart larger, with the
 * figure that sums it up and a table of every point, compared with what it is compared with (the gap and the change,
 * never coloured). The report saves its figures as a CSV and prints, or saves as a PDF, as it is shown: the print
 * leaves out everything but the report.
 *
 * @example
 * <ChatReport open={open} onOpenChange={setOpen} title="Llamadas de la semana" charts={turn.charts} />
 */
export function ChatReport({
  open,
  onOpenChange,
  title,
  charts,
  labels,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What the report is about, at its head and in its files' names. */
  title: string;
  charts: readonly ChatChartData[];
  labels?: Partial<ChatLabels> | undefined;
}) {
  const { labels: words } = useChatSettings(labels);
  const page = useRef<HTMLElement>(null);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="ui-report bg-paper ease-brand fixed inset-0 z-50 flex flex-col transition-[opacity,translate] duration-250 outline-none data-ending-style:translate-y-2 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:translate-y-2 data-starting-style:opacity-0">
        <header className="ui-report__bar flex h-14 shrink-0 items-center gap-1 bg-white px-2 shadow-[inset_0_-1px_0_var(--color-hairline)] sm:px-5">
          <DialogClose aria-label={words.close} className={iconButton}>
            <Icon name="x" size={18} />
          </DialogClose>
          <DialogTitle className="text-ink min-w-0 flex-1 truncate ps-1 text-[15px] font-medium">
            {title}
          </DialogTitle>
          <button
            type="button"
            className={button({ tone: 'ghost', size: 'sm' })}
            onClick={() => {
              saveCsv(charts, title, words);
            }}
          >
            <Icon name="download" />
            {words.reportCsv}
          </button>
          <button
            type="button"
            className={button({ tone: 'line', size: 'sm' })}
            onClick={() => {
              printReport(page.current);
            }}
          >
            <Icon name="file-text" />
            {words.reportPdf}
          </button>
        </header>
        <div className="ui-report__scroll min-h-0 flex-1 overflow-y-auto">
          <article
            ref={page}
            className="ui-report__page mx-auto w-full max-w-[960px] px-3 py-5 sm:px-8 sm:py-10"
          >
            <h1 className="ui-report__title text-ink hidden text-[22px] font-medium">{title}</h1>
            <div className="flex flex-col gap-4 sm:gap-6">
              {charts.map((chart, place) => (
                // A report's charts never change order, and two may share a title.
                <ReportSection key={`${place}:${chart.title}`} chart={chart} words={words} />
              ))}
            </div>
          </article>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** One chart of the report: its title and unit, the figure that sums it up, the chart and its table. */
function ReportSection({ chart, words }: { chart: ChatChartData; words: ChatLabels }) {
  const unit = chart.unit?.trim();
  return (
    <section className="ui-report__section border-hairline rounded-2xl border bg-white px-4 py-5 sm:px-7 sm:py-7">
      <header className="mb-6 space-y-3">
        <h2 className="text-ink min-w-0 text-[18px] font-medium">
          {chart.title}
          {unit && <span className="text-muted text-[14px] font-normal"> · {unit}</span>}
        </h2>
        <Headline chart={chart} words={words} />
      </header>
      <ChatChart chart={chart} tall bare />
      <ReportTable chart={chart} words={words} />
    </section>
  );
}

/** The figure that sums a chart up: the total of what adds up, the latest point of a line; with its comparison. */
function Headline({ chart, words }: { chart: ChatChartData; words: ChatLabels }) {
  const { locale } = useChatSettings();
  const against = chart.names?.versus;
  if (sumsUp(chart)) {
    const total = reportTotal(chart);
    return (
      <Figure
        name={words.reportTotal}
        value={formatNumber(total.value, { decimals: 2, locale })}
        change={total.versus ? (total.value - total.versus) / Math.abs(total.versus) : undefined}
        against={against}
        words={words}
      />
    );
  }
  const last = chart.points.at(-1);
  if (last === undefined) {
    return null;
  }
  const change = last.versus ? (last.value - last.versus) / Math.abs(last.versus) : undefined;
  return (
    <Figure
      name={`${words.reportLatest} · ${last.label}`}
      value={formatNumber(last.value, { decimals: 2, locale })}
      change={change}
      against={against}
      words={words}
    />
  );
}

/** A large figure with its name above and, when it compares, its change beside it in words. */
function Figure({
  name,
  value,
  change,
  against,
  words,
}: {
  name: string;
  value: string;
  change: number | undefined;
  against: string | undefined;
  words: ChatLabels;
}) {
  const { locale } = useChatSettings();
  return (
    <div>
      <p className="text-muted text-[13px]">{name}</p>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-ink text-[28px] leading-none font-medium">{value}</span>
        {change !== undefined && (
          <span className="text-ink-2 text-[14px]">
            {percent(change, locale, true)}
            {against && <span className="text-muted"> {words.reportAgainst(against)}</span>}
          </span>
        )}
      </p>
    </div>
  );
}

/** Every point of a chart in a table: label, figure and, when it compares, the other figure, the gap and the change. */
function ReportTable({ chart, words }: { chart: ChatChartData; words: ChatLabels }) {
  const { locale } = useChatSettings();
  const rows = reportRows(chart);
  const comparing = compares(chart);
  const breakdown = chart.kind === 'breakdown';
  const total = sumsUp(chart) ? reportTotal(chart) : undefined;
  const written = (value: number | undefined) =>
    value === undefined ? '—' : formatNumber(value, { decimals: 2, locale });
  const head = 'text-muted h-9 px-3 text-[13px] font-normal first:ps-0 last:pe-0';
  const cell = 'h-10 px-3 text-[14px] first:ps-0 last:pe-0';
  return (
    <div className="-mx-4 mt-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <table className="w-full border-collapse">
        <thead>
          <tr className="shadow-[inset_0_-1px_0_var(--color-hairline)]">
            <th scope="col" className={`${head} text-left`}>
              {words.reportLabel}
            </th>
            <th scope="col" className={`${head} text-right`}>
              {chart.names?.value ?? words.reportValue}
            </th>
            {comparing && (
              <>
                <th scope="col" className={`${head} text-right`}>
                  {chart.names?.versus ?? words.reportVersus}
                </th>
                <th scope="col" className={`${head} hidden text-right sm:table-cell`}>
                  {words.reportDifference}
                </th>
                <th scope="col" className={`${head} text-right`}>
                  {words.reportChange}
                </th>
              </>
            )}
            {breakdown && (
              <th scope="col" className={`${head} text-right`}>
                {words.reportShare}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, place) => (
            <tr
              // A chart's points never change order, and two may share a label.
              key={`${place}:${row.label}`}
              className="shadow-[inset_0_-1px_0_var(--color-hairline)]"
            >
              <th scope="row" className={`${cell} text-ink text-left font-normal`}>
                {row.label}
                {row.projected && <span className="text-muted"> · {words.chartProjected}</span>}
              </th>
              <td className={`${cell} text-ink text-right`}>{written(row.value)}</td>
              {comparing && (
                <>
                  <td className={`${cell} text-muted text-right`}>{written(row.versus)}</td>
                  <td className={`${cell} text-ink-2 hidden text-right sm:table-cell`}>
                    {row.difference === undefined ? '—' : signed(row.difference, locale)}
                  </td>
                  <td className={`${cell} text-ink-2 text-right`}>
                    {row.change === undefined ? '—' : percent(row.change, locale, true)}
                  </td>
                </>
              )}
              {breakdown && (
                <td className={`${cell} text-ink-2 text-right`}>
                  {row.share === undefined ? '—' : percent(row.share, locale)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
        {total && (
          <tfoot>
            <tr>
              <th scope="row" className={`${cell} text-ink text-left font-medium`}>
                {words.reportTotal}
              </th>
              <td className={`${cell} text-ink text-right font-medium`}>{written(total.value)}</td>
              {comparing && (
                <>
                  <td className={`${cell} text-muted text-right`}>{written(total.versus)}</td>
                  <td className={`${cell} text-ink-2 hidden text-right sm:table-cell`}>
                    {total.versus === undefined ? '—' : signed(total.value - total.versus, locale)}
                  </td>
                  <td className={`${cell} text-ink-2 text-right`}>
                    {total.versus
                      ? percent((total.value - total.versus) / Math.abs(total.versus), locale, true)
                      : '—'}
                  </td>
                </>
              )}
              {breakdown && <td className={`${cell} text-ink-2 text-right`}>{percent(1, locale)}</td>}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
