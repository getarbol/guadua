import type { CSSProperties } from 'react';

import { ICONS } from './icons';
import type { IconName } from './icons';

export type { IconName };

/** What an icon that stands alone may ask for, by the control it is in (docs/ui-system.md, "Icons"). */
export type IconSize = 12 | 14 | 16 | 18 | 20 | 22;

/**
 * An icon. Beside words it asks for nothing: it takes their size and two pixels more, whatever they are. Alone in a
 * control it says `size`. The rule that paints both is `.ui-icon`, in theme.css.
 */
export function Icon({
  name,
  size,
  label,
  className,
}: {
  name: IconName;
  size?: IconSize;
  label?: string;
  className?: string;
}) {
  return (
    <svg
      className={className ? `ui-icon ${className}` : 'ui-icon'}
      style={size ? iconSize(size) : undefined}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  );
}

/** The `--icon-size` the stylesheet reads (theme.css, `.ui-icon`): React's style type knows no custom property. */
function iconSize(size: IconSize): CSSProperties {
  const property = '--icon-size' as string;
  return { [property]: `${size}px` };
}
