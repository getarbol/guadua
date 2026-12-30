import {
  Combobox as ComboboxPart,
  ComboboxArrow,
  ComboboxChip as ComboboxChipPart,
  ComboboxChipRemove,
  ComboboxChips as ComboboxChipsPart,
  ComboboxChipsOverflow,
  ComboboxClear,
  ComboboxContent as ComboboxContentPart,
  ComboboxCreate,
  ComboboxEmpty as ComboboxEmptyPart,
  ComboboxGroup,
  ComboboxGroupLabel as ComboboxGroupLabelPart,
  ComboboxInput as ComboboxInputPart,
  ComboboxItem as ComboboxItemPart,
  ComboboxItemIcon,
  ComboboxItemIndicator as ComboboxItemIndicatorPart,
  ComboboxItems,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList as ComboboxListPart,
  ComboboxSelectAll,
  ComboboxSeparator as ComboboxSeparatorPart,
  ComboboxStatus as ComboboxStatusPart,
  ComboboxTrigger,
  ComboboxValue,
  ComboboxValueIcon,
  createComboboxController,
} from '@ui-sdk/react/combobox';
import type { ComboboxProps } from '@ui-sdk/react/combobox';
import type { ReactNode, Ref } from 'react';

import { Icon } from '../icon/icon';
import { NO_AUTOFILL } from '../no-autofill';
import { styledPart } from '../parts';
import { field, menuSeparator, tag } from '../recipes';
import { optionList, optionRow } from '../select/select';
import { announceIn, labelMatches, SEARCH_ANNOUNCEMENTS_ES } from './search';
import type { SearchAnnouncements } from './search';

/*
 * The parts of a combobox, wearing Guadua's look: the field's pill, the list of options a select draws. Every prop
 * ui-sdk documents reaches them, so a product composes what the ready-made `Combobox` and `ChipCombobox` do not draw
 * (several values as chips, groups, creating an option) exactly as ui-sdk's documentation shows.
 */

/** A combobox's root, ui-sdk's own: `value`, `onValueChange`, `query`, `items`, `filter`, `multiple`, `controller`. */
export const ComboboxRoot = ComboboxPart;

/** The text field the person types in: a field's pill. Inside a popup, give it `field` and `h-10` instead. */
export const ComboboxInput = styledPart(ComboboxInputPart, 'ui-input w-full');

/** The list of options, as wide as its anchor, 6 px under it. */
export const ComboboxContent = styledPart(ComboboxContentPart, `${optionList} w-(--anchor-width)`, {
  side: 'bottom',
  align: 'start',
  sideOffset: 6,
});

/** The options, scrolling on their own. */
export const ComboboxList = styledPart(ComboboxListPart, 'max-h-[300px] overflow-y-auto outline-none');

/** An option: as tall as a control, medium when chosen. */
export const ComboboxItem = styledPart(ComboboxItemPart, optionRow);

/** The check at an option's end, shown while it is chosen. */
export const ComboboxItemIndicator = styledPart(ComboboxItemIndicatorPart, 'ms-auto shrink-0');

/** What the list says when nothing matches. */
export const ComboboxEmpty = styledPart(ComboboxEmptyPart, 'px-3 py-2 text-[14px] text-muted empty:hidden');

/** What the list says while it loads or after a load failed. */
export const ComboboxStatus = styledPart(ComboboxStatusPart, 'px-3 py-2 text-[14px] text-muted empty:hidden');

/** A group's name: a mark of 12 px. */
export const ComboboxGroupLabel = styledPart(
  ComboboxGroupLabelPart,
  'px-3 pt-2 pb-1 text-[12px] font-medium text-muted'
);

/** The hairline between two groups. */
export const ComboboxSeparator = styledPart(ComboboxSeparatorPart, menuSeparator);

/** The chosen values of a multiple combobox, in a row that wraps, with the input after them. */
export const ComboboxChips = styledPart(ComboboxChipsPart, 'flex flex-wrap items-center gap-1.5');

/** One chosen value, as a tag; put `ComboboxChipRemove` inside to take it out. */
export const ComboboxChip = styledPart(ComboboxChipPart, `${tag} gap-1 text-ink`);

/** Unstyled, as ui-sdk ships them. */
export {
  ComboboxArrow,
  ComboboxChipRemove,
  ComboboxChipsOverflow,
  ComboboxClear,
  ComboboxCreate,
  ComboboxGroup,
  ComboboxItemIcon,
  ComboboxItemText,
  ComboboxItems,
  ComboboxLabel,
  ComboboxSelectAll,
  ComboboxTrigger,
  ComboboxValue,
  ComboboxValueIcon,
  createComboboxController,
};
export type { ComboboxController, ListAnnouncement } from '@ui-sdk/react/combobox';

/** An option of a combobox: its value, its words, and a quieter second line. */
export interface ComboboxOption {
  value: string;
  label: string;
  /** A second line under the words, in 13 px: a date, a code. */
  detail?: string;
}

