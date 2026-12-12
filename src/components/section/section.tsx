import type { ReactNode } from 'react';

import { useShellSettings } from '../shell/shell-settings';

/**
 * A titled part of a page (a settings page's «Miembros», «Claves»): a serif title, how many things it holds in a pill
 * beside it, and its one action at the right, over its content. A count of zero is not shown: the empty state says it.
 * The count is written in the shell's `locale`. The list under it is usually a `settingsPanel` of `settingsRow`s.
 *
 * @example
 * <Section title="Miembros" count={members.length} action={<Button className={button()}>Invitar</Button>}>
 *   <ul className={settingsPanel}>…</ul>
 * </Section>
 */
export function Section({
  title,
  count,
  action,
  children,
  className = '',
}: {
  /** The section's name, in sentence case. Without it the section is only its content. */
  title?: ReactNode;
  /** How many things it holds; hidden when 0 or absent. */
  count?: number;
  /** The section's one action (a button, a link). */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const { locale } = useShellSettings();
  return (
    <section className={`grid gap-3.5 ${className}`}>
      {title !== undefined && (
        <header className="flex min-h-9 items-center justify-between gap-4">
          <h2 className="title-serif flex min-w-0 items-center gap-2.5 text-[22px] leading-[1.15] tracking-[-0.02em]">
            <span className="truncate">{title}</span>
            {count !== undefined && count > 0 && (
              <span className="bg-paper-2 text-ink inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full px-2 text-[13px] leading-none tracking-normal">
                {new Intl.NumberFormat(locale).format(count)}
              </span>
            )}
          </h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
