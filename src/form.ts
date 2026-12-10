/**
 * @arbol-ai/guadua/form: TanStack Form with Guadua's fields. `useAppForm` gives `TextField`, `SelectField` and
 * `CheckboxField`, and `Form`, `SubmitButton` and `SavedNote`: a field shows its problem once it was left or the form
 * was sent, and sending a form with problems focuses the first. Needs `@tanstack/react-form` 1.
 */
export { FormProblem, useAppForm, useFormFocus } from './form/form';
