import type { HTMLAttributes, ReactNode } from 'react';

import { Icon } from '../icon/icon';
import { joinClasses } from '../parts';
import { plainLink } from './nav-link';
import type { RenderLink } from './nav-link';
import { PhoneAction } from './phone-action';
import { useShellSettings } from './shell-settings';

/** Where a page's «back» goes, and its word: the list the record came from («Pacientes»). */
export interface PageBack {
  /** The address of the page to go back to, with its search when it keeps one. */
  href: string;
  /** The page's name, as the sidebar says it. */
  label: string;
}

/**
 * The page's title, in the serif at 44 px: the one `h1` of a page on a computer. Its children are the title and,
 * beside it, a {@link PageCount}. Part of {@link PageHeading}, for a heading that draws something of its own.
 *
 * @example
 * <PageTitle>
 *   <span className="truncate">Pacientes</span>
 *   <PageCount count={1284} />
 * </PageTitle>
 */
export function PageTitle({ className, children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h1
      {...props}
      className={joinClasses(
        'title-serif flex min-w-0 items-center gap-3 text-[44px] leading-[1.05] tracking-[-0.03em]',
        className
      )}
    >
      {children}
    </h1>
  );
}

/**
 * How many things a list page holds, in a pill on paper beside its title, written in the shell's `locale`. `cap` is
 * the most the list counts: a count at it reads «1.000+», so a total the API stopped counting never looks exact.
 * `label` is what a screen reader hears instead of the bare number («1.284 pacientes»); without it, the number.
 *
 * @example
 * <PageCount count={1000} cap={1000} label={(count) => `${count} pacientes o más`} />
 */
export function PageCount({
  count,
  cap,
  label,
  className,
}: {
  /** How many. */
  count: number;
  /** The most the list counts; at or past it the pill reads «cap+». No cap by default. */
  cap?: number;
  /** What a screen reader hears, from the count as written («1.284»). The bare number by default. */
  label?: (written: string) => string;
  /** Classes after Guadua's. */
  className?: string;
}) {
  const { locale } = useShellSettings();
  const capped = cap !== undefined && count >= cap;
  const written = new Intl.NumberFormat(locale).format(capped ? cap : count);
  const shown = capped ? `${written}+` : written;
  const pill = joinClasses(
    'figures bg-paper-2 text-ink inline-flex h-[26px] min-w-[26px] shrink-0 items-center justify-center rounded-full px-2.5 text-[16px] leading-none tracking-normal',
    className
  );
  if (!label) {
    return <span className={pill}>{shown}</span>;
  }
  return (
    <span className={pill}>
      <span aria-hidden>{shown}</span>
      <span className="sr-only">{label(shown)}</span>
    </span>
  );
}

/**
 * The page's actions at the right of its title: the secondary ones first, in `line` or `soft`, and the one `ink`
 * action last. Part of {@link PageHeading}.
 *
 * @example
 * <PageActions>
 *   <Button className={button()}>Exportar</Button>
 *   <Button className={button({ tone: 'ink' })}>Nuevo paciente</Button>
 * </PageActions>
 */
export function PageActions({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...props} className={joinClasses('flex shrink-0 items-center gap-2.5', className)}>
      {children}
    </div>
  );
}

/**
 * A fact under a page's title that a person needs and the page does not say elsewhere (whose record they are
 * editing), never a sentence that repeats the title or explains the screen. Shown on a phone too, where the title
 * is in the shell's bar. Part of {@link PageHeading}.
 *
 * @example
 * <PageDescription>Marta Lucía Gómez Restrepo · CC 12.345.678</PageDescription>
 */
export function PageDescription({ className, children, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p {...props} className={joinClasses('text-muted m-0 max-w-[72ch] text-[15px] leading-[1.5]', className)}>
      {children}
    </p>
  );
}

/** The link back above a page's title on a computer: a quiet pill with a chevron, as the phone's bar draws it. */
const BACK_LINK =
  'steady-hit text-ink-2 hover:bg-paper hover:text-ink -ml-2.5 inline-flex h-9 items-center gap-1 self-start rounded-full pr-3 pl-1.5 text-[15px] whitespace-nowrap transition-[background-color,color,scale] duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink';

/**
 * A page's title on a computer: the serif at 44 px, a count beside it on paper when the page lists things, and its
 * actions at the right, the one main action last. On a phone the shell's bar says the title instead (`AppShell`
 * `title`), so the title row hides there; `phoneAction` goes into that bar (through {@link PhoneAction}) and
 * `description` stays under it. `back` draws a link above the title to the page the person came from, through the
 * product's router (`renderLink`, the same one the `Sidebar` takes). The count is written in the shell's `locale`.
 *
 * Use it once, at the top of every page (inside `Page`); the parts (`PageTitle`, `PageCount`, `PageActions`,
 * `PageDescription`) are for a heading that draws something of its own.
 *
 * @example
 * <PageHeading
 *   title="Pacientes"
 *   count={patients.length}
 *   countLabel={(count) => `${count} pacientes`}
 *   actions={<Button className={button()}>Exportar</Button>}
 *   action={<Button className={button({ tone: 'ink' })}><Icon name="plus" />Nuevo paciente</Button>}
 *   phoneAction={<Button className={button({ tone: 'ink', size: 'sm' })}><Icon name="plus" />Nuevo</Button>}
 * />
 */
export function PageHeading({
  title,
  count = null,
  countLabel,
  countCap,
  action,
  actions,
  phoneAction,
  description,
  back,
  renderLink = plainLink,
  className,
}: {
  /** The page's name, in sentence case, as the sidebar and the browser's tab say it. */
  title: ReactNode;
  /** How many things the page lists; `null` (the default) shows no pill, as when the total is unknown. */
  count?: number | null;
  /** What a screen reader hears for the count, from the count as written. The bare number by default. */
  countLabel?: (written: string) => string;
  /** The most the list counts: at or past it the pill reads «1.000+». No cap by default. */
  countCap?: number;
  /** The page's one main action (an `ink` button or link), at the right. None by default. */
  action?: ReactNode;
  /** Secondary actions, before the main one, in `line` or `soft`. None by default. */
  actions?: ReactNode;
  /** The main action for the phone's bar, small or as an icon. None by default. */
  phoneAction?: ReactNode;
  /** A fact the person needs under the title. None by default. */
  description?: ReactNode;
  /** A link back above the title, on a computer. None by default. */
  back?: PageBack;
  /** Draws the back link with the product's router. A plain anchor by default. */
  renderLink?: RenderLink;
  /** Classes after Guadua's, on the header. */
  className?: string;
}) {
  const hasActions = action !== undefined || actions !== undefined;
  return (
    <header
      className={joinClasses('pt-1 pb-4 lg:pt-7', description === undefined && 'max-lg:hidden', className)}
    >
      {back !== undefined && (
        <div className="mb-2 hidden lg:flex">
          {renderLink({
            href: back.href,
            className: BACK_LINK,
            children: (
              <>
                <Icon name="chevron-left" />
                {back.label}
              </>
            ),
          })}
        </div>
      )}
      <div className="hidden items-center justify-between gap-6 lg:flex">
        <PageTitle>
          <span className="truncate">{title}</span>
          {count !== null && <PageCount count={count} cap={countCap} label={countLabel} />}
        </PageTitle>
        {hasActions && (
          <PageActions>
            {actions}
            {action}
          </PageActions>
        )}
      </div>
      {description !== undefined && <PageDescription className="lg:mt-2">{description}</PageDescription>}
      {phoneAction !== undefined && <PhoneAction>{phoneAction}</PhoneAction>}
    </header>
  );
}
