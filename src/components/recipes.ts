/**
 * Guadua's recipes: the classes of a control's look, as plain strings or functions that return them, so any element
 * (a ui-sdk part, a router link, a native button) wears the same look. Every size, colour and duration is one of
 * docs/ui-system.md's.
 */
export type ButtonTone = 'ink' | 'line' | 'soft' | 'ghost' | 'danger' | 'destructive';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

const TONES: Record<ButtonTone, string> = {
  ink: 'bg-ink text-white hover:-translate-y-px hover:bg-hover-ink',
  line: 'bg-white text-ink shadow-control hover:bg-paper',
  soft: 'bg-ghost text-ink hover:bg-ghost-hover',
  ghost: 'text-ink hover:bg-ghost',
  /** Opens a question about something that cannot be undone: quiet, in coral. */
  danger: 'bg-white text-coral-ink shadow-control hover:bg-coral-soft',
  /** Answers it: the one solid coral button, so the last step reads as the serious one. */
  destructive: 'bg-coral-ink text-white hover:brightness-90',
};

const SIZES: Record<ButtonSize, string> = {
  xs: 'h-[30px] gap-1.5 px-3 text-[13px] [&_svg]:size-[15px]',
  sm: 'h-9 gap-2 px-3.5 text-[14px] [&_svg]:size-4',
  md: 'h-10 gap-2 px-[18px] text-[15px] [&_svg]:size-[17px]',
  lg: 'h-12 gap-2 px-[22px] text-[16px] [&_svg]:size-[18px]',
};

/** A button's look: `ink` is the one primary action of an area; `line` is the default. */
export function button({
  tone = 'line',
  size = 'md',
  wide = false,
}: { tone?: ButtonTone; size?: ButtonSize; wide?: boolean } = {}): string {
  const base =
    'steady-hit inline-flex shrink-0 items-center justify-center rounded-full leading-none whitespace-nowrap transition-[background-color,box-shadow,translate,scale] duration-150 ease-brand not-disabled:not-aria-disabled:active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-default disabled:opacity-45 aria-disabled:cursor-default aria-disabled:opacity-45 aria-busy:opacity-100! aria-busy:cursor-progress!';
  return [base, TONES[tone], SIZES[size], wide ? 'w-full' : ''].filter(Boolean).join(' ');
}

export const iconButton =
  'steady-hit inline-grid size-10 shrink-0 place-items-center rounded-full text-ink transition-[background-color,scale] duration-150 ease-brand hover:bg-ghost not-disabled:active:scale-[0.92] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink';

export const chip =
  'steady-hit inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[15px] leading-[1.3] whitespace-nowrap text-ink shadow-control transition-[background-color,scale] duration-150 ease-brand hover:bg-paper not-disabled:active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink';

export const field =
  'w-full rounded-xl bg-white px-3.5 text-[15px] text-ink shadow-control outline-none transition-shadow placeholder:text-faint focus:shadow-control-focus disabled:bg-paper disabled:text-ink-2';

export const fieldHeight = 'h-11';

export const fieldLabel = 'mb-1.5 block text-[13px] font-medium text-ink-2';

/**
 * A menu: every «…», every list of actions and the account's (docs/ui-system.md, "Menus"). The surface floats over
 * the page and says only its width where it is used (`min-w-[200px]`).
 */
export const menuSurface =
  'raised z-50 origin-(--transform-origin) rounded-2xl bg-white p-1.5 text-ink shadow-dialog outline-none transition-[opacity,scale] duration-150 ease-brand data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-opacity';

/** A menu's row: as tall as a control, 40 px with a pointer and 44 px under a finger. Its icon takes its colour. */
export const menuItem =
  'flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[10px] px-3 text-[15px] leading-[1.3] outline-none transition-colors duration-100 data-highlighted:bg-paper data-disabled:cursor-default data-disabled:opacity-45 pointer-coarse:min-h-11';

/** The hairline between two groups of a menu. */
export const menuSeparator = 'mx-2 my-1 h-px bg-hairline';

export const card =
  'min-w-0 rounded-[18px] bg-white px-[18px] pt-4 pb-[18px] shadow-hairline lg:px-[22px] lg:pt-[18px] lg:pb-5';

export const paperCard =
  'min-w-0 rounded-[18px] bg-paper px-[18px] pt-4 pb-[18px] lg:px-[22px] lg:pt-[18px] lg:pb-5';

