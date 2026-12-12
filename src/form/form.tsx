import { createFormHook, createFormHookContexts, useSelector } from '@tanstack/react-form';
import { Checkbox, CheckboxIndicator } from '@ui-sdk/react/checkbox';
import { Field, FieldDescription, FieldError, FieldLabel } from '@ui-sdk/react/field';
import { Input } from '@ui-sdk/react/input';
import { Textarea } from '@ui-sdk/react/textarea';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { FocusEvent, KeyboardEvent, SyntheticEvent, ReactElement, ReactNode } from 'react';

import { Button } from '../components/button/button';
import { DateField, TimeField } from '../components/date-field/date-field';
import { Icon } from '../components/icon/icon';
import { NO_AUTOFILL } from '../components/no-autofill';
import { checkboxControl } from '../components/recipes';
import { Choice } from '../components/select/select';
import type { Option } from '../components/select/select';
import { useNarrowScreen } from '../hooks/use-narrow-screen';

/**
 * The contexts Guadua's fields read. A product that adds a field of its own builds its hook with them, so its field
 * and Guadua's share one form: `createFormHook({ fieldContext, formContext, fieldComponents: { ...guaduaFields, … } })`.
 */
export const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts();

const LEAVE_MS = 160;

const RevealContext = createContext(0);

function firstError(errors: unknown[]): string | null {
  for (const error of errors) {
    if (typeof error === 'string' && error) {
      return error;
    }
    if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
      return error.message;
    }
  }
  return null;
}

function hasContent(value: unknown): boolean {
  if (typeof value === 'string') {
    return value.trim() !== '';
  }
  return value !== null && value !== undefined && value !== false;
}

/**
 * The field's message as Guadua's fields show it: after the person leaves a field they wrote in, or once the form was
 * sent; it goes as soon as the value is right. Give `onBlur` to the control. For a field inside `form.AppField`.
 */
export function useFieldError(): { error: string | null; onBlur: () => void } {
  const field = useFieldContext<unknown>();
  const reveal = useContext(RevealContext);
  const attempts = useSelector(field.form.store, (state) => state.submissionAttempts);
  const error = firstError(field.state.meta.errors);
  const [shown, setShown] = useState(false);
  const handledReveal = useRef(reveal);
  useEffect(() => {
    if (!error) {
      setShown(false);
    }
  }, [error]);
  useEffect(() => {
    if (reveal === handledReveal.current) {
      return;
    }
    handledReveal.current = reveal;
    if (error) {
      setShown(true);
    }
  }, [reveal, error]);
  const onBlur = () => {
    field.handleBlur();
    if (error && (attempts > 0 || hasContent(field.state.value))) {
      setShown(true);
    }
  };
  return { error: shown ? error : null, onBlur };
}

