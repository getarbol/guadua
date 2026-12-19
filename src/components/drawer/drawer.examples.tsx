import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { DialogBody, DialogHeader } from '../modal/modal';
import { button } from '../recipes';
import {
  Drawer,
  DrawerBackdrop,
  DrawerCloseX,
  DrawerContent,
  DrawerRoot,
  DrawerTitle,
  DrawerTrigger,
} from './drawer';

export const docs: ComponentDocs = {
  title: 'Drawer',
  category: 'Overlays',
  description:
    "A side sheet on ui-sdk, with Modal's frame: from the right on a computer, from the bottom on a phone, where a swipe closes it. It takes ui-sdk's `open` and `onOpenChange`; `DrawerRoot` and its parts take every prop ui-sdk documents.",
  accessibility:
    'A dialog from the edge: focus moves into it and returns to its trigger, Escape closes it, and on a phone it can be swiped away.',
  examples: [
    {
      title: 'A form beside the list',
      render: () => <FormExample />,
    },
    {
      title: 'Opened by its own trigger',
      render: () => (
        <Drawer trigger={<Button className={button()}>Ver antecedentes</Button>} title="Antecedentes">
          <p className="text-ink-2 m-0 text-[15px]">HTA desde 2015. Alergia a penicilina.</p>
        </Drawer>
      ),
    },
    {
      title: 'Filters that leave the page clear',
      render: () => (
        <Drawer trigger={<Button className={button()}>Filtros</Button>} title="Filtros" dim={false}>
          <p className="text-ink-2 m-0 text-[15px]">
            Cada filtro cambia el tablero de al lado mientras se elige.
          </p>
        </Drawer>
      ),
    },
    {
      title: 'From the left, composed from its parts',
      render: () => (
        <DrawerRoot side="left">
          <DrawerTrigger className={button()}>Conversaciones</DrawerTrigger>
          <DrawerBackdrop />
          <DrawerContent className="w-[min(320px,86%)]">
            <DialogHeader>
              <DrawerTitle>Conversaciones</DrawerTitle>
              <DrawerCloseX />
            </DialogHeader>
            <DialogBody>
              <p className="text-ink-2 m-0 text-[15px]">La lista de conversaciones.</p>
            </DialogBody>
          </DrawerContent>
        </DrawerRoot>
      ),
    },
  ],
};

const FormExample = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        className={button({ tone: 'ink' })}
        onClick={() => {
          setOpen(true);
        }}
      >
        Nuevo paciente
      </Button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        title="Nuevo paciente"
        footer={
          <>
            <Button
              className={button()}
              onClick={() => {
                setOpen(false);
              }}
            >
              Cancelar
            </Button>
            <Button className={button({ tone: 'ink' })}>Registrar</Button>
          </>
        }
      >
        <p className="text-ink-2 m-0 text-[15px]">Los campos del registro van aquí.</p>
      </Drawer>
    </>
  );
};
