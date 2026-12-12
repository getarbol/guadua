import type { ReactNode } from 'react';

import { useFormContext } from '../../form/form';
import { SaveBar } from './save-bar';
import type { SaveBarLabels } from './save-bar';

/**
 * {@link SaveBar} for a form of Guadua's (`useAppForm`): it reads from the form whether something is unsaved and
 * whether it is being sent, its save button sends the form (so every field's check runs first and the first field to
 * fix takes the focus), «Descartar» puts the form back as it was, and «Cambios guardados» shows from a successful save
 * until the next change. Render it as the last child of `form.Form`, inside `form.AppForm`.
 *
 * What the server refused is the product's to say, in `error`, from its mutation.
 *
 * @example
 * <form.AppForm>
 *   <form.Form className="grid gap-4">
 *     …fields
 *     <FormSaveBar error={save.isError ? 'No se pudieron guardar los cambios' : null} />
 *   </form.Form>
 * </form.AppForm>
 */
export function FormSaveBar({
  error,
  saved = 'Cambios guardados',
  onDiscard,
  labels,
  className,
}: {
  /** Why the last save was refused, in a few words; nothing when it was not. */
  error?: ReactNode;
  /** What the bar says once the form is saved and nothing changed since. «Cambios guardados» by default. */
  saved?: ReactNode;
  /** Throws the changes away. Default: puts the form back to its values (`form.reset()`). */
  onDiscard?: () => void;
  /** The words of the bar. Default: Spanish. */
  labels?: Partial<SaveBarLabels>;
  /** Classes for the bar's outer element. */
  className?: string;
}) {
  const form = useFormContext();
  return (
    <form.Subscribe
      selector={(state) => ({
        dirty: state.isDirty,
        pending: state.isSubmitting,
        done: state.isSubmitSuccessful,
      })}
    >
      {({ dirty, pending, done }) => (
        <SaveBar
          dirty={dirty}
          pending={pending}
          error={error}
          idle={done && !dirty ? saved : undefined}
          onDiscard={
            onDiscard ??
            (() => {
              form.reset();
            })
          }
          labels={labels}
          className={className}
        />
      )}
    </form.Subscribe>
  );
}
