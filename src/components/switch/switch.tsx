import { Switch as SwitchPart, SwitchThumb } from '@ui-sdk/react/switch';
import type { ReactNode } from 'react';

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
  const track = small ? 'h-5 w-[34px]' : 'h-6 w-10';
  const thumb = small
    ? 'size-[14px] data-checked:translate-x-[14px]'
    : 'size-[18px] data-checked:translate-x-4';
  const part = (
    <SwitchPart
      checked={checked}
      onCheckedChange={(next) => {
        onChange(next);
      }}
      aria-label={children ? undefined : label}
      disabled={disabled}
      className={`${track} bg-sand data-checked:bg-ink focus-visible:outline-ink relative shrink-0 rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 data-disabled:opacity-45`}
    >
      <SwitchThumb
        className={`${thumb} ease-brand absolute top-[3px] left-[3px] rounded-full bg-white shadow-sm transition-transform duration-250`}
      />
    </SwitchPart>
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
