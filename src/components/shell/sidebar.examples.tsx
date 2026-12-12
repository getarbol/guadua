import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { AccountMenu } from './account-menu';
import type { NavItem } from './nav-link';
import { Sidebar } from './sidebar';

const LOGO = (
  <span className="title-serif text-[22px] leading-none tracking-[-0.02em] text-white">Consultorio</span>
);
const MARK = <span className="title-serif text-[22px] leading-none text-white">C</span>;

const PLACES = ['/consultas/nueva', '/consultas', '/pacientes', '/plantillas'];

const itemsAt = (here: string): NavItem[] => [
  { href: PLACES[0] ?? '', label: 'Nueva consulta', icon: 'plus', current: here === PLACES[0] },
  { href: PLACES[1] ?? '', label: 'Consultas', icon: 'stethoscope', current: here === PLACES[1] },
  { href: PLACES[2] ?? '', label: 'Pacientes', icon: 'users', current: here === PLACES[2] },
  { href: PLACES[3] ?? '', label: 'Plantillas', icon: 'layout-template', current: here === PLACES[3] },
];

export const docs: ComponentDocs = {
  title: 'Sidebar',
  category: 'Shell',
  description:
    "The product's menu, in ink: its logo, search, the places, settings and the account. 252 px open, 76 px folded to a rail by the person, never by a page. The place you are on is a white pill that slides in 250 ms, with the gold dot. Links are the product's router's, through renderLink.",
  accessibility:
    'The places are a `nav` named by `labels.navigation`, the current one marked `aria-current="page"` as well as by its pill and gold dot. Folded to its rail, each place keeps its name for a screen reader and shows it in a tip on hover and focus. The search row names its keys (⌘K) and opens the `CommandPalette`. `AppShell` puts a skip link («Ir al contenido») before it.',
  examples: [
    {
      title: 'Open and folded',
      description:
        'Press a place: the pill slides to it. Press the panel icon to fold it to its rail; folded, every place keeps its word in a tip, and neighbours share one.',
      render: () => <SidebarExample />,
    },
  ],
};

const SidebarExample = () => {
  const [here, setHere] = useState('/pacientes');
  const [rail, setRail] = useState(false);
  return (
    <div
      className="bg-ink overflow-hidden rounded-[18px] text-white transition-[width] duration-250"
      style={{ width: rail ? 76 : 252, height: 560 }}
    >
      <Sidebar
        logo={LOGO}
        mark={MARK}
        items={itemsAt(here)}
        footerItems={[{ href: '/ajustes', label: 'Ajustes', icon: 'settings', current: here === '/ajustes' }]}
        search={{ label: 'Buscar', onSearch: () => undefined }}
        rail={rail}
        onToggleRail={() => {
          setRail(!rail);
        }}
        renderLink={({ href, children, ...rest }) => (
          <a
            href={href}
            {...rest}
            onClick={(event) => {
              event.preventDefault();
              setHere(href);
            }}
          >
            {children}
          </a>
        )}
        account={
          <AccountMenu
            rail={rail}
            person={{ name: 'Laura Restrepo', email: 'laura@consultorio.example' }}
            organization={{ id: 'org_1', name: 'Consultorio del Parque' }}
            actions={[
              { value: 'account', label: 'Cuenta', icon: 'user', href: '#', external: true },
              { value: 'sign-out', label: 'Cerrar sesión', icon: 'log-out' },
            ]}
          />
        }
      />
    </div>
  );
};
