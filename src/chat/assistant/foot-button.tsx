import type { ReactNode } from 'react';

import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import type { IconName } from '../../components/icon/icon';

/** One of the quiet rows at the foot of the history: what the assistant made, what it remembers, the permission. */
export function FootButton({
  icon,
  onClick,
  children,
}: {
  icon: IconName;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      onClick={onClick}
      className="text-ink-2 hover:bg-ghost hover:text-ink flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-start text-[14px] transition-colors duration-150"
    >
      <Icon name={icon} className="text-muted shrink-0" />
      <span className="min-w-0 flex-1 truncate">{children}</span>
    </Button>
  );
}