function useLeaving(error: string | null): { text: string | null; leaving: boolean } {
  const [last, setLast] = useState<string | null>(error);
  useEffect(() => {
    if (error) {
      setLast(error);
      return;
    }
    const timer = window.setTimeout(() => {
      setLast(null);
    }, LEAVE_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [error]);
  return { text: error ?? last, leaving: !error && last !== null };
}

/** Under a control: its hint, which the message covers while there is one, and the message, which fades out once fixed. */
export function FieldNote({ hint, error }: { hint?: ReactNode; error: string | null }) {
  const { text, leaving } = useLeaving(error);
  return (
    <div className="grid min-h-lh text-[13px] leading-[1.4] [&>*]:col-start-1 [&>*]:row-start-1">
      {hint && (
        <FieldDescription
          className="ui-field__hint data-covered:invisible"
          data-covered={text ? true : undefined}
        >
          {hint}
        </FieldDescription>
      )}
      {text && (
        <FieldError
          className="ui-field__error motion-safe:animate-field-note motion-safe:transition-opacity motion-safe:duration-150 motion-safe:data-leaving:opacity-0"
          match
          data-leaving={leaving || undefined}
        >
          {text}
        </FieldError>
      )}
    </div>
  );
}

/** A field's label, with a quieter word beside it («opcional») and `hidden` for one that is only read aloud. */
export function FieldTitle({ label, aside, hidden }: { label: string; aside?: string; hidden?: boolean }) {
  return (
    <FieldLabel className={hidden ? 'ui-sr' : undefined}>
      {label}
      {aside && <span className="text-muted ml-1.5 font-normal">{aside}</span>}
    </FieldLabel>
  );
}

function TextField({
  label,
  aside,
  hideLabel = false,
  hint,
  type = 'text',
  autoComplete = 'off',
  inputMode,
  list,
  placeholder,
  maxLength,
  min,
  max,
  className,
}: {
  label: string;

  aside?: string;

  hideLabel?: boolean;
  hint?: ReactNode;
  type?: 'text' | 'email' | 'tel' | 'search' | 'number' | 'date';
  autoComplete?: string;
  inputMode?: 'text' | 'numeric' | 'decimal' | 'tel' | 'email';

  list?: string;
  placeholder?: string;
  maxLength?: number;
  min?: string;
  max?: string;
  className?: string;
}) {
  const field = useFieldContext<string>();
  const { error, onBlur } = useFieldError();
  const autofill = autoComplete === 'off' ? NO_AUTOFILL : { autoComplete };
  return (
    <Field
      className={`ui-field ${className ?? ''}`}
      name={field.name}
      invalid={error ? true : undefined}
      data-field={field.name}
    >
      <FieldTitle label={label} aside={aside} hidden={hideLabel} />
      <Input
        className="ui-input"
        type={type}
        value={field.state.value}
        {...autofill}
        inputMode={inputMode}
        list={list}
        placeholder={placeholder}
        maxLength={maxLength}
        min={min}
        max={max}
        onBlur={onBlur}
        onValueChange={(value) => {
          field.handleChange(value);
        }}
      />
      <FieldNote hint={hint} error={error} />
    </Field>
  );
}

/**
 * A field for a few lines: it takes the height of what is written, from `rows` up to `maxRows`, and only then
 * scrolls (docs/ui-system.md, "Forms"). Enter makes a new line here; ⌘ or Ctrl with Enter sends the form.
 */
function TextAreaField({
  label,
  aside,
  hint,
  placeholder,
  maxLength,
  rows = 3,
  maxRows = 10,
  className,
}: {
  label: string;
  aside?: string;
  hint?: ReactNode;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
  maxRows?: number;
  className?: string;
}) {
  const field = useFieldContext<string>();
  const { error, onBlur } = useFieldError();
  return (
    <Field
      className={`ui-field ${className ?? ''}`}
      name={field.name}
      invalid={error ? true : undefined}
      data-field={field.name}
    >
      <FieldTitle label={label} aside={aside} />
      <Textarea
        className="ui-input ui-textarea"
        style={{ minHeight: `calc(${rows}lh + 20px)`, maxHeight: `calc(${maxRows}lh + 20px)` }}
        value={field.state.value}
        {...NO_AUTOFILL}
        placeholder={placeholder}
        maxLength={maxLength}
        onBlur={onBlur}
        onValueChange={(value: string) => {
          field.handleChange(value);
        }}
      />
      <FieldNote hint={hint} error={error} />
    </Field>
  );
}

function SelectField({
  label,
  options,
  hint,
  className,
}: {
  label: string;
  options: Option[];
  hint?: ReactNode;
  className?: string;
}) {
  const field = useFieldContext<string>();
  const { error, onBlur } = useFieldError();
  return (
    <Field
      className={`ui-field ${className ?? ''}`}
      name={field.name}
      invalid={error ? true : undefined}
      data-field={field.name}
    >
      <FieldTitle label={label} />
      <Choice
        value={field.state.value}
        options={options}
        onValueChange={(value) => {
          field.handleChange(value);
          onBlur();
        }}
        triggerClassName="ui-select w-full"
      />
      <FieldNote hint={hint} error={error} />
    </Field>
  );
}

/** A date's value as ui-sdk takes it: an empty string, as a form may start, is no date. */
function emptyAsNull(value: string | null | undefined): string | null {
  if (value === undefined || value === '') {
    return null;
  }
  return value;
}

/** Calls `leave` only when focus leaves the whole control, not when it moves from one part of a date to the next. */
function leavingWhole(leave: () => void) {
  return (event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) {
      return;
    }
    leave();
  };
}

/**
 * A date in a form, written part by part as Colombia writes it (`DateField`): day, month and year, and a 24-hour
 * clock when `granularity` adds the time. Its value is ISO 8601 (`'2026-12-07'`, `'2026-12-07T09:58'`), or `null`
 * until every part is written; an empty string is read as `null`.
 */
function DateInputField({
  label,
  aside,
  hint,
  granularity,
  min,
  max,
  className,
}: {
  label: string;
  aside?: string;
  hint?: ReactNode;
  /** `day` for a date (the default); `minute` adds the hour. */
  granularity?: 'day' | 'hour' | 'minute' | 'second';
  /** The earliest value, as an ISO date: one before it shows as wrong where it is written. */
  min?: string;
  max?: string;
  className?: string;
}) {
  const field = useFieldContext<string | null>();
  const { error, onBlur } = useFieldError();
  return (
    <Field
      className={`ui-field ${className ?? ''}`}
      name={field.name}
      invalid={error ? true : undefined}
      data-field={field.name}
    >
      <FieldTitle label={label} aside={aside} />
      <DateField
        className="w-fit"
        value={emptyAsNull(field.state.value)}
        granularity={granularity}
        min={min}
        max={max}
        onBlur={leavingWhole(onBlur)}
        onValueChange={(value) => {
          field.handleChange(value);
        }}
      />
      <FieldNote hint={hint} error={error} />
    </Field>
  );
}

/**
 * An hour in a form, on a 24-hour clock (`TimeField`). Its value is `'09:58'`, or `null` until both parts are
 * written; an empty string is read as `null`.
 */
function TimeInputField({
  label,
  aside,
  hint,
  min,
  max,
  className,
}: {
  label: string;
  aside?: string;
  hint?: ReactNode;
  /** The earliest hour (`'07:00'`): one before it shows as wrong where it is written. */
  min?: string;
  max?: string;
  className?: string;
}) {
  const field = useFieldContext<string | null>();
  const { error, onBlur } = useFieldError();
  return (
    <Field
      className={`ui-field ${className ?? ''}`}
      name={field.name}
      invalid={error ? true : undefined}
      data-field={field.name}
    >
      <FieldTitle label={label} aside={aside} />
      <TimeField
        className="w-fit"
        value={emptyAsNull(field.state.value)}
        min={min}
        max={max}
        onBlur={leavingWhole(onBlur)}
        onValueChange={(value) => {
          field.handleChange(value);
        }}
      />
      <FieldNote hint={hint} error={error} />
    </Field>
  );
}

function CheckboxField({ label }: { label: string }) {
  const field = useFieldContext<boolean>();
  return (
    <label className="text-ink flex items-center gap-2.5 text-[15px]" data-field={field.name}>
      <Checkbox
        className={checkboxControl}
        checked={field.state.value}
        onCheckedChange={(checked) => {
          field.handleChange(checked === true);
        }}
      >
        <CheckboxIndicator>
          <Icon name="check" size={14} />
        </CheckboxIndicator>
      </Checkbox>
      {label}
    </label>
  );
}

function firstInvalidControl(
  element: HTMLFormElement,
  form: ReturnType<typeof useFormContext>
): HTMLElement | null {
  const wrong = new Set(
    Object.entries(form.state.fieldMeta)
      .filter(
        ([, meta]) =>
          typeof meta === 'object' &&
          meta !== null &&
          'errors' in meta &&
          Array.isArray(meta.errors) &&
          firstError(meta.errors)
      )
      .map(([name]) => name)
  );
  for (const holder of element.querySelectorAll<HTMLElement>('[data-field]')) {
    if (wrong.has(holder.dataset.field ?? '')) {
      return holder.querySelector<HTMLElement>('input, textarea, button, [tabindex]');
    }
  }
  return null;
}

function Form({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  const form = useFormContext();
  const [reveal, setReveal] = useState(0);
  const element = useRef<HTMLFormElement>(null);
  const send = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.state.isSubmitting) {
      return;
    }

    await form.validateAllFields('submit');
    await form.handleSubmit();
    if (form.state.isFieldsValid) {
      return;
    }
    setReveal((count) => count + 1);
    if (element.current) {
      firstInvalidControl(element.current, form)?.focus();
    }
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) {
      return;
    }
    event.preventDefault();
    element.current?.requestSubmit();
  };
  return (
    <RevealContext.Provider value={reveal}>
      <form
        ref={element}
        id={id}
        noValidate
        autoComplete="off"
        className={className}
        onSubmit={(event) => void send(event)}
        onKeyDown={onKeyDown}
      >
        {children}
      </form>
    </RevealContext.Provider>
  );
}

