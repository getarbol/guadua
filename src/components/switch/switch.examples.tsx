import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Switch } from './switch';

export const docs: ComponentDocs = {
  title: 'Switch',
  category: 'Forms',
  description:
    'A reversible setting that acts at once. With children it is a label as well; alone it names itself with `label`. For one-of-few views use SegmentedChoice.',
  accessibility:
    'A switch named by its label: Space toggles it, and a screen reader hears «on» or «off». It acts at once, so what it changed is said with `say()`, a polite status.',
  examples: [
    {
      title: 'With its words',
      description: 'The common case on a settings row: the label is visible and clickable.',
      render: () => <WithItsWordsExample />,
    },
    {
      title: 'Alone in a toolbar',
      description: 'No children: `label` is the accessible name only.',
      render: () => <AloneExample />,
    },
  ],
};

const WithItsWordsExample = () => {
  const [minutes, setMinutes] = useState(true);
  const [small, setSmall] = useState(false);
  return (
    <div className="grid gap-4">
      <Switch checked={minutes} onChange={setMinutes} label="Mostrar la hora de cada línea">
        Mostrar la hora de cada línea
      </Switch>
      <Switch small checked={small} onChange={setSmall} label="Solo hoy">
        Solo hoy
      </Switch>
    </div>
  );
};

const AloneExample = () => {
  const [on, setOn] = useState(false);
  return <Switch checked={on} onChange={setOn} label="Notificaciones de laboratorio" />;
};
