import {
  Tabs as TabsPart,
  TabsIndicator as TabsIndicatorPart,
  TabsList as TabsListPart,
  TabsPanel,
  TabsTab as TabsTabPart,
  TabsTabIcon,
  createTabsController,
} from '@ui-sdk/react/tabs';
import { useEffect, useRef } from 'react';
import type { ComponentProps, CSSProperties, ReactElement, ReactNode, RefObject } from 'react';

import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icons';
import { composeClassName } from '../parts';
import { hitBridge, tabLineInset, tabPill, tabPillTab } from '../recipes';
import { useShellSettings } from '../shell/shell-settings';

/** One tab: its value, its words, an optional icon and count, and the router's link when the tab is a page. */
export interface TabItem {
  value: string;
  /** Its words; an element when part of them hides on a narrow screen («Historia<span> clínica</span>»). */
  label: ReactNode;
  icon?: IconName;
  /** How many the section holds, quiet beside the words; `null` or `0` shows none. */
  count?: number | null;
  /** The element the tab is: a router link for a section that is its own address (`<Link to="…" />`). */
  render?: ReactElement;
}

/** The two sizes of a line of tabs: 15 px, or 16 px where the tabs head a reading surface. */
type TabSize = 'md' | 'lg';

const LINE_TAB = `text-muted hover:text-ink data-selected:text-ink group/tab relative inline-flex h-12 shrink-0 items-center gap-2 px-2.5 whitespace-nowrap transition-colors duration-150 data-selected:font-medium ${hitBridge}`;

const TEXT: Record<TabSize, string> = { md: 'text-[15px]', lg: 'text-[16px]' };

/** The `--tabs-top` a sticky line holds at on a computer: React's style type knows no custom property. */
function tabsTop(top: number): CSSProperties {
  const property = '--tabs-top' as string;
  return { [property]: `${top}px` };
}

/** The two looks of a set of tabs: a line under the page's sections, or a pill for a few views inside a card. */
export type TabsVariant = 'line' | 'pill';

/*
 * The parts of a set of tabs, wearing Tabs' look, for a set the ready-made `Tabs` does not draw: panels of their own
 * for each tab, a tab with an element inside. Every prop ui-sdk documents reaches them (`value`, `onValueChange`,
 * `orientation`, `controller`); `variant` picks the line or the pill and must be the same on the list, its tabs and
 * its indicator.
 */

/** A set's root, ui-sdk's own element with no look: `value`, `onValueChange` and `controller` live here. */
export const TabsRoot = TabsPart;

/** The row of tabs: a hairline under them (`line`), or the paper ground of the pill (`pill`). */
export function TabsList({
  variant = 'line',
  className,
  ...props
}: ComponentProps<typeof TabsListPart> & { variant?: TabsVariant }) {
  const base =
    variant === 'pill'
      ? 'bg-paper-2 relative inline-flex gap-0.5 rounded-full p-[3px]'
      : 'ui-tab-line no-scrollbar relative flex gap-0.5 overflow-x-auto bg-white shadow-[inset_0_-1px_0_var(--color-hairline)]';
  return <TabsListPart {...props} className={composeClassName(base, className)} />;
}

/** One tab: 48 px with 15 px words (`line`), or 32 px over the pill (`pill`). */
export function TabsTab({
  variant = 'line',
  className,
  ...props
}: ComponentProps<typeof TabsTabPart> & { variant?: TabsVariant }) {
  const base = variant === 'pill' ? tabPillTab : `${LINE_TAB} ${TEXT.md}`;
  return <TabsTabPart {...props} className={composeClassName(base, className)} />;
}

/** What marks the tab shown, sliding to the next in 250 ms: the ink line, or the white pill. */
export function TabsIndicator({
  variant = 'line',
  className,
  ...props
}: ComponentProps<typeof TabsIndicatorPart> & { variant?: TabsVariant }) {
  const base = variant === 'pill' ? tabPill : tabLineInset;
  return <TabsIndicatorPart {...props} className={composeClassName(base, className)} />;
}

/** Unstyled, as ui-sdk ships them: a panel's room is where the page places it. */
export { TabsPanel, TabsTabIcon, createTabsController };
export type { TabsController } from '@ui-sdk/react/tabs';

/**
 * The sections of a page, on a line: 48 px tabs of 15 px (`size="lg"`: 16 px), the one shown in medium ink with an
 * ink line under it that slides to the next in 250 ms. A section that is its own address gives its link in `render`,
 * so a new tab, a copy and a reload open it (docs/address.md). `sticky` keeps the line under the phone's bar while the
 * page scrolls, and `stickyTop` is how far from the top it holds on a computer, under a header of the page's own.
 *
 * `variant="pill"` is the quieter set for a few views inside a card: a white pill slides to the one shown, on paper
 * or, inside a paper card, on `tone="ghost"`.
 *
 * `listClassName` places the line in the page (its bleed to the edges, the room above it) and `panelClassName` the
 * section under it; neither changes how a tab looks.
 */
