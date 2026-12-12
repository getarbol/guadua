import {
  Field as FieldPart,
  FieldDescription as FieldDescriptionPart,
  FieldError as FieldErrorPart,
  FieldLabel as FieldLabelPart,
} from '@ui-sdk/react/field';

import { styledPart } from '../parts';

/**
 * ui-sdk's field, wearing Guadua's field column (`ui-field`): the frame that ties a label, a control that is not one of
 * Guadua's form fields (an autocomplete, a picker of one's own) and its message together, with every prop of the
 * part (`name`, `invalid`, `disabled`). Inside, `FieldTitle` and `FieldNote` from `@arbol-ai/guadua/form` draw the
 * label and the message as every form does.
 */
export const FieldRoot = styledPart(FieldPart, 'ui-field');

/** ui-sdk's field label, as it ships: `FieldTitle` from `@arbol-ai/guadua/form` is the one with Guadua's look. */
export const FieldLabel = FieldLabelPart;

/** ui-sdk's field description, as it ships: `FieldNote` draws a hint and a message with Guadua's look. */
export const FieldDescription = FieldDescriptionPart;

/** ui-sdk's field error, as it ships: `FieldNote` draws a hint and a message with Guadua's look. */
export const FieldError = FieldErrorPart;
