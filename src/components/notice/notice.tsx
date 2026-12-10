import type { ReactNode } from 'react';

/**
 * A paper panel led by a dot, for what a page must say before its content.
 * `critical` is announced immediately; prefer {@link Badge} for a single status word.
 */
export function Notice({
  tone = 'info',
  children,
}: {
  /**
   * `info` quiet fact; `arbol` assistant-authored content; `pending` something waits;
   * `critical` a failure or block that needs attention now.
   */
  tone?: 'info' | 'arbol' | 'pending' | 'critical';
  children: ReactNode;
}) {
  return (
    <div className={`ui-notice ui-notice--${tone}`} role={tone === 'critical' ? 'alert' : undefined}>
      <div>{children}</div>
    </div>
  );
}
