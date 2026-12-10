import { useEffect, useState } from 'react';

/**
 * The last value after `delayMs` of quiet. Use for search fields so typing does not hit the network
 * on every key (pair with {@link SearchField} / {@link useSearchText}).
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSettled(value);
    }, delayMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [value, delayMs]);
  return settled;
}
