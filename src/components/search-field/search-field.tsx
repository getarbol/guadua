import { Input } from '@ui-sdk/react/input';
import { useRef } from 'react';

import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { NO_AUTOFILL } from '../no-autofill';
import { field } from '../recipes';
import type { SearchText } from './use-search-text';

export function SearchField({
  box,
  label,
  placeholder,
  clearLabel,
  className = '',
  tour,
}: {
  box: SearchText;

  label: string;
  placeholder: string;
  clearLabel: string;
  className?: string;
  /** Its `data-tour`, for a `Tour` step that speaks of the search. */
  tour?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const clear = () => {
    box.clear();
    input.current?.focus();
  };
  return (
    <label className={`relative block ${className}`} data-tour={tour}>
      <span className="sr-only">{label}</span>
      <Icon
        name="search"
        className="text-muted pointer-events-none absolute top-1/2 left-4 -translate-y-1/2"
      />
      <Input
        ref={input}
        className={`${field} h-12 rounded-full pr-11 pl-11 text-[16px] lg:h-11 lg:text-[15px] [&::-webkit-search-cancel-button]:hidden`}
        type="search"
        value={box.text}
        onValueChange={box.setText}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            box.flush();
            return;
          }
          if (event.key === 'Escape' && box.text) {
            event.preventDefault();
            box.clear();
          }
        }}
        placeholder={placeholder}
        {...NO_AUTOFILL}
        spellCheck={false}
        enterKeyHint="search"
      />
      {box.text && (
        <Button
          className="text-muted hover:bg-ghost hover:text-ink absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-full transition-colors lg:size-8"
          aria-label={clearLabel}
          onClick={clear}
        >
          <Icon name="x" size={16} />
        </Button>
      )}
    </label>
  );
}
