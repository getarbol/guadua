import { shortDate } from '../../format/dates';
import { useChatSettings } from '../chat-context';
import { KeptDialog } from '../documents/kept-dialog';
import type { ChatLabels } from '../labels';
import type { ChatNote } from '../types';

/**
 * What the assistant remembers from one conversation to the next, because the person asked it to: what it keeps of them
 * alone, and what it keeps of how their organization works, which it uses with everyone in it. It is saved by talking
 * to the assistant; here it is read, and any of it forgotten after a question.
 *
 * The product lists and forgets; Guadua draws.
 *
 * @example
 * <NotesDialog open={open} onClose={close} notes={list.data} onForget={forget} />
 */
export function NotesDialog({
  open,
  onClose,
  notes,
  failed = false,
  onForget,
  labels,
}: {
  open: boolean;
  onClose: () => void;
  /** What it remembers, newest first; undefined while it loads. */
  notes: readonly ChatNote[] | undefined;
  /** It could not be read. Default false. */
  failed?: boolean;
  /** Forgets one; resolves whether it was forgotten, or a sentence saying why not. */
  onForget: (note: ChatNote) => Promise<true | string>;
  /** The dialog's words. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const { labels: words, locale } = useChatSettings(labels);
  return (
    <KeptDialog
      open={open}
      onClose={onClose}
      title={words.memory}
      description={words.memoryDetail}
      sections={[
        { scope: 'personal', title: words.memoryMine, detail: words.memoryMineDetail },
        { scope: 'organization', title: words.memoryShared, detail: words.memorySharedDetail },
      ]}
      empty={words.memoryEmpty}
      items={failed ? undefined : notes}
      problem={failed ? words.memoryUnavailable : undefined}
      renderRow={({ text, createdAt }) => ({
        icon: 'text-quote',
        text: (
          <>
            <p className="text-ink text-[14px] leading-[1.45] wrap-anywhere whitespace-pre-wrap">{text}</p>
            {createdAt && <p className="text-faint text-[12px]">{shortDate(createdAt, { locale })}</p>}
          </>
        ),
      })}
      deletion={({ scope, text }) => ({
        label: words.forgetNote(text),
        title: words.forgetNoteTitle,
        body: scope === 'organization' ? words.forgetSharedNoteBody : words.forgetNoteBody,
        confirm: words.forget,
        agent: words.forgetNoteAgent,
      })}
      onDelete={onForget}
      labels={words}
    />
  );
}
