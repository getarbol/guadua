import { Toggle as TogglePart } from '@ui-sdk/react/toggle';

import { styledPart } from '../parts';

/**
 * A chip that stays pressed: white with the control's line, ink with white words while pressed. A list's «only mine»
 * beside its filters: one switch of a view, with a word, where a Switch would read as a setting.
 */
export const toggleChip =
  'steady-hit focus-visible:outline-ink text-ink-2 hover:bg-paper hover:text-ink data-pressed:bg-ink data-pressed:hover:bg-ink-2 shadow-control inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 text-[14px] whitespace-nowrap transition-[background-color,color,box-shadow,scale] duration-150 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.97] data-pressed:text-white data-pressed:shadow-none';

/**
 * ui-sdk's toggle as a chip ({@link toggleChip}), with every prop it takes: `pressed`, `defaultPressed`,
 * `onPressedChange`, `disabled`, `render`.
 *
 * @example
 * <Toggle pressed={mine} onPressedChange={setMine}><Icon name="user" />Mis pacientes</Toggle>
 */
export const Toggle = styledPart(TogglePart, toggleChip);
