import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { useChatSettings } from '../chat-context';
import { ConversationList } from '../conversation-list/conversation-list';
import type { ConversationDeletion } from '../conversation-list/conversation-list';
import type { ChatDueReminder } from '../eve/resources';
import { ChatLayout, downloadTranscript } from '../layout/chat-layout';
import { ChatReminders } from '../reminders/chat-reminders';
import type { ChatLink } from '../types';
import { AssistantChat } from './assistant-chat';
import type { AssistantChatProps } from './assistant-chat';
import { useAssistant } from './assistant-context';
import { AssistantKeeps } from './assistant-keeps';
import { useAssistantHistory } from './use-assistant-history';

/** What the history needs of the page it is on. */
export interface AssistantHistoryProps {
  /** The conversation open, if any. */
  activeId?: string | undefined;
  /** Where a conversation opens. */
  hrefOf: (conversationId: string) => string;
  /** Opens one here, as a docked panel does, instead of going to its address. */
  onOpen?: ((conversationId: string) => void) | undefined;
  /** Starts a new conversation. */
  onNew: () => void;
  /** The open conversation was deleted: the page leaves it. */
  onLeave: () => void;
  /** The archived ones are open. Default the list's own. */
  showArchived?: boolean | undefined;
  onShowArchived?: ((open: boolean) => void) | undefined;
  /** A row was followed, so a drawer can close. */
  onNavigate?: (() => void) | undefined;
}

/**
 * The person's conversations with the assistant, each renamed, pinned, archived or deleted from its menu, with the
 * reminders due above them. At its foot, what the assistant keeps: the documents it made, what it remembers, and the
 * person's permission.
 *
 * @example
 * <AssistantHistory activeId={id} hrefOf={(each) => `/arbi/${each}`} onNew={startNew} onLeave={startNew} />
 */
export function AssistantHistory({
  activeId,
  hrefOf,
  onOpen,
  onLeave,
  onNavigate,
  ...list
}: AssistantHistoryProps) {
  const history = useAssistantHistory();
  const remove = async (target: ConversationDeletion) => {
    const open = history.find(activeId);
    const leaves = open !== undefined && ('all' in target || target.ids.includes(open.id));
    const count = await history.remove(target);
    if (count !== null && leaves) {
      onLeave();
    }
    return count;
  };
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      {/* The list slides its selection's bar out below itself: it stays within the list, not over what is under it. */}
      <div className="min-h-0 flex-1 overflow-hidden">
        <ConversationList
          {...list}
          conversations={history.conversations}
          activeId={activeId}
          hrefOf={(conversation) => hrefOf(conversation.id)}
          onOpen={
            onOpen &&
            ((conversation) => {
              onOpen(conversation.id);
            })
          }
          naming={history.naming}
          loading={history.loading}
          failed={history.failed}
          onRetry={history.retry}
          onPin={history.pin}
          onArchive={history.archive}
          onRename={history.rename}
          onDelete={remove}
          onNavigate={onNavigate}
          before={<Reminders hrefOf={hrefOf} onNavigate={onNavigate} />}
        />
      </div>
      <AssistantKeeps />
    </div>
  );
}

/** The reminders due, above the history. One marked done leaves at once; one the server refused says why it stays. */
function Reminders({ hrefOf, onNavigate }: Pick<AssistantHistoryProps, 'hrefOf' | 'onNavigate'>) {
  const { assistant, person, linksOf, reminderLinks } = useAssistant();
  const { labels } = useChatSettings();
  const client = useQueryClient();
  const options = assistant.reminders(person);
  const reminders = useQuery(options);
  const dismiss = useMutation({
    mutationFn: async (id: string) => {
      await assistant.resources.dismissReminder(id);
    },
    onSettled: async () => {
      await client.invalidateQueries({ queryKey: options.queryKey });
    },
  });
  /** The page the reminder names, as an answer's link to it, and the chat it was asked in. */
  const linksTo = ({ conversationId, openPage }: ChatDueReminder): ChatLink[] => [
    ...(linksOf?.({ openPage }) ?? []),
    ...(typeof conversationId === 'string'
      ? [{ href: hrefOf(conversationId), label: labels.reminderChat }]
      : []),
  ];
  const leaving = dismiss.isPending ? dismiss.variables : undefined;
  const due = (reminders.data ?? []).filter((reminder) => reminder.id !== leaving);
  return (
    <ChatReminders
      reminders={due.map((reminder) => ({ ...reminder, links: (reminderLinks ?? linksTo)(reminder) }))}
      onDismiss={(id) => {
        dismiss.mutate(id);
      }}
      refused={dismiss.isError}
      onNavigate={onNavigate}
    />
  );
}

