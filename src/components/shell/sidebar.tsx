import { useShortcutHint } from '@ui-sdk/react/shortcuts';
import { isValidElement } from 'react';
import type { ReactNode } from 'react';

import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { hitBridge } from '../recipes';
import { Tip, TipGroupBubble, useTipGroup } from '../tip/tip';
import type { TipGroup } from '../tip/tip';
import { plainLink } from './nav-link';
import type { NavItem, RenderLink } from './nav-link';

/** How far a tip stands from the folded rail, so it clears the ink. */
const TIP_OFFSET = { link: 24, toggle: { rail: 30, open: 24 } } as const;

/** The height of a row plus the gap between rows: the step the pill slides by. */
const ROW_STEP = 42;

/*
 * How the menu folds (docs/ui-system.md, "The sidebar"). The column's width is the one thing that moves: `--side`, an
 * animated length (theme.css) that the column, the page's left edge and the ink behind them all read, so the three
 * move as one. Nothing inside is laid out again. Every row is drawn at the open menu's geometry and the column clips
 * it: each icon sits 38 px from the left edge, the centre of the 76 px rail, open or folded, so it never moves; a
 * row's ground (the sliding pill, the search's line) is as wide as the column and narrows with it; a word never wraps
 * and fades. Folding, the words leave first (100 ms) and the column follows; opening, the column leads and the words
 * arrive once there is room for them (150 ms after 100 ms). With reduced motion the column snaps and nothing fades.
 */

/** A row's inside: the icon's left edge 17 px in, so its 18 px sit centred on the rail's 38 px. */
const ROW = 'pl-[17px] pr-3';

/**
 * A word of the menu: it stays on one line and fades instead of moving. Clipped, never ended with «…»: an ellipsis
 * would come and go as the column narrows, which reads as the word being written again.
 */
function fades(rail: boolean): string {
  return `min-w-0 overflow-hidden whitespace-nowrap transition-opacity ease-brand motion-reduce:transition-none ${
    rail ? 'opacity-0 duration-100' : 'opacity-100 delay-100 duration-150'
  }`;
}

export interface SidebarLabels {
  navigation: string;
  openMenu: string;
  collapseMenu: string;
  home: string;
}

const SPANISH: SidebarLabels = {
  navigation: 'Navegación',
  openMenu: 'Abrir el menú',
  collapseMenu: 'Plegar el menú',
  home: 'Inicio',
};

const NO_ITEMS: NavItem[] = [];

/**
 * The product's menu, in ink: its logo, search, the places, settings and the account at the foot. 252 px open and 76 px
 * folded to a rail; a person folds it, a page never does. The place you are on is a white pill that slides to the new
 * place in 250 ms, with a gold dot: on most screens the one gold mark. Folded, every place keeps its word in a tip. No
 * counts and no badges: what needs attention is said on the page it belongs to (docs/ui-system.md, "The sidebar").
 *
 * Folding moves only the column's edge: every icon keeps its place and the words fade, so the menu never draws itself
 * again half-way (see "How the menu folds" above). Drawn by `AppShell` twice: in the desktop column and in the phone's
 * drawer (`onNavigate` closes it).
 */
