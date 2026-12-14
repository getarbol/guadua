import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { HeaderNav } from './header-nav';
import type { RenderLink } from './nav-link';

const PLACES = ['Inicio', 'Equipo', 'Integraciones', 'Llaves de API', 'Organización'];

/** What each place holds, said on a pause over its word. */
const HINTS: Record<string, string> = {
  Inicio: 'Tus aplicaciones',
  Equipo: 'Quién entra y con qué rol',
  Integraciones: 'Los sistemas conectados',
  'Llaves de API': 'Para que otro sistema entre',
  Organización: 'Nombre, dominios e inicio de sesión',
};

function Places() {
  const [here, setHere] = useState('Equipo');
  // The example has no router: a press only moves the place you are on.
  const link: RenderLink = ({ href, children, ...rest }) => (
    <a
      href={href}
      {...rest}
      onClick={(event) => {
        event.preventDefault();
        setHere(decodeURIComponent(href.slice(1)));
      }}
    >
      {children}
    </a>
  );
  return (
    <div className="pb-3">
      <HeaderNav
        renderLink={link}
        items={PLACES.map((place) => ({
          href: `#${place}`,
          label: place,
          current: place === here,
          hint: HINTS[place],
        }))}
      />
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'HeaderNav',
  category: 'Shell',
  description:
    "A product's places in its own header, in a row beside its mark: plain words, the one you are on in ink on a paper pill that slides to the next place, with the gold dot under it. The page's own name is its title.",
  accessibility:
    'A navigation landmark named by `label`; the place you are on carries `aria-current="page"`. The pill and the dot are drawn only, and stay still under reduced motion.',
  examples: [{ title: 'Five places', render: () => <Places /> }],
};
