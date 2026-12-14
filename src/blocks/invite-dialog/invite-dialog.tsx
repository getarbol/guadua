import { useId, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';

import { Avatar } from '../../components/avatar/avatar';
import { FieldRoot } from '../../components/field/field';
import { Icon } from '../../components/icon/icon';
import { field as fieldRecipe, fieldHeight, fieldLabel, pendingPill } from '../../components/recipes';
import { FieldNote, FieldTitle, useAppForm, useFieldContext, useFieldError } from '../../form/form';
import { AccessPicker } from '../access-picker/access-picker';
import type { AccessGroup, AccessPickerLabels } from '../access-picker/access-picker';
import { FormDialog } from '../form-dialog/form-dialog';

/** Nothing chosen on opening; one array, so the form's defaults stay the same between renders. */
const NOTHING: string[] = [];
const NOBODY: KnownPerson[] = [];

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

/**
 * Someone the organization already knows by their address: a member, or someone whose invitation still waits
 * (`invitedUntil`, or `invited`). {@link InviteDialog} says so beside the address instead of inviting them again.
 */
export interface KnownPerson {
  email: string;
  /** Their name, when it is known: it draws their initials. */
  name?: string | null;
  /** Until when their invitation waits; none for a member. */
  invitedUntil?: string | Date | null;
  /** Their invitation waits, when the product does not know until when. */
  invited?: boolean;
}

/** What {@link InviteDialog} sends: who is new, which members get more, and what they get. */
export interface Invitation {
  /** The addresses nobody in the organization has: to invite or add. */
  emails: string[];
  /** Members who get the roles chosen besides theirs; always empty unless `members="add"`. */
  members: string[];
  /** The roles chosen; exactly one when the dialog is `multiple={false}`. */
  access: string[];
}

/** The words {@link InviteDialog} says on its own. */
export interface InviteDialogLabels extends AccessPickerLabels {
  title: string;
  /** The send button, with how many it reaches: «Agregar 2 personas». */
  submit: (count: number) => string;
  /** Over the people. */
  emails: string;
  emailsPlaceholder: string;
  access: string;
  /** Nothing was written in the addresses. */
  noEmail: string;
  /** Some addresses are not ones; a few of them are named. */
  badEmails: (emails: string) => string;
  /** Every address written is already in, or already waiting. */
  nobody: string;
  /** Nothing was chosen. */
  noAccess: string;
  /** Beside an address nobody has. */
  willInvite: string;
  /** Beside a member who gets the roles chosen (`members="add"`). */
  willAdd: string;
  /** Beside a member who is left as they are (`members="skip"`). */
  isMember: string;
  /** Beside someone whose invitation still waits, with until when. */
  invitedUntil: (until: Date) => string;
  /** Beside someone whose invitation still waits, when until when is not known. */
  invited: string;
  /** Beside what is not an address. */
  notEmail: string;
  /** The button that takes an address out of the list. */
  remove: (email: string) => string;
  /** Under the list: how many it reaches, and how many are left as they are. */
  summary: (reached: number, left: number) => string;
  /** Over the roles chosen. */
  chosen: string;
  /** Where the roles chosen go, while there are none. */
  noneChosen: string;
  /** The button that takes a role out of those chosen. */
  removeRole: (role: string) => string;
  cancel: string;
  close: string;
}

const DAY = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' });

const LABELS: InviteDialogLabels = {
  search: 'Buscar rol',
  searchAmong: (count) => `Buscar entre ${count.toLocaleString('es-CO')} roles`,
  clear: 'Borrar búsqueda',
  all: 'Todos',
  none: 'Ninguno',
  noMatch: (query) => `Ningún rol coincide con «${query}»`,
  title: 'Agregar personas',
  submit: (count) => {
    if (count === 0) {
      return 'Agregar';
    }
    return count === 1 ? 'Agregar 1 persona' : `Agregar ${count.toLocaleString('es-CO')} personas`;
  },
  emails: 'Personas',
  emailsPlaceholder: 'Escribe o pega correos',
  access: 'Roles',
  noEmail: 'Falta el correo',
  badEmails: (emails) => `No son correos: ${emails}`,
  nobody: 'Todos ya están o ya tienen invitación',
  noAccess: 'Elige un rol',
  willInvite: 'Se invita',
  willAdd: 'Ya está · se le suman los roles',
  isMember: 'Ya está en la organización',
  invitedUntil: (until) => `Invitación hasta el ${DAY.format(until)}`,
  invited: 'Invitación pendiente',
  notEmail: 'No es un correo',
  remove: (email) => `Quitar ${email}`,
  summary: (reached, left) => {
    const words = `Llega a ${reached.toLocaleString('es-CO')}`;
    return left > 0
      ? `${words} · ${left.toLocaleString('es-CO')} ya ${left === 1 ? 'estaba' : 'estaban'}`
      : words;
  },
  chosen: 'Entran con',
  noneChosen: 'Sin roles todavía',
  removeRole: (role) => `Quitar ${role}`,
  cancel: 'Cancelar',
  close: 'Cerrar',
};

type Status = 'new' | 'member' | 'invited' | 'invalid';

function statusOf(email: string, known: KnownPerson[]): { status: Status; who?: KnownPerson } {
  if (!EMAIL.test(email)) {
    return { status: 'invalid' };
  }
  const who = known.find((one) => one.email.toLowerCase() === email);
  if (!who) {
    return { status: 'new' };
  }
  return { status: who.invitedUntil || who.invited ? 'invited' : 'member', who };
}

/** What sending does to those written: who is new, which members get more, what is not an address, who stays. */
function reachedBy(people: string[], known: KnownPerson[], members: 'add' | 'skip') {
  const statuses = people.map((email) => ({ email, ...statusOf(email, known) }));
  const emailsWith = (status: Status) =>
    statuses.filter((one) => one.status === status).map(({ email }) => email);
  const emails = emailsWith('new');
  const added = members === 'add' ? emailsWith('member') : [];
  const invalid = emailsWith('invalid');
  return {
    emails,
    members: added,
    invalid,
    left: people.length - emails.length - added.length - invalid.length,
  };
}

/** One address as a row: their initials, the address, and what sending does to it. */
function PersonRow({
  email,
  known,
  members,
  labels,
  onRemove,
}: {
  email: string;
  known: KnownPerson[];
  members: 'add' | 'skip';
  labels: InviteDialogLabels;
  onRemove: () => void;
}) {
  const { status, who } = statusOf(email, known);
  const reached = status === 'new' || (status === 'member' && members === 'add');
  return (
    <li className="flex min-h-12 items-center gap-3 rounded-xl bg-white py-1.5 pr-1.5 pl-3">
      <Avatar name={who?.name ?? email} size="sm" />
      <span className="grid min-w-0 flex-1">
        <span className={`truncate text-[14px] ${reached ? 'text-ink' : 'text-muted'}`}>{email}</span>
        {status === 'new' && <span className="text-muted text-[12px]">{labels.willInvite}</span>}
        {status === 'member' && (
          <span className="text-muted truncate text-[12px]">
            {members === 'add' ? labels.willAdd : labels.isMember}
          </span>
        )}
        {status === 'invited' && (
          <span className="text-[12px]">
            <span className={pendingPill}>
              {who?.invitedUntil ? labels.invitedUntil(new Date(who.invitedUntil)) : labels.invited}
            </span>
          </span>
        )}
        {status === 'invalid' && <span className="text-coral-ink text-[12px]">{labels.notEmail}</span>}
      </span>
      <button
        type="button"
        aria-label={labels.remove(email)}
        onClick={onRemove}
        className="text-faint hover:text-ink grid size-9 shrink-0 cursor-pointer place-items-center rounded-full transition-colors duration-150"
      >
        <Icon name="x" size={14} />
      </button>
    </li>
  );
}

/**
 * The people: an address becomes a row once it is parted from the next (a space, a comma, Enter, leaving the field
 * or pasting many), and each row says what sending does to it. About three rows show; the rest scroll inside.
 */
function PeopleField({
  known,
  members,
  labels,
}: {
  known: KnownPerson[];
  members: 'add' | 'skip';
  labels: InviteDialogLabels;
}) {
  const field = useFieldContext<string[]>();
  const { error, onBlur } = useFieldError();
  const [draft, setDraft] = useState('');
  const id = useId();
  const people = field.state.value;
  const add = (text: string) => {
    const next = emailsIn(text).filter((email) => !people.includes(email));
    if (next.length > 0) {
      field.handleChange([...people, ...next]);
    }
    setDraft('');
  };
  const reached = reachedBy(people, known, members);
  return (
    <FieldRoot name={field.name} invalid={error ? true : undefined} data-field={field.name}>
      <label className={fieldLabel} htmlFor={id}>
        {labels.emails}
      </label>
      <input
        id={id}
        value={draft}
        placeholder={labels.emailsPlaceholder}
        autoComplete="off"
        inputMode="email"
        className={`${fieldRecipe} ${fieldHeight}`}
        onChange={(event) => {
          const { value } = event.target;
          if (/[\s,;]$/u.test(value)) {
            add(value);
            return;
          }
          setDraft(value);
        }}
        onPaste={(event) => {
          event.preventDefault();
          add(`${draft} ${event.clipboardData.getData('text')}`);
        }}
        onKeyDown={(event) => {
          // Enter turns what is written into a row; with nothing written it sends, as in any field.
          if (event.key === 'Enter' && draft.trim()) {
            event.preventDefault();
            add(draft);
          }
          if (event.key === 'Backspace' && !draft && people.length > 0) {
            field.handleChange(people.slice(0, -1));
          }
        }}
        onBlur={() => {
          add(draft);
          onBlur();
        }}
      />
      <FieldNote error={error} />
      {people.length > 0 && (
        <>
          <ul className="m-0 grid max-h-[172px] list-none gap-1.5 overflow-y-auto overscroll-contain p-0">
            {people.map((email) => (
              <PersonRow
                key={email}
                email={email}
                known={known}
                members={members}
                labels={labels}
                onRemove={() => {
                  field.handleChange(people.filter((one) => one !== email));
                }}
              />
            ))}
          </ul>
          <p className="text-muted m-0 mt-2.5 px-1 text-[13px]">
            {labels.summary(reached.emails.length + reached.members.length, reached.left)}
          </p>
        </>
      )}
    </FieldRoot>
  );
}

/** The roles chosen, under the mark of what each opens, each one press from leaving. */
function Chosen({
  groups,
  chosen,
  labels,
  onChange,
}: {
  groups: AccessGroup[];
  chosen: string[];
  labels: InviteDialogLabels;
  onChange: (next: string[]) => void;
}) {
  const picked = groups
    .map((group) => ({ ...group, items: group.items.filter(({ value }) => chosen.includes(value)) }))
    .filter(({ items }) => items.length > 0);
  if (picked.length === 0) {
    return <p className="text-faint m-0 text-[14px]">{labels.noneChosen}</p>;
  }
  return (
    <ul className="m-0 grid list-none gap-3 p-0">
      {picked.map((group) => (
        <li key={group.key} className="grid gap-2">
          {group.name && (
            <span className="text-ink flex items-center gap-2 text-[13px] font-medium">
              {group.mark && (
                <span className="grid size-5 shrink-0 place-items-center [&>*]:size-5!">{group.mark}</span>
              )}
              {group.name}
            </span>
          )}
          <span className="flex flex-wrap gap-1.5">
            {group.items.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-label={labels.removeRole(label)}
                onClick={() => {
                  onChange(chosen.filter((one) => one !== value));
                }}
                className="group/tag text-ink-2 hover:text-ink shadow-hairline inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full bg-white py-0.5 pr-2 pl-3 text-[13px] transition-colors duration-150"
              >
                {label}
                <Icon name="x" size={12} className="text-faint group-hover/tag:text-ink" />
              </button>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}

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
      className="ui-field flex flex-col lg:min-h-0"
      name={field.name}
      invalid={error ? true : undefined}
      data-field={field.name}
    >
      <FieldTitle label={label} />
      {error && <FieldNote error={error} />}
      <div className="lg:-mx-3 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:[mask-image:linear-gradient(to_bottom,black_calc(100%-24px),transparent)] lg:px-3 lg:pb-6">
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
      </div>
    </FieldRoot>
  );
}

/**
 * Bringing people into an organization, drawn once for every product: the roles on one side, under the application
 * each opens ({@link AccessPicker}, with its mark), and on the other the people, each address a row that says what
 * sending does to it. Whoever is already a member is not invited again: with `members="add"` they get the roles chosen
 * besides theirs, with `members="skip"` (the default) they are left as they are; an invitation still waiting is left
 * too. What is not an address stops the send until it is corrected or taken out.
 *
 * It sends nothing itself: `onSubmit` does the work and answers with the addresses it could not reach, which stay in
 * the list while the others are already on their way; the product closes it and says so once nothing is left. An
 * invitation of WorkOS carries one role: `multiple={false}` asks for one. On a computer it is wide, the two sides each
 * scrolling on their own; on a phone it is a sheet with the people first.
 *
 * @example
 * <InviteDialog open onClose={close} groups={groups} known={known} members="add" pending={invite.isPending}
 *   onSubmit={async ({ emails, members, access }) => {
 *     const failed = await invite.mutateAsync({ emails, members, roles: access });
 *     if (failed.length === 0) close();
 *     return failed;
 *   }} />
 */
export function InviteDialog({
  open,
  onClose,
  groups,
  known = NOBODY,
  members = 'skip',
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
  /** The organization's members and waiting invitations, so each address says whether it is already in. */
  known?: KnownPerson[];
  /** What happens to a member written again: `add` gives them the roles chosen besides theirs; `skip` leaves them. */
  members?: 'add' | 'skip';
  /** Several roles (the default), or one. */
  multiple?: boolean;
  /** At most one role of each group, such as one per application. */
  oneEach?: boolean;
  /** What is chosen on opening, such as the role that only lets someone in. */
  defaultAccess?: string[];
  /** Invites and adds them; answers with the addresses it could not reach, which stay listed: none when all were. */
  onSubmit: (invitation: Invitation) => Promise<string[]>;
  /** The invitation is being sent: nothing closes it. */
  pending?: boolean;
  /** What the server refused, in a few words. */
  error?: ReactNode;
  /** A fact the person needs, such as which organization they join. */
  description?: ReactNode;
  /** What turns on the button while it sends: the product's mark, or the spinner. */
  loader?: 'spinner' | ReactElement;
  /** The words it says on its own. Default: Spanish. */
  labels?: Partial<InviteDialogLabels>;
}) {
  const labels = { ...LABELS, ...given };
  const form = useAppForm({
    defaultValues: { people: NOTHING, access: defaultAccess },
    onSubmit: async ({ value }) => {
      const reached = reachedBy(value.people, known, members);
      const left = await onSubmit({ emails: reached.emails, members: reached.members, access: value.access });
      if (left.length > 0) {
        form.setFieldValue('people', left);
      }
    },
  });
  const checkPeople = ({ value }: { value: string[] }) => {
    if (value.length === 0) {
      return labels.noEmail;
    }
    const reached = reachedBy(value, known, members);
    if (reached.invalid.length > 0) {
      return labels.badEmails(reached.invalid.slice(0, 3).join(', '));
    }
    return reached.emails.length + reached.members.length === 0 ? labels.nobody : undefined;
  };
  const checkAccess = ({ value }: { value: string[] }) => (value.length > 0 ? undefined : labels.noAccess);
  return (
    <form.Subscribe
      selector={(state) => {
        const reached = reachedBy(state.values.people, known, members);
        return reached.emails.length + reached.members.length;
      }}
    >
      {(count) => (
        <FormDialog
          open={open}
          onClose={onClose}
          title={labels.title}
          description={description}
          form={form}
          size="wide"
          submitLabel={labels.submit(count)}
          pending={pending}
          error={error}
          loader={loader}
          labels={{ cancel: labels.cancel, close: labels.close }}
        >
          <div className="grid gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_380px]">
            <aside className="bg-paper flex flex-col rounded-[22px] p-5 lg:order-2 lg:mb-6 lg:min-h-0">
              <form.AppField name="people" validators={{ onChange: checkPeople, onSubmit: checkPeople }}>
                {() => <PeopleField known={known} members={members} labels={labels} />}
              </form.AppField>
              <span className="text-muted mt-4 mb-2 px-1 text-[13px]">{labels.chosen}</span>
              <form.Subscribe selector={(state) => state.values.access}>
                {(chosen) => (
                  <div className="px-1 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
                    <Chosen
                      groups={groups}
                      chosen={chosen}
                      labels={labels}
                      onChange={(next) => {
                        form.setFieldValue('access', next);
                      }}
                    />
                  </div>
                )}
              </form.Subscribe>
            </aside>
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
          </div>
        </FormDialog>
      )}
    </form.Subscribe>
  );
}