/** The assistant's own page: where it opens each thing, and everything its chat takes. */
export interface AssistantPageProps
  extends
    Omit<AssistantChatProps, 'onGone' | 'onTranscript' | 'place'>,
    Pick<AssistantHistoryProps, 'hrefOf' | 'onShowArchived' | 'showArchived'> {
  /** Goes to a new conversation; `replace` when the open one was deleted, so Back does not return to it. */
  onNew: (options: { replace: boolean }) => void;
  /** Where the history's fold is remembered in the browser. */
  foldKey?: string | undefined;
  /** The page's height, as a class. Default the whole screen (`h-dvh`). */
  height?: string | undefined;
  /** What goes first in the header where the product's frame draws none: its menu on a phone, a way back. */
  lead?: ReactNode;
  /** More buttons in the header. */
  actions?: ReactNode;
}

/**
 * The assistant's own page: the history at the left, the conversation in the middle, and what the assistant did beside
 * its answer. The product gives its addresses (each conversation has its own) and what the assistant says first; the
 * page stays mounted while a new conversation receives its address, so the first question stays on screen.
 *
 * @example
 * <AssistantPage
 *   conversationId={id}
 *   hrefOf={(each) => `/arbi/${each}`}
 *   onOpen={(each) => void navigate({ to: '/arbi/$id', params: { id: each } })}
 *   onNew={({ replace }) => void navigate({ to: '/arbi', replace })}
 *   welcome={{ title: '¿En qué te ayudo?', suggestions: SUGGESTIONS }}
 * />
 */
export function AssistantPage({
  hrefOf,
  onNew,
  showArchived,
  onShowArchived,
  foldKey,
  height,
  lead,
  actions,
  ...chat
}: AssistantPageProps) {
  const { conversationId } = chat;
  const { labels } = useChatSettings();
  const { find, loading, naming } = useAssistantHistory();
  const open = find(conversationId);
  const transcript = useRef('');
  // Asked for again before there is a conversation, a new one starts from nothing: a first question that failed goes.
  const [round, setRound] = useState(0);
  const startNew = () => {
    if (!conversationId) {
      setRound((before) => before + 1);
    }
    onNew({ replace: false });
  };
  // Null while its title is being written or read: the header waits for it.
  let title = open?.title;
  if (conversationId && (naming === conversationId || (!open && loading))) {
    title = null;
  }
  const drawHistory = (close?: () => void) => (
    <AssistantHistory
      activeId={conversationId}
      hrefOf={hrefOf}
      onNew={() => {
        close?.();
        startNew();
      }}
      onLeave={() => {
        onNew({ replace: true });
      }}
      showArchived={showArchived}
      onShowArchived={onShowArchived}
      onNavigate={close}
    />
  );
  return (
    <ChatLayout
      history={drawHistory}
      title={title}
      conversationKey={conversationId}
      onNew={startNew}
      onDownload={() => {
        downloadTranscript(open?.title ?? labels.assistant, transcript.current, labels.assistant);
      }}
      foldKey={foldKey}
      height={height}
      lead={lead}
      actions={actions}
    >
      <AssistantChat
        key={round}
        {...chat}
        place="page"
        onGone={() => {
          onNew({ replace: true });
        }}
        onTranscript={(text) => {
          transcript.current = text;
        }}
      />
    </ChatLayout>
  );
}
