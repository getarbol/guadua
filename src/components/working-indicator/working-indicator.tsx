import { useEffect, useState } from 'react';

import { durationOf } from '../../format/numbers';

/**
 * Three gold dots turning around each other: something of Árbol's (an assistant) is at work. Stand it where the
 * worker's face would be. It is decoration; say what is happening in words beside it ({@link WorkingIndicator}).
 *
 * @example
 * <Orbit className="size-[18px]" />
 */
export function Orbit({ className = 'size-3.5' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`ui-orbit relative inline-block shrink-0 ${className}`}>
      <i />
      <i />
      <i />
    </span>
  );
}

/** Whole seconds since `since`, ticking each second; `null` while there is no start. */
function useElapsed(since: number | null | undefined): number | null {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (since === null || since === undefined) {
      return;
    }
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, [since]);
  if (since === null || since === undefined) {
    return null;
  }
  return Math.max(0, Math.floor((now - since) / 1000));
}

/**
 * What is being done now and, when it started, for how long: «Buscando en internet · 12 s». The words shimmer softly,
 * as a line being written; the time is faint. A `status`, so a screen reader hears each new step. For work that takes
 * seconds and whose steps can be named (an assistant's tools); a short wait on content already on screen is a
 * {@link Spinner}.
 *
 * @example
 * <WorkingIndicator label="Leyendo la historia clínica" since={step.startedAt} />
 */
export function WorkingIndicator({
  label,
  since,
  locale,
  orbit = false,
}: {
  /** What is being done, as a short phrase in the present: «Leyendo los documentos». */
  label: string;
  /** When it started, in milliseconds since the epoch. Without it no time is shown. */
  since?: number | null;
  /** The locale of the elapsed time. Default `es-CO`. */
  locale?: string;
  /** Draws the {@link Orbit} before the words. */
  orbit?: boolean;
}) {
  const seconds = useElapsed(since);
  return (
    <span role="status" className="inline-flex items-center gap-2">
      {orbit && <Orbit />}
      <span className="ui-shimmer">{label}</span>
      {seconds !== null && seconds >= 1 && <span className="text-faint">{durationOf(seconds, locale)}</span>}
    </span>
  );
}
