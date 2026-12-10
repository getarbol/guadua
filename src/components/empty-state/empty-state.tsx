import type { ReactNode } from 'react';

import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icon';

/**
 * Why a list or panel has nothing to show, and the next step. `tone="error"` is announced as an alert;
 * `compact` fits inside a card or search result strip.
 */
export function EmptyState({
  icon = 'search',
  title,
  children,
  actions,
  tone = 'empty',
  compact = false,
}: {
  /** Mark that names the emptiness (users, search, alert…). */
  icon?: IconName;
  /** Short headline in sentence case. */
  title: ReactNode;
  /** One or two lines of explanation. */
  children?: ReactNode;
  /** Primary next step (usually one ink {@link Button}). */
  actions?: ReactNode;
  /** `error` for a failed load; default for a true empty collection. */
  tone?: 'empty' | 'error';
  /** Tighter padding for a nested panel. */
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
