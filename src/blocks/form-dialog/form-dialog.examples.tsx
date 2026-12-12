import { useState } from 'react';

import { Button } from '../../components/button/button';
import { button } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { useAppForm } from '../../form/form';
import { FormDialog, FormSheet } from './form-dialog';

const required =
  (message: string) =>
  ({ value }: { value: string }) =>
    value.trim() ? undefined : message;

async function wait() {
  return await new Promise((resolve) => {
    setTimeout(resolve, 600);
  });
}

function Rename() {
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
  };
  const form = useAppForm({
    defaultValues: { name: 'Sede El Poblado' },
    onSubmit: async () => {
      await wait();
      close();
    },
  });
  return (
    <>
      <Button
        className={button()}
        onClick={() => {
          setOpen(true);
        }}
      >
        Renombrar sede
      </Button>
      <FormDialog open={open} onClose={close} title="Renombrar sede" form={form} submitLabel="Guardar">
        <form.AppField name="name" validators={{ onChange: required('Falta el nombre') }}>
          {(field) => <field.TextField label="Nombre" className="is-wide" />}
        </form.AppField>
      </FormDialog>
    </>
  );
}

function NewPatient() {
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
  };
  const form = useAppForm({
    defaultValues: { givenName: '', familyName: '', phone: '' },
    onSubmit: async () => {
      await wait();
      close();
    },
  });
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
      <FormSheet
        open={open}
        onClose={close}
        title="Nuevo paciente"
        form={form}
        submitLabel="Agregar paciente"
      >
        <form.AppField name="givenName" validators={{ onChange: required('Faltan los nombres') }}>
          {(field) => <field.TextField label="Nombres" />}
        </form.AppField>
        <form.AppField name="familyName" validators={{ onChange: required('Faltan los apellidos') }}>
          {(field) => <field.TextField label="Apellidos" />}
        </form.AppField>
        <form.AppField name="phone">
          {(field) => (
            <field.TextField label="Celular" aside="opcional" type="tel" placeholder="300 123 4567" />
          )}
        </form.AppField>
      </FormSheet>
    </>
  );
}

export const docs: ComponentDocs = {
  title: 'FormDialog',
  category: 'Overlays',
  description:
    'A form of `useAppForm` in a dialog (`FormDialog`) or a sheet from the right edge (`FormSheet`): its fields on `.form-grid`, and at its foot the refusal, «Cancelar» and the send button. Nothing closes it while the write runs. From `@arbol-ai/guadua/form`.',
  accessibility:
    "A dialog named by its title: focus moves to its first field, a field's message is tied to it and the server's refusal is an alert. Escape and the backdrop close it, except while the write runs.",
  examples: [
    { title: 'A short task', render: () => <Rename /> },
    { title: "A record's whole form", render: () => <NewPatient /> },
  ],
};
