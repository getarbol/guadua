import { Drawer, DrawerBackdrop, DrawerContent } from '@ui-sdk/react/drawer';
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { useRefreshing } from '../../hooks/use-refreshing';
import { Toaster } from '../toast/toast';
import { PhoneActionSlotContext } from './phone-action';
import { PhoneHeader } from './phone-header';
import { ShellSettingsContext } from './shell-settings';

/** What the shell asks of the product's sidebar, in each of the two places it draws it. */
export interface SidebarSlot {
  /** Folded to its rail (desktop only). */
  rail: boolean;
  /** Folds or opens the rail; absent in the phone's drawer. */
  onToggleRail?: () => void;
  /** Closes the phone's drawer when a place is chosen; absent on the desktop. */
  onNavigate?: () => void;
  /** Opens the command palette, closing the drawer first. */
  onSearch?: () => void;
}

/** What the shell gives the product's own header, drawn instead of the sidebar. */
export interface HeaderSlot {
  /** Opens the command palette. */
  onSearch?: () => void;
  /** The `ref` of the element in the phone's bar where a page's `PhoneAction` is drawn. */
  phoneActionSlot: (element: HTMLElement | null) => void;
}

export interface AppShellLabels {
  skip: string;
  menu: string;
  openMenu: string;
  search: string;
  loading: string;
}

const SPANISH: AppShellLabels = {
  skip: 'Ir al contenido',
  menu: 'Menú',
  openMenu: 'Abrir el menú',
  search: 'Buscar',
  loading: 'Abriendo la página…',
};

function readRail(key: string): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function writeRail(key: string, rail: boolean): void {
  try {
    window.localStorage.setItem(key, rail ? '1' : '0');
  } catch {
    // A browser that refuses storage keeps the choice for this visit only.
  }
}

/**
 * A signed-in product's frame: the ink sidebar at the left on a computer, which a person folds to a rail and the
 * browser remembers; on a phone a white bar with the menu, the page's title and search, and the sidebar in a drawer.
 * The page sits in `page-frame`, so moving between pages fades through (docs/ui-system.md, "Motion"), and a gold line
 * at the top says a page is on its way after 150 ms. It holds the skip link and the toaster, and tells the parts inside
 * it the product's `locale` and its loading words (`PageHeading`'s count, the skeletons).
 *
 *   <AppShell title="Pacientes" sidebar={(slot) => <Sidebar {...slot} logo={…} items={…} />}>…</AppShell>
 *
 * A product of few places, where a person comes to leave for another one, has no menu to fold: `header` draws its own
 * header over the page instead of the sidebar, on a computer and on a phone, and the rest of the frame is the same.
 *
 *   <AppShell header={({ onSearch, phoneActionSlot }) => <Header … />}>…</AppShell>
 */
