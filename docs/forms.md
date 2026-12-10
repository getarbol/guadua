# Forms

Every form is TanStack Form through `useAppForm` (`@arbol-ai/guadua/form`). The rules that make a form feel calm live
once in that entry, so a screen only declares its values, its validators and its fields.

```tsx
import { FormProblem, useAppForm } from '@arbol-ai/guadua/form';

const required =
  (message: string) =>
  ({ value }: { value: string }) =>
    value.trim() ? undefined : message;

const form = useAppForm({
  defaultValues: { medicine: '', note: '' },
  onSubmit: async ({ value }) => save(value),
});

<form.AppForm>
  <form.Form className="form-grid">
    <form.AppField name="medicine" validators={{ onChange: required('Falta el medicamento') }}>
      {(field) => <field.TextField label="Medicamento" placeholder="Losartán 50 mg" />}
    </form.AppField>
    <form.AppField name="note">{(field) => <field.TextField label="Nota" aside="opcional" />}</form.AppField>
    <form.SubmitButton>Agregar tratamiento</form.SubmitButton>
  </form.Form>
</form.AppForm>;
```

## When a message shows

Validators run on every change (`onChange`), so a field always knows what is wrong with it. The field decides when to
say it, following «reward early, punish late»:

| Moment                                  | What the person sees                                        |
| --------------------------------------- | ----------------------------------------------------------- |
| Typing in a field for the first time    | Nothing, even if it is not right yet.                       |
| Passing an empty field with Tab         | Nothing: it has not been filled yet.                        |
| Leaving a field with something wrong    | Its message, and the field's border turns coral.            |
| Sending the form                        | Every message at once, and focus on the first field to fix. |
| Correcting a field that shows a message | The message leaves the moment the value is right.           |

A problem no field can tell, such as the server's answer («Ya hay un paciente registrado con ese documento»), is a
`FormProblem` beside the action that was pressed.

## Nothing moves

Each field keeps one line under it, for its hint or its message. A message fades in where the hint was, in the same
line, so the field below never jumps; `.form-grid` and the dialogs space their rows around that line. Keep messages to a
few words so they fit the line of a half-width field.

## The keyboard

- Tab walks the fields in reading order, then the actions.
- Enter in a field sends the form; ⌘ or Ctrl with Enter sends it from anywhere in it, a list or a checkbox included.
- A form being sent ignores another send, however it is asked for.
- A form's dialog opens with focus on its first field on a computer (`useFormFocus`, given to `Modal`'s
  `initialFocus`), or on the field the person asked for («Agregar celular»). On a phone the keyboard waits until the
  person taps a field.

## The button

`SubmitButton` shows that the form is being sent and keeps its words. Like every indicator ([waiting.md](waiting.md))
it waits 150 ms, so a fast answer never flashes it.

A form that stays open once it is saved (a profile, a setting) says so beside its button with
`<form.SavedNote>Cambios guardados</form.SavedNote>`: a check and the words, from the answer until the next change. A
dialog that closes when it is saved says what it saved at the foot of the screen for four seconds (`say`), unless what
opens next already says it. While its write runs the dialog stays (`Modal` `busy`) and «Cancelar» waits: what it is
saving finishes in view, and a refusal is read where it was asked.

## Asking before

A question before something that cannot be taken back (removing a document, discarding a draft, leaving with unsaved
work) is Guadua's dialog, never `window.confirm`: the browser's box cannot say what is lost, wears none of the product
and stops the whole tab. `useAsk` returns `ask`, which waits for the answer as `window.confirm` did, so the code reads
top to bottom (`if ((await ask(question)) !== 'yes') return;`), and `dialog`, rendered once by the component that asks.

A question has a title, at most one sentence of fact, the lines of what changes (`details`), and up to three ways out:
the confirming button, «Cancelar» and an `other` such as «Salir sin guardar». Work that belongs to the answer (`work`:
saving before leaving, removing the document) runs inside it, so the button spins, nothing else answers, and a refusal
is said in the dialog instead of after it closed.

## A field of the product's own

A field Guadua does not have (a search in a clinical catalog, a picker of the product's) joins the same form instead of
a second one. The product builds its hook from Guadua's contexts and parts, and draws the field with `FieldTitle`,
`FieldNote` and `useFieldError`, so its label, its message and when the message shows are Guadua's:

```tsx
import { fieldContext, formContext, guaduaFields, guaduaFormParts } from '@arbol-ai/guadua/form';
import { createFormHook } from '@tanstack/react-form';

export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { ...guaduaFields, ConceptField },
  formComponents: guaduaFormParts,
});
```

Inside `ConceptField`, `useFieldContext()` is the field and `useFieldError()` gives the message to show and the
`onBlur` that decides it.

## Copy

A label names the field; an example goes in the placeholder; «opcional» sits beside the label (`aside`). No description
that repeats the dialog's title and no hint that explains how to fill a field. A message says what is wrong in a few
words, without a full stop: «Faltan los apellidos», «Celular no válido».
