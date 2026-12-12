import {
  Popover as PopoverPart,
  PopoverArrow as PopoverArrowPart,
  PopoverClose as PopoverClosePart,
  PopoverContent as PopoverContentPart,
  PopoverDescription as PopoverDescriptionPart,
  PopoverShortcut,
  PopoverTitle as PopoverTitlePart,
  PopoverTrigger as PopoverTriggerPart,
  createPopoverController,
} from '@ui-sdk/react/popover';
import type { PopoverProps } from '@ui-sdk/react/popover';
import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { styledPart } from '../parts';
import { popoverArrow, popoverDescription, popoverSurface, popoverTitle } from '../recipes';

/**
 * The popover's root, ui-sdk's own: it draws nothing, and holds `open`, `onOpenChange`, `dismissible`, `controller`
 * and the rest of ui-sdk's options. Compose it with Guadua's parts when {@link Popover} does not fit.
 */
export const PopoverRoot = PopoverPart;

/** The button that opens it, unstyled: give it a look (`chip`, `button()`) or a product's element in `render`. */
export const PopoverTrigger = PopoverTriggerPart;

/** The white panel, beside its trigger, 8 px away unless `sideOffset` says otherwise. Its width is the caller's. */
export const PopoverContent = styledPart(PopoverContentPart, popoverSurface, { sideOffset: 8 });

/** The popover's name, which a screen reader reads as its title. */
export const PopoverTitle = styledPart(PopoverTitlePart, popoverTitle);

/** The fact under its name. */
export const PopoverDescription = styledPart(PopoverDescriptionPart, popoverDescription);

/** A button inside that closes it, unstyled: give it a look. */
export const PopoverClose = PopoverClosePart;

/** The point toward its trigger, white like the panel. */
export const PopoverArrow = styledPart(PopoverArrowPart, popoverArrow);

export { PopoverShortcut, createPopoverController };
export type { PopoverController, PopoverProps as PopoverRootProps } from '@ui-sdk/react/popover';

type ContentProps = ComponentProps<typeof PopoverContentPart>;

/**
 * A small task kept beside what opened it: filters, a person's card, a first step. Focus moves in, Escape and a press
 * outside close it, and focus returns to the trigger. The trigger is the product's own element; the panel is white,
 * with the room of a card. Open and close it from outside with `open` and `onOpenChange`, or a `controller`, as with
 * any ui-sdk popover; for a layout of its own, compose {@link PopoverRoot} and its parts.
 *
 * @example
 * <Popover trigger={<Button className={chip}>Filtros</Button>} title="Filtros" width={432}>…</Popover>
 */
export function Popover({
  trigger,
  title,
  description,
  children,
  width,
  side = 'bottom',
  align = 'start',
  sideOffset = 8,
  arrow = false,
  contentClassName,
  initialFocus,
  ...root
}: Omit<PopoverProps, 'children'> & {
  /** The element that opens it: a button of the product's, drawn with its own look. */
  trigger: ReactElement;
  /** Its name, read as the panel's title; leave it out only when the panel's words name it. */
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** The panel's width in px; it never grows past the screen less 24 px. */
  width?: number;
  side?: ContentProps['side'];
  align?: ContentProps['align'];
  sideOffset?: number;
  /** Draws the point toward the trigger. */
  arrow?: boolean;
  contentClassName?: string;
  /** Where focus goes on opening, as ui-sdk takes it; the first control by default. */
  initialFocus?: ContentProps['initialFocus'];
}) {
  return (
    <PopoverRoot {...root}>
      <PopoverTrigger render={trigger} />
      <PopoverContent
        side={side}
        align={align}
        sideOffset={sideOffset}
        initialFocus={initialFocus}
        className={contentClassName}
        style={width === undefined ? undefined : { width }}
      >
        {arrow && <PopoverArrow />}
        {title !== undefined && <PopoverTitle>{title}</PopoverTitle>}
        {description !== undefined && <PopoverDescription>{description}</PopoverDescription>}
        {(title !== undefined || description !== undefined) && children !== undefined ? (
          <div className="mt-3">{children}</div>
        ) : (
          children
        )}
      </PopoverContent>
    </PopoverRoot>
  );
}
