import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { FilterPopover } from './filter-popover';
import type { FilterGroup } from './filter-popover';

type Key = 'sex' | 'age' | 'allergies';

const FILTERS: FilterGroup<Key>[] = [
  {
    key: 'sex',
    label: 'Sexo',
    all: 'Cualquiera',
    options: [
      { value: 'female', label: 'Mujer' },
      { value: 'male', label: 'Hombre' },
    ],
  },
  {
    key: 'age',
    label: 'Edad',
    all: 'Cualquiera',
    options: [
      { value: 'minor', label: 'Menores' },
      { value: 'adult', label: 'Adultos' },
      { value: 'senior', label: 'Mayores' },
    ],
  },
  {
    key: 'allergies',
    label: 'Alergias',
    all: 'Cualquiera',
    options: [
      { value: 'some', label: 'Con alergias' },
      { value: 'none', label: 'Sin alergias' },
    ],
  },
];

function Example() {
  const [value, setValue] = useState<Partial<Record<Key, string | undefined>>>({ age: 'senior' });
  return (
    <FilterPopover
      filters={FILTERS}
      value={value}
      onChange={(change) => {
        setValue((previous) => ({ ...previous, ...change }));
      }}
    />
  );
}

export const docs: ComponentDocs = {
  title: 'FilterPopover',
  category: 'Actions',
  description:
    'Filters a list does not need in sight, folded behind one button that counts the ones on: each a row of segmented choices whose first is «any».',
  examples: [{ title: 'Patient filters', render: () => <Example /> }],
};
