import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Icon } from '../icon/icon';
import { button, chip, iconButton } from '../recipes';
import { Button } from './button';

export const docs: ComponentDocs = {
  title: 'Button',
  category: 'Actions',
  description:
    'A button on ui-sdk wearing a recipe: `button()` gives its tone and size, so one control has every look. One ink button per area, the rest in line or text.',
  examples: [
    {
      title: 'Tones',
      description:
        '`ink` is the one main action of an area; `line` is the default; `soft` and `ghost` step back. `danger` opens a question about something that cannot be undone, and `destructive` answers it.',
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <Button className={button({ tone: 'ink' })}>Guardar</Button>
          <Button className={button({ tone: 'line' })}>Cancelar</Button>
          <Button className={button({ tone: 'soft' })}>Vista previa</Button>
          <Button className={button({ tone: 'ghost' })}>Omitir</Button>
          <Button className={button({ tone: 'danger' })}>Eliminar paciente</Button>
          <Button className={button({ tone: 'destructive' })}>Sí, eliminar</Button>
        </div>
      ),
    },
    {
      title: 'Sizes',
      description: 'An icon beside the words takes their size and two pixels more: it never says its own.',
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <Button className={button({ size: 'xs' })}>
            <Icon name="plus" />
            Añadir
          </Button>
          <Button className={button({ size: 'sm' })}>
            <Icon name="plus" />
            Añadir
          </Button>
          <Button className={button({ size: 'md' })}>
            <Icon name="plus" />
            Añadir
          </Button>
          <Button className={button({ tone: 'ink', size: 'lg' })}>
            <Icon name="mic" />
            Empezar consulta
          </Button>
        </div>
      ),
    },
    {
      title: 'Waiting',
      description:
        "While `loading` the button stops answering at once and its spinner appears after 150 ms, so a quick answer never flashes it. It keeps its size: the spinner takes the first icon's place or turns over its words.",
      render: () => <WaitingExample />,
    },
    {
      title: 'Icon buttons and chips',
      description:
        'An icon alone in a control says its size and names itself with `aria-label`. A chip is a quiet pill for a choice that opens something.',
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <Button className={iconButton} aria-label="Más acciones">
            <Icon name="ellipsis" size={18} />
          </Button>
          <Button className={iconButton} aria-label="Cerrar">
            <Icon name="x" size={18} />
          </Button>
          <Button className={chip}>
            <Icon name="user" />
            Mis pacientes
          </Button>
        </div>
      ),
    },
  ],
};

const WaitingExample = () => {
  const [saving, setSaving] = useState(false);
  const save = () => {
    setSaving(true);
    window.setTimeout(() => {
      setSaving(false);
    }, 1600);
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button className={button({ tone: 'ink' })} loading={saving} onClick={save}>
        Guardar nota
      </Button>
      <Button className={button()} loading={saving} onClick={save}>
        <Icon name="download" />
        Descargar PDF
      </Button>
    </div>
  );
};
