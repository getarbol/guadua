import { useId } from 'react';
import type { ComponentProps, ComponentType, ReactElement, ReactNode } from 'react';

import { Modal } from '../../components/modal/modal';
import { button } from '../../components/recipes';
import { useFormFocus } from '../../form/form';
import { DialogActions } from '../dialog-actions/dialog-actions';
import type { DialogActionsLabels } from '../dialog-actions/dialog-actions';

/** What {@link FormDialog} needs of a form made with `useAppForm`: its context, its element and its send button. */
export interface DialogForm {
  AppForm: ComponentType<{ children?: ReactNode }>;
  Form: ComponentType<{ id?: string; className?: string; children: ReactNode }>;
  SubmitButton: ComponentType<{
    children: ReactNode;
    form?: string;
    className?: string;
    loader?: 'spinner' | ReactElement;
  }>;
}

/** The props {@link FormDialog} and {@link FormSheet} share. */
export interface FormDialogProps {
  /** Whether it is open; the product keeps it in the address when it holds work of its own (`OPEN_OVERLAY`). */
  open: boolean;
  /** Closes it: «Cancelar», the X, Escape, the backdrop and a swipe, unless `pending`. */
  onClose: () => void;
  /** Its name, in the serif: «Nuevo paciente». */
  title: ReactNode;
  /** A fact the person needs, such as whose record they are editing; never a sentence that repeats the title. */
  description?: ReactNode;
  /** The form, from `useAppForm`: its fields go in `children`. */
  form: DialogForm;
  /** What sending does, as a verb: «Agregar paciente», «Guardar cambios». */
  submitLabel: ReactNode;
  /** The write is running (the mutation's `isPending`): nothing closes it and «Cancelar» waits. Default `false`. */
  pending?: boolean;
  /** What the server refused, in a few words, from the mutation's answer; nothing when it did not. */
  error?: ReactNode;
  /** `ink` (the default), or `destructive` for a send that cannot be undone. */
  tone?: 'ink' | 'destructive';
  /** What turns on the button while it sends: the spinner, or the product's mark on one that creates. */
  loader?: 'spinner' | ReactElement;
  /** Where focus goes on opening: by default the first field on a computer, none on a phone (`useFormFocus`). */
  initialFocus?: ComponentProps<typeof Modal>['initialFocus'];
  /** Lays the fields on `.form-grid` (two columns, a full row with `is-wide`). Default `true`. */
  grid?: boolean;
  /** `wide` for two columns that scroll on their own (`Modal`'s `size`); the form then lays nothing out itself. */
  size?: 'default' | 'wide';
  /** Another action at the far side of the foot, such as «Registrado por error». None by default. */
  secondary?: ReactNode;
  /** The words it says on its own («Cancelar», «Cerrar»). Default: Spanish. */
  labels?: Partial<DialogActionsLabels & { close: string }>;
  /** The form's fields (`form.AppField`), and anything else its body shows. */
  children: ReactNode;
}

/** How the form lays out its fields: on `.form-grid`, as its own columns when wide, or not at all. */
function formLayout(grid: boolean, size: 'default' | 'wide'): string | undefined {
  if (size === 'wide') {
    return 'contents';
  }
  return grid ? 'form-grid' : undefined;
}

/** The dialog both kinds draw: `variant` decides the centred card or the sheet from the edge. */
function FormOverlay({
  variant,
  open,
  onClose,
  title,
  description,
  form,
  submitLabel,
  pending = false,
  error,
  tone = 'ink',
  loader = 'spinner',
  initialFocus,
  grid = true,
  size = 'default',
  secondary,
  labels,
  children,
}: FormDialogProps & { variant: 'modal' | 'drawer' }) {
  const formId = useId();
  const firstField = useFormFocus();
  return (
    <Modal
      open={open}
      onClose={onClose}
      busy={pending}
      variant={variant}
      size={size}
      title={title}
      description={description}
      closeLabel={labels?.close}
      initialFocus={initialFocus ?? firstField}
      footer={
        <DialogActions
          submitLabel={submitLabel}
          onCancel={onClose}
          pending={pending}
          error={error}
          labels={labels}
          secondary={secondary}
          submit={
            <form.AppForm>
              <form.SubmitButton form={formId} className={button({ tone })} loader={loader}>
                {submitLabel}
              </form.SubmitButton>
            </form.AppForm>
          }
        />
      }
    >
      <form.AppForm>
        <form.Form id={formId} className={formLayout(grid, size)}>
          {children}
        </form.Form>
      </form.AppForm>
    </Modal>
  );
}

/**
 * A form in a centred dialog, for a short task about the page beneath it (add an allergy, rename a site): the serif
 * title, the form's fields on `.form-grid`, and at its foot what the server refused, «Cancelar» and the send button,
 * which sends the form so every field's check runs first. On a phone it rises from the bottom as a sheet. While the
 * write runs nothing closes it, and a refusal is read where it was asked; the product closes it once the write was
 * accepted (in `onSubmit`, after the mutation answered). Focus starts on the first field on a computer.
 *
 * For a record's whole form (a new patient), where the page should stay in view beside it, use {@link FormSheet}.
 *
 * @example
 * const save = useMutation(renameSiteMutation());
 * const form = useAppForm({
 *   defaultValues: { name: site.name },
 *   onSubmit: async ({ value }) => {
 *     const answer = await save.mutateAsync(value);
 *     if (!answer.problem) onClose();
 *   },
 * });
 * <FormDialog open={open} onClose={onClose} title="Renombrar sede" form={form} submitLabel="Guardar"
 *   pending={save.isPending} error={save.data?.problem && 'Ya hay una sede con ese nombre'}>
 *   <form.AppField name="name" validators={{ onChange: required('Falta el nombre') }}>
 *     {(field) => <field.TextField label="Nombre" className="is-wide" />}
 *   </form.AppField>
 * </FormDialog>
 */
export function FormDialog(props: FormDialogProps) {
  return <FormOverlay variant="modal" {...props} />;
}

/**
 * A form in a sheet from the right edge, as tall as the screen, so the page it came from stays in view beside it: a
 * record's whole form (a new patient, a patient's data). Everything else is {@link FormDialog}'s: the fields on
 * `.form-grid`, the refusal and the buttons at its foot, nothing closing it while the write runs. On a phone it is the
 * same sheet from the bottom, which a swipe down closes.
 *
 * @example
 * <FormSheet open={open} onClose={onClose} title="Nuevo paciente" form={form} submitLabel="Agregar paciente"
 *   pending={create.isPending} error={refusal} loader={LEAF_LOADER}>
 *   …fields
 * </FormSheet>
 */
export function FormSheet(props: FormDialogProps) {
  return <FormOverlay variant="drawer" {...props} />;
}
