import { Fragment, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';

import { ActionMenu } from '../../components/action-menu/action-menu';
import type { MenuAction } from '../../components/action-menu/action-menu';
import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { joinClasses } from '../../components/parts';
import { button } from '../../components/recipes';
import { plainLink } from '../../components/shell/nav-link';
import type { RenderLink } from '../../components/shell/nav-link';
import type { PageBack } from '../../components/shell/page-heading';
import { useScrolledPast } from '../../hooks/use-scrolled-past';
import { Property, PropertyList } from '../property-list/property-list';

/** The words a {@link RecordHeader} says on its own, in Spanish by default. */
export interface RecordHeaderLabels {
  /** Names the «…» menu for a screen reader. */
  menu: string;
  /** The word of a fact nobody recorded. */
  add: string;
  /** Names that button for a screen reader, given what is missing («la aseguradora»). */
  addThing: (thing: string) => string;
}

const LABELS: RecordHeaderLabels = {
  menu: 'Más acciones',
  add: 'Agregar',
  addThing: (thing) => `Agregar ${thing}`,
};

/** One fact under a record's name, as data: {@link RecordHeader}'s `facts`. */
export interface RecordFact {
  /** Its name, in sentence case: «Documento», «Aseguradora». It is drawn in small capitals. */
  label: string;
  /** Its value. Nothing (`null`, `undefined`, `''`) shows `AddFact` when `onAdd` is given and leaves the fact out otherwise. */
  value?: ReactNode;
  /** Opens where it is recorded (the record's edit dialog, on its field), for a fact nobody recorded yet. */
  onAdd?: () => void;
  /** What is missing, as `onAdd`'s button names it: «la aseguradora». Default: the label in lower case. */
  addLabel?: string;
  /** The whole row while the facts are narrow, and the first place once wide (a patient's name). */
  wide?: boolean;
}

/**
 * The facts under a record's name: a small-caps label over each value, in pairs while the space is narrow and on one
 * line divided by hairlines once it has 600 px (a container query, so it fits a page, a column or a panel). It is a
 * {@link PropertyList} with `layout="row"`; give it {@link Fact}s.
 *
 * @example
 * <Facts>
 *   <Fact label="Documento"><DocumentId type="CC" number="12345678" /></Fact>
 *   <Fact label="Aseguradora">{patient.insurer ?? <AddFact label="la aseguradora" onAdd={editInsurer} />}</Fact>
 * </Facts>
 */
export function Facts({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <PropertyList layout="row" className={className}>
      {children}
    </PropertyList>
  );
}

/**
 * One fact of {@link Facts}: its small-caps label over its value, which is cut with «…» rather than wrapped. A fact
 * nobody recorded is either left out or an {@link AddFact}, never a dash.
 *
 * @example
 * <Fact label="Teléfono"><a href="tel:+573001234567">300 123 4567</a></Fact>
 */
export function Fact({
  label,
  wide = false,
  className,
  children,
}: {
  /** Its name, in sentence case: «Nacimiento». */
  label: string;
  /** The whole row while the facts are narrow, and the first place once wide. Default `false`. */
  wide?: boolean;
  /** Classes for the fact. */
  className?: string;
  children: ReactNode;
}) {
  return (
    <Property label={label} wide={wide} className={className}>
      {children}
    </Property>
  );
}

/**
 * What a fact nobody recorded shows: a quiet «+ Agregar» that opens where it is recorded, never a dash that reads as
 * «none». `label` names what is missing, so a screen reader hears «Agregar la aseguradora».
 *
 * @example
 * <AddFact label="el teléfono" onAdd={() => edit('phone')} />
 */
export function AddFact({
  label,
  onAdd,
  labels,
}: {
  /** What is missing, with its article: «la aseguradora». */
  label: string;
  onAdd: () => void;
  /** The words it says. Default: Spanish. */
  labels?: Partial<Pick<RecordHeaderLabels, 'add' | 'addThing'>>;
}) {
  const words = { ...LABELS, ...labels };
  return (
    <Button
      onClick={onAdd}
      aria-label={words.addThing(label)}
      className="text-faint hover:text-ink focus-visible:outline-ink inline-flex items-center gap-1 rounded-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <Icon name="plus" />
      {words.add}
    </Button>
  );
}

/** How far the bar reaches past the page's own padding, so its hairline runs edge to edge: React knows no `--bleed`. */
function bleedOf(bleed: number): CSSProperties {
  return { marginInline: -bleed, paddingInline: bleed };
}

/**
 * The bar a record's page keeps at its top on a computer: the way back at the left, the record's actions at the right,
 * and, once the record's own head has scrolled away (`scrolled`, from {@link useScrolledPast}), its name in the serif
 * at 22 px with a quiet fact beside it, so the person never loses whose page it is. A hairline appears under it at the
 * same moment. 64 px tall, so a sticky line of tabs under it holds at `stickyTop={64}`.
 *
 * On a phone it is hidden: the shell's own bar says where the person is. `RecordHeader` draws it with
 * `compactOnScroll`; use it alone for a page whose head is not a `RecordHeader`.
 *
 * @example
 * const head = useRef<HTMLDivElement>(null);
 * const scrolled = useScrolledPast(head);
 * <StickyRecordBar scrolled={scrolled} back={<Link to="/patients" className={button({ tone: 'soft' })}>…</Link>}
 *   title={fullName(patient)} meta={<DocumentId … />} actions={<Link className={button({ tone: 'ink' })}>…</Link>} />
 * <div ref={head}>…</div>
 */
export function StickyRecordBar({
  scrolled,
  title,
  meta,
  back,
  actions,
  bleed = 32,
  className,
}: {
  /** The record's own head is out of view: the name shows here and the hairline under the bar. */
  scrolled: boolean;
  /** The record's name, as the head says it. */
  title: ReactNode;
  /** One quiet fact beside the name (a document), at 13 px. */
  meta?: ReactNode;
  /** The way back to the list, at the bar's left. */
  back?: ReactNode;
  /** The record's actions, at the bar's right: the main one last, in ink. */
  actions?: ReactNode;
  /** The page's own side padding on a computer, in px, which the bar reaches across. Default 32 (`pageGutter`). */
  bleed?: number;
  /** Classes for the bar, after Guadua's. */
  className?: string;
}) {
  return (
    <div
      className={joinClasses(
        'sticky top-0 z-[6] hidden h-16 items-center gap-3 bg-white transition-shadow duration-150 lg:flex',
        scrolled && 'shadow-[0_1px_0_var(--color-hairline)]',
        className
      )}
      style={bleedOf(bleed)}
    >
      {back}
      {/* The page's h1 stays the name a screen reader hears; this copy is only for the eye. */}
      <span
        className={joinClasses(
          'ease-brand flex min-w-0 items-baseline gap-3 transition-[opacity,translate] duration-250 motion-reduce:transition-none',
          scrolled ? 'opacity-100' : 'pointer-events-none translate-y-1 opacity-0'
        )}
        aria-hidden="true"
      >
        <b className="title-serif truncate pt-[3px] text-[22px] leading-[1.1] font-light">{title}</b>
        {meta !== undefined && <span className="text-muted shrink-0 text-[13px]">{meta}</span>}
      </span>
      {actions !== undefined && <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

/** The way back to the list: a soft pill with a chevron, through the product's router. */
function BackLink({ back, renderLink }: { back: PageBack; renderLink: RenderLink }) {
  return renderLink({
    href: back.href,
    className: button({ tone: 'soft' }),
    children: (
      <>
        <Icon name="chevron-left" />
        {back.label}
      </>
    ),
  });
}

/** Whether a piece of meta has anything to show. */
function isShown(item: ReactNode): boolean {
  return item !== undefined && item !== null && item !== false && item !== '';
}

/** The facts that are shown: those with a value, and those nobody recorded that can be added. */
function shownFacts(facts: readonly RecordFact[]): RecordFact[] {
  return facts.filter((fact) => isShown(fact.value) || fact.onAdd !== undefined);
}

/**
 * The head of a record's page (a patient, a consultation, a campaign): its picture, its name as the page's one `h1` in
 * the serif (28 px on a phone, 44 px on a computer) with its state beside it, a quiet line of what it is under the
 * name, the facts a person looks up in small capitals, and its actions: the product's own, the one main action, and
 * the rest in a «…» menu (what takes something away last, in coral).
 *
 * With `compactOnScroll` it also draws a {@link StickyRecordBar} above itself: on a computer the way back and the
 * actions wait there, and the name follows the person down the page once the head has scrolled away; the head keeps
 * its actions for a phone only. It expects the page's gutter (`pageGutter`), as `RecordPage` draws it.
 *
 * Every fact nobody recorded with an `onAdd` becomes a quiet «+ Agregar» that opens the record's edit on that field.
 * Anything more (the allergies that hold, a line of tags) goes in `children`, under the facts.
 *
 * @example
 * <RecordHeader
 *   compactOnScroll
 *   back={{ href: '/patients', label: 'Pacientes' }}
 *   renderLink={(props) => <Link to={props.href} {...props} />}
 *   title={fullName(patient)}
 *   compactMeta={<DocumentId type={patient.documentType} number={patient.documentNumber} />}
 *   meta={[sexLabel(patient.sex), `${age} años`]}
 *   facts={[
 *     { label: 'Documento', value: <DocumentId … /> },
 *     { label: 'Aseguradora', value: patient.insurer, onAdd: () => edit('insurer') },
 *   ]}
 *   actions={<Button className={button()} onClick={() => edit()}><Icon name="pencil" />Editar datos</Button>}
 *   primaryAction={<Link to="/consultations/new" className={button({ tone: 'ink' })}><Icon name="mic" />Empezar consulta</Link>}
 *   menu={[{ value: 'archive', label: 'Archivar', icon: 'archive', danger: true, onSelect: archive }]}
 * >
 *   <AllergyPills allergies={allergies} />
 * </RecordHeader>
 */
export function RecordHeader({
  title,
  avatar,
  status,
  meta,
  facts,
  actions,
  primaryAction,
  menu,
  menuLabel,
  back,
  renderLink = plainLink,
  compactOnScroll = false,
  compactTitle,
  compactMeta,
  labels,
  className,
  children,
}: {
  /** The record's name: the page's one `h1`. */
  title: ReactNode;
  /** Its picture before the name: an `Avatar size="lg"`. */
  avatar?: ReactNode;
  /** Its state beside the name, always in words: a `pendingPill` «Sin validar», a `tag` «Archivado». */
  status?: ReactNode;
  /** What it is, quiet under the name, set apart by «·»; empty entries are skipped: `[sexo, edad]`. */
  meta?: readonly ReactNode[];
  /** The facts a person looks up, in small capitals under the name (see {@link RecordFact}). */
  facts?: readonly RecordFact[];
  /** The record's other actions (buttons or the router's links in `button()`), before the main one. */
  actions?: ReactNode;
  /** Its usual next step: the one ink button, last. */
  primaryAction?: ReactNode;
  /** Everything else, in the «…» menu at the end; what takes something away last, `danger`. */
  menu?: MenuAction[];
  /** Names the «…» for a screen reader, unique on the page: «Más acciones de Marta Gómez». Default `labels.menu`. */
  menuLabel?: string;
  /**
   * The list the record came from, as `PageHeading` takes it: a quiet «‹ Pacientes» above the name on a computer, or
   * at the sticky bar's left with `compactOnScroll`. On a phone the shell's bar is the way back. None by default.
   */
  back?: PageBack;
  /** Draws the way back with the product's router, as the `Sidebar` takes it. A plain anchor by default. */
  renderLink?: RenderLink;
  /** Draws the sticky bar that keeps the way back, the actions and the name in view on a computer. Default `false`. */
  compactOnScroll?: boolean;
  /** The name in the sticky bar, when shorter than `title`. Default `title`. */
  compactTitle?: ReactNode;
  /** One quiet fact beside the name in the sticky bar (a document). */
  compactMeta?: ReactNode;
  /** The words it says on its own. Default: Spanish. */
  labels?: Partial<RecordHeaderLabels>;
  /** Classes for the head, after Guadua's. */
  className?: string;
  /** More under the facts: the allergies that hold, a record's tags. */
  children?: ReactNode;
}) {
  const head = useRef<HTMLElement>(null);
  const scrolled = useScrolledPast(head);
  const words = { ...LABELS, ...labels };
  const metaShown = (meta ?? []).filter(isShown);
  const factsShown = shownFacts(facts ?? []);
  const hasActions = actions !== undefined || primaryAction !== undefined || menu !== undefined;
  const cluster = hasActions ? (
    <>
      {actions}
      {primaryAction}
      {menu !== undefined && <ActionMenu label={menuLabel ?? words.menu} actions={menu} />}
    </>
  ) : undefined;
  // With the bar, a computer finds the way back and the actions there; the head keeps them for a phone.
  const phoneOnly = compactOnScroll ? 'lg:hidden' : '';
  const backLink = back === undefined ? undefined : <BackLink back={back} renderLink={renderLink} />;
  return (
    <>
      {compactOnScroll && (
        <StickyRecordBar
          scrolled={scrolled}
          title={compactTitle ?? title}
          meta={compactMeta}
          back={backLink}
          actions={cluster}
        />
      )}
      <header ref={head} className={joinClasses('pt-5 lg:pt-4', className)}>
        {backLink !== undefined && !compactOnScroll && <div className="mb-3 hidden lg:flex">{backLink}</div>}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex min-w-0 flex-1 items-start gap-4">
            {avatar}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h1 className="title-serif m-0 min-w-0 text-[28px] leading-[1.06] tracking-[-0.03em] text-balance lg:text-[44px]">
                  {title}
                </h1>
                {status}
              </div>
              {metaShown.length > 0 && (
                <p className="text-ink-2 m-0 mt-2 flex flex-wrap gap-x-1.5 text-[15px] leading-[1.5] lg:text-[16px]">
                  {metaShown.map((item, index) => (
                    // The facts are the caller's list, in its order: their place is their identity.
                    // oxlint-disable-next-line react/no-array-index-key
                    <Fragment key={index}>
                      {index > 0 && <span aria-hidden="true">·</span>}
                      <span className="min-w-0">{item}</span>
                    </Fragment>
                  ))}
                </p>
              )}
            </div>
          </div>
          {cluster !== undefined && (
            <div className={joinClasses('flex shrink-0 flex-wrap items-center gap-2', phoneOnly)}>
              {cluster}
            </div>
          )}
        </div>
        {factsShown.length > 0 && (
          <Facts className="mt-6 lg:mt-8">
            {factsShown.map((fact) => (
              <Fact key={fact.label} label={fact.label} wide={fact.wide}>
                {isShown(fact.value) || fact.onAdd === undefined ? (
                  fact.value
                ) : (
                  <AddFact
                    label={fact.addLabel ?? fact.label.toLowerCase()}
                    onAdd={fact.onAdd}
                    labels={words}
                  />
                )}
              </Fact>
            ))}
          </Facts>
        )}
        {children !== undefined && <div className="mt-5">{children}</div>}
      </header>
    </>
  );
}
