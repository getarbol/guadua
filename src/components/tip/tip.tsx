import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
  createTooltipController,
} from '@ui-sdk/react/tooltip';
import type { TooltipController } from '@ui-sdk/react/tooltip';
import { useState } from 'react';
import type { ReactElement, ReactNode } from 'react';

import { tooltipArrow, tooltipBubble, tooltipEnter, tooltipGrow, tooltipSlide } from './tooltip-styles';

export { Explain, Hint } from './hint';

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
      <TooltipContent
        side={side}
        sideOffset={sideOffset}
        className={`${tooltipBubble} ${tooltipGrow} ${tooltipEnter}`}
      >
        {label}
        <TooltipArrow className={`bg-ink size-2.5 rotate-45 rounded-[2px] ${tooltipArrow}`} />
      </TooltipContent>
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
      <TooltipContent<ReactNode>
        side={side}
        sideOffset={sideOffset}
        className={`${tooltipBubble} ${tooltipEnter} ${tooltipSlide}`}
      >
        {(state) => (
          <>
            {state.payload}
            <TooltipArrow className={`bg-ink size-2.5 rotate-45 rounded-[2px] ${tooltipArrow}`} />
          </>
        )}
      </TooltipContent>
    </Tooltip>
  );
}
