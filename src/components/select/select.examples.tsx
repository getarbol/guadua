import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Choice } from './select';

const INSURERS = [
  { value: 'sura', label: 'EPS Sura' },
  { value: 'sanitas', label: 'EPS Sanitas' },
  { value: 'nueva', label: 'Nueva EPS' },
  { value: 'particular', label: 'Particular' },
] as const;

export const docs: ComponentDocs = {
  title: 'Choice',
  category: 'Forms',
  description:
    "A select on ui-sdk: the brand's pill, its list floating under it with the chosen option checked. `fitOptions` makes it as wide as its longest option, so it does not change width as the choice changes.",
  accessibility:
    'A listbox named by its label: Enter, Space or the arrows open it, the arrows move, typing jumps to an option by its first letters, Enter chooses and Escape closes without changing the value.',
  examples: [
    {
      title: 'A select',
      render: () => <ASelectExample />,
    },
  ],
};

const ASelectExample = () => {
  const [insurer, setInsurer] = useState('sura');
  return (
    <div className="max-w-[280px]">
      <Choice label="Aseguradora" value={insurer} onValueChange={setInsurer} options={INSURERS} fitOptions />
    </div>
  );
};
