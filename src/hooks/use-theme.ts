import { useCallback, useSyncExternalStore } from 'react';

/** What a person chose: always light, always dark, or whatever their device uses (the default). */
export type ThemeChoice = 'light' | 'dark' | 'system';

/** The mode a screen is drawn in once `system` is resolved. */
export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'guadua:theme';
const CHOICES: ReadonlySet<string> = new Set(['light', 'dark', 'system']);
const DARK_QUERY = '(prefers-color-scheme: dark)';
const listeners = new Set<() => void>();
/** The choice made on this page, which holds when storage is closed (a private window). */
let chosenHere: ThemeChoice | undefined;

function isThemeChoice(value: unknown): value is ThemeChoice {
  return typeof value === 'string' && CHOICES.has(value);
}

/** The person's choice on this browser; `system` when there is none or storage is closed. Not sensitive. */
export function readThemeChoice(): ThemeChoice {
  try {
    const stored = globalThis.localStorage?.getItem(STORAGE_KEY);
    return isThemeChoice(stored) ? stored : (chosenHere ?? 'system');
  } catch {
    return chosenHere ?? 'system';
  }
}

function systemTheme(): Theme {
  return globalThis.matchMedia?.(DARK_QUERY).matches ? 'dark' : 'light';
}

/** The mode a choice draws now. */
export function resolveTheme(choice: ThemeChoice): Theme {
  return choice === 'system' ? systemTheme() : choice;
}

/**
 * Draws the page in a choice's mode: `data-theme` on <html>, which brand.css's dark tokens and Tailwind's `dark:`
 * follow. Call it once in the application's entry, before the first render, so a reload never flashes white; with no
 * argument it applies the stored choice.
 */
export function applyTheme(choice: ThemeChoice = readThemeChoice()): Theme {
  const theme = resolveTheme(choice);
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme;
  }
  return theme;
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  const media = globalThis.matchMedia?.(DARK_QUERY);
  const onSystem = (): void => {
    if (readThemeChoice() === 'system') {
      applyTheme('system');
      onChange();
    }
  };
  media?.addEventListener('change', onSystem);
  return () => {
    listeners.delete(onChange);
    media?.removeEventListener('change', onSystem);
  };
}

function snapshot(): string {
  return `${readThemeChoice()}:${resolveTheme(readThemeChoice())}`;
}

/**
 * The person's light or dark choice and the mode it draws now, kept on this browser and followed by every screen
 * using it. `system` follows the device as it changes (at dusk, for instance) without a reload.
 */
export function useTheme(): { choice: ThemeChoice; theme: Theme; setChoice: (choice: ThemeChoice) => void } {
  // One string for both, so a change of the device's mode re-renders even when the choice stays `system`.
  const [stored, drawn] = useSyncExternalStore(subscribe, snapshot, () => 'system:light').split(':');
  const choice: ThemeChoice = isThemeChoice(stored) ? stored : 'system';
  const theme: Theme = drawn === 'dark' ? 'dark' : 'light';
  const setChoice = useCallback((next: ThemeChoice) => {
    chosenHere = next;
    try {
      if (next === 'system') {
        globalThis.localStorage?.removeItem(STORAGE_KEY);
      } else {
        globalThis.localStorage?.setItem(STORAGE_KEY, next);
      }
    } catch {
      // Storage closed: `chosenHere` keeps the choice for this page.
    }
    applyTheme(next);
    for (const listener of listeners) {
      listener();
    }
  }, []);
  return { choice, theme, setChoice };
}
