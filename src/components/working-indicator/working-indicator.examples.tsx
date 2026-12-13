import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Orbit, WorkingIndicator } from './working-indicator';

function Since() {
  const [since] = useState(() => Date.now() - 12_000);
  return <WorkingIndicator label="Buscando en internet" since={since} orbit />;
}

export const docs: ComponentDocs = {
  title: 'WorkingIndicator',
  category: 'Feedback',
  description:
    'What is being done now and for how long, its words shimmering softly; the Orbit is the mark that stands where the worker’s face would be.',
  examples: [
    { title: 'A named step', render: () => <WorkingIndicator label="Leyendo la historia clínica" /> },
    { title: 'With its time', render: () => <Since /> },
    {
      title: 'Orbit sizes',
      render: () => (
        <div className="flex items-center gap-4">
          <Orbit />
          <Orbit className="size-[18px]" />
          <Orbit className="size-7" />
        </div>
      ),
    },
  ],
};
