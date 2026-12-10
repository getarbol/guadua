import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { SegmentedChoice } from '../segmented-choice/segmented-choice';
import { Switch } from './switch';

export const docs: ComponentDocs = {
  title: 'Switch',
  category: 'Forms',
  description:
    'A reversible setting that acts at once. With children it is a label as well; alone it names itself with `label`.',
  examples: [
    {
      title: 'With its words',
      render: () => <WithItsWordsExample />,
    },
    {
      title: 'Segmented choice',
      description: 'One of a few views or periods. The white pill slides to the one chosen.',
      render: () => <SegmentedChoiceExample />,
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

const SegmentedChoiceExample = () => {
  const [period, setPeriod] = useState<'day' | 'month' | 'year'>('month');
  return (
    <SegmentedChoice
      label="Periodo"
      value={period}
      onChange={setPeriod}
      options={[
        { value: 'day', label: 'Día' },
        { value: 'month', label: 'Mes' },
        { value: 'year', label: 'Año' },
      ]}
    />
  );
};
