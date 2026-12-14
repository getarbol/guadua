import {
  Select,
  SelectArrow,
  SelectClear,
  SelectContent as SelectContentPart,
  SelectEmpty as SelectEmptyPart,
  SelectGroup,
  SelectGroupLabel as SelectGroupLabelPart,
  SelectInput as SelectInputPart,
  SelectItem as SelectItemPart,
  SelectItemIcon,
  SelectItemIndicator as SelectItemIndicatorPart,
  SelectItemText,
  SelectItems,
  SelectLabel,
  SelectList as SelectListPart,
  SelectSelectAll,
  SelectSeparator as SelectSeparatorPart,
  SelectStatus,
  SelectTrigger as SelectTriggerPart,
  SelectValue as SelectValuePart,
  SelectValueIcon,
  createSelectController,
} from '@ui-sdk/react/select';
import type { ReactNode } from 'react';

import { Icon } from '../icon/icon';
import { styledPart } from '../parts';
import { field, menuSeparator } from '../recipes';

export type Option = { value: string; label: string };

export const optionList =
  'raised m-0 max-h-[min(320px,var(--available-height))] min-w-(--anchor-width) overflow-y-auto rounded-2xl border-0 bg-white p-1.5 text-ink shadow-dialog ring-1 ring-line outline-none';

export const optionRow =
  'flex min-h-10 items-center gap-2.5 rounded-[10px] px-3 py-2 text-[15px] leading-[1.3] outline-none transition-colors duration-100 data-disabled:cursor-default data-disabled:opacity-45 data-highlighted:bg-paper data-selected:font-medium';

/*
 * The parts of a select, wearing Choice's look, for one the ready-made `Choice` does not draw: a search inside, groups,
 * several values, a chip as its trigger. Every prop ui-sdk documents reaches them.
 */

/** A select's root, ui-sdk's own: `value`, `onValueChange`, `items`, `query`, `multiple` and `controller` live here. */
export const SelectRoot = Select;

/**
 * The button that opens it, laid out but without a look: add `ui-select` for a field's pill with its chevron, or
 * `chip` for a chip. (Both are drawn by brand.css and the recipes, which do not mix on one element.)
 */
export const SelectTrigger = styledPart(SelectTriggerPart, 'inline-flex items-center text-left');

/** The chosen option's words in the trigger, cut with an ellipsis when long. */
export const SelectValue = styledPart(SelectValuePart, 'min-w-0 truncate');

/** The list of options under the trigger, at least as wide as it, 6 px below. */
export const SelectContent = styledPart(SelectContentPart, optionList, {
  side: 'bottom',
  align: 'start',
  sideOffset: 6,
  alignItemWithTrigger: false,
});

/** An option: as tall as a control, medium when chosen. */
export const SelectItem = styledPart(SelectItemPart, optionRow);

/** The check at an option's end, shown while it is chosen. */
export const SelectItemIndicator = styledPart(SelectItemIndicatorPart, 'shrink-0');

/** The search field inside the list, for a long one. */
export const SelectInput = styledPart(SelectInputPart, `${field} h-10`);

/** The options under a search, scrolling on their own. */
export const SelectList = styledPart(SelectListPart, 'max-h-[264px] overflow-y-auto outline-none');

/** What the list says when a search found nothing. */
export const SelectEmpty = styledPart(SelectEmptyPart, 'px-3 py-2 text-[14px] text-muted empty:hidden');

/** A group's name: a mark of 12 px. */
export const SelectGroupLabel = styledPart(
  SelectGroupLabelPart,
  'px-3 pt-2 pb-1 text-[12px] font-medium text-muted'
);

/** The hairline between two groups. */
export const SelectSeparator = styledPart(SelectSeparatorPart, menuSeparator);

/** Unstyled, as ui-sdk ships them. */
export {
  SelectArrow,
  SelectClear,
  SelectGroup,
  SelectItemIcon,
  SelectItemText,
  SelectItems,
  SelectLabel,
  SelectSelectAll,
  SelectStatus,
  SelectValueIcon,
  createSelectController,
};
export type { SelectController } from '@ui-sdk/react/select';

export function Choice({
  value,
  onValueChange,
  options,
  label,
  triggerClassName = 'ui-select',
  placeholder,
  name,
  disabled,
  id,
  fitOptions = false,
  children,
}: {
  value: string;
  onValueChange: (value: string) => void;
  options: readonly Option[];
  label?: string;
  triggerClassName?: string;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  id?: string;
  fitOptions?: boolean;
  children?: ReactNode;
}) {
  return (
    <Select
      items={[...options]}
      value={value}
      onValueChange={(next) => {
        onValueChange(typeof next === 'string' ? next : '');
      }}
      placeholder={placeholder}
      name={name}
      disabled={disabled}
    >
      <SelectTriggerPart
        id={id}
        className={`inline-flex items-center text-left ${triggerClassName}`}
        aria-label={label}
      >
        {fitOptions ? (
          <span className="grid min-w-0">
            <SelectValuePart className="col-start-1 row-start-1 min-w-0 truncate" />
            {options.map((option) => (
              <span
                key={option.value || 'none'}
                className="invisible col-start-1 row-start-1 whitespace-nowrap max-lg:hidden"
                aria-hidden="true"
              >
                {option.label}
              </span>
            ))}
          </span>
        ) : (
          <SelectValuePart className="min-w-0 truncate" />
        )}
        {children}
      </SelectTriggerPart>
      <SelectContentPart
        side="bottom"
        align="start"
        sideOffset={6}
        alignItemWithTrigger={false}
        className={optionList}
      >
        {options.map((option) => (
          <SelectItemPart
            key={option.value || 'none'}
            value={option.value}
            label={option.label}
            className={optionRow}
          >
            <span className="min-w-0 flex-1">{option.label}</span>
            <SelectItemIndicatorPart className="shrink-0">
              <Icon name="check" />
            </SelectItemIndicatorPart>
          </SelectItemPart>
        ))}
      </SelectContentPart>
    </Select>
  );
}
