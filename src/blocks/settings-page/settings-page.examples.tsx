import { useState } from 'react';

import { settingsPanel } from '../../components/recipes';
import { Section } from '../../components/section/section';
import type { RenderLink } from '../../components/shell/nav-link';
import type { ComponentDocs } from '../../docs/component-docs';
import { SettingToggle } from '../setting-row/setting-row';
import { SettingsPage } from './settings-page';

const SECTIONS = [
  { value: 'profile', label: 'Perfil', icon: 'user', href: '#profile' },
  { value: 'sites', label: 'Sedes', icon: 'building-2', href: '#sites' },
  { value: 'team', label: 'Equipo', icon: 'users', href: '#team' },
] as const;

function Settings() {
  const [section, setSection] = useState('profile');
  const [digest, setDigest] = useState(true);
  // A product passes its router's link; here a press only changes the section shown.
  const renderLink: RenderLink = ({ href, children, ...props }) => (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        event.preventDefault();
        setSection(href.slice(1));
      }}
    >
      {children}
    </a>
  );
  return (
    <SettingsPage
      title="Ajustes"
      label="Secciones de ajustes"
      value={section}
      renderLink={renderLink}
      sections={SECTIONS.map((item) => ({ ...item }))}
    >
      <Section title="Avisos">
        <div className={settingsPanel}>
          <SettingToggle label="Resumen diario por correo" checked={digest} onCheckedChange={setDigest} />
        </div>
      </Section>
    </SettingsPage>
  );
}

export const docs: ComponentDocs = {
  title: 'SettingsPage',
  category: 'Layout',
  description:
    "A product's settings: the page's title, its sections as links on a sticky line of tabs, and the shown section in a column of 820 px.",
  accessibility:
    "The sections are links on a tab line named by `label`, drawn with the product's router (`renderLink`): each is an address, so Back, a new tab and a shared link work as they should.",
  examples: [{ title: 'Settings', render: () => <Settings /> }],
};
