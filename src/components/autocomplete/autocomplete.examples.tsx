import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Autocomplete } from './autocomplete';

export const docs: ComponentDocs = {
  title: 'Autocomplete',
  category: 'Forms',
  description:
    'Text where any words are valid, with suggestions as the person types, on ui-sdk: a diagnosis a catalog may lack, an address. For one option among a closed list use `Combobox`. `AutocompleteRoot` and its parts take every prop ui-sdk documents.',
  accessibility:
    'The field keeps what is typed; the arrows move through the suggestions while focus stays in the field, Enter takes the highlighted one and Escape closes the list.',
  examples: [
    {
      title: "A diagnosis, with the catalog's suggestions",
      render: () => <DiagnosisExample />,
    },
  ],
};

const CATALOG = [
  { value: 'I10X', label: 'Hipertensión esencial (primaria)' },
  { value: 'E119', label: 'Diabetes mellitus tipo 2, sin complicaciones' },
  { value: 'J459', label: 'Asma, no especificada' },
  { value: 'M545', label: 'Lumbago no especificado' },
];

const DiagnosisExample = () => {
  const [text, setText] = useState('');
  const [code, setCode] = useState<string | null>(null);
  return (
    <div className="grid max-w-[420px] gap-2">
      <Autocomplete
        aria-label="Diagnóstico"
        placeholder="Escribe un diagnóstico"
        value={text}
        suggestions={CATALOG}
        filter="contains"
        onValueChange={(next, details) => {
          setText(next);
          setCode(details.reason === 'item-press' ? (details.item?.value ?? null) : null);
        }}
      />
      <span className="text-muted text-[13px]">{code === null ? 'Sin código' : `CIE-10 ${code}`}</span>
    </div>
  );
};
