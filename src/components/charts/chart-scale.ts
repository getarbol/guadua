/**
 * What the drawn charts share: a scale of round steps from zero, the width a chart draws in, the keys that walk a
 * chart's marks and the colour of a mark's standing against a band. No chart keeps anything between renders but its
 * own measured width and the mark it points at. Born in Ambar's PGP board.
 */
import { useCallback, useState } from 'react';
import type { KeyboardEvent, RefCallback } from 'react';

/** About `count` round steps from zero up past `maximum`: 1, 2, 2.5 or 5 times a power of ten. */
export function niceScale(maximum: number, count = 4): { top: number; ticks: number[] } {
  const raw = Math.max(1e-9, maximum) / count;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const factor = [1, 2, 2.5, 5, 10].find((candidate) => candidate >= raw / magnitude) ?? 10;
  const step = factor * magnitude;
  const top = Math.max(step, Math.ceil(maximum / step) * step);
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, index) => index * step);
  return { top, ticks };
}

/** A plot's scale that keeps its height to the data and its headroom: the round ticks under `top`, and `top` itself. */
export function plotScale(top: number): { top: number; ticks: number[] } {
  const { ticks } = niceScale(top);
  return { top, ticks: ticks.filter((value) => value <= top) };
}

/** The width a chart has to draw in, measured whenever its box changes; `fallback` until it is first measured. */
export function useMeasuredWidth(fallback = 640): { ref: RefCallback<HTMLElement>; width: number } {
  const [width, setWidth] = useState(fallback);
  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        setWidth(Math.round(entry.contentRect.width));
      }
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);
  return { ref, width };
}

/**
 * The mark a key moves to in a chart that is one stop for the keyboard: arrows step, Home and End jump. Null when the
 * key is not one of them, so the page keeps it.
 */
export function steppedIndex(event: KeyboardEvent, current: number | null, count: number): number | null {
  if (count === 0) {
    return null;
  }
  const at = current ?? count - 1;
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    return Math.min(count - 1, at + 1);
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    return Math.max(0, at - 1);
  }
  if (event.key === 'Home') {
    return 0;
  }
  if (event.key === 'End') {
    return count - 1;
  }
  return null;
}

/**
 * Where a mark stands against an agreed band: within it, under its floor, over its ceiling, or too small to judge.
 * Its colour always travels with its word.
 */
export type ChartStatus = 'within' | 'under' | 'over' | 'small';

/** The fill of a mark by its standing (`chart-status-*` in brand.css). */
export const CHART_STATUS_FILL: Record<ChartStatus, string> = {
  within: 'bg-chart-status-within',
  under: 'bg-chart-status-under',
  over: 'bg-chart-status-over',
  small: 'bg-chart-status-small',
};

/**
 * A percentage as the charts write it: «85 %», «112,5 %», in the locale. Spanish keeps a space before the sign that
 * never breaks, as the products write every other percent; Colombia's own locale data would write «85%».
 */
export function chartPercent(percent: number, locale = 'es-CO'): string {
  if (locale.startsWith('es')) {
    return `${chartNumber(percent, locale)}\u00A0%`;
  }
  return (percent / 100).toLocaleString(locale, { style: 'percent', maximumFractionDigits: 1 });
}

/** A figure as the charts write it by default: «1.250», «3,5», in the locale. */
export function chartNumber(value: number, locale = 'es-CO'): string {
  return value.toLocaleString(locale, { maximumFractionDigits: 1 });
}
