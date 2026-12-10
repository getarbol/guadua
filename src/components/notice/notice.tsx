import type { ReactNode } from 'react';

export function Notice({
  tone = 'info',
  children,
}: {
  tone?: 'info' | 'arbol' | 'pending' | 'critical';
  children: ReactNode;
}) {
  return (
    <div className={`ui-notice ui-notice--${tone}`} role={tone === 'critical' ? 'alert' : undefined}>
      <div>{children}</div>
    </div>
  );
}
