import { Tabs as TabsRoot, TabsIndicator, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import type { ReactElement, ReactNode } from 'react';

import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icons';
import { hitBridge, tabLineInset, tabPill, tabPillTab } from '../recipes';

/** One tab: its value, its word, an optional icon, and the router's link when the tab is a page (`render`). */
export interface TabItem {
  value: string;
  label: string;
  icon?: IconName;
  /** The element the tab is: a router link for a section that is its own address (`<Link to="…" />`). */
  render?: ReactElement;
}

/**
 * The sections of a page, on a line: 48 px tabs of 15 px, the one shown in medium ink with an ink line under it that
 * slides to the next in 250 ms. A section that is its own address gives its link in `render`, so a new tab, a copy and
 * a reload open it (docs/address.md). `sticky` keeps the line under the phone's bar while the page scrolls.
 *
 * `variant="pill"` is the quieter set for a few views inside a card: a white pill slides to the one shown.
 */
export function Tabs({
  value,
  onValueChange,
  items,
  label,
  variant = 'line',
  sticky = false,
  children,
}: {
  value: string;
  onValueChange?: (value: string) => void;
  items: TabItem[];
  /** Names the set for a screen reader: «Secciones del paciente». */
  label: string;
  variant?: 'line' | 'pill';
  sticky?: boolean;
  /** The shown section's content. */
  children?: ReactNode;
}) {
  const pill = variant === 'pill';
  return (
    <TabsRoot
      value={value}
      onValueChange={(next: unknown) => {
        if (typeof next === 'string') {
          onValueChange?.(next);
        }
      }}
    >
      <TabsList
        aria-label={label}
        className={
          pill
            ? 'bg-paper-2 relative inline-flex gap-0.5 rounded-full p-[3px]'
            : `no-scrollbar relative flex gap-0.5 overflow-x-auto bg-white shadow-[inset_0_-1px_0_var(--color-hairline)] ${
                sticky ? 'sticky top-[60px] z-[5] lg:top-0' : ''
              }`
        }
      >
        {items.map((item) => (
          <TabsTab
            key={item.value}
            value={item.value}
            render={item.render}
            className={
              pill
                ? tabPillTab
                : `text-muted hover:text-ink data-selected:text-ink group/tab relative inline-flex h-12 shrink-0 items-center gap-2 px-2.5 text-[15px] whitespace-nowrap transition-colors duration-150 data-selected:font-medium ${hitBridge}`
            }
          >
            {item.icon !== undefined && !pill && (
              <Icon
                name={item.icon}
                className="text-faint group-hover/tab:text-ink-2 group-data-selected/tab:text-ink hidden transition-colors sm:block"
              />
            )}
            {item.label}
          </TabsTab>
        ))}
        <TabsIndicator className={pill ? tabPill : tabLineInset} />
      </TabsList>
      {children !== undefined && (
        <TabsPanel value={value} className={pill ? 'mt-4' : 'mt-6'}>
          {children}
        </TabsPanel>
      )}
    </TabsRoot>
  );
}
