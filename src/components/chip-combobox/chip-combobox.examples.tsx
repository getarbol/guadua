import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { chip } from '../recipes';
import { ChipCombobox } from './chip-combobox';

export const docs: ComponentDocs = {
  title: 'ChipCombobox',
  category: 'Forms',
  description:
    "A choice drawn as a chip in a bar, on ui-sdk's combobox: a press opens a list with a search at its top, and choosing returns focus to the chip. The list narrows by itself, accents aside, or a server narrows it a page at a time.",
  accessibility:
    'The trigger is named by its label and what is chosen («Aseguradora: Sura»). In the list, typing filters the options without accents mattering, the arrows move, Enter chooses the highlighted one and Escape closes it, returning focus to the trigger.',
  examples: [
    {
      title: 'The template of a consultation',
      render: () => <TemplateExample />,
    },
    {
      title: 'Searched by a server, a page at a time',
      description: '`onQueryChange`, `loading` and `onLoadMore`: every row the server answers shows.',
      render: () => <ServerExample />,
    },
  ],
};

const TEMPLATES = [
  { value: 'general', label: 'Consulta general' },
  { value: 'hta', label: 'Control de hipertensión' },
  { value: 'dm', label: 'Control de diabetes' },
  { value: 'first', label: 'Primera vez neurología' },
];

const TemplateExample = () => {
  const [template, setTemplate] = useState<string | null>('hta');
  return (
    <ChipCombobox
      icon="layout-template"
      label="Plantilla"
      showLabel={false}
      placeholder="Sin plantilla"
      items={TEMPLATES}
      value={template}
      onValueChange={setTemplate}
      empty="Ninguna plantilla con esas palabras."
      footer={
        <a href="#plantillas" className={`${chip} mt-1`}>
          Ir a Plantillas
        </a>
      }
    />
  );
};

const PAGE = 6;
const ALL = Array.from({ length: 40 }, (_, index) => ({
  value: `c${index + 1}`,
  label: `Consulta ${index + 1}`,
  detail: `${(index % 28) + 1} nov 2026`,
}));

const ServerExample = () => {
  const [query, setQuery] = useState('');
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  // The server of this example answers after 400 ms.
  const answer = () => {
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
    }, 400);
  };
  const found = ALL.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <ChipCombobox
      icon="file-text"
      label="Consulta"
      placeholder="Elige una"
      items={found.slice(0, pages * PAGE)}
      value={chosen}
      onValueChange={setChosen}
      query={query}
      onQueryChange={(next) => {
        setQuery(next);
        setPages(1);
        answer();
      }}
      loading={loading}
      onLoadMore={() => {
        setPages((count) => count + 1);
        answer();
      }}
      empty="Ninguna consulta con esas palabras."
    />
  );
};
