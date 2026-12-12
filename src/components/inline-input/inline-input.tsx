import { Input } from '@ui-sdk/react/input';

import { NO_AUTOFILL } from '../no-autofill';
import { styledPart } from '../parts';

/**
 * ui-sdk's text input with no box of Guadua's, for words written in place: a section's name in the serif, a cell of a
 * sheet, a filter on the line of a list. The screen draws the line it sits on, so the input carries no look of its
 * own; every prop of ui-sdk's part reaches it (`ref`, `id`, `type`, `onValueChange`, `onKeyDown`, `render`), and the
 * browser's autofill stays off as in every Guadua field. A field with a label and its message is `@arbol-ai/guadua/form`'s.
 *
 * @example
 * <InlineInput aria-label="Nombre de la sección" className="title-serif bg-transparent text-[22px] outline-none" value={name} onValueChange={setName} />
 */
export const InlineInput = styledPart(Input, '', NO_AUTOFILL);
