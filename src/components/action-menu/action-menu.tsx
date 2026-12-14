import {
  Menu,
  MenuCheckboxItem as MenuCheckboxItemPart,
  MenuContent as MenuContentPart,
  MenuContextTrigger,
  MenuGroup,
  MenuGroupLabel as MenuGroupLabelPart,
  MenuItem as MenuItemPart,
  MenuItemIcon,
  MenuItemIndicator as MenuItemIndicatorPart,
  MenuItems,
  MenuRadioGroup,
  MenuRadioItem as MenuRadioItemPart,
  MenuSeparator as MenuSeparatorPart,
  MenuShortcut as MenuShortcutPart,
  MenuSub,
  MenuSubContent as MenuSubContentPart,
  MenuSubTrigger as MenuSubTriggerPart,
  MenuTrigger,
  createMenuController,
} from '@ui-sdk/react/menu';
import { isValidElement } from 'react';
import type { ReactElement } from 'react';

import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icons';
import { MenuLink } from '../menu-link';
import { styledPart } from '../parts';
import { iconButton, menuItem, menuSeparator, menuSurface } from '../recipes';
import { Tip } from '../tip/tip';

/*
 * The parts of a menu, wearing ActionMenu's look, for a menu the ready-made one does not draw (checkable rows, a
 * submenu, a menu on a right click). Every prop ui-sdk documents reaches them.
 */

/** A menu's root, ui-sdk's own: `open`, `onOpenChange` and `controller` live here. */
export const MenuRoot = Menu;

/** The white surface, 6 px from its trigger unless `sideOffset` says otherwise; its width is the caller's. */
export const MenuContent = styledPart(MenuContentPart, menuSurface, { sideOffset: 6 });

/** A row: as tall as a control, its icon first. A row that takes something away adds `text-coral-ink`. */
export const MenuItem = styledPart(MenuItemPart, menuItem);

/** A row that is checked or not, with {@link MenuItemIndicator} at its end. */
export const MenuCheckboxItem = styledPart(MenuCheckboxItemPart, menuItem);

/** One row of a {@link MenuRadioGroup}. */
export const MenuRadioItem = styledPart(MenuRadioItemPart, menuItem);

/** The check at a row's end, shown while it is chosen. */
export const MenuItemIndicator = styledPart(MenuItemIndicatorPart, 'ms-auto shrink-0');

/** The hairline between two groups. */
export const MenuSeparator = styledPart(MenuSeparatorPart, menuSeparator);

/** A group's name: a mark of 12 px, never a sentence. */
export const MenuGroupLabel = styledPart(
  MenuGroupLabelPart,
  'px-3 pt-2 pb-1 text-[12px] font-medium text-muted'
);

/** The keys of a row's shortcut, quiet at its end. */
export const MenuShortcut = styledPart(MenuShortcutPart, 'ms-auto text-[12px] text-faint');

/** The row that opens a submenu. */
export const MenuSubTrigger = styledPart(MenuSubTriggerPart, menuItem);

/** A submenu's surface, the same as its menu's. */
export const MenuSubContent = styledPart(MenuSubContentPart, menuSurface);

/** Unstyled, as ui-sdk ships them: the trigger takes the look of the button it is (`iconButton`). */
export {
  MenuContextTrigger,
  MenuGroup,
  MenuItemIcon,
  MenuItems,
  MenuRadioGroup,
  MenuSub,
  MenuTrigger,
  createMenuController,
};
export type { MenuController } from '@ui-sdk/react/menu';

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
    <MenuRoot>
      {trigger === undefined ? (
        // The «…» says nothing by itself: its name shows on a pause, as every icon's does.
        <Tip label={label} side="top">
          <MenuTrigger className={iconButton} aria-label={label}>
            <Icon name="ellipsis" size={18} />
          </MenuTrigger>
        </Tip>
      ) : (
        <MenuTrigger aria-label={label} render={trigger} />
      )}
      <MenuContentPart align={align} sideOffset={6} className={menuSurface} style={{ width }}>
        {actions.map((action) => (
          <ActionRow key={action.value} action={action} />
        ))}
      </MenuContentPart>
    </MenuRoot>
  );
}

function ActionRow({ action }: { action: MenuAction }) {
  const tone = action.danger === true ? 'text-coral-ink' : '';
  return (
    <>
      {action.separated === true && <MenuSeparatorPart className={menuSeparator} />}
      <MenuItemPart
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
      </MenuItemPart>
    </>
  );
}
