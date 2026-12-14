import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { AccountMenu } from './account-menu';

const ORGANIZATIONS = [
  { id: 'org_1', name: 'Consultorio del Parque' },
  { id: 'org_2', name: 'Clínica del Río, sede Norte' },
  { id: 'org_3', name: 'Clínica del Río, sede Sur' },
];

export const docs: ComponentDocs = {
  title: 'AccountMenu',
  category: 'Shell',
  description:
    "Who is signed in and where, at the foot of the sidebar. It opens a menu as wide as itself: the email, the organizations to enter when there are several (the one being entered spins), the person's preferences (each a row with its current value that opens its options beside it, so ten languages take one row), then the product's actions. The product owns all of it; the menu only draws it.",
  accessibility:
    'A menu button named for the person signed in; the arrows move through organizations and actions, Escape closes it and returns focus. An external action says so with an arrow and opens in a new tab.',
  examples: [
    {
      title: 'With several organizations',
      render: () => <AccountExample />,
    },
  ],
};

const LANGUAGES = [
  { value: 'es', label: 'Español', lang: 'es' },
  { value: 'en', label: 'English', lang: 'en' },
  { value: 'pt', label: 'Português', lang: 'pt' },
];

const AccountExample = () => {
  const [current, setCurrent] = useState('org_1');
  const [language, setLanguage] = useState('es');
  const [look, setLook] = useState('system');
  const [entering, setEntering] = useState<string | null>(null);
  const organization = ORGANIZATIONS.find((item) => item.id === current) ?? ORGANIZATIONS[0];
  return (
    <div className="on-shell bg-shell w-[252px] rounded-[18px] p-3">
      <AccountMenu
        person={{ name: 'Laura Restrepo', email: 'laura@consultorio.example' }}
        organization={organization}
        organizations={ORGANIZATIONS}
        entering={entering}
        onEnter={(id) => {
          setEntering(id);
          window.setTimeout(() => {
            setCurrent(id);
            setEntering(null);
          }, 1200);
        }}
        preferences={[
          {
            value: 'language',
            label: 'Idioma',
            icon: 'globe',
            current: language,
            options: LANGUAGES,
            onChange: setLanguage,
          },
          {
            value: 'theme',
            label: 'Apariencia',
            icon: 'moon',
            current: look,
            options: [
              { value: 'light', label: 'Claro' },
              { value: 'dark', label: 'Oscuro' },
              { value: 'system', label: 'Como el sistema' },
            ],
            onChange: setLook,
          },
        ]}
        actions={[
          { value: 'account', label: 'Cuenta', icon: 'user', href: '#', external: true },
          { value: 'sign-out', label: 'Cerrar sesión', icon: 'log-out' },
        ]}
      />
    </div>
  );
};