/** The words a combobox says by itself, in Spanish by default. */
export interface ComboboxLabels {
  /** Names the chevron that opens the list. */
  showOptions: string;
  /** What the list says when nothing matches. */
  empty: ReactNode;
  /** What a screen reader hears after typing pauses. */
  announcements: SearchAnnouncements;
}

/** `Omit` over each member of a union, so a combobox's single and multiple props stay apart. */
type OmitEach<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/** ui-sdk's props of a combobox of one value, less what the ready-made ones draw themselves. */
export type SingleComboboxProps = OmitEach<
  Extract<ComboboxProps, { value?: string | null }>,
  'children' | 'items' | 'filter'
>;

const LABELS_ES: ComboboxLabels = {
  showOptions: 'Mostrar opciones',
  empty: 'Sin resultados',
  announcements: SEARCH_ANNOUNCEMENTS_ES,
};

/** An option's row: its words, its second line when it has one, and the check while chosen. */
export function ComboboxOptionRow({ option }: { option: ComboboxOption }) {
  return (
    <ComboboxItem value={option.value} label={option.label}>
      <span className="grid min-w-0 flex-1">
        <span className="truncate">{option.label}</span>
        {option.detail !== undefined && (
          <span className="text-muted truncate text-[13px] font-normal">{option.detail}</span>
        )}
      </span>
      <ComboboxItemIndicator>
        <Icon name="check" />
      </ComboboxItemIndicator>
    </ComboboxItem>
  );
}

/**
 * The options a picker given `items` shows: those that match, in the list's order. Once a list has `items`, ui-sdk
 * narrows them in its state and leaves alone what its children draw, so a row has to come from there.
 */
export function comboboxRows({ items }: { items: readonly unknown[] }): ReactNode {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- the list hands back the options it was given
  return (items as ComboboxOption[]).map((option) => (
    <ComboboxOptionRow key={option.value} option={option} />
  ));
}

/**
 * One option among many, found by typing: a field's pill whose list narrows as the person writes, accents and case
 * aside («garcia» finds «García»). Its value is the option chosen, never the text: closing without choosing puts the
 * chosen option's words back. For text where any words are valid (a diagnosis the catalog may lack) use
 * `Autocomplete`; for a choice drawn as a chip in a bar, `ChipCombobox`. It takes ui-sdk's names (`value`,
 * `onValueChange`, `query`, `onQueryChange`, `filter`, `controller`), so `filter={false}` and `onQueryChange` hand the
 * search to a server and `onLoadMore` asks for its next page.
 *
 * @example
 * <Combobox aria-label="Especialidad" items={specialties} value={chosen} onValueChange={setChosen} />
 */
export function Combobox({
  items,
  filter = labelMatches,
  placeholder,
  id,
  className = '',
  labels,
  'aria-label': ariaLabel,
  ...root
}: SingleComboboxProps & {
  items: ComboboxOption[];
  /** How typing narrows the list; by default the words hold what was typed, accents and case aside. */
  filter?: ComboboxProps['filter'];
  placeholder?: string;
  /** The input's id, for a `<label htmlFor>` outside. */
  id?: string;
  /** Names the field when no label does. */
  'aria-label'?: string;
  /** The field's own classes: its width (`max-w-[320px]`). */
  className?: string;
  labels?: Partial<ComboboxLabels>;
}) {
  const words = { ...LABELS_ES, ...labels };
  return (
    <ComboboxRoot items={items} filter={filter} announcement={announceIn(words.announcements)} {...root}>
      <div className={`relative ${className}`}>
        <ComboboxInput
          id={id}
          aria-label={ariaLabel}
          placeholder={placeholder}
          className="pr-11"
          {...NO_AUTOFILL}
          spellCheck={false}
        />
        <ComboboxTrigger
          aria-label={words.showOptions}
          className="text-muted hover:bg-ghost hover:text-ink absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-full transition-colors duration-150"
        >
          <Icon name="chevron-down" />
        </ComboboxTrigger>
      </div>
      <ComboboxContent>
        <ComboboxEmpty>{words.empty}</ComboboxEmpty>
        <ComboboxList>{comboboxRows}</ComboboxList>
      </ComboboxContent>
    </ComboboxRoot>
  );
}

/**
 * The search field of a list opened from a button (`ChipCombobox`): a field with a magnifier, at the top of the popup.
 * `ref` reaches the input, to give it focus once the list has opened.
 */
export function ComboboxSearchInput({
  label,
  placeholder,
  ref,
}: {
  /** Names the field for a screen reader. */
  label: string;
  placeholder?: string;
  ref?: Ref<HTMLInputElement>;
}) {
  return (
    <div className="relative">
      <Icon
        name="search"
        className="text-muted pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
      />
      <ComboboxInputPart
        ref={ref}
        className={`${field} h-10 pl-9`}
        aria-label={label}
        placeholder={placeholder}
        {...NO_AUTOFILL}
        spellCheck={false}
      />
    </div>
  );
}
