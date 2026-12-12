import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { button } from '../recipes';
import { say } from '../toast/toast';
import { ActionMenu } from './action-menu';

export const docs: ComponentDocs = {
  title: 'ActionMenu',
  category: 'Actions',
  description:
    'One menu for every «…»: rows as tall as a control with their icon first, a hairline between groups, and what takes something away last, in coral. It grows from where it was opened in 150 ms and leaves in 100.',
  accessibility:
    'The «…» trigger is a button named by `label`, unique on the page («Acciones de Marta Gómez»). The menu opens with Enter, Space or the arrow keys; arrows move between rows, typing a letter jumps to the row that starts with it, Escape closes it and gives focus back to the trigger. A `danger` row is said in words, never by its colour alone.',
  examples: [
    {
      title: "A row's actions",
      render: () => (
        <ActionMenu
          label="Acciones de Marta Lucía Gómez"
          actions={[
            {
              value: 'open',
              label: 'Abrir la historia',
              icon: 'file-text',
              onSelect: () => {
                say('Abriendo la historia');
              },
            },
            {
              value: 'copy',
              label: 'Copiar el documento',
              icon: 'copy',
              onSelect: () => {
                say('Documento copiado');
              },
            },
            { value: 'portal', label: 'Ver en el portal', icon: 'external-link', href: '#', external: true },
            { value: 'archive', label: 'Archivar', icon: 'archive', danger: true, separated: true },
          ]}
        />
      ),
    },
    {
      title: 'With a trigger of its own',
      render: () => (
        <ActionMenu
          label="Exportar"
          align="start"
          trigger={
            <Button className={button()}>
              <Icon name="download" />
              Exportar
            </Button>
          }
          actions={[
            { value: 'pdf', label: 'PDF', icon: 'file-text' },
            { value: 'csv', label: 'Hoja de cálculo', icon: 'download' },
          ]}
        />
      ),
    },
  ],
};
