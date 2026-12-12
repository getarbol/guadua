import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { button } from '../recipes';
import {
  DialogBody,
  DialogCloseX,
  DialogContent,
  DialogBackdrop,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  Modal,
} from './modal';

export const docs: ComponentDocs = {
  title: 'Modal',
  category: 'Overlays',
  description:
    'A dialog on ui-sdk: focus moves inside, Escape and the backdrop close it, focus returns to what opened it. `drawer` is a panel from the right edge for a form that creates or edits; on a phone both rise from the bottom as a sheet.',
  accessibility:
    'A dialog named by its title: focus moves into it (to `initialFocus` when given), Tab stays inside, and Escape or the close button returns focus to the control that opened it. While a write runs, nothing closes it.',
  examples: [
    {
      title: 'Dialog',
      render: () => <DialogExample />,
    },
    {
      title: 'Drawer',
      description: 'The page it came from stays in view beside it.',
      render: () => <DrawerExample />,
    },
    {
      title: 'Composed from its parts',
      description:
        "For a dialog `Modal` does not draw: ui-sdk's parts with Modal's look, opened by their own trigger.",
      render: () => (
        <DialogRoot>
          <DialogTrigger className={button()}>Ver la nota</DialogTrigger>
          <DialogBackdrop />
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nota del 4 dic 2026</DialogTitle>
              <DialogCloseX />
              <DialogDescription>Marta Lucía Gómez Restrepo</DialogDescription>
            </DialogHeader>
            <DialogBody>
              <p className="text-ink-2 m-0 text-[15px]">Control de HTA. 148/92 mmHg.</p>
            </DialogBody>
            <DialogFooter>
              <DialogClose className={button({ tone: 'ink' })}>Listo</DialogClose>
            </DialogFooter>
          </DialogContent>
        </DialogRoot>
      ),
    },
  ],
};

const DialogExample = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        className={button()}
        onClick={() => {
          setOpen(true);
        }}
      >
        Ver antecedentes
      </Button>
      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        title="Antecedentes"
        description="Lo que el paciente contó en consultas anteriores."
        footer={
          <Button
            className={button({ tone: 'ink' })}
            onClick={() => {
              setOpen(false);
            }}
          >
            Listo
          </Button>
        }
      >
        <p className="text-ink-2 text-[15px]">
          HTA desde 2015, losartán 50 mg cada 12 h. Alergia a penicilina.
        </p>
      </Modal>
    </>
  );
};

const DrawerExample = () => {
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
      <Modal
        variant="drawer"
        open={open}
        onClose={() => {
          setOpen(false);
        }}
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
        <p className="text-ink-2 text-[15px]">Los campos del registro van aquí.</p>
      </Modal>
    </>
  );
};