export const cardTitle = 'title-serif text-[22px] leading-[1.15] tracking-[-0.02em]';

export const textLink =
  'cursor-pointer text-ink underline decoration-line-2 underline-offset-[3px] transition-colors hover:decoration-ink';

/** Something waiting, in amber and in words. */
export const pendingPill =
  'inline-flex h-[22px] items-center rounded-full bg-amber-soft px-[9px] text-[12px] whitespace-nowrap text-amber-ink';

/** Something critical about a record, always in words: an allergy, a block. */
export const criticalPill =
  'inline-flex h-[26px] items-center gap-[7px] rounded-full bg-coral-soft pr-[11px] pl-[9px] text-[14px] font-medium whitespace-nowrap text-coral-ink before:size-[7px] before:rounded-full before:bg-coral';

export const tag =
  'inline-flex h-[22px] items-center rounded-full bg-paper-2 px-2.5 text-[12px] whitespace-nowrap text-muted';

const INDICATOR_MOTION =
  'pointer-events-none absolute opacity-0 transition-[left,width,top,height,opacity] duration-250 ease-brand data-visible:opacity-100 motion-reduce:transition-none';

export const tabLineInset = `${INDICATOR_MOTION} bottom-0 left-[calc(var(--active-tab-left)+10px)] h-0.5 w-[calc(var(--active-tab-width)-20px)] rounded-full bg-ink`;

export const hitBridge = 'before:absolute before:-inset-px';

/** The white pill a set of tabs slides to the one shown, as a segmented choice draws its choice. */
export const tabPill = `${INDICATOR_MOTION} top-[3px] left-(--active-tab-left) h-8 w-(--active-tab-width) rounded-full bg-white shadow-[0_1px_2px_var(--color-line),0_0_0_1px_var(--color-line)]`;

/** A tab over that pill. */
export const tabPillTab =
  'text-ink-2 hover:text-ink focus-visible:outline-ink data-selected:text-ink relative z-[1] h-8 rounded-full px-4 text-[14px] whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 data-selected:font-medium';

export const segmentPill = `${INDICATOR_MOTION} top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-full bg-white shadow-[0_1px_2px_var(--color-line),0_0_0_1px_var(--color-line)]`;

export const rowHover =
  'transition-[background-color,border-color,border-radius] duration-150 hover:rounded-lg hover:border-transparent hover:bg-paper [&:has(+:hover)]:border-transparent';

/**
 * The head row of a list's table that stays in sight while the page scrolls. Its cells are white with the paper pill
 * drawn under their words, so a row passing beneath never shows through the pill's rounded ends; `underToolbar` holds
 * it below a sticky `ListToolbar` (68 px on a computer), otherwise it holds at the top. Use it on the `<tr>` of a
 * `<thead>` hidden on a phone, where each row reads as a block. Not inside a frame that scrolls sideways.
 */
export function tableHeadRow({ underToolbar = false }: { underToolbar?: boolean } = {}): string {
  const top = underToolbar ? '[&>th]:top-[68px]' : '[&>th]:top-0';
  return `${top} [&>th]:sticky [&>th]:z-[3] [&>th]:h-10 [&>th]:bg-white [&>th]:px-3 [&>th]:text-[13px] [&>th]:font-medium [&>th]:text-muted [&>th]:whitespace-nowrap [&>th]:before:absolute [&>th]:before:inset-0 [&>th]:before:-z-1 [&>th]:before:bg-paper [&>th:first-child]:pl-4 [&>th:first-child]:before:rounded-l-xl [&>th:last-child]:before:rounded-r-xl`;
}

export const tableRowHover =
  '[&>td]:transition-[background-color,border-color,border-radius] [&>td]:duration-150 hover:[&>td]:border-transparent hover:[&>td]:bg-paper hover:[&>td:first-child]:rounded-l-xl hover:[&>td:last-child]:rounded-r-xl [&:has(+tr:hover)>td]:border-transparent';

export const checkboxControl =
  'data-checked:bg-ink focus-visible:outline-ink grid size-[18px] shrink-0 place-items-center rounded-[4px] bg-white text-white shadow-[inset_0_0_0_1.5px_var(--color-line-2)] transition-[background-color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 data-checked:shadow-none';

