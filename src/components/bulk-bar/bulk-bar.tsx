import { Button } from '../button/button';
import { Icon } from '../icon/icon';

/** One action of a {@link BulkBar}: its word and what it does to the selected rows. */
export interface BulkAction {
  label: string;
  onClick: () => void;
  /** Needs at least one row selected. Default true. */
  needsSelection?: boolean;
  /** `danger` for what removes or deletes: coral, beside the others. */
  tone?: 'default' | 'danger';
  /** The confirming button of an irreversible action names it for agents (`data-agent-confirm`). */
  confirm?: string;
}

/**
 * The bar that rises from the foot of a list while rows are selected: how many, the actions for all of them, and the
 * way out. It sits inside the list's positioned frame (`relative`) and slides away, still in the page, when closed, so
 * its actions are hidden from screen readers then.
 *
 * @example
 * <BulkBar
 *   open={selecting}
 *   count={selected.size}
 *   actions={[
 *     { label: 'Todas', onClick: selectAll, needsSelection: false },
 *     { label: 'Archivar', onClick: archive },
 *     { label: 'Eliminar', onClick: remove, tone: 'danger' },
 *   ]}
 *   onClose={stopSelecting}
 * />
 */
export function BulkBar({
  open,
  count,
  actions,
  onClose,
  labels,
}: {
  /** Shown: rows are being selected. */
  open: boolean;
  /** The rows selected. */
  count: number;
  actions: readonly BulkAction[];
  /** Ends the selection. */
  onClose: () => void;
  /** The close button's name. Default «Cancelar». */
  labels?: { close?: string };
}) {
  const action =
    'h-8 rounded-lg px-2.5 text-[14px] whitespace-nowrap transition-colors hover:bg-white/12 disabled:opacity-40';
  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={`on-shell bg-block shadow-dialog absolute inset-x-3 bottom-3 z-10 flex items-center gap-0.5 rounded-[14px] py-1.5 pr-1.5 pl-2 text-white transition-transform duration-400 ease-(--ease) ${open ? 'translate-y-0' : 'translate-y-[140%]'}`}
    >
      <span
        className="mr-auto grid h-6 min-w-6 place-items-center rounded-full bg-white/15 px-2 text-[13px]"
        aria-live="polite"
      >
        {count}
      </span>
      {actions.map((item) => (
        <Button
          key={item.label}
          className={item.tone === 'danger' ? `${action} text-coral-soft` : action}
          disabled={item.needsSelection !== false && count === 0}
          data-agent-confirm={item.confirm}
          onClick={item.onClick}
        >
          {item.label}
        </Button>
      ))}
      <Button
        aria-label={labels?.close ?? 'Cancelar'}
        className={`${action} grid place-items-center px-2`}
        onClick={onClose}
      >
        <Icon name="x" size={16} />
      </Button>
    </div>
  );
}
