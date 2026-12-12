import { Textarea } from '@ui-sdk/react/textarea';

import { NO_AUTOFILL } from '../no-autofill';
import { styledPart } from '../parts';

const PLAIN =
  'block w-full resize-none field-sizing-content bg-transparent text-[15px] leading-[1.5] text-ink outline-none placeholder:text-faint';

/**
 * A text area outside a form (a note beside a record, a question): it takes the height of what is written, from
 * `rows` up to `maxRows`, and only then scrolls, at 15 px with a line height of 1.5. It wears the form field's line and
 * focus with the radius of a small card (`ui-textarea`), the same as `TextAreaField`, which is what to use in a form.
 *
 * `variant="plain"` has no box: text written straight into a cell or a sheet, one line that grows with what is written.
 */
export function TextArea({
  value,
  onValueChange,
  label,
  placeholder,
  variant = 'field',
  rows,
  maxRows = 8,
  maxLength,
  lang,
  spellCheck,
  className = '',
}: {
  value: string;
  onValueChange: (value: string) => void;
  /** Names it for a screen reader when no visible label does. */
  label: string;
  placeholder?: string;
  variant?: 'field' | 'plain';
  /** The lines it starts with: 2 in a box, 1 plain. */
  rows?: number;
  maxRows?: number;
  maxLength?: number;
  /** The language of what is written, for the spelling check. */
  lang?: string;
  spellCheck?: boolean;
  className?: string;
}) {
  const plain = variant === 'plain';
  const lines = rows ?? (plain ? 1 : 2);
  return (
    <Textarea
      {...NO_AUTOFILL}
      aria-label={label}
      value={value}
      onValueChange={(next: string) => {
        onValueChange(next);
      }}
      placeholder={placeholder}
      maxLength={maxLength}
      lang={lang}
      spellCheck={spellCheck}
      rows={plain ? lines : undefined}
      className={plain ? `${PLAIN} ${className}` : `ui-input ui-textarea ${className}`}
      style={
        plain
          ? { maxHeight: `${maxRows}lh` }
          : { minHeight: `calc(${lines}lh + 20px)`, maxHeight: `calc(${maxRows}lh + 20px)` }
      }
    />
  );
}

/**
 * ui-sdk's text area in the form field's box (`ui-input ui-textarea`), with every prop it takes: `ref`, `id`,
 * `onKeyDown`, `onBlur`, `render`. For a text area whose keyboard the screen handles itself, such as a composer that
 * sends on Enter; {@link TextArea} is the ready-made one.
 */
export const TextAreaRoot = styledPart(Textarea, 'ui-input ui-textarea', NO_AUTOFILL);

/**
 * ui-sdk's text area with no box of Guadua's, and every prop it takes: the screen draws its own frame around it, as a
 * chat's composer does. Browsers' autofill stays off, as in every Guadua field.
 */
export const InlineTextArea = styledPart(Textarea, '', NO_AUTOFILL);
