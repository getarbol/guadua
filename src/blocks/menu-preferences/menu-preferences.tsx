import { MenuPreference } from '../../components/shell/account-menu';
import type { AccountPreferenceOption } from '../../components/shell/account-menu';
import { useTheme } from '../../hooks/use-theme';
import type { ThemeChoice } from '../../hooks/use-theme';

const THEMES: ReadonlySet<string> = new Set(['light', 'dark', 'system']);

function isThemeChoice(value: string): value is ThemeChoice {
  return THEMES.has(value);
}

/** The words of the appearance row, Spanish by default. */
export interface AppearanceLabels {
  appearance: string;
  light: string;
  dark: string;
  system: string;
}

const APPEARANCE: AppearanceLabels = {
  appearance: 'Apariencia',
  light: 'Claro',
  dark: 'Oscuro',
  system: 'Como el sistema',
};

/**
 * The language and light or dark, ready for an account menu: one row each with its current value, whose options open
 * beside the menu, so ten languages take one row. Light or dark is kept by Guadua (`useTheme`); the language is the
 * product's, since changing it usually reloads the product in it. Without `language` only the appearance shows.
 */
export function MenuPreferences({
  language,
  languageLabel = 'Idioma',
  labels = APPEARANCE,
}: {
  language?: {
    current: string;
    /** Each language in its own words («English»), with its `lang`, so whoever cannot read the screen finds theirs. */
    options: AccountPreferenceOption[];
    onChange: (value: string) => void;
  };
  languageLabel?: string;
  labels?: AppearanceLabels;
}) {
  const { choice, setChoice } = useTheme();
  return (
    <>
      {language !== undefined && language.options.length > 1 && (
        <MenuPreference
          preference={{
            value: 'language',
            label: languageLabel,
            icon: 'globe',
            current: language.current,
            options: language.options,
            onChange: language.onChange,
          }}
        />
      )}
      <MenuPreference
        preference={{
          value: 'theme',
          label: labels.appearance,
          icon: 'moon',
          current: choice,
          options: [
            { value: 'light', label: labels.light },
            { value: 'dark', label: labels.dark },
            { value: 'system', label: labels.system },
          ],
          onChange: (next) => {
            if (isThemeChoice(next)) {
              setChoice(next);
            }
          },
        }}
      />
    </>
  );
}
