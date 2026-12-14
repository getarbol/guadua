import type { ReactElement, ReactNode } from 'react';

import { FieldRoot } from '../../components/field/field';
import { FieldNote, FieldTitle, useAppForm, useFieldContext, useFieldError } from '../../form/form';
import { AccessPicker } from '../access-picker/access-picker';
import type { AccessGroup, AccessPickerLabels } from '../access-picker/access-picker';
import { FormDialog } from '../form-dialog/form-dialog';

/** Nothing chosen on opening; one array, so the form's defaults stay the same between renders. */
const NOTHING: string[] = [];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

/**
 * The addresses in what was written or pasted, as it comes: one per line, or parted by commas, semicolons or spaces;
 * lower case and each once.
 */
export function emailsIn(text: string): string[] {
  return [
    ...new Set(
      text
        .toLowerCase()
        .split(/[\s,;]+/u)
        .filter(Boolean)
    ),
  ];
}

/** What {@link InviteDialog} sends: who, and what they get. */
export interface Invitation {
  emails: string[];
  /** The roles chosen; exactly one when the dialog is `multiple={false}`. */
  access: string[];
}

/** The words {@link InviteDialog} says on its own. */
export interface InviteDialogLabels extends AccessPickerLabels {
  title: string;
  submit: string;
  emails: string;
  emailsPlaceholder: string;
  access: string;
  /** Nothing was written in the addresses. */
  noEmail: string;
  /** Some addresses are not ones; a few of them are named. */
  badEmails: (emails: string) => string;
  /** Nothing was chosen. */
  noAccess: string;
  cancel: string;
  close: string;
}

const LABELS: InviteDialogLabels = {
  search: 'Buscar rol',
  searchAmong: (count) => `Buscar entre ${count.toLocaleString('es-CO')} roles`,
  clear: 'Borrar búsqueda',
  all: 'Todos',
  none: 'Ninguno',
  noMatch: (query) => `Ningún rol coincide con «${query}»`,
  title: 'Invitar personas',
  submit: 'Enviar invitación',
  emails: 'Correos',
  emailsPlaceholder: 'ana@ejemplo.com, luis@ejemplo.com',
  access: 'Roles',
  noEmail: 'Falta el correo',
  badEmails: (emails) => `No son correos: ${emails}`,
  noAccess: 'Elige un rol',
  cancel: 'Cancelar',
  close: 'Cerrar',
};

function AccessField({
  label,
  groups,
  multiple,
  oneEach,
  labels,
}: {
  label: string;
  groups: AccessGroup[];
  multiple: boolean;
  oneEach: boolean;
  labels: AccessPickerLabels;
}) {
  const field = useFieldContext<string[]>();
  const { error } = useFieldError();
  return (
    <FieldRoot
      className="ui-field is-wide"
      name={field.name}
      invalid={error ? true : undefined}
      data-field={field.name}
    >
      <FieldTitle label={label} />
      {error && <FieldNote error={error} />}
      {multiple ? (
        <AccessPicker
          label={label}
          labels={labels}
          groups={groups}
          oneEach={oneEach}
          value={field.state.value}
          onChange={field.handleChange}
        />
      ) : (
        <AccessPicker
          label={label}
          labels={labels}
          groups={groups}
          multiple={false}
          value={field.state.value[0] ?? ''}
          onChange={(one) => {
            field.handleChange([one]);
          }}
        />
      )}
    </FieldRoot>
  );
}

/**
 * Bringing people into an organization: their addresses, as many as are pasted, and the roles they start with, under
 * the application each opens ({@link AccessPicker}). What Nido and Finca both ask, drawn once. It sends nothing itself:
 * `onSubmit` does the work and answers with the addresses it could not invite, which stay written to be corrected while
 * the others are already on their way; the product closes it and says so once nothing is left.
 * An invitation of WorkOS carries one role: `multiple={false}` asks for one.
 *
 * @example
 * <InviteDialog open onClose={close} groups={groups} pending={invite.isPending} error={refusal}
 *   onSubmit={async ({ emails, access }) => {
 *     const failed = await invite.mutateAsync({ emails, roles: access });
 *     if (failed.length === 0) close();
 *     return failed;
 *   }} />
 */
export function InviteDialog({
  open,
  onClose,
  groups,
  multiple = true,
  oneEach = false,
  defaultAccess = NOTHING,
  onSubmit,
  pending = false,
  error,
  description,
  loader,
  labels: given,
}: {
  open: boolean;
  /** Closes it, unless `pending`. */
  onClose: () => void;
  /** The roles that can be given, under what each opens. */
  groups: AccessGroup[];
  /** Several roles (the default), or one. */
  multiple?: boolean;
  /** At most one role of each group, such as one per application. */
  oneEach?: boolean;
  /** What is chosen on opening, such as the role that only lets someone in. */
  defaultAccess?: string[];
  /** Invites them; answers with the addresses that could not be, which stay written: none when all were. */
  onSubmit: (invitation: Invitation) => Promise<string[]>;
  /** The invitation is being sent: nothing closes it. */
  pending?: boolean;
  /** What the server refused, in a few words. */
  error?: ReactNode;
  /** A fact the person needs, such as which organization they are invited to. */
  description?: ReactNode;
  /** What turns on the button while it sends: the product's mark, or the spinner. */
  loader?: 'spinner' | ReactElement;
  /** The words it says on its own. Default: Spanish. */
  labels?: Partial<InviteDialogLabels>;
}) {
  const labels = { ...LABELS, ...given };
  const form = useAppForm({
    defaultValues: { emails: '', access: defaultAccess },
    onSubmit: async ({ value }) => {
      const left = await onSubmit({ emails: emailsIn(value.emails), access: value.access });
      if (left.length > 0) {
        form.setFieldValue('emails', left.join('\n'));
      }
    },
  });
  const checkEmails = ({ value }: { value: string }) => {
    const emails = emailsIn(value);
    const wrong = emails.filter((email) => !EMAIL.test(email));
    if (emails.length === 0) {
      return labels.noEmail;
    }
    return wrong.length > 0 ? labels.badEmails(wrong.slice(0, 3).join(', ')) : undefined;
  };
  const checkAccess = ({ value }: { value: string[] }) => (value.length > 0 ? undefined : labels.noAccess);
  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={labels.title}
      description={description}
      form={form}
      submitLabel={labels.submit}
      pending={pending}
      error={error}
      loader={loader}
      labels={{ cancel: labels.cancel, close: labels.close }}
    >
      <form.AppField name="emails" validators={{ onBlur: checkEmails, onSubmit: checkEmails }}>
        {(field) => (
          <field.TextAreaField
            label={labels.emails}
            placeholder={labels.emailsPlaceholder}
            rows={1}
            maxRows={6}
            className="is-wide"
          />
        )}
      </form.AppField>
      <form.AppField name="access" validators={{ onChange: checkAccess, onSubmit: checkAccess }}>
        {() => (
          <AccessField
            label={labels.access}
            groups={groups}
            multiple={multiple}
            oneEach={oneEach}
            labels={labels}
          />
        )}
      </form.AppField>
    </FormDialog>
  );
}