function SubmitButton({
  children,
  form: formId,
  className = 'ui-btn ui-btn--primary',
  loader = 'spinner',
}: {
  children: ReactNode;
  form?: string;
  className?: string;
  loader?: 'spinner' | ReactElement;
}) {
  const form = useFormContext();
  return (
    <form.Subscribe selector={(state) => state.isSubmitting}>
      {(submitting) => (
        <Button type="submit" form={formId} className={className} loading={submitting} loader={loader}>
          {children}
        </Button>
      )}
    </form.Subscribe>
  );
}

/**
 * «Cambios guardados», beside the button, once a form that stays on screen was sent and nothing is left unsaved: a
 * settings form that keeps its page says it saved, instead of a button that simply stops being pressed. A refusal
 * leaves the form as it was, so it never reads as saved. It leaves as soon as anything changes again.
 */
function SavedNote({ children }: { children: ReactNode }) {
  const form = useFormContext();
  return (
    <form.Subscribe selector={(state) => state.isSubmitSuccessful && !state.isDirty && !state.isSubmitting}>
      {(saved) =>
        saved && (
          <span
            role="status"
            className="text-muted motion-safe:animate-form-problem inline-flex items-center gap-1.5 text-[14px]"
          >
            <Icon name="check" />
            {children}
          </span>
        )
      }
    </form.Subscribe>
  );
}

export function FormProblem({ children, className = '' }: { children: ReactNode; className?: string }) {
  if (!children) {
    return null;
  }
  return (
    <p
      className={`bg-coral-soft text-coral-ink motion-safe:animate-form-problem basis-full rounded-[12px] px-3.5 py-2.5 text-[14px] leading-[1.45] ${className}`}
      role="alert"
    >
      {children}
    </p>
  );
}

export function useFormFocus(field?: string): string | undefined {
  const narrow = useNarrowScreen();
  if (field) {
    return `[data-field="${field}"] :is(input, textarea, button)`;
  }
  if (narrow) {
    return undefined;
  }
  return '[data-field] :is(input, textarea, button)';
}

/** Guadua's fields, to spread into a product's own `createFormHook`. */
export const guaduaFields = {
  CheckboxField,
  DateInputField,
  SelectField,
  TextAreaField,
  TextField,
  TimeInputField,
};

/** Guadua's form parts, to spread into a product's own `createFormHook`. */
export const guaduaFormParts = { Form, SavedNote, SubmitButton };

export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: guaduaFields,
  formComponents: guaduaFormParts,
});
