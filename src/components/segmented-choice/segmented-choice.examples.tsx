import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { SegmentedChoice } from './segmented-choice';

export const docs: ComponentDocs = {
  title: 'SegmentedChoice',
  category: 'Forms',
  description:
    'One choice among a few options that stay visible (period, view, sort). The white pill slides to the selection. Prefer a Switch for on/off and Choice for long lists.',
  accessibility:
    'A radio group named by `label`: the arrow keys move the choice, and only the chosen option is in the Tab order.',
  examples: [
    {
      title: 'Period on a patient list',
      description: 'A compact control for Día / Mes / Año above a chart or agenda.',
      render: () => <PeriodExample />,
    },
    {
      title: 'Wide filter bar',
      description: '`wide` stretches the track so each option shares the row evenly.',
      render: () => <WideExample />,
    },
  ],
};

const PeriodExample = () => {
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

const WideExample = () => {
  const [view, setView] = useState<'list' | 'board' | 'calendar'>('list');
  return (
    <div className="max-w-[420px]">
      <SegmentedChoice
        wide
        label="Vista"
        value={view}
        onChange={setView}
        options={[
          { value: 'list', label: 'Lista' },
          { value: 'board', label: 'Tablero' },
          { value: 'calendar', label: 'Agenda' },
        ]}
      />
    </div>
  );
};
