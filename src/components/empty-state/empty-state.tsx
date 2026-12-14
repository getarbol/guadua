import type { ReactNode } from 'react';

import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icon';

/**
 * Why a list or panel has nothing to show, and the next step. `tone="error"` is announced as an alert;
 * `compact` fits inside a card or search result strip; `plain` is a tab or a panel with nothing in it yet, centred on
 * no ground and without an icon: what it will hold in the serif, and the one action that adds the first.
 *
 * @example
 * <EmptyState plain title="Aún no hay medidas" actions={<Button className={button()}>Añadir medida</Button>}>
 *   Las medidas de cada consulta aparecen aquí.
 * </EmptyState>
 */
export function EmptyState({
  icon = 'search',
  title,
  children,
  actions,
  tone = 'empty',
  compact = false,
  plain = false,
}: {
  /** Mark that names the emptiness (users, search, alert…). Not drawn when `compact` or `plain`. */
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
  /** Centred, with no ground and no icon: an empty tab of a record. */
  plain?: boolean;
}) {
  const classes = [
    'ui-state',
    tone === 'error' ? 'ui-state--error' : '',
    compact ? 'ui-state--compact' : '',
    plain ? 'justify-items-center bg-transparent px-4 py-10 text-center' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <div className={classes} role={tone === 'error' ? 'alert' : undefined}>
      {!plain && (
        <span className="ui-state__icon">
          <Icon name={icon} size={20} />
        </span>
      )}
      <h3 className={plain ? 'mt-0 text-[22px]' : undefined}>{title}</h3>
      {children && (
        <div
          className={plain ? 'ui-state__text text-muted mx-auto max-w-[44ch] text-[14px]' : 'ui-state__text'}
        >
          {children}
        </div>
      )}
      {actions && (
        <div className={plain ? 'ui-state__actions justify-center' : 'ui-state__actions'}>{actions}</div>
      )}
    </div>
  );
}
