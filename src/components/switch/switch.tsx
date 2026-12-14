import {
  Switch as SwitchPart,
  SwitchThumb as SwitchThumbPart,
  createSwitchController,
} from '@ui-sdk/react/switch';
import type { ComponentProps, ReactNode } from 'react';

import { composeClassName } from '../parts';

const TRACK =
  'bg-sand data-checked:bg-ink focus-visible:outline-ink relative shrink-0 rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 data-disabled:opacity-45';

const THUMB =
  'ease-brand absolute top-[3px] left-[3px] rounded-full bg-white shadow-sm transition-transform dark:bg-ink-2 dark:data-checked:bg-white duration-250';

const TRACK_SIZE = { md: 'h-6 w-10', sm: 'h-5 w-[34px]' };
const THUMB_SIZE = {
  md: 'size-[18px] data-checked:translate-x-4',
  sm: 'size-[14px] data-checked:translate-x-[14px]',
};

/*
 * The parts of a switch, wearing Switch's look, for one the ready-made `Switch` does not draw (a form's `name`, a
 * `controller`, `defaultChecked`). Every prop ui-sdk documents reaches them; `size` must match on root and thumb.
 */

/** The track: sand when off, ink when on. Takes ui-sdk's `checked`, `onCheckedChange`, `name` and `controller`. */
export function SwitchRoot({
  size = 'md',
  className,
  ...props
}: ComponentProps<typeof SwitchPart> & { size?: 'md' | 'sm' }) {
  return <SwitchPart {...props} className={composeClassName(`${TRACK_SIZE[size]} ${TRACK}`, className)} />;
}

/** The white thumb, which slides across in 250 ms. */
export function SwitchThumb({
  size = 'md',
  className,
  ...props
}: ComponentProps<typeof SwitchThumbPart> & { size?: 'md' | 'sm' }) {
  return (
    <SwitchThumbPart {...props} className={composeClassName(`${THUMB_SIZE[size]} ${THUMB}`, className)} />
  );
}

export { createSwitchController };
export type { SwitchController } from '@ui-sdk/react/switch';

/**
 * A reversible setting that applies at once (no submit). Pass `children` for a visible label; alone,
 * `label` is the accessible name. For one-of-few views use {@link SegmentedChoice}.
 */
export function Switch({
  checked,
  onChange,
  label,
  small = false,
  disabled = false,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Accessible name when there are no children; still required with children for consistency. */
  label: string;
  /** Compact track for dense toolbars. */
  small?: boolean;
  disabled?: boolean;
  /** Visible label drawn beside the control. */
  children?: ReactNode;
}) {
  const size = small ? 'sm' : 'md';
  const part = (
    <SwitchRoot
      size={size}
      checked={checked}
      onCheckedChange={(next) => {
        onChange(next);
      }}
      aria-label={children ? undefined : label}
      disabled={disabled}
    >
      <SwitchThumb size={size} />
    </SwitchRoot>
  );
  if (!children) {
    return part;
  }
  return (
    <label className="text-ink inline-flex cursor-pointer items-center gap-2.5 text-[15px] select-none has-data-disabled:cursor-default">
      {part}
      {children}
    </label>
  );
}
