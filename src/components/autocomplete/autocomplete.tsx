import {
  Autocomplete as AutocompletePart,
  AutocompleteArrow,
  AutocompleteClear,
  AutocompleteContent as AutocompleteContentPart,
  AutocompleteEmpty as AutocompleteEmptyPart,
  AutocompleteGroup,
  AutocompleteGroupLabel as AutocompleteGroupLabelPart,
  AutocompleteInput as AutocompleteInputPart,
  AutocompleteItem as AutocompleteItemPart,
  AutocompleteItemIcon,
  AutocompleteItemText,
  AutocompleteItems,
  AutocompleteLabel,
  AutocompleteList as AutocompleteListPart,
  AutocompleteSeparator as AutocompleteSeparatorPart,
  AutocompleteStatus as AutocompleteStatusPart,
  AutocompleteTrigger,
  createAutocompleteController,
} from '@ui-sdk/react/autocomplete';
import type { AutocompleteProps } from '@ui-sdk/react/autocomplete';

import { SEARCH_ANNOUNCEMENTS_ES, announceIn } from '../combobox/search';
import type { SearchAnnouncements } from '../combobox/search';
import { NO_AUTOFILL } from '../no-autofill';
import { styledPart } from '../parts';
import { menuSeparator } from '../recipes';
import { optionList, optionRow } from '../select/select';

/*
 * The parts of an autocomplete, wearing Guadua's look: the field's pill and the list a select draws. Every prop ui-sdk
 * documents reaches them.
 */

/** An autocomplete's root, ui-sdk's own: `value`, `onValueChange`, `items`, `filter`, `status`, `controller`. */
export const AutocompleteRoot = AutocompletePart;

/** The text field: a field's pill. */
export const AutocompleteInput = styledPart(AutocompleteInputPart, 'ui-input w-full');

/** The suggestions, as wide as the field, 6 px under it: a long one wraps rather than leaving a dialog. */
export const AutocompleteContent = styledPart(AutocompleteContentPart, `${optionList} w-(--anchor-width)`, {
  side: 'bottom',
  align: 'start',
  sideOffset: 6,
});

/** The suggestions, scrolling on their own. */
export const AutocompleteList = styledPart(AutocompleteListPart, 'outline-none');

/** A suggestion: as tall as a control. */
export const AutocompleteItem = styledPart(AutocompleteItemPart, optionRow);

/** What the list says when nothing matches. */
export const AutocompleteEmpty = styledPart(
  AutocompleteEmptyPart,
  'px-3 py-2 text-[14px] text-muted empty:hidden'
);

/** What the list says while it loads. */
export const AutocompleteStatus = styledPart(
  AutocompleteStatusPart,
  'px-3 py-2 text-[14px] text-muted empty:hidden'
);

/** A group's name: a mark of 12 px. */
export const AutocompleteGroupLabel = styledPart(
  AutocompleteGroupLabelPart,
  'px-3 pt-2 pb-1 text-[12px] font-medium text-muted'
);

/** The hairline between two groups. */
export const AutocompleteSeparator = styledPart(AutocompleteSeparatorPart, menuSeparator);

/** Unstyled, as ui-sdk ships them. */
export {
  AutocompleteArrow,
  AutocompleteClear,
  AutocompleteGroup,
  AutocompleteItemIcon,
  AutocompleteItemText,
  AutocompleteItems,
  AutocompleteLabel,
  AutocompleteTrigger,
  createAutocompleteController,
};
export type { AutocompleteController } from '@ui-sdk/react/autocomplete';

/** A suggestion: the words it writes, and a value to tell it apart (a code). */
export interface AutocompleteSuggestion {
  value: string;
  label: string;
}

/**
 * Text where any words are valid, with suggestions as the person types: a diagnosis a catalog may lack, an address.
 * Choosing a suggestion writes its words; `onValueChange`'s details name the suggestion (`details.reason` is
 * `'item-press'`), so a product can keep its code too. The list shows only while there are suggestions. It takes
 * ui-sdk's names (`value`, `onValueChange`, `filter`, `status`, `controller`); with suggestions a server already
 * narrowed, pass `filter={false}`. For one option among a closed list use `Combobox`.
 *
 * @example
 * <Autocomplete aria-label="Diagnóstico" value={text} onValueChange={setText} suggestions={found} filter={false} />
 */
export function Autocomplete({
  suggestions,
  placeholder,
  id,
  maxLength,
  className = '',
  empty,
  announcements = SEARCH_ANNOUNCEMENTS_ES,
  onBlur,
  'aria-label': ariaLabel,
  ...root
}: Omit<AutocompleteProps, 'children' | 'items'> & {
  suggestions: AutocompleteSuggestion[];
  placeholder?: string;
  /** The input's id, for a `<label htmlFor>` outside. */
  id?: string;
  maxLength?: number;
  /** Names the field when no label does. */
  'aria-label'?: string;
  /** The field's own classes. */
  className?: string;
  /** What the list says when typing matches no suggestion; nothing by default, since any words are valid. */
  empty?: string;
  /** What a screen reader hears after typing pauses, in Spanish by default. */
  announcements?: SearchAnnouncements;
  onBlur?: () => void;
}) {
  return (
    <AutocompleteRoot announcement={announceIn(announcements)} {...root}>
      <AutocompleteInput
        id={id}
        aria-label={ariaLabel}
        placeholder={placeholder}
        maxLength={maxLength}
        className={className}
        onBlur={onBlur}
        {...NO_AUTOFILL}
        spellCheck={false}
      />
      {(suggestions.length > 0 || empty !== undefined) && (
        <AutocompleteContent>
          {empty !== undefined && <AutocompleteEmpty>{empty}</AutocompleteEmpty>}
          <AutocompleteList>
            {suggestions.map((suggestion) => (
              <AutocompleteItem key={suggestion.value} value={suggestion.value} label={suggestion.label}>
                {suggestion.label}
              </AutocompleteItem>
            ))}
          </AutocompleteList>
        </AutocompleteContent>
      )}
    </AutocompleteRoot>
  );
}
