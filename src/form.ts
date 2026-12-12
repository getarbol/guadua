/**
 * @arbol-ai/guadua/form: TanStack Form with Guadua's fields. `useAppForm` gives `TextField`, `TextAreaField`,
 * `SelectField`, `CheckboxField`, `DateInputField` and `TimeInputField` (an ISO string or `null`), and `Form`, `SubmitButton` and `SavedNote`: a field shows its problem once it was
 * left or the form was sent, and sending a form with problems focuses the first. Needs `@tanstack/react-form` 1.
 *
 * A product with a field of its own builds its hook from the same contexts and parts, and draws the field with
 * `FieldTitle`, `FieldNote` and `useFieldError`, so it looks and answers like Guadua's.
 */
export {
  FieldNote,
  FieldTitle,
  FormProblem,
  fieldContext,
  formContext,
  guaduaFields,
  guaduaFormParts,
  useAppForm,
  useFieldContext,
  useFieldError,
  useFormContext,
  useFormFocus,
} from './form/form';