export function AppShell({
  sidebar,
  header,
  title,
  phoneAction,
  focused = false,
  loading = false,
  locale = 'es-CO',
  frameKey,
  onSearch,
  railKey = 'guadua.menu.rail',
  labels = SPANISH,
  children,
}: {
  /** The menu at the left on a computer and in the phone's drawer. */
  sidebar?: (slot: SidebarSlot) => ReactNode;
  /** The product's own header, on a computer and on a phone. With it there is no sidebar, drawer or phone's bar. */
  header?: (slot: HeaderSlot) => ReactNode;
  /** The page's name in the phone's bar: a title, or a link back. A `header` draws its own. */
  title?: ReactNode;
  /**
   * An action at the right of the phone's bar (the page's main button, as an icon). A page can also put its own there
   * with `PhoneAction` or `PageHeading`'s `phoneAction`, which is drawn after this one.
   */
  phoneAction?: ReactNode;
  /**
   * A page that wants the whole screen. `true` hides the phone's bar and folds the desktop menu to its rail; `'menu'`
   * hides the phone's bar and leaves the menu as the person set it.
   */
  focused?: boolean | 'menu';
  /** The next page is loading. */
  loading?: boolean;
  /** The BCP 47 locale numbers are written in inside the shell. */
  locale?: string;
  /** Names the screen shown, so the page frame fades through only when it changes (the path, not its search). */
  frameKey?: string;
  onSearch?: () => void;
  /** Where the browser remembers the folded rail. */
  railKey?: string;
  labels?: AppShellLabels;
  children: ReactNode;
}) {
  const [menu, setMenu] = useState(false);
  // The element in the phone's bar a page's `PhoneAction` is drawn into; known once the bar is drawn.
  const [phoneSlot, setPhoneSlot] = useState<HTMLElement | null>(null);
  const [rail, setRail] = useState(() => readRail(railKey));
  // A focused page folds the menu; a person may open it for that screen alone, so the choice is kept with the screen
  // it was made on and lapses when the screen changes.
  const folds = focused === true;
  const screen = `${String(focused)}:${frameKey ?? ''}`;
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const openWhileFocused = openedOn === screen;
  const folded = folds ? !openWhileFocused : rail;
  const progress = useRefreshing(loading);
  const settings = useMemo(() => ({ locale, loading: labels.loading }), [locale, labels.loading]);

  const toggleRail = () => {
    if (folds) {
      setOpenedOn(openWhileFocused ? null : screen);
      return;
    }
    setRail(!rail);
    writeRail(railKey, !rail);
  };
  const searchFromDrawer = onSearch
    ? () => {
        setMenu(false);
        onSearch();
      }
    : undefined;

  const page = (
    <main id="contenido" tabIndex={-1} className="outline-none">
      <div key={frameKey} className="page-frame">
        <ShellSettingsContext.Provider value={settings}>
          <PhoneActionSlotContext.Provider value={phoneSlot}>{children}</PhoneActionSlotContext.Provider>
        </ShellSettingsContext.Provider>
      </div>
    </main>
  );
  const rails = folded ? 'collapsed' : 'expanded';

  return (
    <div className="min-h-svh bg-white" data-guadua-rail={sidebar ? rails : undefined}>
      {progress && (
        <div
          role="progressbar"
          aria-label={labels.loading}
          className="bg-bloom motion-safe:animate-page-progress fixed inset-x-0 top-0 z-50 h-0.5 origin-left"
        />
      )}
      {/* Kept out of sight above the page, not `sr-only`: the link must keep its 44 px when it shows. */}
      <a
        className="bg-ink ease-brand fixed top-3 left-3 z-50 inline-flex h-11 -translate-y-16 items-center rounded-full px-5 text-white opacity-0 transition-[translate,opacity] duration-250 focus:translate-y-0 focus:opacity-100 motion-reduce:transition-none"
        href="#contenido"
      >
        {labels.skip}
      </a>
      {sidebar && (
        <aside
          className="on-shell bg-shell fixed inset-y-0 left-0 z-30 hidden w-(--side) overflow-x-hidden overflow-y-auto overscroll-contain text-white lg:block"
          aria-label={labels.menu}
        >
          {sidebar({ rail: folded, onToggleRail: toggleRail, onSearch })}
        </aside>
      )}

      {/* `--side` moves the page's edge with the column (theme.css). The page never scrolls sideways: a drawing that reaches
          past it (a glow, a scaled card) is clipped here, without making a scroll container that would break `sticky`. */}
      <div className={`min-w-0 overflow-x-clip ${sidebar ? 'lg:pl-(--side)' : ''}`}>
        {header?.({ onSearch, phoneActionSlot: setPhoneSlot })}
        {sidebar && (
          <PhoneHeader
            hidden={focused !== false}
            menuOpen={menu}
            onMenu={() => {
              setMenu(true);
            }}
            onSearch={onSearch}
            title={title}
            action={phoneAction}
            actionSlot={setPhoneSlot}
            labels={labels}
          />
        )}
        {page}
      </div>

      {sidebar && (
        <Drawer
          open={menu}
          onOpenChange={(next: boolean) => {
            setMenu(next);
          }}
          side="left"
        >
          <DrawerBackdrop className="bg-ink/40 dark:bg-backdrop inset-0 lg:hidden" />
          <DrawerContent
            aria-label={labels.menu}
            className="on-shell bg-shell mr-auto h-full w-[min(320px,86%)] overflow-y-auto text-white lg:hidden"
          >
            {sidebar({
              rail: false,
              onNavigate: () => {
                setMenu(false);
              },
              onSearch: searchFromDrawer,
            })}
          </DrawerContent>
        </Drawer>
      )}
      <Toaster />
    </div>
  );
}
