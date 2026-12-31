/**
 * What the chat keeps in this browser: for the visit (`sessionStorage`) or until it is taken out (`localStorage`). A
 * browser can refuse to keep anything, as in a private window: then nothing is remembered and nothing breaks.
 */
type Storage = 'localStorage' | 'sessionStorage';

export function readHere(storage: Storage, key: string): string | null {
  try {
    return window[storage].getItem(key);
  } catch {
    return null;
  }
}

/** Keeps `value` under `key`; null forgets it. */
export function keepHere(storage: Storage, key: string, value: string | null) {
  try {
    if (value === null) {
      window[storage].removeItem(key);
      return;
    }
    window[storage].setItem(key, value);
  } catch {
    // Without storage it lasts as long as this page.
  }
}
