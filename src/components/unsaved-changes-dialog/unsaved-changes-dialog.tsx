import { Changed } from '../ask/ask';
import { Button } from '../button/button';
import { Modal } from '../modal/modal';
import { button } from '../recipes';

/** The words of {@link UnsavedChangesDialog}, all in Spanish by default. */
export interface UnsavedChangesLabels {
  title: string;
  description: string;
  /** The way out that loses the changes. */
  leave: string;
  /** What an agent reads on that button before pressing it (`data-agent-confirm`). */
  leaveAgent: string;
  stay: string;
  /** Only shown with `onSave`. */
  save: string;
}

/** Nothing listed as changed. */
const NOTHING: string[] = [];

const LABELS: UnsavedChangesLabels = {
  title: '¿Guardar los cambios?',
  description: 'Si sales sin guardar, se pierden.',
  leave: 'Salir sin guardar',
  leaveAgent: 'Salir y perder los cambios sin guardar',
  stay: 'Seguir editando',
  save: 'Guardar y salir',
};

/**
 * Asks before leaving a page with unsaved work: leave and lose it, stay, or (with `onSave`) save and leave. What was
 * changed can be listed, one line each, so the person decides on what they would lose. It is the question only: the
 * product blocks the navigation with its own router (TanStack Router's `useBlocker` with `withResolver`) and answers
 * its resolver from `onLeave` and `onStay`. While `saving`, nothing closes it and the save button spins.
 *
 * @example
 * const blocker = useBlocker({ shouldBlockFn: () => dirty, withResolver: true });
 * <UnsavedChangesDialog
 *   open={blocker.status === 'blocked'}
 *   changed={['El nombre de la plantilla']}
 *   saving={save.isPending}
 *   onLeave={() => blocker.proceed?.()}
 *   onStay={() => blocker.reset?.()}
 *   onSave={() => save.mutate()}
 * />
 */
export function UnsavedChangesDialog({
  open,
  saving = false,
  changed = NOTHING,
  onLeave,
  onStay,
  onSave,
  labels,
}: {
  open: boolean;
  /** The save started from `onSave` is running. */
  saving?: boolean;
  /** What is unsaved, one line each. */
  changed?: string[];
  onLeave: () => void;
  onStay: () => void;
  /** Save, then leave. Without it the dialog offers only to leave or stay. */
  onSave?: () => void;
  labels?: Partial<UnsavedChangesLabels>;
}) {
  const words = { ...LABELS, ...labels };
  return (
    <Modal
      open={open}
      onClose={onStay}
      title={words.title}
      description={words.description}
      variant="alert"
      busy={saving}
    >
      <Changed lines={changed} />
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
        <Button
          className={`${button({ tone: onSave ? 'ghost' : 'line' })} sm:mr-auto`}
          disabled={saving}
          data-agent-confirm={words.leaveAgent}
          onClick={onLeave}
        >
          {words.leave}
        </Button>
        <Button className={button({ tone: onSave ? 'line' : 'ink' })} disabled={saving} onClick={onStay}>
          {words.stay}
        </Button>
        {onSave && (
          <Button className={button({ tone: 'ink' })} loading={saving} onClick={onSave}>
            {words.save}
          </Button>
        )}
      </div>
    </Modal>
  );
}
