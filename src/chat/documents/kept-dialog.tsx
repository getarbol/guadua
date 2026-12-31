import { useId, useState } from 'react';
import type { ReactNode } from 'react';

import { Button } from '../../components/button/button';
import { ConfirmDialog } from '../../components/confirm-dialog/confirm-dialog';
import { Icon } from '../../components/icon/icon';
import type { IconName } from '../../components/icon/icon';
import { Modal } from '../../components/modal/modal';
import { SkeletonRows } from '../../components/skeleton/skeleton';
import type { ChatLabels } from '../labels';

/** Something the assistant keeps: the person's alone, or everyone's in their organization. */
interface Kept {
  id: string;
  scope: 'personal' | 'organization';
}

/** One of the two lists: its heading, and who sees it. */
interface KeptSection {
  scope: Kept['scope'];
  title: string;
  detail: string;
}

/** What is asked before one is deleted. */
interface KeptDeletion {
  /** What a screen reader hears on its button. */
  label: string;
  title: string;
  body: string;
  /** The word of the button that confirms, and what it does, for an agent that acts for the person. */
  confirm: string;
  agent: string;
}

/**
 * What an assistant keeps, the person's own and their organization's, in the frame `DocumentsDialog` and `NotesDialog`
 * share. Deleting asks first, and a refusal stays in that question, where the person asked.
 */
export function KeptDialog<Item extends Kept>({
  open,
  onClose,
  title,
  description,
  sections,
  empty,
  items,
  problem,
  renderRow,
  deletion,
  onDelete,
  labels: words,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string | undefined;
  sections: readonly KeptSection[];
  /** What a list with nothing in it says. */
  empty: string;
  /** Everything kept, newest first; undefined while it loads. */
  items: readonly Item[] | undefined;
  /** What went wrong, over the lists, or in their place when there are none. */
  problem?: string | undefined;
  /** An item's icon, its words and its own buttons. */
  renderRow: (item: Item) => { icon: IconName; text: ReactNode; actions?: ReactNode };
  deletion: (item: Item) => KeptDeletion;
  /** Deletes one; resolves whether it was deleted, or a sentence saying why not. */
  onDelete: (item: Item) => Promise<true | string>;
  labels: ChatLabels;
}) {
  const [pending, setPending] = useState<Item | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);
  const asked = pending && deletion(pending);
  const remove = async (item: Item) => {
    setDeleting(true);
    const answer = await onDelete(item).catch(() => words.deleteFailed);
    setDeleting(false);
    if (answer === true) {
      setPending(null);
      return;
    }
    setRefusal(answer);
  };

  return (
    <>
      <Modal open={open && pending === null} onClose={onClose} title={title} description={description}>
        {problem && (
          <p role="alert" className="text-coral-ink mb-3 text-[14px]">
            {problem}
          </p>
        )}
        {!items && !problem && (
          <ul>
            <SkeletonRows as="li" rows={3} widths={(line) => [['62%', '78%', '54%'][line] ?? '60%']} detail />
          </ul>
        )}
        {items && (
          <div className="grid gap-6">
            {sections.map(({ scope, ...section }) => (
              <Section key={scope} {...section} empty={empty}>
                {items
                  .filter((item) => item.scope === scope)
                  .map((item) => {
                    const { icon, text, actions } = renderRow(item);
                    return (
                      <li
                        key={item.id}
                        className="flex items-center gap-3 px-4 py-3 [&+&]:shadow-[inset_0_1px_0_var(--color-hairline)]"
                      >
                        <Icon name={icon} className="text-muted shrink-0" />
                        <div className="min-w-0 flex-1">{text}</div>
                        {actions}
                        <RowButton
                          icon="trash-2"
                          label={deletion(item).label}
                          className="hover:text-coral-ink"
                          onClick={() => {
                            setRefusal(null);
                            setPending(item);
                          }}
                        />
                      </li>
                    );
                  })}
              </Section>
            ))}
          </div>
        )}
      </Modal>
      <ConfirmDialog
        open={open && pending !== null}
        title={asked?.title}
        description={refusal ?? asked?.body}
        confirmLabel={asked?.confirm ?? ''}
        cancelLabel={words.cancel}
        agentConfirm={asked?.agent ?? ''}
        danger
        busy={deleting}
        onCancel={() => {
          setRefusal(null);
          setPending(null);
        }}
        onConfirm={() => {
          if (pending) {
            void remove(pending);
          }
        }}
      />
    </>
  );
}

function Section({
  title,
  detail,
  empty,
  children,
}: Omit<KeptSection, 'scope'> & { empty: string; children: readonly ReactNode[] }) {
  const headingId = useId();
  return (
    // Named by its heading: each list is a region a screen reader can jump to.
    <section aria-labelledby={headingId}>
      <h3 id={headingId} className="text-ink text-[14px] font-medium">
        {title}
      </h3>
      <p className="text-faint mb-2 text-[13px]">{detail}</p>
      {children.length === 0 ? (
        <p className="text-faint shadow-hairline rounded-2xl px-4 py-4 text-center text-[13px]">{empty}</p>
      ) : (
        <ul className="shadow-hairline rounded-2xl">{children}</ul>
      )}
    </section>
  );
}

/** A button of a row, quiet until the pointer is on it. */
export function RowButton({
  icon,
  label,
  className = 'hover:text-ink',
  onClick,
}: {
  icon: IconName;
  label: string;
  className?: string;
  onClick: () => void;
}) {
  return (
    <Button
      aria-label={label}
      onClick={onClick}
      className={`text-muted hover:bg-ghost grid size-8 shrink-0 place-items-center rounded-lg transition-colors ${className}`}
    >
      <Icon name={icon} size={16} />
    </Button>
  );
}
