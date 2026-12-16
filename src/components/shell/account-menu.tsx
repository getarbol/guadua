import { Avatar, AvatarFallback, AvatarImage } from '@ui-sdk/react/avatar';
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from '@ui-sdk/react/menu';
import type { ReactNode } from 'react';

import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icons';
import { MenuLink } from '../menu-link';
import { menuItem, menuSeparator, menuSurface } from '../recipes';
import { Spinner } from '../spinner/spinner';
import { Tip } from '../tip/tip';

const NO_ORGANIZATIONS: AccountOrganization[] = [];

/** Words a name's initials skip: «Clínica del Río» is CR. */
const LINKING_WORDS: ReadonlySet<string> = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e']);

/** A title before a name, which its initials leave out: «Dr.», «Dra.», «Sr.», «Lic.». */
const HONORIFIC = /^(?:dr|dra|doctor|doctora|sr|sra|srta|lic|ing|prof|mr|mrs|ms)\.?$/iu;

/**
 * Two letters for a name: the first of its first two words that are neither a title («Dra.») nor a linking word
 * («de», «la»). «Dra. Ana de la Torre» is AT.
 *
 * @example
 * initialsOf('Dra. Ana Gómez'); // 'AG'
 */
export function initialsOf(name: string): string {
  const words = name
    .trim()
    .split(/\s+/u)
    .filter((word) => word !== '' && !LINKING_WORDS.has(word.toLowerCase()) && !HONORIFIC.test(word));
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase();
}

export interface AccountPerson {
  name: string;
  email?: string;
  picture?: string | null;
}

export interface AccountOrganization {
  id: string;
  name: string;
  logo?: string | null;
}

/** One action of the menu: a link (a new tab when `external`) or something to do. */
export interface AccountAction {
  value: string;
  label: string;
  icon: IconName;
  href?: string;
  external?: boolean;
  onSelect?: () => void;
}

/** The person's photo, or their initials: the same in the chip, the rail and the menu. */
function PersonAvatar({ person }: { person: AccountPerson }) {
  const picture = person.picture ?? undefined;
  return (
    <Avatar className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-white/12 text-[13px] font-medium text-white">
      {picture !== undefined && <AvatarImage src={picture} alt="" className="size-full object-cover" />}
      {/* No `delay` on the initials: ui-sdk (0.1.0-beta.20) reads the delay from a fallback it has not rendered yet, so
          its timer never starts, and an image that fails (a missing logo, an expired photo link) leaves the tile
          empty for good. Initials that show while a photo loads are the smaller cost. */}
      <AvatarFallback aria-hidden="true">{initialsOf(person.name)}</AvatarFallback>
    </Avatar>
  );
}

/**
 * An organization's logo, or its initials on a tile. A logo is drawn whole on white, as its owner made it: few are
 * square, and covering the tile cuts a wide wordmark to its first letters. On ink the tile is small, so it carries one
 * letter, at the smallest size of the scale.
 */
function OrganizationMark({ organization, on }: { organization: AccountOrganization; on: 'ink' | 'paper' }) {
  const logo = organization.logo ?? undefined;
  const shape = on === 'ink' ? 'size-5 rounded-[5px] text-[12px]' : 'size-7 rounded-[8px] text-[12px]';
  const inset = on === 'ink' ? 'p-px' : 'p-0.5';
  let tone = 'bg-paper text-ink-2 shadow-[inset_0_0_0_1px_var(--color-line)]';
  if (logo !== undefined) {
    tone = 'bg-snow text-ink-2 shadow-[inset_0_0_0_1px_var(--color-line)]';
  } else if (on === 'ink') {
    tone = 'bg-white/16 text-white';
  }
  return (
    <Avatar className={`${shape} ${tone} grid shrink-0 place-items-center overflow-hidden font-medium`}>
      {logo !== undefined && (
        <AvatarImage src={logo} alt="" className={`size-full object-contain ${inset}`} />
      )}
      <AvatarFallback aria-hidden="true">
        {on === 'ink' ? initialsOf(organization.name).charAt(0) : initialsOf(organization.name)}
      </AvatarFallback>
    </Avatar>
  );
}

