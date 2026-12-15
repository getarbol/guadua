import type { CSSProperties } from 'react';

/** A style that sets custom properties, which React passes through as they are. */
export type LogoWaitStyle = CSSProperties & { '--wait-phase': string };

/**
 * Sets a waiting logo's loop (`data-motion="wait"`) on the page's clock. One waiting screen often gives way to another,
 * the sign-in's and then the first page's: each mark drawn with this style goes on where the last one was, instead of
 * starting its drop or leaf over. `periodMs` is the loop's length, the product's `--wait-time`.
 */
export function logoWaitPhase(periodMs: number): LogoWaitStyle {
  const phase = Math.round(performance.now() % periodMs);
  return { '--wait-phase': `-${phase}ms` };
}
