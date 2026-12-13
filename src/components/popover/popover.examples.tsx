import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { button, chip } from '../recipes';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverRoot,
  PopoverTitle,
  PopoverTrigger,
} from './popover';

export const docs: ComponentDocs = {
  title: 'Popover',
  category: 'Overlays',
  description:
    'A small task beside what opened it, on ui-sdk: focus moves in, Escape and a press outside close it, focus returns to the trigger. `Popover` takes a trigger, a title and what goes inside; `PopoverRoot` and its parts compose anything else, with every prop ui-sdk documents.',
  accessibility:
    'Opens from its trigger with Enter or Space; focus moves into it, Escape closes it and returns focus to the trigger.',
  examples: [
    {
      title: 'Filters beside their button',
      render: () => (
        <Popover
          trigger={
            <Button className={chip}>
              <Icon name="sliders-horizontal" className="text-muted" />
              Filtros
            </Button>
          }
          title="Filtros"
          width={360}
        >
          <p className="text-ink-2 m-0 text-[15px]">Los filtros de la lista van aquí.</p>
        </Popover>
      ),
    },
    {
      title: 'Opened from outside',
      description: '`open` and `onOpenChange`, the same names as every ui-sdk popup.',
      render: () => <ControlledExample />,
    },
    {
      title: 'Composed from its parts',
      render: () => (
        <PopoverRoot>
          <PopoverTrigger className={button()}>Compartir</PopoverTrigger>
          <PopoverContent className="w-[320px]">
            <PopoverTitle>Compartir la nota</PopoverTitle>
            <PopoverDescription>Quien tenga el enlace puede leerla.</PopoverDescription>
            <div className="mt-4 flex justify-end gap-2">
              <PopoverClose className={button({ size: 'sm' })}>Cancelar</PopoverClose>
              <PopoverClose className={button({ tone: 'ink', size: 'sm' })}>Copiar enlace</PopoverClose>
            </div>
          </PopoverContent>
        </PopoverRoot>
      ),
    },
  ],
};

const ControlledExample = () => {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-center gap-3">
      <Popover
        open={open}
        onOpenChange={setOpen}
        trigger={<Button className={button()}>Paciente</Button>}
        title="Marta Lucía Gómez Restrepo"
        description="CC 12.345.678"
        width={320}
      />
      <span className="text-muted text-[14px]">{open ? 'Abierto' : 'Cerrado'}</span>
    </div>
  );
};
