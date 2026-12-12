import { useState } from 'react';

import { settingsPanel } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { useAppForm } from '../../form/form';
import { SettingToggle } from '../setting-row/setting-row';
import { FormSaveBar } from './form-save-bar';
import { SaveBar } from './save-bar';

const SAVED = { digest: true, reminders: false };

function Toggles() {
  const [saved, setSaved] = useState(SAVED);
  const [draft, setDraft] = useState(SAVED);
  const dirty = draft.digest !== saved.digest || draft.reminders !== saved.reminders;
  return (
    <div className="grid gap-4">
      <div className={settingsPanel}>
        <SettingToggle
          label="Resumen diario por correo"
          checked={draft.digest}
          onCheckedChange={(digest) => {
            setDraft({ ...draft, digest });
          }}
        />
        <SettingToggle
          label="Recordatorios de citas"
          checked={draft.reminders}
          onCheckedChange={(reminders) => {
            setDraft({ ...draft, reminders });
          }}
        />
      </div>
      <SaveBar
        dirty={dirty}
        onSave={() => {
          setSaved(draft);
        }}
        onDiscard={() => {
          setDraft(saved);
        }}
      />
    </div>
  );
}

function Institution() {
  const form = useAppForm({
    defaultValues: { city: 'Medellín', insurers: 'Sura, Sanitas' },
    onSubmit: async () => {
      await new Promise((resolve) => {
        setTimeout(resolve, 600);
      });
    },
  });
  return (
    <form.AppForm>
      <form.Form className={`${settingsPanel} grid gap-4 py-[18px]`}>
        <form.AppField name="city">{(field) => <field.TextField label="Ciudad" />}</form.AppField>
        <form.AppField name="insurers">{(field) => <field.TextField label="Aseguradoras" />}</form.AppField>
        <FormSaveBar />
      </form.Form>
    </form.AppForm>
  );
}

export const docs: ComponentDocs = {
  title: 'SaveBar',
  category: 'Forms',
  description:
    'The foot of a form that is a page: while something is unsaved, saving or refused it floats over the bottom of the page with «Descartar» and «Guardar cambios». `FormSaveBar` (`@arbol-ai/guadua/form`) reads it all from a form of `useAppForm`.',
  accessibility:
    "«Cambios sin guardar» is a status and a refusal an alert, so both are heard when they appear. «Descartar» carries `data-agent-confirm`: an agent asks before throwing a person's changes away.",
  examples: [
    { title: 'Settings saved together', render: () => <Toggles /> },
    {
      title: "A form of Guadua's",
      description: "`FormSaveBar` as the form's last child.",
      render: () => <Institution />,
    },
  ],
};
