import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { button } from '../recipes';
import { say } from '../toast/toast';
import { CommandPalette } from './command-palette';

const PEOPLE = [
  { id: 'pat_1', name: 'Marta Lucía Gómez Restrepo', document: 'CC 12.345.678', initials: 'MG' },
  { id: 'pat_2', name: 'Jorge Iván Castaño Mejía', document: 'CC 98.765.432', initials: 'JC' },
  { id: 'pat_3', name: 'Luz Dary Ospina Henao', document: 'CC 43.210.987', initials: 'LO' },
];

export const docs: ComponentDocs = {
  title: 'CommandPalette',
  category: 'Shell',
  description:
    'Search and go from anywhere: ⌘K or Ctrl K opens it, the first result is highlighted, the arrows move and Enter opens. The product gives its sections; for a search the server answers it gives onQueryChange and loading.',
  accessibility:
    "⌘K (Ctrl+K elsewhere) opens it from anywhere, and the sidebar's search shows those keys. Focus starts in its search field; the arrow keys move through the results while the field keeps focus, Enter opens the highlighted one and Escape closes the palette, giving focus back to where it was.",
  examples: [
    {
      title: 'Recent people, actions and pages',
      description: 'Press the button, or ⌘K anywhere on this page. Try «grabar» or a document number.',
      render: () => <PaletteExample />,
    },
  ],
};

const go = (what: string) => () => {
  say(`Abriendo ${what}`);
};

const PaletteExample = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        className={button()}
        onClick={() => {
          setOpen(true);
        }}
      >
        <Icon name="search" />
        Buscar
      </Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        sections={[
          {
            label: 'Recientes',
            entries: PEOPLE.map((person) => ({
              value: `patient:${person.id}`,
              label: person.name,
              glyph: <span>{person.initials}</span>,
              hint: `${person.document} · última visita 4 dic`,
              keywords: [person.document.replaceAll('.', '')],
              onSelect: go(person.name),
            })),
          },
          {
            label: 'Acciones',
            entries: [
              {
                value: 'new-consultation',
                label: 'Nueva consulta',
                glyph: 'mic',
                keywords: ['grabar', 'empezar'],
                onSelect: go('una consulta nueva'),
              },
            ],
          },
          {
            label: 'Ir a',
            entries: [
              { value: 'page:patients', label: 'Pacientes', glyph: 'users', onSelect: go('Pacientes') },
              { value: 'page:settings', label: 'Ajustes', glyph: 'settings', onSelect: go('Ajustes') },
            ],
          },
        ]}
      />
    </>
  );
};
