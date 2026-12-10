import { Textarea } from '@ui-sdk/react/textarea';

import { NO_AUTOFILL } from '../no-autofill';
import { field } from '../recipes';

/**
 * A text area outside a form (a note beside a record, a question): it takes the height of what is written, from
 * `rows` up to `maxRows`, and only then scrolls, at 15 px with a line height of 1.5. In a form use `TextAreaField`.
 */
export function TextArea({
  value,
  onValueChange,
  label,
  placeholder,
  rows = 2,
  maxRows = 8,
  maxLength,
  className = '',
}: {
  value: string;
  onValueChange: (value: string) => void;
  /** Names it for a screen reader when no visible label does. */
  label: string;
  placeholder?: string;
  rows?: number;
  maxRows?: number;
  maxLength?: number;
  className?: string;
}) {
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
      className={`${field} ui-textarea h-auto py-2.5 ${className}`}
      style={{ minHeight: `calc(${rows}lh + 20px)`, maxHeight: `calc(${maxRows}lh + 20px)` }}
    />
  );
}
