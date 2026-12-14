import type { ReactNode } from 'react';

import { useShellSettings } from '../shell/shell-settings';

/** Where a {@link Section} writes its name: over its content, or beside it on a computer. */
export type SectionLayout = 'over' | 'beside';

const BESIDE =
  'border-hairline min-w-0 gap-x-16 gap-y-3 border-t py-8 max-lg:grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:py-10';
const BESIDE_HEADER =
  'flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-3 lg:flex-col lg:flex-nowrap lg:items-start lg:justify-start lg:gap-y-4';

/**
 * A titled part of a page (a settings page's «Miembros», «Claves»): a serif title, how many things it holds in a pill
 * beside it, and its one action at the right, over its content. A count of zero is not shown: the empty state says it.
 * The count is written in the shell's `locale`. The list under it is usually a `settingsPanel` of `settingsRow`s.
 *
 * `layout="beside"` is a chapter of a page: on a computer its name and its action stand at the left and its content at
 * the right, plain rows between hairlines instead of a panel, so a page of many settings reads down one column.
 *
 * @example
 * <Section title="Miembros" count={members.length} action={<Button className={button()}>Invitar</Button>}>
 *   <ul className={settingsPanel}>…</ul>
 * </Section>
 */
export function Section({
  title,
  description,
  count,
  action,
  tour,
  layout = 'over',
  children,
  className = '',
}: {
  /** The section's name, in sentence case. Without it the section is only its content. */
  title?: ReactNode;
  /**
   * What the section is, in a quiet line under its name: for a word a person meets once (single sign-on, a directory),
   * said where it is read rather than behind an icon.
   */
  description?: ReactNode;
  /** Its `data-tour`, for a step of the page's first steps (`Tour`). */
  tour?: string;
  /** How many things it holds; hidden when 0 or absent. */
  count?: number;
  /** The section's one action (a button, a link). */
  action?: ReactNode;
  /** The name `over` its content (default), or `beside` it on a computer. */
  layout?: SectionLayout;
  children: ReactNode;
  className?: string;
}) {
  const { locale } = useShellSettings();
  const beside = layout === 'beside';
  return (
    <section className={`grid ${beside ? BESIDE : 'gap-3.5'} ${className}`}>
      {title !== undefined && (
        <header
          data-tour={tour}
          className={beside ? BESIDE_HEADER : 'flex min-h-9 items-center justify-between gap-4'}
        >
          <div className={`grid min-w-0 gap-1.5 ${beside ? '' : 'flex-1'}`}>
            <h2
              className={`title-serif flex min-w-0 items-center gap-2.5 leading-[1.15] tracking-[-0.02em] ${beside ? 'text-[28px]' : 'text-[22px]'}`}
            >
              <span className={beside ? '' : 'truncate'}>{title}</span>
              {count !== undefined && count > 0 && (
                <span className="bg-paper-2 text-ink inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full px-2 text-[13px] leading-none tracking-normal">
                  {new Intl.NumberFormat(locale).format(count)}
                </span>
              )}
            </h2>
            {description && (
              <p className="text-muted m-0 max-w-[40ch] text-[14px] leading-[1.5]">{description}</p>
            )}
          </div>
          {action}
        </header>
      )}
      {beside ? <div className="min-w-0 lg:-mt-3.5">{children}</div> : children}
    </section>
  );
}
