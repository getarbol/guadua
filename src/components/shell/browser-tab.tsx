import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

/** A state the tab can show over the page's name: its words and, if it has one, its own icon. */
export interface TabMark {
  /** What the title says instead of the page's name: «Grabando». */
  title: string;
  /** The address of the icon shown while the mark is on (`/favicon-recording.svg`). */
  icon?: string;
}

type TabApi = {
  claimPage: (label: string) => number;
  releasePage: (ticket: number) => void;
  claimMark: (mark: string) => number;
  releaseMark: (ticket: number) => void;
};

const TabContext = createContext<TabApi | null>(null);

/** No marks: the tab only ever shows names. */
const NO_MARKS: Record<string, TabMark> = {};

/** The title a tab shows for a name: «Pacientes · Folium», or the brand alone. */
function titled(name: string | undefined, brand: string, separator: string): string {
  const trimmed = name?.trim();
  return trimmed ? `${trimmed}${separator}${brand}` : brand;
}

/** Replaces the icon link so the browser picks up the new picture, and hides the fallback while a mark shows. */
function paintIcon(
  href: string,
  iconLinkId: string,
  fallbackIconLinkId: string | undefined,
  marked: boolean
) {
  const current = document.querySelector(`#${CSS.escape(iconLinkId)}`);
  if (current instanceof HTMLLinkElement && current.getAttribute('href') !== href) {
    const fresh = document.createElement('link');
    fresh.id = iconLinkId;
    fresh.rel = 'icon';
    fresh.type = current.type;
    fresh.href = href;
    current.replaceWith(fresh);
  }
  if (fallbackIconLinkId === undefined) {
    return;
  }
  const fallback = document.querySelector(`#${CSS.escape(fallbackIconLinkId)}`);
  if (fallback instanceof HTMLLinkElement) {
    if (marked) {
      fallback.media = 'not all';
    } else {
      fallback.removeAttribute('media');
    }
  }
}

/**
 * The browser tab of a signed-in product: one place writes its title and its icon. The title is the route's name
 * (`page`), or a screen's own name while it is open ({@link useTabTitle}: a patient, a template), then the brand:
 * «Marta Gómez · Folium». A state that must be seen from another tab ({@link useTabMark}: «Grabando») replaces the
 * name and can swap the icon. A later screen's claim wins, so a screen that closes cannot wipe the name the next one
 * just set. Mount it once around the shell.
 *
 * The icons are `<link rel="icon">` elements of the page's `index.html`, found by id: `iconLinkId` is swapped for a
 * mark's icon, and `fallbackIconLinkId` (a PNG for browsers without SVG icons) is hidden while a mark shows.
 *
 * @example
 * <BrowserTab brand="Folium" page={routeTitle} icon="/favicon.svg" marks={{ recording: { title: 'Grabando', icon: '/favicon-recording.svg' } }}>
 *   <AppShell … />
 * </BrowserTab>
 */
export function BrowserTab({
  brand,
  page,
  separator = ' · ',
  icon,
  iconLinkId = 'tab-icon',
  fallbackIconLinkId,
  marks = NO_MARKS,
  children,
}: {
  /** The product's name, at the end of every title and alone when nothing names the page. */
  brand: string;
  /** The route's name. */
  page: string | undefined;
  /** Between the name and the brand. Default « · ». */
  separator?: string;
  /** The usual icon's address, put back when a mark goes. Without it the icon never changes. */
  icon?: string;
  /** The id of the `<link rel="icon">` to swap. Default `tab-icon`. */
  iconLinkId?: string;
  /** The id of a second icon link hidden while a mark shows. */
  fallbackIconLinkId?: string;
  /** The states {@link useTabMark} may name. */
  marks?: Record<string, TabMark>;
  children: ReactNode;
}) {
  const [override, setOverride] = useState<string | undefined>();
  const [markName, setMarkName] = useState<string | null>(null);
  const pageTicket = useRef(0);
  const markTicket = useRef(0);
  const shown = override ?? page;
  const mark = markName === null ? undefined : marks[markName];
  const markTitle = mark?.title;
  const markIcon = mark?.icon;

  useEffect(() => {
    document.title = titled(markTitle ?? shown, brand, separator);
    if (icon !== undefined) {
      paintIcon(markIcon ?? icon, iconLinkId, fallbackIconLinkId, markIcon !== undefined);
    }
  }, [shown, markTitle, markIcon, brand, separator, icon, iconLinkId, fallbackIconLinkId]);
  useEffect(
    () => () => {
      document.title = brand;
      if (icon !== undefined) {
        paintIcon(icon, iconLinkId, fallbackIconLinkId, false);
      }
    },
    [brand, icon, iconLinkId, fallbackIconLinkId]
  );

  const claimPage = useCallback((label: string) => {
    pageTicket.current += 1;
    const ticket = pageTicket.current;
    setOverride(label);
    return ticket;
  }, []);
  const releasePage = useCallback((ticket: number) => {
    if (ticket === pageTicket.current) {
      setOverride(undefined);
    }
  }, []);
  const claimMark = useCallback((next: string) => {
    markTicket.current += 1;
    const ticket = markTicket.current;
    setMarkName(next);
    return ticket;
  }, []);
  const releaseMark = useCallback((ticket: number) => {
    if (ticket === markTicket.current) {
      setMarkName(null);
    }
  }, []);
  const api = useMemo(
    () => ({ claimPage, releasePage, claimMark, releaseMark }),
    [claimPage, releasePage, claimMark, releaseMark]
  );

  return <TabContext value={api}>{children}</TabContext>;
}

/**
 * Names the tab after this screen while it is open («Marta Gómez · Folium»). An empty name leaves the route's.
 *
 * @example
 * useTabTitle(patient ? patient.name : undefined);
 */
export function useTabTitle(label: string | undefined): void {
  const api = useContext(TabContext);
  useEffect(() => {
    if (!api || !label) {
      return;
    }
    const ticket = api.claimPage(label);
    return () => {
      api.releasePage(ticket);
    };
  }, [api, label]);
}

/**
 * Shows one of {@link BrowserTab}'s marks while this screen holds it (`null` for none): the tab says «Grabando ·
 * Folium» and shows its icon, so a recording is seen from another tab.
 *
 * @example
 * useTabMark(state === 'recording' ? 'recording' : null);
 */
export function useTabMark(mark: string | null): void {
  const api = useContext(TabContext);
  useEffect(() => {
    if (!api || !mark) {
      return;
    }
    const ticket = api.claimMark(mark);
    return () => {
      api.releaseMark(ticket);
    };
  }, [api, mark]);
}

/**
 * Names the tab from a page outside the shell (a printed document), and puts the previous title back when it closes.
 *
 * @example
 * useDocumentTitle(report.title, { brand: 'Folium' });
 */
export function useDocumentTitle(
  name: string | undefined,
  { brand, separator = ' · ' }: { brand?: string; separator?: string } = {}
): void {
  useEffect(() => {
    if (!name) {
      return;
    }
    const previous = document.title;
    document.title = brand === undefined ? name : titled(name, brand, separator);
    return () => {
      document.title = previous;
    };
  }, [name, brand, separator]);
}
