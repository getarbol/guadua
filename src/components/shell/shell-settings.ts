import { createContext, useContext } from 'react';

/** What `AppShell` tells the parts drawn inside it, so a product says its language once. */
export interface ShellSettings {
  /** The BCP 47 locale numbers are written in: `es-CO`, `en-US`. */
  locale: string;
  /** What a page that is loading says to a screen reader. */
  loading: string;
}

const SPANISH: ShellSettings = { locale: 'es-CO', loading: 'Abriendo la página…' };

export const ShellSettingsContext = createContext<ShellSettings>(SPANISH);

/** The shell's locale and loading words, or Spanish outside a shell. */
export function useShellSettings(): ShellSettings {
  return useContext(ShellSettingsContext);
}
