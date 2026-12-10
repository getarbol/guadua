import { Menu, MenuContent, MenuItem, MenuTrigger } from '@ui-sdk/react/menu';

import { Icon } from '../icon/icon';
import { iconButton, menuItem, menuSurface } from '../recipes';
import { useShellSettings } from '../shell/shell-settings';
import { Tip } from '../tip/tip';

/** One place of a long document to go to. `marked` puts a gold dot after it: something there waits for the person. */
export interface SectionMenuItem {
  value: string;
  label: string;
  marked?: boolean;
}

export interface SectionMenuLabels {
  /** Names the trigger and its tip: «Ir a una sección». */
  open: string;
  /** What a marked section's dot says to a screen reader: «Por revisar». */
  marked: string;
}

const SPANISH: SectionMenuLabels = { open: 'Ir a una sección', marked: 'Por revisar' };

/**
 * The way through a long document: a round list button that opens its sections numbered 01, 02…, the one being read in
 * medium, and a gold dot after each that waits for the person. When some wait, their count rides on the button. It
 * scrolls past 70% of the screen.
 */
export function SectionMenu({
  sections,
  current,
  onSelect,
  labels = SPANISH,
}: {
  sections: SectionMenuItem[];
  /** The section being read. */
  current?: string;
  onSelect: (value: string) => void;
  labels?: SectionMenuLabels;
}) {
  const { locale } = useShellSettings();
  const waiting = sections.filter((section) => section.marked === true).length;
  return (
    <Menu
      onAction={(value: unknown) => {
        onSelect(String(value));
      }}
    >
      <Tip label={labels.open}>
        <MenuTrigger
          className={`${iconButton} data-open:bg-ghost relative shrink-0`}
          aria-label={labels.open}
        >
          <Icon name="list" size={18} />
          {waiting > 0 && (
            <span className="bg-bloom-deep figures absolute top-1 right-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[12px] leading-none font-medium text-white">
              {new Intl.NumberFormat(locale).format(waiting)}
            </span>
          )}
        </MenuTrigger>
      </Tip>
      <MenuContent
        align="end"
        sideOffset={6}
        className={`${menuSurface} max-h-[70vh] min-w-[280px] overflow-y-auto`}
      >
        {sections.map((section, index) => (
          <MenuItem
            key={section.value}
            value={section.value}
            className={`${menuItem} ${section.value === current ? 'font-medium' : ''}`}
          >
            <span className="figures text-faint w-5 shrink-0 text-[13px]">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="min-w-0 flex-1 truncate">{section.label}</span>
            {section.marked === true && (
              <span
                className="bg-bloom-deep size-[7px] shrink-0 rounded-full"
                role="img"
                aria-label={labels.marked}
              />
            )}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}