/**
 * A popover: a small task kept beside what opened it (filters, a patient's card, a first step). White, 16 px corners
 * and the room of a card; it grows from its trigger in 150 ms, as a menu does. Its width is said where it is used.
 */
export const popoverSurface =
  'raised z-50 max-w-[calc(100vw-24px)] origin-(--transform-origin) rounded-2xl bg-white p-4 text-ink shadow-dialog ring-1 ring-line outline-none transition-[opacity,scale,translate] duration-150 ease-brand data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-opacity';

/** A popover's or a hover card's name: medium 15 px, the weight that names a thing. */
export const popoverTitle = 'm-0 text-[15px] leading-[1.3] font-medium text-ink';

/** The fact under a popover's name. */
export const popoverDescription = 'm-0 mt-1 text-[14px] leading-[1.45] text-muted';

/** The point of a white popup toward its trigger; ui-sdk places it, this draws it. */
export const popoverArrow =
  'size-2.5 rotate-45 rounded-[2px] bg-white data-[side=bottom]:-top-[4px] data-[side=left]:-right-[4px] data-[side=right]:-left-[4px] data-[side=top]:-bottom-[4px]';

/** A card that shows what a link or a name stands for while the pointer rests on it: never the only way to it. */
export const hoverCardSurface =
  'raised z-50 w-[300px] max-w-[calc(100vw-24px)] origin-(--transform-origin) rounded-2xl bg-white p-3.5 text-ink shadow-dialog outline-none transition-[opacity,scale] duration-150 ease-brand data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-opacity';

/** A collapsible's panel: it opens to the height of what it holds in 250 ms and folds the same way. */
export const collapsiblePanel =
  'h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-250 ease-brand data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none';

/** An accordion item's panel, the same motion as a collapsible's. */
export const accordionPanel =
  'h-(--accordion-panel-height) overflow-hidden transition-[height] duration-250 ease-brand data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none';

/** The words that open a collapsible: quiet ink with a chevron that turns as it opens. */
export const disclosureTrigger =
  'group/disclosure inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg text-[15px] text-ink-2 transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink data-disabled:cursor-default data-disabled:opacity-45';

/** The chevron of a disclosure: right when folded, down when open. */
export const disclosureChevron =
  'shrink-0 text-faint transition-transform duration-150 ease-brand group-data-open/disclosure:rotate-90 motion-reduce:transition-none';

/** An accordion: rows divided by hairlines, never a box inside a box. */
export const accordionRoot = 'm-0 list-none p-0';

export const accordionItem = 'border-b border-hairline last:border-b-0';

/** An accordion's row: as tall as a control, its words first and the chevron last. */
export const accordionTrigger =
  'group/disclosure flex min-h-12 w-full cursor-pointer items-center gap-3 px-1 text-left text-[15px] text-ink transition-colors duration-150 hover:bg-paper focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink data-disabled:cursor-default data-disabled:opacity-45 data-open:font-medium';

/** The line between two resizable panels: a hairline that thickens under the pointer, with a grip to hold. */
export const resizableHandle =
  'group/handle relative shrink-0 bg-hairline outline-none data-[orientation=horizontal]:w-px data-[orientation=vertical]:h-px';

/** A field written part by part (a date, an hour): the pill of a text field, whose parts take the focus. */
export const segmentedField =
  'ui-input ui-input--segments figures inline-flex items-center whitespace-nowrap data-disabled:opacity-45';

/** One part of a date or an hour: a figure a person types; the strokes between them stay faint. */
export const segmentedFieldPart =
  'bg-transparent p-0 text-center outline-none placeholder:text-faint focus:rounded-[4px] focus:bg-paper-2 data-[type=literal]:text-faint data-[type=day]:w-[2.2ch] data-[type=month]:w-[2.2ch] data-[type=year]:w-[4.3ch] data-[type=hour]:w-[2.2ch] data-[type=minute]:w-[2.2ch] data-[type=second]:w-[2.2ch]';

/** A row of a settings list (a member, a key, an integration): 66 px at least, a hairline under all but the last. */
export const settingsRow =
  'border-hairline flex min-h-[66px] items-center gap-3.5 border-b py-3 last:border-b-0';

/** The white card a settings list sits in, drawn by a hairline inside its edge; its rows bring their own height. */
export const settingsPanel = 'min-w-0 rounded-[18px] bg-white px-[18px] shadow-hairline lg:px-[22px]';
