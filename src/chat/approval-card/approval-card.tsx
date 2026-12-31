import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@ui-sdk/react/collapsible';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { button } from '../../components/recipes';
import type { ApprovalField } from './describe';

/** The words an approval says on its own. A product in another language passes its own. */
export interface ApprovalLabels {
  /** The dock's name for a screen reader. */
  region: string;
  /** Above one change. */
  needs: string;
  /** Above several changes. */
  many: (count: number) => string;
  approve: string;
  decline: string;
  approveAll: string;
  declineAll: string;
  /** The fold, open and closed. */
  show: string;
  hide: string;
  /** The changes a long list folds away. */
  more: (count: number) => string;
  /** An answer that never reached the assistant. */
  lost: string;
  /** A line that lists a field's values after its first. */
  andMore: (first: string, rest: number) => string;
  /** An answered change. */
  approved: string;
  declined: string;
}

/** The approval's words in Spanish (Colombia), its default. */
export const APPROVAL_SPANISH: ApprovalLabels = {
  region: 'Revisa el cambio antes de aplicarlo',
  needs: 'Arbi requiere aprobación',
  many: (count) => `${count} cambios pendientes de aprobación`,
  approve: 'Aprobar',
  decline: 'Rechazar',
  approveAll: 'Aprobar todos',
  declineAll: 'Rechazar todos',
  show: 'Ver los datos',
  hide: 'Ocultar los datos',
  more: (count) => `Ver ${count} más`,
  lost: 'La respuesta no llegó a Arbi',
  andMore: (first, rest) => `${first} y ${rest} más`,
  approved: 'Aprobado',
  declined: 'Rechazado',
};

/** The approval's words in English. */
export const APPROVAL_ENGLISH: ApprovalLabels = {
  region: 'Review the change before applying it',
  needs: 'Arbi requires approval',
  many: (count) => `${count} changes pending approval`,
  approve: 'Approve',
  decline: 'Decline',
  approveAll: 'Approve all',
  declineAll: 'Decline all',
  show: 'Show the details',
  hide: 'Hide the details',
  more: (count) => `Show ${count} more`,
  lost: 'The response did not reach Arbi',
  andMore: (first, rest) => `${first} and ${rest} more`,
  approved: 'Approved',
  declined: 'Declined',
};

/**
 * One change waiting for a person's answer: what it does in a line, the first values it saves beneath, the whole list
 * one tap away, and the two answers. Alone it answers with two equal buttons under the words; `compact`, as a row of a
 * list, with two round ones beside them, so the row stays one line however narrow the panel. The approve button carries
 * `data-agent-confirm` with the change's title.
 *
 * @example
 * <ApprovalCard
 *   title="Agregar un medicamento"
 *   fields={fieldsOf(call.input, { names: FIELDS })}
 *   busy={answering}
 *   onApprove={() => answer(true)}
 *   onReject={() => answer(false)}
 * />
 */
