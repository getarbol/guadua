import type { ReactElement, ReactNode } from 'react';

import { Button } from '../../components/button/button';
import { useCloseModal } from '../../components/modal/modal';
import { button } from '../../components/recipes';

/** The words {@link DialogActions} says on its own, in Spanish by default. */
export interface DialogActionsLabels {
  /** The way out. */
  cancel: string;
}

const LABELS: DialogActionsLabels = { cancel: 'Cancelar' };

/** Whether an error has words to say. */
function hasError(error: ReactNode): boolean {
  return error !== undefined && error !== null && error !== false && error !== '';
}

/**
 * The foot of a dialog or a sheet with a form: what the server refused, said once in coral above the buttons, then
 * «Cancelar» and the button that sends, the main one last at the right. Give it as the `footer` of a `Modal` or a
 * `Drawer`; `FormDialog` and `FormSheet` (`@arbol-ai/guadua/form`) draw it for a form of Guadua's.
 *
 * While `pending`, the send button spins and «Cancelar» waits: give the dialog `busy` too, so nothing closes it until
 * its answer is read where it was asked (docs/design.md, "Questions"). With `form`, the button submits that form,
 * which sits in the dialog's body; `submit` replaces the button for one the form draws itself (`form.SubmitButton`).
 * A send that removes something or cannot be undone is `tone="destructive"` and names what it does for an agent
 * (`agentConfirm`).
 *
 * @example
 * <Modal open={open} onClose={close} busy={save.isPending} title="Editar sede"
 *   footer={<DialogActions form={formId} submitLabel="Guardar" pending={save.isPending} error={refusal} onCancel={close} />}>
 *   <form id={formId}>…</form>
 * </Modal>
 */
export function DialogActions({
  submitLabel,
  onCancel,
  form,
  onSubmit,
  submit,
  secondary,
  pending = false,
  error,
  tone = 'ink',
  loader = 'spinner',
  submitDisabled = false,
  agentConfirm,
  labels,
}: {
  /** What sending does, as a verb: «Agregar paciente», «Guardar». */
  submitLabel: ReactNode;
  /** Closes the dialog. */
  onCancel: () => void;
  /** The id of the `<form>` the button submits. Without it the button calls `onSubmit`. */
  form?: string;
  /** Sends, when the button submits no `form`. */
  onSubmit?: () => void;
  /** A send button the caller draws (a form's own `SubmitButton`), in place of Guadua's. */
  submit?: ReactNode;
  /**
   * Another way out at the far side of the foot, such as «Registrado por error»: a second action that is neither
   * sending nor cancelling. None by default.
   */
  secondary?: ReactNode;
  /** The send is running: the button spins and «Cancelar» waits. Default `false`. */
  pending?: boolean;
  /** What the server refused, in a few words; nothing when it did not. */
  error?: ReactNode;
  /** `ink` (the default), or `destructive` for a send that cannot be undone. */
  tone?: 'ink' | 'destructive';
  /** What turns while it runs: the spinner, or the product's own mark (a leaf on a button that creates). */
  loader?: 'spinner' | ReactElement;
  /** Sending is not possible yet for a reason no field shows (nothing changed). Default `false`. */
  submitDisabled?: boolean;
  /** What sending does, as an agent is asked before pressing it: «Borra la plantilla Control». */
  agentConfirm?: string;
  /** The words it says on its own. Default: Spanish. */
  labels?: Partial<DialogActionsLabels>;
}) {
  const leaveDialog = useCloseModal();
  const words = { ...LABELS, ...labels };
  const submits = form !== undefined || onSubmit === undefined;
  return (
    <>
      {hasError(error) && (
        <p
          role="alert"
          className="bg-coral-soft text-coral-ink motion-safe:animate-form-problem m-0 basis-full rounded-[12px] px-3.5 py-2.5 text-[14px] leading-[1.45]"
        >
          {error}
        </p>
      )}
      {secondary !== undefined && <div className="me-auto flex">{secondary}</div>}
      <Button
        className={button({ tone: 'ghost' })}
        disabled={pending}
        onClick={() => {
          if (leaveDialog) {
            leaveDialog(onCancel);
            return;
          }
          onCancel();
        }}
      >
        {words.cancel}
      </Button>
      {submit ?? (
        <Button
          type={submits ? 'submit' : 'button'}
          form={form}
          className={button({ tone })}
          loading={pending}
          loader={loader}
          disabled={submitDisabled}
          data-agent-confirm={agentConfirm}
          onClick={submits ? undefined : onSubmit}
        >
          {submitLabel}
        </Button>
      )}
    </>
  );
}
