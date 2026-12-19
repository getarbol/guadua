import {
  SegmentedControl,
  SegmentedControlIndicator as SegmentedControlIndicatorPart,
  SegmentedControlItem as SegmentedControlItemPart,
  createSegmentedControlController,
} from '@ui-sdk/react/segmented-control';

import { styledPart } from '../parts';
import { hitBridge, segmentPill } from '../recipes';

/*
 * On a touch screen each option is reached from 5 px above and below its pill, so a 32 px option is a 42 px target
 * without the track growing (docs/ui-system.md, targets of at least 40 px on a phone).
 */
const ITEM = `${hitBridge} pointer-coarse:before:-inset-y-[5px] text-ink-2 hover:text-ink focus-visible:outline-ink data-checked:text-ink relative z-[1] rounded-full whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 data-checked:font-medium data-disabled:cursor-default`;

/*
 * The parts of a segmented choice, wearing SegmentedChoice's look, for one the ready-made component does not draw (an
 * icon in an option, a `controller`). Every prop ui-sdk documents reaches them.
 */

/** The ghost track. Takes ui-sdk's `value`, `onValueChange`, `disabled` and `controller`; name it with `aria-label`. */
export const SegmentedControlRoot = styledPart(
  SegmentedControl,
  'bg-ghost relative inline-flex max-w-full gap-0.5 rounded-full p-[3px]'
);

/** One option: 32 px (40 px under a finger) and 14 px words, medium while chosen. */
export const SegmentedControlItem = styledPart(
  SegmentedControlItemPart,
  `h-8 px-[13px] text-[14px] pointer-coarse:h-10 ${ITEM}`
);

/** The white pill that slides to the chosen option. */
export const SegmentedControlIndicator = styledPart(SegmentedControlIndicatorPart, segmentPill);

export { createSegmentedControlController };
export type { SegmentedControlController } from '@ui-sdk/react/segmented-control';

/**
 * One choice among a few (views, periods, sort). The white pill slides to the selected option.
 * Prefer this over a select when every option should stay visible; use {@link Switch} for on/off.
 */
export function SegmentedChoice<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
  wide = false,
  className = '',
}: {
  /** Accessible name of the control group. */
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  /** Stretch to the container width (filters on a toolbar). */
  wide?: boolean;
  className?: string;
}) {
  const track = wide ? 'flex w-full' : 'inline-flex max-w-full';
  // Under a finger every option is a 40 px target, as the system asks of a phone.
  const size = wide
    ? 'h-[38px] flex-1 text-[15px] pointer-coarse:h-10'
    : 'h-8 px-[13px] text-[14px] pointer-coarse:h-10';
  const onValueChange = (next: string | null) => {
    const option = options.find((item) => item.value === next);
    if (option) {
      onChange(option.value);
    }
  };
  return (
    <SegmentedControl
      aria-label={label}
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      className={`${track} bg-ghost relative gap-0.5 rounded-full p-[3px] ${className}`}
    >
      <SegmentedControlIndicatorPart className={segmentPill} />
      {options.map((option) => (
        <SegmentedControlItemPart key={option.value} value={option.value} className={`${size} ${ITEM}`}>
          {option.label}
        </SegmentedControlItemPart>
      ))}
    </SegmentedControl>
  );
}