export function Sidebar({
  logo,
  mark,
  homeHref = '/',
  items,
  footerItems = NO_ITEMS,
  account,
  search,
  rail = false,
  onToggleRail,
  onNavigate,
  renderLink = plainLink,
  labels = SPANISH,
}: {
  /** The product's logo, about 24 px tall, in white (`currentColor`). Its link is a `ui-logo-host`: a `ui-logo` inside it draws its `data-redraw` strokes again under the pointer. */
  logo: ReactNode;
  /** The product's mark, shown in the folded rail where the logo was. */
  mark?: ReactNode;
  homeHref?: string;
  items: NavItem[];
  /** Places at the foot, above the account: settings. */
  footerItems?: NavItem[];
  /** The account at the foot (`AccountMenu`, given the same `rail`). */
  account?: ReactNode;
  /** The search that opens the command palette, with its keys (`mod+k`). */
  search?: { label: string; keys?: string; onSearch: () => void };
  /** Folded to the 76 px rail. */
  rail?: boolean;
  onToggleRail?: () => void;
  onNavigate?: () => void;
  renderLink?: RenderLink;
  labels?: SidebarLabels;
}) {
  const tips = useTipGroup();
  const hereIndex = items.findIndex((item) => item.current === true);
  return (
    <div
      className="flex min-h-full flex-col px-3 pt-[calc(22px+env(safe-area-inset-top))] pb-[calc(12px+env(safe-area-inset-bottom))] [&_:focus-visible]:outline-white"
      data-rail={rail ? '' : undefined}
    >
      <div className="relative flex h-10 items-center pl-2.5">
        {renderLink({
          href: homeHref,
          className: `ui-logo-host flex text-white transition-opacity ease-brand motion-reduce:transition-none ${
            rail ? 'pointer-events-none opacity-0 duration-100' : 'opacity-100 delay-100 duration-150'
          }`,
          'aria-label': labels.home,
          'aria-hidden': rail ? true : undefined,
          tabIndex: rail ? -1 : undefined,
          onClick: onNavigate,
          children: logo,
        })}
        {onToggleRail && <RailToggle rail={rail} mark={mark} labels={labels} onToggle={onToggleRail} />}
      </div>

      {search && <SearchButton rail={rail} search={search} tips={tips} />}
      <TipGroupBubble group={tips} sideOffset={TIP_OFFSET.link} disabled={!rail} />

      <nav className={search ? 'mt-3' : 'mt-6'} aria-label={labels.navigation}>
        <ul className="relative grid grid-cols-[minmax(0,1fr)] gap-0.5">
          <span
            className={`ease-brand pointer-events-none absolute inset-x-0 top-0 h-10 rounded-full bg-white/13 transition-[translate,opacity] duration-250 motion-reduce:transition-none ${
              hereIndex === -1 ? 'opacity-0' : 'opacity-100'
            }`}
            style={{ translate: `0 ${Math.max(hereIndex, 0) * ROW_STEP}px` }}
            aria-hidden="true"
          />
          {items.map((item) => (
            <li key={item.href}>
              <Place
                item={item}
                rail={rail}
                tips={tips}
                onNavigate={onNavigate}
                renderLink={renderLink}
                slides
              />
            </li>
          ))}
        </ul>
      </nav>

      {footerItems.length > 0 && (
        <ul className="mt-auto grid grid-cols-[minmax(0,1fr)] gap-0.5 pt-6">
          {footerItems.map((item) => (
            <li key={item.href}>
              <Place
                item={item}
                rail={rail}
                tips={tips}
                onNavigate={onNavigate}
                renderLink={renderLink}
                slides={false}
              />
            </li>
          ))}
        </ul>
      )}

      {account !== undefined && (
        <div className={`${footerItems.length > 0 ? 'mt-2' : 'mt-auto'} border-t border-white/12 pt-2`}>
          {account}
        </div>
      )}
    </div>
  );
}

/** One place: its icon and word, the gold dot when the person is there, and its word in a tip when folded. */
function Place({
  item,
  rail,
  tips,
  onNavigate,
  renderLink,
  slides,
}: {
  item: NavItem;
  rail: boolean;
  tips: TipGroup;
  onNavigate?: () => void;
  renderLink: RenderLink;
  /** Whether the sliding pill draws its ground; a place at the foot draws its own. */
  slides: boolean;
}) {
  const current = item.current === true;
  let ground = 'text-white/74 hover:bg-white/8 hover:text-white';
  if (current) {
    ground = slides ? 'font-medium text-white' : 'bg-white/13 font-medium text-white';
  }
  // The link is the same element open or folded (its tip only answers in the rail), so its word fades in place
  // instead of being drawn anew.
  return (
    <Tip label={item.label} group={tips} sideOffset={TIP_OFFSET.link}>
      {renderLink({
        href: item.href,
        onClick: onNavigate,
        'aria-current': current ? 'page' : undefined,
        className: `relative flex h-10 items-center gap-3 overflow-hidden rounded-full text-[15px] transition-colors duration-150 ${hitBridge} ${ROW} ${ground}`,
        children: (
          <>
            {isValidElement(item.icon) ? (
              <span className="grid size-[18px] shrink-0 place-items-center">{item.icon}</span>
            ) : (
              <Icon
                name={item.icon}
                size={18}
                className={`shrink-0 ${current ? 'text-white' : 'text-white/56'}`}
              />
            )}
            <span className={fades(rail)}>{item.label}</span>
            {current && (
              <span
                className={`bg-bloom motion-safe:animate-nav-dot ease-brand absolute rounded-full transition-[top,right,width,height] duration-250 motion-reduce:transition-none ${
                  rail ? 'top-2 right-2 size-1.5' : 'top-[16.5px] right-3.5 size-[7px]'
                }`}
                aria-hidden="true"
              />
            )}
          </>
        ),
      })}
    </Tip>
  );
}

