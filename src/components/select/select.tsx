import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select';
import type { ReactNode } from 'react';

import { Icon } from '../icon/icon';

export type Option = { value: string; label: string };

export const optionList =
  'm-0 max-h-[min(320px,var(--available-height))] min-w-(--anchor-width) overflow-y-auto rounded-2xl border-0 bg-white p-1.5 text-ink shadow-dialog ring-1 ring-line outline-none';

export const optionRow =
  'flex min-h-10 items-center gap-2.5 rounded-[10px] px-3 py-2 text-[15px] leading-[1.3] outline-none transition-colors duration-100 data-disabled:cursor-default data-disabled:opacity-45 data-highlighted:bg-paper data-selected:font-medium';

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
      <SelectTrigger
        id={id}
        className={`inline-flex items-center text-left ${triggerClassName}`}
        aria-label={label}
      >
        {fitOptions ? (
          <span className="grid min-w-0">
            <SelectValue className="col-start-1 row-start-1 min-w-0 truncate" />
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
          <SelectValue className="min-w-0 truncate" />
        )}
        {children}
      </SelectTrigger>
      <SelectContent
        side="bottom"
        align="start"
        sideOffset={6}
        alignItemWithTrigger={false}
        className={optionList}
      >
        {options.map((option) => (
          <SelectItem
            key={option.value || 'none'}
            value={option.value}
            label={option.label}
            className={optionRow}
          >
            <span className="min-w-0 flex-1">{option.label}</span>
            <SelectItemIndicator className="shrink-0">
              <Icon name="check" />
            </SelectItemIndicator>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
