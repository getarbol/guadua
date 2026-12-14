import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemText,
  CommandList,
  CommandShortcut,
} from '@ui-sdk/react/command';
import { Dialog, DialogBackdrop, DialogContent, DialogTitle } from '@ui-sdk/react/dialog';
import { useShortcut, useShortcutHint } from '@ui-sdk/react/shortcuts';
import { isValidElement, useEffect, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';

import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icons';
import { NO_AUTOFILL } from '../no-autofill';

/** One thing the palette opens or does. */
export interface CommandEntry {
  /** Unique across the palette: `patient:pat_…`, `page:/settings`. */
  value: string;
  label: string;
  /** An icon, or a drawing of the product's own (a person's initials). */
  glyph: IconName | ReactElement;
  /** A second line: a document and a last visit. */
  hint?: string;
  /** Other words that find it: «grabar» finds «Nueva consulta». */
  keywords?: string[];
  onSelect: () => void;
}

export interface CommandSection {
  label: string;
  entries: CommandEntry[];
}

export interface CommandPaletteLabels {
  title: string;
  input: string;
  placeholder: string;
  searching: string;
  none: (query: string) => string;
  move: string;
  open: string;
  anywhere: string;
}

const SPANISH: CommandPaletteLabels = {
  title: 'Buscar y abrir',
  input: 'Buscar',
  placeholder: 'Buscar o ir a…',
  searching: 'Buscando…',
  none: (query) => `Nada coincide con «${query}»`,
  move: 'para moverte',
  open: 'para abrir',
  anywhere: 'desde cualquier página',
};

const ITEM =
  'group/item flex min-h-12 items-center gap-3 rounded-[12px] px-3 text-[15px] text-ink outline-none transition-colors duration-100 data-highlighted:bg-paper [&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-ink';
const GROUP_LABEL = 'px-3 pt-3 pb-1.5 text-[12px] font-medium tracking-[0.14em] text-faint uppercase';

/**
 * Search and go from anywhere: ⌘K (Ctrl K) opens it, the first result is highlighted, the arrows move, Enter opens.
 * The product gives its sections (recent people, actions, pages) and, for a search the server answers, `onQueryChange`
 * and `loading`: what was found replaces the recent ones as the person types. Closing it never moves the page: the
 * product navigates without a page transition from `onSelect`.
 */
export function CommandPalette({
  open,
  onOpenChange,
  sections,
  query,
  onQueryChange,
  loading = false,
  shortcut = 'mod+k',
  labels = SPANISH,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sections: CommandSection[];
  /** What is typed, when the product searches with it; otherwise the palette keeps it. */
  query?: string;
  onQueryChange?: (query: string) => void;
  /** The server is answering the search. */
  loading?: boolean;
  shortcut?: string;
  labels?: CommandPaletteLabels;
}) {
  useShortcut(shortcut, (event) => {
    event.preventDefault();
    onOpenChange(true);
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogBackdrop className="bg-ink/30 fixed inset-0 backdrop-blur-[2px] transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 dark:bg-black/55" />
      <DialogContent className="raised shadow-dialog text-ink ease-brand fixed inset-x-0 top-[max(16px,11vh)] bottom-auto m-0 mx-auto flex max-h-[min(560px,78vh)] w-[min(640px,calc(100%-24px))] flex-col overflow-hidden rounded-[22px] border-0 bg-white p-0 transition-[opacity,scale,translate] duration-250 data-ending-style:translate-y-1 data-ending-style:opacity-0 data-starting-style:-translate-y-2 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-opacity">
        <DialogTitle className="sr-only">{labels.title}</DialogTitle>
        <Palette
          sections={sections}
          query={query}
          onQueryChange={onQueryChange}
          loading={loading}
          shortcut={shortcut}
          labels={labels}
          onDone={() => {
            onOpenChange(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

function Palette({
  sections,
  query,
  onQueryChange,
  loading,
  shortcut,
  labels,
  onDone,
}: {
  sections: CommandSection[];
  query: string | undefined;
  onQueryChange: ((query: string) => void) | undefined;
  loading: boolean;
  shortcut: string;
  labels: CommandPaletteLabels;
  onDone: () => void;
}) {
  const [own, setOwn] = useState('');
  const text = query ?? own;
  const setText = (next: string) => {
    setOwn(next);
    onQueryChange?.(next);
  };
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const first = sections.find((section) => section.entries.length > 0)?.entries[0]?.value ?? null;
  // The first result is ready for Enter as soon as it arrives.
  useEffect(() => {
    if (first !== null) {
      setHighlighted(first);
    }
  }, [first]);
  const closeHint = useShortcutHint('escape');

  return (
    <Command
      query={text}
      onQueryChange={setText}
      value={highlighted}
      onValueChange={setHighlighted}
      filter="contains"
      status={loading ? 'loading' : 'idle'}
      className="flex min-h-0 flex-col"
    >
      <div className="border-hairline flex h-[62px] shrink-0 items-center gap-3 border-b px-5">
        <Icon name="search" className="text-muted shrink-0" />
        <CommandInput
          aria-label={labels.input}
          placeholder={labels.placeholder}
          className="placeholder:text-faint h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none"
          {...NO_AUTOFILL}
          spellCheck={false}
        />
        {loading ? (
          <span className="ui-spinner shrink-0" aria-hidden="true" />
        ) : (
          <kbd className="bg-paper-2 text-muted shrink-0 rounded-md px-1.5 py-0.5 font-sans text-[12px] max-sm:hidden">
            {closeHint.text}
          </kbd>
        )}
      </div>
      <CommandList className="min-h-0 flex-1 [scrollbar-width:thin] overflow-y-auto overscroll-contain px-2 pb-2">
        {sections
          .filter((section) => section.entries.length > 0)
          .map((section) => (
            <CommandGroup key={section.label}>
              <CommandGroupLabel className={GROUP_LABEL}>{section.label}</CommandGroupLabel>
              {section.entries.map((entry) => (
                <CommandItem
                  key={entry.value}
                  value={entry.value}
                  label={entry.label}
                  keywords={entry.keywords}
                  onSelect={() => {
                    onDone();
                    entry.onSelect();
                  }}
                  className={ITEM}
                >
                  <Glyph glyph={entry.glyph} />
                  {entry.hint === undefined ? (
                    <CommandItemText />
                  ) : (
                    <span className="flex min-w-0 flex-col">
                      <CommandItemText className="truncate leading-[1.25]" />
                      <small className="text-muted truncate text-[13px] leading-[1.3]">{entry.hint}</small>
                    </span>
                  )}
                  <Icon
                    name="arrow-right"
                    className="text-muted ml-auto -translate-x-1 opacity-0 transition-[opacity,translate] duration-150 group-data-highlighted/item:translate-x-0 group-data-highlighted/item:opacity-100"
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
      </CommandList>
      <CommandEmpty className="text-muted px-6 pt-2 pb-8 text-center text-[15px] empty:hidden">
        {loading ? labels.searching : labels.none(text.trim())}
      </CommandEmpty>
      <footer className="border-hairline text-muted hidden h-11 shrink-0 items-center gap-5 border-t px-5 text-[13px] sm:flex">
        <span className="inline-flex items-center gap-1.5">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd> {labels.move}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Kbd>↵</Kbd> {labels.open}
        </span>
        <span className="ml-auto inline-flex items-center gap-1.5">
          <CommandShortcut shortcut={shortcut} className="bg-paper-2 rounded-md px-1.5 py-0.5 text-[12px]" />
          {labels.anywhere}
        </span>
      </footer>
    </Command>
  );
}

/** The round mark before an entry, which turns white when the entry is highlighted. */
function Glyph({ glyph }: { glyph: IconName | ReactElement }) {
  return (
    <span className="bg-paper-2 text-ink group-data-highlighted/item:shadow-hairline grid size-8 shrink-0 place-items-center rounded-full text-[12px] font-medium transition-colors group-data-highlighted/item:bg-white">
      {isValidElement(glyph) ? glyph : <Icon name={glyph} size={16} />}
    </span>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="bg-paper-2 text-ink-2 inline-grid h-5 min-w-5 place-items-center rounded-md px-1 font-sans text-[12px]">
      {children}
    </kbd>
  );
}