/** How far a tab brought into view stays from the line's edge: a phone page's own margin. */
const TAB_MARGIN = 16;

/** Scrolls the line, never the page, so its chosen tab is whole. */
function revealChosen(line: HTMLElement | null, value: string) {
  const chosen = line?.querySelector<HTMLElement>(`[data-tab-value="${CSS.escape(value)}"]`);
  if (!line || !chosen) {
    return;
  }
  const edges = line.getBoundingClientRect();
  const tab = chosen.getBoundingClientRect();
  let shift = 0;
  if (tab.left < edges.left) {
    shift = tab.left - edges.left - TAB_MARGIN;
  }
  if (tab.right > edges.right) {
    shift = tab.right - edges.right + TAB_MARGIN;
  }
  if (shift === 0) {
    return;
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  line.scrollBy({ left: shift, behavior: still ? 'auto' : 'smooth' });
}

/**
 * A phone shows part of a long line of tabs: the chosen one comes whole into view, also when a link opens the page
 * on the last tab. The faces and the counts widen the tabs after they are drawn, so each change of width measures
 * again.
 */
function useChosenInView(line: RefObject<HTMLDivElement | null>, value: string) {
  useEffect(() => {
    const element = line.current;
    const watch = new ResizeObserver(() => {
      revealChosen(element, value);
    });
    for (const tab of element?.querySelectorAll('[role="tab"]') ?? []) {
      watch.observe(tab);
    }
    return () => {
      watch.disconnect();
    };
  }, [line, value]);
}

export function Tabs({
  value,
  onValueChange,
  items,
  label,
  variant = 'line',
  size = 'md',
  tone = 'paper',
  sticky = false,
  stickyTop = 0,
  listClassName = '',
  panelClassName,
  tour,
  children,
}: {
  value: string;
  onValueChange?: (value: string) => void;
  items: TabItem[];
  /** Names the set for a screen reader: «Secciones del paciente». */
  label: string;
  variant?: 'line' | 'pill';
  size?: TabSize;
  /** The pill set's ground: paper, or ghost inside a paper card. */
  tone?: 'paper' | 'ghost';
  sticky?: boolean;
  /** Where a sticky line holds on a computer, in px from the top. */
  stickyTop?: number;
  listClassName?: string;
  panelClassName?: string;
  /** The `data-tour` of its line, for a `Tour` step that speaks of the sections. */
  tour?: string;
  /** The shown section's content. */
  children?: ReactNode;
}) {
  const { locale } = useShellSettings();
  const pill = variant === 'pill';
  const pillGround = tone === 'ghost' ? 'bg-ghost' : 'bg-paper-2';
  const held = sticky ? 'sticky top-[60px] z-[5] lg:top-(--tabs-top)' : '';
  const listStyle = sticky ? tabsTop(stickyTop) : undefined;
  const line = useRef<HTMLDivElement>(null);
  useChosenInView(line, value);
  return (
    <TabsPart
      value={value}
      onValueChange={(next: unknown) => {
        if (typeof next === 'string') {
          onValueChange?.(next);
        }
      }}
    >
      <TabsListPart
        ref={line}
        aria-label={label}
        data-tour={tour}
        style={listStyle}
        className={
          pill
            ? `${pillGround} relative inline-flex gap-0.5 rounded-full p-[3px] ${listClassName}`
            : `ui-tab-line no-scrollbar relative flex gap-0.5 overflow-x-auto bg-white shadow-[inset_0_-1px_0_var(--color-hairline)] ${held} ${listClassName}`
        }
      >
        {items.map((item) => (
          <TabsTabPart
            key={item.value}
            value={item.value}
            data-tab-value={item.value}
            render={item.render}
            className={pill ? tabPillTab : `${LINE_TAB} ${TEXT[size]}`}
          >
            {item.icon !== undefined && !pill && (
              <Icon
                name={item.icon}
                className="text-faint group-hover/tab:text-ink-2 group-data-selected/tab:text-ink hidden transition-colors sm:block"
              />
            )}
            {/* One box for the label, so the tab's gap never splits a label made of parts («Historia clínica»). */}
            <span>{item.label}</span>
            {item.count !== undefined && item.count !== null && item.count > 0 && (
              <span className="figures text-faint -ml-px text-[13px] leading-none">
                {new Intl.NumberFormat(locale).format(item.count)}
              </span>
            )}
          </TabsTabPart>
        ))}
        <TabsIndicatorPart className={pill ? tabPill : tabLineInset} />
      </TabsListPart>
      {children !== undefined && (
        <TabsPanel value={value} className={panelClassName ?? (pill ? 'mt-4' : 'mt-6')}>
          {children}
        </TabsPanel>
      )}
    </TabsPart>
  );
}
