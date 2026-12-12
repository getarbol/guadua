import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { DateField, DateInputRoot, TimeField } from './date-field';

export const docs: ComponentDocs = {
  title: 'DateField',
  category: 'Forms',
  description:
    'A date or an hour written part by part, on ui-sdk, in the pill of a text field: day, month and year and a 24-hour clock, as Colombia writes them, whatever language the browser is in. Its value is ISO 8601. In a TanStack form: `DateInputField` and `TimeInputField`.',
  accessibility:
    'Each part of the date (day, month, year) is its own segment: the arrows change it and typing fills it. The field is named by its label.',
  examples: [
    {
      title: 'A date',
      render: () => <DateExample />,
    },
    {
      title: 'A date and an hour',
      render: () => <DateField aria-label="Fecha y hora de la toma" granularity="minute" />,
    },
    {
      title: 'An hour',
      render: () => <TimeField aria-label="Hora de la toma" defaultValue="09:58" />,
    },
    {
      title: 'Bounded',
      description: 'A date after `max` shows as wrong where it is written.',
      render: () => (
        <DateField aria-label="Fecha de la consulta" defaultValue="2026-12-20" max="2026-12-12" />
      ),
    },
    {
      title: 'Another language, from the parts',
      render: () => <DateInputRoot aria-label="Date of birth" locale="en-US" />,
    },
  ],
};

const DateExample = () => {
  const [birth, setBirth] = useState<string | null>('1967-03-14');
  return (
    <div className="grid gap-2">
      <DateField aria-label="Fecha de nacimiento" value={birth} onValueChange={setBirth} />
      <span className="text-muted text-[13px]">Valor: {birth ?? 'sin escribir'}</span>
    </div>
  );
};
