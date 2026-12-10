import { useEffect, useState } from 'react';

const SHOW_AFTER_MS = 150;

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
