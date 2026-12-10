import type { ReactNode } from 'react';

import { useShellSettings } from './shell-settings';

/**
 * A page's title on a computer: the serif at 44 px, a count beside it on paper when the page lists things, and the
 * page's one main action at the right. On a phone the shell's bar says the title instead (`AppShell` `title`), so this
 * heading hides there. The count is written in the shell's `locale`.
 */
export function PageHeading({
  title,
  count = null,
  action,
}: {
  title: string;
  count?: number | null;
  action?: ReactNode;
}) {
  const { locale } = useShellSettings();
  return (
    <header className="hidden items-center justify-between gap-6 pt-7 pb-4 lg:flex">
      <h1 className="title-serif flex min-w-0 items-center gap-3 text-[44px] leading-[1.05] tracking-[-0.03em]">
        <span className="truncate">{title}</span>
        {count !== null && (
          <span className="figures bg-paper-2 text-ink inline-flex h-[26px] min-w-[26px] items-center justify-center rounded-full px-2.5 text-[16px] leading-none tracking-normal">
            {new Intl.NumberFormat(locale).format(count)}
          </span>
        )}
      </h1>
      {action}
    </header>
  );
}
