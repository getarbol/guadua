import { useEffect, useState } from 'react';

const SHOW_AFTER_MS = 150;

/**
 * Delays showing a wait signal until 150 ms have passed, so a fast answer never flashes a spinner
 * or {@link RefreshBar}. See docs/waiting.md.
 */
export function useRefreshing(waiting: boolean): boolean {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!waiting) {
      setShown(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setShown(true);
    }, SHOW_AFTER_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [waiting]);
  return shown;
}
