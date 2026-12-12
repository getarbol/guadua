import { useState } from 'react';

import { Button } from '../../components/button/button';
import { button, settingsPanel } from '../../components/recipes';
import { Section } from '../../components/section/section';
import type { ComponentDocs } from '../../docs/component-docs';
import { SettingRow, SettingToggle } from './setting-row';

function Notifications() {
  const [digest, setDigest] = useState(true);
  const [reminders, setReminders] = useState(false);
  return (
    <Section title="Avisos">
      <div className={settingsPanel}>
        <SettingToggle
          label="Resumen diario por correo"
          description="Llega a las 07:00"
          checked={digest}
          onCheckedChange={setDigest}
        />
        <SettingToggle label="Recordatorios de citas" checked={reminders} onCheckedChange={setReminders} />
        <SettingRow
          label="Sesiones abiertas"
          description="2 dispositivos"
          control={<Button className={button({ size: 'sm' })}>Cerrar sesiones</Button>}
        />
      </div>
    </Section>
  );
}

export const docs: ComponentDocs = {
  title: 'SettingRow',
  category: 'Forms',
  description:
    'One setting in a `settingsPanel`: its name, a fact about it and its control at the right. `SettingToggle` is an on/off setting whose name labels its switch.',
  accessibility:
    "A `SettingToggle`'s name labels its switch, so a screen reader hears the setting's name with «on» or «off»; a `SettingRow` ties its name to its control through `htmlFor`.",
  examples: [{ title: 'A section of settings', render: () => <Notifications /> }],
};
