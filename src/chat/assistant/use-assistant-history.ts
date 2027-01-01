import { useMutation, useMutationState, useQuery, useQueryClient } from '@tanstack/react-query';

import { reportFailure } from '../../report';
import type { ConversationDeletion } from '../conversation-list/conversation-list';
import type { ChatConversation } from '../types';
import { useAssistant } from './assistant-context';

/** A conversation to name, and the question that names it. */
interface Naming {
  id: string;
  question: string;
}

const isNaming = (value: unknown): value is Naming =>
  typeof value === 'object' && value !== null && 'id' in value && typeof value.id === 'string';

/** The list's key and what a chat tells it, without reading it: a chat beside a record never asks for the history. */
export function useHistoryKeeper() {
  const { assistant, person } = useAssistant();
  const client = useQueryClient();
  const { queryKey } = assistant.conversations(person);
  // The title is asked for by the chat and awaited by the history and the page's header: the mutation tells them all.
  const nameKey = [...queryKey, 'name'];
  /** Reads the list again: a question changed its order, or its title was written. */
  const refresh = () => {
    void client.invalidateQueries({ queryKey });
  };
  const { mutate: name } = useMutation({
    mutationKey: nameKey,
    mutationFn: async ({ id, question }: Naming) => await assistant.resources.titleConversation(id, question),
    onSettled: refresh,
  });
  return {
    client,
    queryKey,
    nameKey,
    refresh,
    /** A new conversation joins the top of the list, untitled until its first question names it. */
    start: (conversation: ChatConversation, question: string) => {
      const others = client.getQueryData(queryKey)?.filter((each) => each.id !== conversation.id);
      client.setQueryData(queryKey, others && [{ ...conversation, title: null }, ...others]);
      name({ id: conversation.id, question });
    },
  };
}

/** A conversation with these values, when it is one of those named. */
const some =
  (ids: readonly string[], values: Partial<ChatConversation>) =>
  (conversation: ChatConversation): ChatConversation =>
    ids.includes(conversation.id) ? { ...conversation, ...values } : conversation;

/**
 * The person's conversations with the assistant and every change to them, read by each block that shows them. A change
 * shows at once; a refusal puts the list back and answers false (null for a deletion).
 *
 * @example
 * const { conversations, find } = useAssistantHistory();
 */
export function useAssistantHistory() {
  const { assistant, person } = useAssistant();
  const { resources } = assistant;
  const { client, queryKey, nameKey, refresh } = useHistoryKeeper();
  const list = useQuery(assistant.conversations(person));
  const conversations = list.data ?? [];
  const beingNamed = useMutationState<string | undefined>({
    filters: { mutationKey: nameKey, status: 'pending' },
    select: ({ state: { variables } }) => (isNaming(variables) ? variables.id : undefined),
  });

  /** Makes a change, shown at once by `now`; null when the server refused it. */
  const change = async <Answer>(
    work: () => Promise<Answer>,
    now?: (conversation: ChatConversation) => ChatConversation
  ): Promise<Answer | null> => {
    await client.cancelQueries({ queryKey });
    const before = client.getQueryData(queryKey);
    if (now) {
      client.setQueryData(queryKey, before?.map(now));
    }
    const answer = await work().catch((error: unknown) => {
      reportFailure('assistant.changeHistory', error);
      return null;
    });
    if (answer === null) {
      client.setQueryData(queryKey, before);
    }
    refresh();
    return answer;
  };

  return {
    conversations,
    loading: list.isPending,
    failed: list.isError,
    retry: () => {
      void list.refetch();
    },
    /** The conversation whose title is being written. */
    naming: beingNamed.at(-1),
    /** A conversation by its id, or by the id of one of its versions. */
    find: (id: string | undefined) =>
      id === undefined
        ? undefined
        : conversations.find((each) => each.id === id || each.family?.includes(id)),
    pin: async (id: string, pinned: boolean) => {
      const work = async () => {
        await resources.placeConversation(id, { pinned });
        return true;
      };
      const done = await change(work, some([id], { pinnedAt: pinned ? new Date().toISOString() : null }));
      return done !== null;
    },
    archive: async (ids: readonly string[], archived: boolean) => {
      const work = async () =>
        await resources.bulkConversations({ action: archived ? 'archive' : 'unarchive', ids });
      // Archiving takes the pin off, as the server does.
      const values = archived
        ? { archivedAt: new Date().toISOString(), pinnedAt: null }
        : { archivedAt: null };
      const done = await change(work, some(ids, values));
      return done !== null;
    },
    rename: async (id: string, title: string) => {
      const work = async () => {
        await resources.renameConversation(id, title);
        return true;
      };
      const done = await change(work, some([id], { title }));
      return done !== null;
    },
    /** Deletes some or all: it cannot be taken back, so the list waits for the server. Answers how many went. */
    remove: async (target: ConversationDeletion) => {
      const count = await change(
        async () => await resources.bulkConversations({ action: 'delete', ...target })
      );
      // One whose session could not be ended is still there: nothing was deleted.
      return count === 0 ? null : count;
    },
  };
}
