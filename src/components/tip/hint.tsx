import { Tooltip, TooltipArrow, TooltipContent, TooltipTrigger } from '@ui-sdk/react/tooltip';
import type { ReactElement } from 'react';

import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { tooltipArrow, tooltipBubble, tooltipEnter, tooltipGrow, tooltipSentence } from './tooltip-styles';

export function Hint({
  label,
  side = 'top',
  children,
}: {
  label: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  children: string;
}) {
  return (
    <Tooltip delay={150} type="description">
      <TooltipTrigger
        render={
          <Button
            aria-label={label}
            className="text-faint hover:text-ink focus-visible:outline-ink grid size-6 shrink-0 place-items-center rounded-full transition-colors focus-visible:outline-2"
          />
        }
      >
        <Icon name="info" />
      </TooltipTrigger>
      <TooltipContent
        side={side}
        sideOffset={8}
        className={`${tooltipBubble} ${tooltipGrow} ${tooltipEnter} ${tooltipSentence}`}
      >
        {children}
        <TooltipArrow className={`bg-block size-2.5 rotate-45 rounded-[2px] ${tooltipArrow}`} />
      </TooltipContent>
    </Tooltip>
  );
}

export function Explain({
  text,
  side = 'top',
  children,
}: {
  text: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  children: ReactElement;
}) {
  return (
    <Tooltip delay={500} type="description">
      <TooltipTrigger render={children} />
      <TooltipContent
        side={side}
        sideOffset={8}
        className={`${tooltipBubble} ${tooltipGrow} ${tooltipEnter} ${tooltipSentence}`}
      >
        {text}
        <TooltipArrow className={`bg-block size-2.5 rotate-45 rounded-[2px] ${tooltipArrow}`} />
      </TooltipContent>
    </Tooltip>
  );
}
