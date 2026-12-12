import type { ListAnnouncement } from '@ui-sdk/react/combobox';

const MARKS = /\p{Diacritic}/gu;

/** Text as a search compares it: without accents, in lower case, so «garcia» finds «García». */
export function foldForSearch(text: string): string {
  return text.normalize('NFD').replaceAll(MARKS, '').toLowerCase().trim();
}

/** Whether an option's label holds what was typed, accents and case aside: the filter Guadua's pickers use. */
export function labelMatches(item: { label: string }, text: string): boolean {
  return foldForSearch(item.label).includes(foldForSearch(text));
}

/** What a screen reader hears after typing pauses in a list, in Spanish: «3 resultados», «Sin resultados». */
export interface SearchAnnouncements {
  results: (count: number) => string;
  none: string;
  loading: string;
  /** A chip taken out of a multiple choice. */
  removed: (label: string) => string;
}

export const SEARCH_ANNOUNCEMENTS_ES: SearchAnnouncements = {
  results: (count) => (count === 1 ? '1 resultado' : `${count} resultados`),
  none: 'Sin resultados',
  loading: 'Cargando',
  removed: (label) => `${label}, quitado`,
};

/** ui-sdk's `announcement`, in the words given. */
export function announceIn(words: SearchAnnouncements) {
  return (change: ListAnnouncement): string => {
    if (change.type === 'removed') {
      return words.removed(change.label);
    }
    if (change.loading) {
      return words.loading;
    }
    return change.count === 0 ? words.none : words.results(change.count);
  };
}
