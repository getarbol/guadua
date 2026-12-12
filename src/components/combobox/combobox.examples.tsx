import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Icon } from '../icon/icon';
import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxList,
  ComboboxOptionRow,
  ComboboxRoot,
} from './combobox';

export const docs: ComponentDocs = {
  title: 'Combobox',
  category: 'Forms',
  description:
    "One option among many, found by typing, on ui-sdk. The list narrows accents and case aside, and the value is the option, never the text. `ChipCombobox` draws the same choice as a chip in a bar; `ComboboxRoot` and its parts take every prop ui-sdk documents (several values, groups, a server's pages).",
  accessibility:
    'A combobox named by its label: typing filters the options (without accents mattering), the arrows move through them while focus stays in the field, Enter chooses and Escape closes the list.',
  examples: [
    {
      title: 'A specialty',
      render: () => <SpecialtyExample />,
    },
    {
      title: 'Several values, composed from its parts',
      render: () => <SeveralExample />,
    },
  ],
};

const SPECIALTIES = [
  { value: 'cardiology', label: 'Cardiología' },
  { value: 'dermatology', label: 'Dermatología' },
  { value: 'endocrinology', label: 'Endocrinología' },
  { value: 'gastro', label: 'Gastroenterología' },
  { value: 'internal', label: 'Medicina interna' },
  { value: 'neurology', label: 'Neurología' },
  { value: 'pediatrics', label: 'Pediatría' },
  { value: 'psychiatry', label: 'Psiquiatría' },
];

const SpecialtyExample = () => {
  const [chosen, setChosen] = useState<string | null>('neurology');
  return (
    <div className="grid max-w-[320px] gap-2">
      <Combobox
        aria-label="Especialidad"
        placeholder="Busca una especialidad"
        items={SPECIALTIES}
        value={chosen}
        onValueChange={setChosen}
      />
      <span className="text-muted text-[13px]">Valor: {chosen ?? 'ninguno'}</span>
    </div>
  );
};

const SeveralExample = () => {
  const [chosen, setChosen] = useState<string[]>(['cardiology']);
  return (
    <ComboboxRoot multiple items={SPECIALTIES} value={chosen} onValueChange={setChosen}>
      <div className="shadow-control flex max-w-[420px] flex-wrap items-center gap-1.5 rounded-xl bg-white p-1.5">
        <ComboboxChips>
          {chosen.map((value) => (
            <ComboboxChip key={value} value={value}>
              {SPECIALTIES.find((item) => item.value === value)?.label}
              <ComboboxChipRemove aria-label="Quitar" className="text-muted hover:text-ink">
                <Icon name="x" size={12} />
              </ComboboxChipRemove>
            </ComboboxChip>
          ))}
        </ComboboxChips>
        <ComboboxInput aria-label="Especialidades" className="h-8! min-w-[120px] flex-1 border-0! px-2!" />
      </div>
      <ComboboxContent>
        <ComboboxEmpty>Sin resultados</ComboboxEmpty>
        <ComboboxList>
          {SPECIALTIES.map((option) => (
            <ComboboxOptionRow key={option.value} option={option} />
          ))}
        </ComboboxList>
      </ComboboxContent>
    </ComboboxRoot>
  );
};
