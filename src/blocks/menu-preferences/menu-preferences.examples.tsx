import { useState } from 'react';

import {
  MenuContent,
  MenuItem,
  MenuRoot,
  MenuSeparator,
  MenuTrigger,
} from '../../components/action-menu/action-menu';
import { Icon } from '../../components/icon/icon';
import { button } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { MenuPreferences } from './menu-preferences';

const LANGUAGES = [
  { value: 'es', label: 'Español', lang: 'es' },
  { value: 'en', label: 'English', lang: 'en' },
  { value: 'pt', label: 'Português', lang: 'pt' },
];

function AccountExample() {
  const [language, setLanguage] = useState('es');
  return (
    <MenuRoot>
      <MenuTrigger className={button()}>Cuenta</MenuTrigger>
      <MenuContent align="start" className="w-[280px]">
        <MenuPreferences language={{ current: language, options: LANGUAGES, onChange: setLanguage }} />
        <MenuSeparator />
        <MenuItem value="sign-out">
          <Icon name="log-out" />
          Cerrar sesión
        </MenuItem>
      </MenuContent>
    </MenuRoot>
  );
}

export const docs: ComponentDocs = {
  title: 'MenuPreferences',
  category: 'Shell',
  description:
    'The language and light or dark for an account menu, at once: a row each with its current value, whose options open beside it, so ten languages take one row. Guadua keeps light or dark (`useTheme`); the product owns the language.',
  accessibility:
    'Each row is a submenu trigger named by its label; its options are a radio group, and each language is named in its own language with its `lang`.',
  examples: [{ title: 'In an account menu', render: () => <AccountExample /> }],
};
