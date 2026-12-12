import {
  Tooltip,
  TooltipArrow as TooltipArrowPart,
  TooltipContent as TooltipContentPart,
  TooltipShortcut,
  TooltipTrigger,
  createTooltipController,
} from '@ui-sdk/react/tooltip';
import type { TooltipController } from '@ui-sdk/react/tooltip';
import { useState } from 'react';
import type { ReactElement, ReactNode } from 'react';

import { styledPart } from '../parts';
import { tooltipArrow, tooltipBubble, tooltipEnter, tooltipGrow, tooltipSlide } from './tooltip-styles';

export { Explain, Hint } from './hint';

/*
 * The parts of a tip, wearing Tip's look, for one the ready-made tips do not draw. Every prop ui-sdk documents reaches
 * them: `open`, `onOpenChange`, `delay`, `type` and `controller` on the root.
 */

/** A tip's root, ui-sdk's own. Say what it is with `type`: `label` names an icon, `description` explains. */
export const TooltipRoot = Tooltip;

/** The ink bubble: white 14 px on one line, 8 px from its trigger unless `sideOffset` says otherwise. */
export const TooltipContent = styledPart(
  TooltipContentPart,
  `${tooltipBubble} ${tooltipGrow} ${tooltipEnter}`,
  {
    sideOffset: 8,
  }
);

/** The bubble's point toward its trigger. */
export const TooltipArrow = styledPart(
  TooltipArrowPart,
  `bg-ink size-2.5 rotate-45 rounded-[2px] ${tooltipArrow}`
);

/** Unstyled, as ui-sdk ships them: the trigger is the product's element, in `render`. */
export { TooltipShortcut, TooltipTrigger, createTooltipController };
export type { TooltipController } from '@ui-sdk/react/tooltip';

export function Tip({
  label,
  side = 'right',
  sideOffset = 12,
  group,
  children,
}: {
  label: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  sideOffset?: number;
  group?: TipGroup;
  children: ReactElement;
}) {
  if (group) {
    return <TooltipTrigger controller={group} payload={label} render={children} />;
  }
  return (
    <Tooltip delay={300} type="label">
      <TooltipTrigger render={children} />
      <TooltipContentPart
        side={side}
        sideOffset={sideOffset}
        className={`${tooltipBubble} ${tooltipGrow} ${tooltipEnter}`}
      >
        {label}
        <TooltipArrowPart className={`bg-ink size-2.5 rotate-45 rounded-[2px] ${tooltipArrow}`} />
      </TooltipContentPart>
    </Tooltip>
  );
}

/** One tip many triggers share. What it says is a label, or a value with what qualifies it (`tooltipAside`). */
export type TipGroup = TooltipController<ReactNode>;

export function useTipGroup(): TipGroup {
  const [group] = useState(() => createTooltipController<ReactNode>());
  return group;
}

export function TipGroupBubble({
  group,
  side = 'right',
  sideOffset = 12,
}: {
  group: TipGroup;
  side?: 'top' | 'right' | 'bottom' | 'left';
  sideOffset?: number;
}) {
  return (
    <Tooltip controller={group} delay={300} closeDelay={120} type="description">
      <TooltipContentPart<ReactNode>
        side={side}
        sideOffset={sideOffset}
        className={`${tooltipBubble} ${tooltipEnter} ${tooltipSlide}`}
      >
        {(state) => (
          <>
            {state.payload}
            <TooltipArrowPart className={`bg-ink size-2.5 rotate-45 rounded-[2px] ${tooltipArrow}`} />
          </>
        )}
      </TooltipContentPart>
    </Tooltip>
  );
}
