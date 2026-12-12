import {
  HoverCard as HoverCardPart,
  HoverCardArrow as HoverCardArrowPart,
  HoverCardContent as HoverCardContentPart,
  HoverCardTrigger as HoverCardTriggerPart,
  createHoverCardController,
} from '@ui-sdk/react/hover-card';
import type { HoverCardProps } from '@ui-sdk/react/hover-card';
import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { styledPart } from '../parts';
import { hoverCardSurface, popoverArrow } from '../recipes';

/** The hover card's root, ui-sdk's own: `open`, `onOpenChange`, `delay`, `closeDelay` and `controller` live here. */
export const HoverCardRoot = HoverCardPart;

/** The link it shows more of, unstyled: it stays a link, so a press still goes where it says. */
export const HoverCardTrigger = HoverCardTriggerPart;

/** The white card, 8 px from its trigger unless `sideOffset` says otherwise. */
export const HoverCardContent = styledPart(HoverCardContentPart, hoverCardSurface, { sideOffset: 8 });

/** The point toward its trigger. */
export const HoverCardArrow = styledPart(HoverCardArrowPart, popoverArrow);

export { createHoverCardController };
export type { HoverCardProps as HoverCardRootProps } from '@ui-sdk/react/hover-card';

type ContentProps = ComponentProps<typeof HoverCardContentPart>;

/**
 * More about a link while the pointer rests on it or focus stays on it: where a source comes from, who a name is. The
 * card is a preview, never the only way to what it shows, because a finger cannot hover: the trigger stays a link that
 * goes there. For a task beside a button use {@link Popover}; for the name of an icon, `Tip`.
 *
 * @example
 * <HoverCard trigger={<a href={url}>Guía de HTA</a>}>Ministerio de Salud · 2024</HoverCard>
 */
export function HoverCard({
  trigger,
  children,
  side = 'top',
  align = 'center',
  sideOffset = 8,
  delay = 400,
  arrow = false,
  contentClassName,
  ...root
}: Omit<HoverCardProps, 'children'> & {
  /** The link, an element of the product's. */
  trigger: ReactElement;
  children: ReactNode;
  side?: ContentProps['side'];
  align?: ContentProps['align'];
  sideOffset?: number;
  /** Draws the point toward the trigger. */
  arrow?: boolean;
  /** The card's own classes, after Guadua's: a width other than 300 px (`w-[360px]`). */
  contentClassName?: string;
}) {
  return (
    <HoverCardRoot delay={delay} {...root}>
      <HoverCardTrigger render={trigger} />
      <HoverCardContent side={side} align={align} sideOffset={sideOffset} className={contentClassName}>
        {arrow && <HoverCardArrow />}
        {children}
      </HoverCardContent>
    </HoverCardRoot>
  );
}