export function ApprovalCard({
  title,
  fields,
  diff,
  onApprove,
  onReject,
  busy = false,
  compact = false,
  labels,
}: {
  /** What the change does, as the person says it: «Agregar un medicamento». */
  title: string;
  /** The values it saves, in words (`fieldsOf` from the same entry builds them). */
  fields: readonly ApprovalField[];
  /** What changes, drawn by the product (a before and after), shown in the fold above the fields. */
  diff?: ReactNode;
  onApprove: () => void;
  onReject: () => void;
  /** The answer on its way: that button spins and neither answers again. `true` holds both. Default false. */
  busy?: boolean | 'approve' | 'reject';
  /** A row of a list, answered with round buttons. Default false. */
  compact?: boolean;
  /** The card's words. Default Spanish (Colombia). */
  labels?: Partial<ApprovalLabels>;
}) {
  const words = { ...APPROVAL_SPANISH, ...labels };
  const [open, setOpen] = useState(false);
  const waiting = busy !== false;
  // The line says the first values in words; a list counts as its first name and how many more.
  const summary = fields
    .slice(0, 3)
    .map((field) =>
      field.values.length > 1
        ? words.andMore(field.values[0] ?? '', field.values.length - 1)
        : field.values[0]
    )
    .join(' · ');
  const foldable = fields.length > 0 || diff !== undefined;
  const toggle = foldable && (
    <CollapsibleTrigger
      aria-label={open ? words.hide : words.show}
      className="text-muted hover:bg-ghost hover:text-ink grid size-8 shrink-0 place-items-center rounded-full transition-colors"
    >
      <Icon name="chevron-down" size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
    </CollapsibleTrigger>
  );
  const what = (
    <div className="min-w-0 flex-1 py-1">
      <p className="text-ink text-[14px] font-medium">{title}</p>
      {summary && !open && <p className="text-ink-2 mt-0.5 truncate text-[14px]">{summary}</p>}
    </div>
  );
  // Each value under its name: a column of names would leave the values a sliver of a narrow panel.
  const details = foldable && (
    <CollapsiblePanel className="mt-1 grid max-h-[40vh] gap-y-2.5 overflow-y-auto pb-1 text-[14px]">
      {diff}
      {fields.length > 0 && (
        <dl className="grid gap-y-2.5">
          {fields.map((field) => (
            <div key={field.label}>
              <dt className="text-muted text-[13px]">{field.label}</dt>
              <dd className="text-ink m-0 break-words">
                {field.values.length > 1 ? (
                  <ol className="marker:text-faint list-decimal space-y-0.5 ps-5">
                    {field.values.map((value, index) => (
                      // A field's values are listed once, in their order.
                      // eslint-disable-next-line react/no-array-index-key
                      <li key={index}>{value}</li>
                    ))}
                  </ol>
                ) : (
                  field.values[0]
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </CollapsiblePanel>
  );
  if (compact) {
    return (
      <Collapsible className="py-2.5" open={open} onOpenChange={setOpen}>
        <div className="flex items-start gap-1">
          {what}
          {toggle}
          <Button
            aria-label={words.decline}
            className="text-muted hover:bg-ghost hover:text-ink grid size-8 shrink-0 place-items-center rounded-full transition-colors"
            loading={busy === 'reject'}
            disabled={waiting}
            onClick={onReject}
          >
            <Icon name="x" size={16} />
          </Button>
          <Button
            aria-label={words.approve}
            data-agent-confirm={title}
            className="bg-ink hover:bg-hover-ink grid size-8 shrink-0 place-items-center rounded-full text-white transition-colors"
            loading={busy === 'approve'}
            disabled={waiting}
            onClick={onApprove}
          >
            <Icon name="check" size={16} />
          </Button>
        </div>
        {details}
      </Collapsible>
    );
  }
  // One change reads first and is answered below it, in two equal halves: the words never fight the buttons for width.
  return (
    <Collapsible className="pt-1" open={open} onOpenChange={setOpen}>
      <div className="flex items-start gap-2">
        {what}
        {toggle}
      </div>
      {details}
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <Button
          className={button({ tone: 'line', size: 'sm' })}
          loading={busy === 'reject'}
          disabled={waiting}
          onClick={onReject}
        >
          {words.decline}
        </Button>
        <Button
          data-agent-confirm={title}
          className={button({ tone: 'ink', size: 'sm' })}
          loading={busy === 'approve'}
          disabled={waiting}
          onClick={onApprove}
        >
          <Icon name="check" />
          {words.approve}
        </Button>
      </div>
    </Collapsible>
  );
}

/** A change waiting in an {@link ApprovalDock}: its id, what it does, and the values it saves. */
export interface PendingApproval {
  id: string;
  title: string;
  fields: readonly ApprovalField[];
  diff?: ReactNode;
}

/** How many changes the dock shows before it folds the rest. */
const FOLDED = 3;

/**
 * What an assistant waits for the person to approve, docked right above the field they type in: where their eyes
 * already are, as small as a change can be said. One change is an {@link ApprovalCard}; several are one list with an
 * answer each and one for all, folded after three. The answer pressed spins on its own button until `onAnswer`
 * settles; one that never arrives says so under the changes. Answered changes fade out instead of vanishing.
 *
 * @example
 * <ApprovalDock approvals={pending} onAnswer={(ids, approve) => answer(ids, approve)} />
 */
export function ApprovalDock({
  approvals,
  onAnswer,
  labels,
}: {
  /** The changes waiting, oldest first. An empty list closes the dock. */
  approvals: readonly PendingApproval[];
  /** Sends the answer for these ids; resolves whether it reached the assistant. */
  onAnswer: (ids: string[], approve: boolean) => Promise<boolean>;
  /** The dock's words. Default Spanish (Colombia). */
  labels?: Partial<ApprovalLabels>;
}) {
  const words = { ...APPROVAL_SPANISH, ...labels };
  // Answered changes leave gently: the last ones stay a moment as the dock fades, instead of vanishing.
  const ids = approvals.map((item) => item.id).join(',');
  const [kept, setKept] = useState(approvals);
  const [keptIds, setKeptIds] = useState(ids);
  if (approvals.length > 0 && ids !== keptIds) {
    setKept(approvals);
    setKeptIds(ids);
  }
  const leaving = approvals.length === 0 && kept.length > 0;
  useEffect(() => {
    if (!leaving) {
      return;
    }
    const timer = setTimeout(() => {
      setKept([]);
      setKeptIds('');
    }, 250);
    return () => {
      clearTimeout(timer);
    };
  }, [leaving]);
  const [all, setAll] = useState(false);
  const [answering, setAnswering] = useState<{ key: string; approve: boolean } | null>(null);
  const [lost, setLost] = useState(false);
  const send = async (key: string, answered: string[], approve: boolean) => {
    setLost(false);
    setAnswering({ key, approve });
    const arrived = await onAnswer(answered, approve).catch(() => false);
    setAnswering(null);
    if (!arrived) {
      setLost(true);
    }
  };
  const pressed = (key: string): 'approve' | 'reject' | boolean => {
    if (answering === null) {
      return false;
    }
    if (answering.key !== key) {
      return true;
    }
    return answering.approve ? 'approve' : 'reject';
  };
  if (kept.length === 0) {
    return null;
  }
  const current = leaving ? kept : approvals;
  const many = current.length > 1;
  const shown = all ? current : current.slice(0, FOLDED);
  const hidden = current.length - shown.length;
  const everyId = current.map((item) => item.id);
  return (
    <section
      aria-label={words.region}
      className={`shadow-control motion-safe:animate-field-note mb-2 rounded-[22px] bg-white px-4 py-3 transition-[opacity,translate] duration-250 ease-out ${
        leaving ? 'translate-y-1 opacity-0' : ''
      }`}
    >
      <div className="flex min-h-8 items-center gap-2">
        <span className="bg-bloom size-1.5 shrink-0 rounded-full" aria-hidden="true" />
        <p className="text-muted min-w-0 flex-1 text-[13px]">
          {many ? words.many(current.length) : words.needs}
        </p>
      </div>
      <ul className={many ? 'divide-hairline mt-1 divide-y' : ''}>
        {shown.map((item) => (
          <li key={item.id}>
            <ApprovalCard
              title={item.title}
              fields={item.fields}
              diff={item.diff}
              compact={many}
              busy={pressed(item.id)}
              labels={labels}
              onApprove={() => void send(item.id, [item.id], true)}
              onReject={() => void send(item.id, [item.id], false)}
            />
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <Button
          className="text-muted hover:text-ink h-8 text-[13px] transition-colors"
          onClick={() => {
            setAll(true);
          }}
        >
          {words.more(hidden)}
        </Button>
      )}
      {many && (
        // The answers for all close the card, under what they answer, in two equal halves at any width.
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <Button
            className={button({ tone: 'line', size: 'sm' })}
            loading={pressed('all') === 'reject'}
            disabled={answering !== null}
            onClick={() => void send('all', everyId, false)}
          >
            {words.declineAll}
          </Button>
          <Button
            className={button({ tone: 'ink', size: 'sm' })}
            loading={pressed('all') === 'approve'}
            disabled={answering !== null}
            onClick={() => void send('all', everyId, true)}
          >
            {words.approveAll}
          </Button>
        </div>
      )}
      {lost && (
        <p role="alert" className="text-coral-ink mt-2 text-[14px]">
          {words.lost}
        </p>
      )}
    </section>
  );
}

/**
 * An answered change, as a line in the turn that asked for it: «Aprobado · Agregar un medicamento».
 *
 * @example
 * <ApprovalAnswered title="Agregar un medicamento" approved />
 */
export function ApprovalAnswered({
  title,
  approved,
  labels,
}: {
  title: string;
  approved: boolean;
  labels?: Partial<Pick<ApprovalLabels, 'approved' | 'declined'>>;
}) {
  const words = { ...APPROVAL_SPANISH, ...labels };
  return (
    <p className="text-muted flex items-center gap-2 text-[14px]">
      <Icon name={approved ? 'check' : 'x'} />
      {approved ? words.approved : words.declined} · {title}
    </p>
  );
}
