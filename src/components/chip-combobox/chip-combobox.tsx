import { ComboboxContent as ComboboxContentPart } from '@ui-sdk/react/combobox';
import { useRef, useState } from 'react';
import type { ReactNode } from 'react';

import {
  ComboboxEmpty,
  ComboboxList,
  ComboboxOptionRow,
  ComboboxRoot,
  ComboboxSearchInput,
  ComboboxTrigger,
} from '../combobox/combobox';
import type { ComboboxOption } from '../combobox/combobox';
import { SEARCH_ANNOUNCEMENTS_ES, announceIn, labelMatches } from '../combobox/search';
import type { SearchAnnouncements } from '../combobox/search';
import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icons';
import { chip } from '../recipes';

/** The words a chip picker says by itself, in Spanish by default. */
export interface ChipComboboxLabels {
  /** Names the search field inside, and the list. */
  search: string;
  /** What the search field shows while empty. */
  searchPlaceholder: string;
  /** What the list says while a server answers. */
  loading: string;
  /** What a screen reader hears after typing pauses. */
  announcements: SearchAnnouncements;
}

/** The list's card: a white card of 18 px corners with the search at its top, growing from the chip. */
const POPUP =
  'z-50 m-0 origin-(--transform-origin) rounded-[18px] border-0 bg-white p-3 text-left text-ink shadow-dialog ring-1 ring-line outline-none transition-[opacity,scale] duration-150 ease-brand data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-opacity';

const LABELS_ES: ChipComboboxLabels = {
  search: 'Buscar',
  searchPlaceholder: 'Buscar',
  loading: 'Cargando…',
  announcements: SEARCH_ANNOUNCEMENTS_ES,
};

/**
 * A choice drawn as a chip in a bar (the template of a consultation, the patient of a simulation): a press opens a
 * list with a search field at its top, and choosing closes it and returns focus to the chip. The list narrows as the
 * person types, accents and case aside; give `onQueryChange` and the search is the server's: every row it answers
 * shows, `loading` says it is answering and `onLoadMore` asks for the next page when the list's end is reached, so an
 * organization with thousands of templates never reads them all. On ui-sdk's combobox: its `value`, `onValueChange`,
 * `query` and `onQueryChange`; compose `ComboboxRoot` and its parts for anything else.
 *
 * @example
 * <ChipCombobox icon="layout-template" label="Plantilla" placeholder="Sin plantilla" items={templates}
 *   value={templateId} onValueChange={setTemplateId} empty="No hay plantillas en uso." />
 */
