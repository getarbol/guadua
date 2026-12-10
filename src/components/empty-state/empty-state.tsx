import type { ReactNode } from 'react';

import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icon';

export function EmptyState({
  icon = 'search',
  title,
  children,
  actions,
  tone = 'empty',
  compact = false,
}: {
  icon?: IconName;
  title: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  tone?: 'empty' | 'error';
  compact?: boolean;
}) {
  const classes = ['ui-state', tone === 'error' ? 'ui-state--error' : '', compact ? 'ui-state--compact' : '']
    .filter(Boolean)
    .join(' ');
  return (
    <div className={classes} role={tone === 'error' ? 'alert' : undefined}>
      <span className="ui-state__icon">
        <Icon name={icon} size={20} />
      </span>
      <h3>{title}</h3>
      {children && <div className="ui-state__text">{children}</div>}
      {actions && <div className="ui-state__actions">{actions}</div>}
    </div>
  );
}
