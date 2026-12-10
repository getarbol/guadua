import type { ComponentDocs } from '../docs/component-docs';
import { FormProblem, useAppForm } from './form';

export const docs: ComponentDocs = {
  title: 'Form',
  category: 'Forms',
  description:
    "TanStack Form with Guadua's fields. A field shows its problem once it was left or the form was sent, on a line it always keeps so nothing jumps; sending a form with problems focuses the first. ⌘↵ sends it.",
  examples: [
    {
      title: 'A form',
      render: () => <AFormExample />,
    },
    {
      title: 'What the server refused',
      render: () => <FormProblem>Ya hay un paciente con ese documento.</FormProblem>,
    },
  ],
};

const AFormExample = () => {
  const form = useAppForm({
    defaultValues: { name: '', document: '', insurer: '', reason: '', consent: false },
    onSubmit: async () => {
      await new Promise((resolve) => {
        window.setTimeout(resolve, 900);
      });
    },
  });
  return (
    <form.AppForm>
      <form.Form className="form-grid max-w-[640px]">
        <form.AppField
          name="name"
          validators={{ onChange: ({ value }) => (value.trim() ? undefined : 'Escribe el nombre.') }}
        >
          {(field) => <field.TextField label="Nombre completo" className="is-wide" />}
        </form.AppField>
        <form.AppField
          name="document"
          validators={{
            onChange: ({ value }) => (/^\d{5,10}$/u.test(value) ? undefined : 'Entre 5 y 10 dígitos.'),
          }}
        >
          {(field) => <field.TextField label="Número de documento" inputMode="numeric" />}
        </form.AppField>
        <form.AppField name="insurer">
          {(field) => (
            <field.SelectField
              label="Aseguradora"
              options={[
                { value: '', label: 'Sin aseguradora' },
                { value: 'sura', label: 'EPS Sura' },
                { value: 'sanitas', label: 'EPS Sanitas' },
              ]}
            />
          )}
        </form.AppField>
        <form.AppField name="reason">
          {(field) => (
            <field.TextAreaField
              label="Motivo de consulta"
              aside="opcional"
              placeholder="Control de presión arterial"
              className="is-wide"
            />
          )}
        </form.AppField>
        <form.AppField name="consent">
          {(field) => <field.CheckboxField label="Aceptó el tratamiento de sus datos" />}
        </form.AppField>
        <div className="is-wide flex items-center gap-3 pt-2">
          <form.SubmitButton>Registrar</form.SubmitButton>
          <form.SavedNote>Cambios guardados</form.SavedNote>
        </div>
      </form.Form>
    </form.AppForm>
  );
};