/** One option of a preference: its value, and its name as the person reads it («English» in English). */
export interface AccountPreferenceOption {
  value: string;
  label: string;
  /** The option's own language, when its name is in one (`en` for «English»). */
  lang?: string;
}

/**
 * A setting the person changes from the menu, such as the language or light and dark: one row with its current value
 * that opens its options beside it, so the menu stays as short with two languages as with ten.
 */
export interface AccountPreference {
  value: string;
  label: string;
  icon: IconName;
  current: string;
  options: AccountPreferenceOption[];
  onChange: (value: string) => void;
}

/**
 * A preference's row and the options it opens, for any menu: the account menu draws its `preferences` with it, and a
 * product whose account menu is its own puts it inside that.
 */
export function MenuPreference({ preference }: { preference: AccountPreference }) {
  const current = preference.options.find((option) => option.value === preference.current);
  return (
    <MenuSub>
      <MenuSubTrigger className={menuItem}>
        <Icon name={preference.icon} />
        {/* The row's name stays whole; its value gives way first in a narrow menu. */}
        <span className="shrink-0">{preference.label}</span>
        <span className="text-muted min-w-0 flex-1 truncate text-right" lang={current?.lang}>
          {current?.label}
        </span>
        <Icon name="chevron-right" className="text-faint" />
      </MenuSubTrigger>
      <MenuSubContent sideOffset={6} alignOffset={-6} className={`${menuSurface} w-[220px]`}>
        <MenuRadioGroup
          aria-label={preference.label}
          value={preference.current}
          onValueChange={(value: string) => {
            if (value !== preference.current) {
              preference.onChange(value);
            }
          }}
        >
          {preference.options.map((option) => (
            <MenuRadioItem key={option.value} value={option.value} className={menuItem}>
              <span className="min-w-0 flex-1 truncate" lang={option.lang}>
                {option.label}
              </span>
              <MenuItemIndicator className="shrink-0">
                <Icon name="check" />
              </MenuItemIndicator>
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuSubContent>
    </MenuSub>
  );
}

/**
 * Who is signed in and where, at the foot of the sidebar: their photo or initials, their name, and their organization
 * with its logo. Pressed, it opens a menu as wide as it, above it (beside the rail when folded): the email, the
 * organizations to enter when there are several (the one being entered spins), the person's preferences (language,
 * light or dark), each a row that opens its options, then the product's actions, such as the account's page and
 * signing out. The product owns all of it; the menu only draws it.
 */
export function AccountMenu({
  person,
  organization,
  organizations = NO_ORGANIZATIONS,
  entering = null,
  onEnter,
  actions,
  preferences,
  rail = false,
  extra,
  organizationsLabel = 'Organizaciones',
}: {
  person: AccountPerson;
  organization?: AccountOrganization;
  /** Organizations the person can enter; listed only when there are two or more. */
  organizations?: AccountOrganization[];
  /** The organization being entered, which spins while the others wait. */
  entering?: string | null;
  onEnter?: (organizationId: string) => void;
  actions: AccountAction[];
  /** Rows that open their options beside the menu: the language, light or dark. */
  preferences?: AccountPreference[];
  rail?: boolean;
  /** Rows between the organizations and the actions («Ver todas»). */
  extra?: ReactNode;
  /** Names the list of organizations for a screen reader. */
  organizationsLabel?: string;
}) {
  // One trigger, open or folded: the photo stays centred on the rail's 38 px and the words fade, so folding the menu
  // never draws the account anew (docs/ui-system.md, "The sidebar"). The 28 px photo leaves the name room to start at
  // 59 px, where every word of the menu starts, and the arrows end 11 px in, centred 38 px from the right edge like
  // the gold dot and the panel button. A pill like every row of the menu: folded, a 40 px wide one around the photo.
  // The trigger sits in the sidebar's 18 px margin, so its sides are 6 px from the photo (38 − 14 − 18) and 11 px from
  // the arrows.
  const words = `transition-opacity ease-brand motion-reduce:transition-none ${
    rail ? 'opacity-0 duration-100' : 'opacity-100 delay-100 duration-150'
  }`;
  return (
    <Menu>
      <Tip label={person.name} sideOffset={30} disabled={!rail}>
        <MenuTrigger
          className="flex w-full items-center gap-[7px] overflow-hidden rounded-full py-2 pr-[11px] pl-1.5 text-left text-white transition-colors hover:bg-white/8 data-open:bg-white/8"
          aria-label={rail ? [person.name, organization?.name].filter(Boolean).join(', ') : undefined}
        >
          <PersonAvatar person={person} />
          <span
            className={`flex min-w-0 flex-1 flex-col gap-0.5 whitespace-nowrap ${words}`}
            aria-hidden={rail || undefined}
          >
            <b className="truncate text-[14px] leading-[1.25] font-medium">{person.name}</b>
            {organization !== undefined && (
              <span className="flex min-w-0 items-center gap-1.5 text-[13px] leading-[1.3] text-white/62">
                <OrganizationMark organization={organization} on="ink" />
                <span className="truncate">{organization.name}</span>
              </span>
            )}
          </span>
          <Icon name="chevrons-up-down" className={`shrink-0 text-white/56 ${words}`} />
        </MenuTrigger>
      </Tip>
      <MenuContent
        side={rail ? 'right' : 'top'}
        align={rail ? 'end' : 'start'}
        sideOffset={rail ? 14 : 8}
        className={`${menuSurface} ${rail ? 'w-[280px]' : 'w-(--anchor-width)'}`}
      >
        {person.email !== undefined && (
          <p className="text-ink-2 truncate px-3 pt-1.5 pb-1 text-[13px]">{person.email}</p>
        )}

        {organizations.length > 1 && organization !== undefined && (
          <>
            <MenuSeparator className={menuSeparator} />
            <MenuGroup aria-label={organizationsLabel}>
              <MenuRadioGroup
                value={organization.id}
                onValueChange={(id: string) => {
                  if (id !== organization.id && entering === null) {
                    onEnter?.(id);
                  }
                }}
              >
                {organizations.map((item) => (
                  <MenuRadioItem
                    key={item.id}
                    value={item.id}
                    closeOnSelect={false}
                    disabled={entering !== null && entering !== item.id}
                    className={menuItem}
                  >
                    <OrganizationMark organization={item} on="paper" />
                    {/* Two lines before an ellipsis: «… sede Norte» and «… sede Sur» differ at their end. */}
                    <span className="my-1.5 line-clamp-2 min-w-0 flex-1 break-words">{item.name}</span>
                    {entering === item.id ? (
                      <span className="grid size-4 shrink-0 place-items-center">
                        <Spinner />
                      </span>
                    ) : (
                      <MenuItemIndicator className="shrink-0">
                        <Icon name="check" />
                      </MenuItemIndicator>
                    )}
                  </MenuRadioItem>
                ))}
              </MenuRadioGroup>
            </MenuGroup>
          </>
        )}
        {extra}

        {preferences !== undefined && preferences.length > 0 && (
          <>
            <MenuSeparator className={menuSeparator} />
            {preferences.map((preference) => (
              <MenuPreference key={preference.value} preference={preference} />
            ))}
          </>
        )}

        <MenuSeparator className={menuSeparator} />
        {actions.map((action) => (
          <MenuItem
            key={action.value}
            value={action.value}
            onSelect={action.onSelect}
            className={menuItem}
            render={
              action.href === undefined ? undefined : (
                <MenuLink href={action.href} external={action.external === true} />
              )
            }
          >
            <Icon name={action.icon} />
            <span className="min-w-0 flex-1 truncate">{action.label}</span>
            {action.external === true && <Icon name="arrow-up-right" className="text-faint" />}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}
