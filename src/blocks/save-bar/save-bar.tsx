import type { ReactNode } from 'react';

import { Button } from '../../components/button/button';
import { joinClasses } from '../../components/parts';
import { button } from '../../components/recipes';

/** The words a {@link SaveBar} says on its own, in Spanish by default. */
export interface SaveBarLabels {
  /** The save button. */
  save: string;
  /** The button that throws the changes away. */
  discard: string;
  /** What an agent reads on that button before pressing it (`data-agent-confirm`). */
  discardAgent: string;
  /** The status while something is unsaved. */
  unsaved: string;
}

const LABELS: SaveBarLabels = {
  save: 'Guardar cambios',
  discard: 'Descartar',
  discardAgent: 'Descartar los cambios sin guardar',
  unsaved: 'Cambios sin guardar',
};

/** Whether an error has words to say. */
function hasError(error: ReactNode): boolean {
  return error !== undefined && error !== null && error !== false && error !== '';
}

/**
 * The foot of a form that is a page (a settings section, a template): while something is unsaved, saving or refused,
 * it floats over the bottom of the scrolling page as a white card with what is pending, «Descartar» and «Guardar
 * cambios» (ink, the one main action), over a fade of what scrolls under it, so it never cuts a setting in half. A
 * clean form shows no bar, only `idle` (what the last save did) when there is one.
 *
 * The status line is one polite live region in every state, so a screen reader hears «Cambios sin guardar» and then
 * the saved note; a refusal is said at once, in coral, and keeps the bar up. With `form` the save button submits that
 * form, so its own checks run first; without it `onSave` saves. Inside Guadua's form use `FormSaveBar`
 * (`@arbol-ai/guadua/form`), which reads all of this from the form.
 *
 * @example
 * <SaveBar
 *   dirty={dirty}
 *   pending={save.isPending}
 *   error={save.isError ? 'No se pudieron guardar los cambios' : null}
 *   onSave={() => save.mutate(draft)}
 *   onDiscard={reset}
 * />
 */
export function SaveBar({
  dirty,
  pending = false,
  error,
  idle,
  form,
  onSave,
  onDiscard,
  labels,
  className,
}: {
  /** Something is changed and not saved yet. */
  dirty: boolean;
  /** A save is running: the save button spins and «Descartar» waits. Default `false`. */
  pending?: boolean;
  /** Why the last save was refused, in a few words; nothing when it was not. The bar stays up while it is set. */
  error?: ReactNode;
  /** What the bar says with nothing pending, such as «Cambios guardados». None by default: no bar. */
  idle?: ReactNode;
  /** The id of the `<form>` the save button submits. Without it the button calls `onSave`. */
  form?: string;
  /** Saves, when the bar does not submit a `form`. */
  onSave?: () => void;
  /** Throws the changes away. */
  onDiscard: () => void;
  /** The words it says on its own. Default: Spanish. */
  labels?: Partial<SaveBarLabels>;
  /** Classes for the bar's outer element. */
  className?: string;
}) {
  const words = { ...LABELS, ...labels };
  const refused = hasError(error);
  const active = dirty || pending || refused;
  if (!active && idle === undefined) {
    return null;
  }
  const status = dirty ? words.unsaved : idle;
  const submits = form !== undefined || onSave === undefined;
  // One tree in both states, so the status line stays the same live region when its words change.
  return (
    <div
      className={joinClasses(
        active
          ? 'pointer-events-none sticky bottom-0 z-10 -mx-2 bg-linear-to-t from-white via-white/85 to-transparent px-2 pt-8 pb-[max(16px,env(safe-area-inset-bottom))]'
          : 'pt-3',
        className
      )}
    >
      <div
        className={joinClasses(
          'flex flex-wrap items-center gap-x-3 gap-y-2',
          active &&
            'shadow-float ring-hairline motion-safe:animate-form-problem pointer-events-auto rounded-[18px] bg-white px-4 py-3 ring-1'
        )}
      >
        {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- an <output> belongs to a form, whose reset would replace it. */}
        <p role="status" className="text-muted m-0 mr-auto text-[14px] leading-[1.45]">
          {refused ? null : status}
        </p>
        {refused && (
          <p role="alert" className="text-coral-ink m-0 mr-auto text-[14px] leading-[1.45]">
            {error}
          </p>
        )}
        {active && dirty && (
          <Button
            className={button({ tone: 'ghost', size: 'sm' })}
            disabled={pending}
            data-agent-confirm={words.discardAgent}
            onClick={onDiscard}
          >
            {words.discard}
          </Button>
        )}
        {active && (
          <Button
            type={submits ? 'submit' : 'button'}
            form={form}
            className={button({ tone: 'ink', size: 'sm' })}
            disabled={!dirty && !pending}
            loading={pending}
            onClick={submits ? undefined : onSave}
          >
            {words.save}
          </Button>
        )}
      </div>
    </div>
  );
}
