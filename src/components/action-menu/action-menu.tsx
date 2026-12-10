import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@ui-sdk/react/menu';
import { isValidElement } from 'react';
import type { ReactElement } from 'react';

import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icons';
import { MenuLink } from '../menu-link';
import { iconButton, menuItem, menuSeparator, menuSurface } from '../recipes';

/** One action of a menu. `danger` is what takes something away: it goes last, in coral. */
export interface MenuAction {
  value: string;
  label: string;
  /** A Guadua icon, or an element drawn at 18 px in its place (a product's own mark). */
  icon: IconName | ReactElement;
  onSelect?: () => void;
  /** A link instead of an action; `external` opens it in a new tab and marks it with an arrow. */
  href?: string;
  external?: boolean;
  danger?: boolean;
  disabled?: boolean;
  /** Starts a new group, after a hairline. */
  separated?: boolean;
}

/**
 * One menu for every «…»: a white surface of 16 px corners that grows from where it was opened in 150 ms, rows as tall
 * as a control with their icon first, a hairline between groups, and what takes something away last, in coral
 * (docs/ui-system.md, "Menus"). The trigger is a round «…» named by `label`, or the element the product gives.
 */
export function ActionMenu({
  label,
  actions,
  trigger,
  width = 240,
  align = 'end',
}: {
  /** Names the trigger, unique where it sits: «Acciones de Marta Gómez». */
  label: string;
  actions: MenuAction[];
  /** An element of the product's to open it with, instead of the «…». */
  trigger?: ReactElement;
  width?: number;
  align?: 'start' | 'center' | 'end';
}) {
  return (
    <Menu>
      <MenuTrigger
        className={trigger === undefined ? iconButton : undefined}
        aria-label={label}
        render={trigger}
      >
        {trigger === undefined && <Icon name="ellipsis" size={18} />}
      </MenuTrigger>
      <MenuContent align={align} sideOffset={6} className={menuSurface} style={{ width }}>
        {actions.map((action) => (
          <ActionRow key={action.value} action={action} />
        ))}
      </MenuContent>
    </Menu>
  );
}

function ActionRow({ action }: { action: MenuAction }) {
  const tone = action.danger === true ? 'text-coral-ink' : '';
  return (
    <>
      {action.separated === true && <MenuSeparator className={menuSeparator} />}
      <MenuItem
        value={action.value}
        onSelect={action.onSelect}
        disabled={action.disabled}
        className={`${menuItem} ${tone}`}
        render={
          action.href === undefined ? undefined : (
            <MenuLink href={action.href} external={action.external === true} />
          )
        }
      >
        {isValidElement(action.icon) ? action.icon : <Icon name={action.icon} />}
        <span className="min-w-0 flex-1 truncate">{action.label}</span>
        {action.external === true && <Icon name="arrow-up-right" className="text-faint" />}
      </MenuItem>
    </>
  );
}
