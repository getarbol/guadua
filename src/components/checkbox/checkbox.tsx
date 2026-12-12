import {
  Checkbox as CheckboxPart,
  CheckboxGroup as CheckboxGroupPart,
  CheckboxIndicator as CheckboxIndicatorPart,
  createCheckboxController,
  createCheckboxGroupController,
} from '@ui-sdk/react/checkbox';
import type { ComponentProps, ReactNode } from 'react';

import { Icon } from '../icon/icon';
import { styledPart } from '../parts';
import { checkboxControl } from '../recipes';

/** The box itself, 18 px: a line when unchecked, ink when checked. Takes every prop ui-sdk documents. */
export const CheckboxRoot = styledPart(CheckboxPart, checkboxControl);

/** What shows inside while checked: give it the check (or a minus while `indeterminate`). */
export const CheckboxIndicator = CheckboxIndicatorPart;

/** A group of checkboxes that share one value, a list of what is checked. */
export const CheckboxGroup = styledPart(CheckboxGroupPart, 'grid gap-1');

export { createCheckboxController, createCheckboxGroupController };
export type { CheckboxController, CheckboxGroupController, CheckedState } from '@ui-sdk/react/checkbox';

/**
 * A yes or no that is sent with a form or chosen among several (rows to act on together, the people to invite). For a
 * setting that applies at once use `Switch`. With `children` the words beside it are its label and a press on them
 * checks it; alone, name it with `aria-label`. It takes ui-sdk's `checked`, `defaultChecked`, `onCheckedChange`,
 * `name` and `controller`, and shows a minus while `indeterminate`.
 *
 * @example
 * <Checkbox checked={invite} onCheckedChange={(next) => setInvite(next === true)}>Invitar por correo</Checkbox>
 */
export function Checkbox({
  children,
  className,
  ...props
}: Omit<ComponentProps<typeof CheckboxPart>, 'children' | 'className'> & {
  /** The words beside it, which are its label. */
  children?: ReactNode;
  /** The label's own classes, or the box's when there are no words. */
  className?: string;
}) {
  const box = (
    <CheckboxRoot {...props} className={children === undefined ? className : undefined}>
      <CheckboxIndicator>
        {(state) => <Icon name={state.indeterminate ? 'minus' : 'check'} size={14} />}
      </CheckboxIndicator>
    </CheckboxRoot>
  );
  if (children === undefined) {
    return box;
  }
  return (
    <label
      className={`text-ink inline-flex cursor-pointer items-center gap-2.5 text-[15px] select-none has-data-disabled:cursor-default has-data-disabled:opacity-45 ${className ?? ''}`}
    >
      {box}
      {children}
    </label>
  );
}
