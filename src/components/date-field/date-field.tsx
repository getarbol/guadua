import {
  DateInput as DateInputPart,
  DateInputSegment as DateInputSegmentPart,
  createDateInputController,
} from '@ui-sdk/react/date-input';
import {
  TimeInput as TimeInputPart,
  TimeInputSegment as TimeInputSegmentPart,
  createTimeInputController,
} from '@ui-sdk/react/time-input';
import type { ComponentProps } from 'react';

import { composeClassName, styledPart } from '../parts';
import { segmentedField, segmentedFieldPart } from '../recipes';

/** One part of a date (the day, the month, the year) or the stroke between two, in Guadua's look. */
export const DateInputSegment = styledPart(DateInputSegmentPart, segmentedFieldPart);

/** One part of an hour, or the colon between two, in Guadua's look. */
export const TimeInputSegment = styledPart(TimeInputSegmentPart, segmentedFieldPart);

/**
 * A date written part by part, in the pill of a text field: ui-sdk's date input with every one of its props (`value`,
 * `onValueChange`, `granularity`, `min`, `max`, `locale`, `controller`). Its parts are Guadua's unless `children`
 * renders them. Language and clock are the page's; {@link DateField} fixes them as Colombia writes them.
 */
export function DateInputRoot({ className, children, ...props }: ComponentProps<typeof DateInputPart>) {
  return (
    <DateInputPart {...props} className={composeClassName(segmentedField, className)}>
      {children ??
        (({ segments }) =>
          segments.map((segment) => <DateInputSegment key={segment.key} segment={segment} />))}
    </DateInputPart>
  );
}

/** An hour written part by part, in the pill of a text field: ui-sdk's time input with every one of its props. */
export function TimeInputRoot({ className, children, ...props }: ComponentProps<typeof TimeInputPart>) {
  return (
    <TimeInputPart {...props} className={composeClassName(segmentedField, className)}>
      {children ??
        (({ segments }) =>
          segments.map((segment) => <TimeInputSegment key={segment.key} segment={segment} />))}
    </TimeInputPart>
  );
}

/**
 * A date written part by part with no pill around it: the value of a note or a sheet written in place, on the line
 * the screen draws. ui-sdk's date input with every one of its props; Guadua's parts inside unless `children` renders
 * them.
 */
export function InlineDateInput({ children, ...props }: ComponentProps<typeof DateInputPart>) {
  return (
    <DateInputPart {...props}>
      {children ??
        (({ segments }) =>
          segments.map((segment) => <DateInputSegment key={segment.key} segment={segment} />))}
    </DateInputPart>
  );
}

/** An hour written part by part with no pill around it, as {@link InlineDateInput} writes a date. */
export function InlineTimeInput({ children, ...props }: ComponentProps<typeof TimeInputPart>) {
  return (
    <TimeInputPart {...props}>
      {children ??
        (({ segments }) =>
          segments.map((segment) => <TimeInputSegment key={segment.key} segment={segment} />))}
    </TimeInputPart>
  );
}

export { createDateInputController, createTimeInputController };
export type { DateInputController } from '@ui-sdk/react/date-input';
export type { TimeInputController } from '@ui-sdk/react/time-input';

/**
 * A date a person knows by heart (a birth, a consultation), written part by part: day, month and year, a 24-hour
 * clock when `granularity` adds the time, whatever language the browser is in, because «07/12/2026» read as the
 * twelfth of July is a mistake a clinical record cannot afford. Its value is ISO 8601 (`'2026-12-07'`), and only once
 * every part is written. Name it with `aria-label`, or put it in a field with a label; in a TanStack form,
 * `DateInputField`. For another language or clock pass `locale` and `hourCycle`, as to any ui-sdk date input.
 *
 * @example
 * <DateField aria-label="Fecha de nacimiento" value={birth} onValueChange={setBirth} />
 */
export function DateField({
  locale = 'es-CO',
  hourCycle = 24,
  ...props
}: ComponentProps<typeof DateInputPart>) {
  return <DateInputRoot locale={locale} hourCycle={hourCycle} {...props} />;
}

/**
 * An hour written part by part, on a 24-hour clock, as Colombia writes it («09:58»). Its value is `'09:58'`, and only
 * once both parts are written. In a TanStack form, `TimeInputField`.
 *
 * @example
 * <TimeField aria-label="Hora de la toma" value={hour} onValueChange={setHour} />
 */
export function TimeField({
  locale = 'es-CO',
  hourCycle = 24,
  ...props
}: ComponentProps<typeof TimeInputPart>) {
  return <TimeInputRoot locale={locale} hourCycle={hourCycle} {...props} />;
}
