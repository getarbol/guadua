// `autocomplete="off"` stops the browser offering what was typed before, but Chrome still offers its saved addresses on a
// field it reads as a name, an email or a phone, and password managers offer the person's own login, on someone else's
// record. A token no browser knows stops Chrome, and the field then follows its form, which is off (`Form` in src/form/form.tsx),
// so no browser keeps what was typed either. Each password manager has its own attribute.
/** Spread on a field whose words belong to a record, not to the person typing them. */
export const NO_AUTOFILL = {
  autoComplete: 'guadua-field',
  'data-1p-ignore': '',
  'data-lpignore': 'true',
  'data-bwignore': '',
  'data-protonpass-ignore': '',
  'data-form-type': 'other',
} as const;