/**
 * Folds the menu to its rail and opens it again. It stands at the row's right, 6 px in, which is the rail's centre
 * once the column is 76 px: it slides there with the column's edge instead of jumping. Folded, the product's mark
 * stands in it and turns into the panel icon under the pointer.
 */
function RailToggle({
  rail,
  mark,
  labels,
  onToggle,
}: {
  rail: boolean;
  mark: ReactNode;
  labels: SidebarLabels;
  onToggle: () => void;
}) {
  const label = rail ? labels.openMenu : labels.collapseMenu;
  const hasMark = mark !== undefined;
  const showsMark = rail && hasMark;
  return (
    <Tip label={label} sideOffset={rail ? TIP_OFFSET.toggle.rail : TIP_OFFSET.toggle.open}>
      <Button
        className="group/toggle absolute top-0 right-1.5 grid size-10 place-items-center rounded-full text-white/56 transition-colors hover:bg-white/8 hover:text-white"
        onClick={onToggle}
        aria-label={label}
      >
        {hasMark && (
          <span
            className={`ease-brand absolute grid size-[26px] place-items-center text-white transition-[opacity,scale] duration-250 motion-reduce:transition-none ${
              showsMark
                ? 'opacity-100 delay-100 group-hover/toggle:scale-75 group-hover/toggle:opacity-0 group-hover/toggle:delay-0 group-focus-visible/toggle:opacity-0'
                : 'scale-75 opacity-0'
            }`}
            aria-hidden="true"
          >
            {mark}
          </span>
        )}
        <Icon
          name="panel-left"
          size={18}
          className={`ease-brand transition-[opacity,scale] duration-250 motion-reduce:transition-none ${
            showsMark
              ? 'scale-75 opacity-0 group-hover/toggle:scale-100 group-hover/toggle:opacity-100 group-focus-visible/toggle:scale-100 group-focus-visible/toggle:opacity-100'
              : ''
          }`}
        />
      </Button>
    </Tip>
  );
}

/** The search at the top of the menu: it opens the command palette and says its keys. */
function SearchButton({
  rail,
  search,
  tips,
}: {
  rail: boolean;
  search: { label: string; keys?: string; onSearch: () => void };
  tips: TipGroup;
}) {
  const keys = useShortcutHint(search.keys ?? 'mod+k');
  return (
    <Tip label={`${search.label} · ${keys.text}`} group={tips}>
      <Button
        className={`group/search mt-5 flex h-10 w-full items-center gap-3 overflow-hidden rounded-full text-[15px] text-white/74 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)] transition-[background-color,color,box-shadow] duration-150 hover:bg-white/8 hover:text-white hover:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2)] ${ROW}`}
        onClick={search.onSearch}
        aria-label={search.label}
        aria-keyshortcuts={keys.ariaKeyshortcuts}
        aria-haspopup="dialog"
      >
        <Icon
          name="search"
          size={18}
          className="shrink-0 text-white/56 transition-colors group-hover/search:text-white"
        />
        <span className={`${fades(rail)} flex-1 text-left`} aria-hidden="true">
          {search.label}
        </span>
        <kbd
          className={`${fades(rail)} shrink-0 rounded-md bg-white/10 px-1.5 py-0.5 font-sans text-[12px] text-white/64`}
          aria-hidden="true"
        >
          {keys.text}
        </kbd>
      </Button>
    </Tip>
  );
}
