import { Progress } from '@ui-sdk/react/progress';
import type { ReactNode } from 'react';

/**
 * A thin gold line that grows along the foot of a bar while the next page or a new set of rows loads. Show it after a
 * moment (`useRefreshing`), so a fast answer shows nothing.
 */
export function RefreshBar({ shown, label = 'Abriendo la página…' }: { shown: boolean; label?: string }) {
  if (!shown) {
    return null;
  }
  return (
    <Progress
      value={null}
      aria-label={label}
      className="bg-bloom motion-safe:animate-page-progress pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-0.5 origin-left"
    />
  );
}

/** A list that is being refreshed stays in place and dims, instead of turning into a skeleton. */
export function RefreshingList({
  refreshing,
  className = '',
  children,
}: {
  refreshing: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      aria-busy={refreshing || undefined}
      className={`transition-opacity duration-150 ease-out ${refreshing ? 'opacity-55' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