export function ChipCombobox({
  icon,
  label,
  placeholder,
  title,
  items,
  value,
  onValueChange,
  selected,
  query: queryProp,
  onQueryChange,
  filter,
  loading = false,
  onLoadMore,
  empty,
  footer,
  width = 360,
  disabled = false,
  showLabel = true,
  triggerClassName = '',
  labels,
}: {
  icon?: IconName;
  /** What is chosen («Plantilla»): quiet before the choice in the chip, and its name for a screen reader. */
  label: string;
  /** What the chip says while nothing is chosen. */
  placeholder: string;
  /** The list's heading; the label by default. */
  title?: string;
  items: ComboboxOption[];
  value: string | null;
  onValueChange: (value: string) => void;
  /** The chosen option, when the page of results a server answered may not hold it: the chip still names it. */
  selected?: ComboboxOption | null;
  /** What was typed, when the product holds it (to search a server). */
  query?: string;
  /** Runs as the person types; with it, the server filters and every row it answers shows. */
  onQueryChange?: (query: string) => void;
  /** How typing narrows the list; by default the words hold what was typed, or nothing narrows with `onQueryChange`. */
  filter?: ((item: ComboboxOption, query: string) => boolean | number) | false;
  /** A server is answering. */
  loading?: boolean;
  /** Runs when the list's end is reached, to load the next page. */
  onLoadMore?: () => void;
  /** What the list says when nothing matches. */
  empty: ReactNode;
  /** Under the list: a way to where the options are made («Ir a Plantillas»). */
  footer?: ReactNode;
  /** The list's width in px; never past the screen less 32 px. */
  width?: number;
  disabled?: boolean;
  /** Shows `label` in the chip before the choice; hide it where the icon says it. */
  showLabel?: boolean;
  /** The chip's own classes: what hides on a narrow bar. */
  triggerClassName?: string;
  labels?: Partial<ChipComboboxLabels>;
}) {
  const words = { ...LABELS_ES, ...labels };
  const [button, setButton] = useState<HTMLButtonElement | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const [ownQuery, setOwnQuery] = useState('');
  const query = queryProp ?? ownQuery;
  const setQuery = (next: string) => {
    setOwnQuery(next);
    onQueryChange?.(next);
  };
  const searchedByServer = onQueryChange !== undefined;
  const narrowing = filter ?? (searchedByServer ? false : labelMatches);
  // The chip names what is chosen even when the page of results does not hold it.
  const held =
    selected !== undefined && selected !== null && !items.some((item) => item.value === selected.value);
  const listed = held ? [selected, ...items] : items;
  const chosen = listed.find((item) => item.value === value) ?? selected ?? null;
  return (
    <ComboboxRoot
      items={listed}
      value={value}
      onValueChange={(next) => {
        if (next) {
          onValueChange(next);
        }
      }}
      itemToLabel={(next) => listed.find((item) => item.value === next)?.label ?? next}
      query={search.query}
      onQueryChange={search.setQuery}
      filter={narrowing}
      status={loading ? 'loading' : 'idle'}
      onLoadMore={onLoadMore}
      disabled={disabled}
      announcement={announceIn(words.announcements)}
      onOpenChange={(open) => {
        if (open) {
          search.setQuery('');
        }
      }}
      onOpenChangeComplete={(open) => {
        if (open) {
          input.current?.focus();
          return;
        }
        button?.focus();
      }}
    >
      <ComboboxTrigger
        ref={setButton}
        className={`${chip} data-open:bg-paper max-w-full disabled:cursor-default disabled:opacity-45 disabled:hover:bg-white ${triggerClassName}`}
        aria-label={`${label}: ${chosen?.label ?? placeholder}`}
      >
        <ChipFace icon={icon} label={showLabel ? label : undefined} text={chosen?.label ?? placeholder} />
      </ComboboxTrigger>
      <ComboboxContentPart
        anchor={button}
        side="bottom"
        align="start"
        sideOffset={8}
        className={POPUP}
        style={{ width: `min(${width}px, calc(100vw - 32px))` }}
      >
        <p className="text-ink-2 m-0 px-1 pb-2 text-[13px] font-medium">{heading}</p>
        <ComboboxSearchInput ref={input} label={words.search} placeholder={words.searchPlaceholder} />
        <ComboboxList aria-label={heading} className="mt-2">
          {listed.map((option) => (
            <ComboboxOptionRow key={option.value} option={option} />
          ))}
        </ComboboxList>
        {loading ? (
          <p className="text-muted m-0 px-3 py-2 text-[14px]">{words.loading}</p>
        ) : (
          <ComboboxEmpty>{empty}</ComboboxEmpty>
        )}
        {footer}
      </ComboboxContentPart>
    </ComboboxRoot>
  );
}

/** What the chip shows: its icon, the quiet name of what is chosen, the choice and the chevron. */
function ChipFace({ icon, label, text }: { icon?: IconName; label?: string; text: string }) {
  return (
    <>
      {icon !== undefined && <Icon name={icon} className="text-muted" />}
      {label !== undefined && <span className="text-muted">{label}</span>}
      <span className="max-w-[44vw] truncate lg:max-w-[260px]">{text}</span>
      <Icon name="chevron-down" className="text-muted" />
    </>
  );
}

/** What was typed: the product's when it holds it, the picker's own otherwise; each change reaches the product. */
function useSearch(held: string | undefined, onChange: ((query: string) => void) | undefined) {
  const [own, setOwn] = useState('');
  const setQuery = (next: string) => {
    setOwn(next);
    onChange?.(next);
  };
  return { query: held ?? own, setQuery };
}

/** The options with the chosen one first when the page a server answered does not hold it, so the chip names it. */
function withSelected(
  items: ComboboxOption[],
  selected: ComboboxOption | null | undefined
): ComboboxOption[] {
  if (selected === undefined || selected === null) {
    return items;
  }
  if (items.some((item) => item.value === selected.value)) {
    return items;
  }
  return [selected, ...items];
}
