import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { ChatReminders } from '../reminders/chat-reminders';
import { SAMPLE_CONVERSATIONS, SAMPLE_REMINDERS, later } from '../sample-conversation';
import type { ChatConversation } from '../types';
import { ConversationList } from './conversation-list';

/** The moment a change happens, as the list stores it. */
function now() {
  return new Date().toISOString();
}

function History() {
  const [list, setList] = useState<ChatConversation[]>(SAMPLE_CONVERSATIONS);
  const change = (ids: readonly string[], patch: (item: ChatConversation) => ChatConversation) => {
    setList((current) => current.map((item) => (ids.includes(item.id) ? patch(item) : item)));
  };
  return (
    <div className="bg-paper h-[560px] w-[300px] overflow-hidden rounded-2xl">
      <ConversationList
        conversations={list}
        activeId="c1"
        hrefOf={(conversation) => `#${conversation.id}`}
        onNew={() => undefined}
        before={<ChatReminders reminders={SAMPLE_REMINDERS} onDismiss={() => undefined} />}
        onPin={async (id, pinned) => {
          change([id], (item) => ({ ...item, pinnedAt: pinned ? now() : null }));
          return await later(true);
        }}
        onArchive={async (ids, archived) => {
          change(ids, (item) => ({ ...item, archivedAt: archived ? now() : null }));
          return await later(true);
        }}
        onRename={async (id, title) => {
          change([id], (item) => ({ ...item, title }));
          return await later(true);
        }}
        onDelete={async (target) => {
          const gone = 'all' in target ? list.map((item) => item.id) : target.ids;
          setList((current) => current.filter((item) => !gone.includes(item.id)));
          return await later(gone.length);
        }}
      />
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'ConversationList',
  category: 'Chat',
  description:
    'The history of conversations: a new one, a search that finds archived ones too, pinned ones on top and the rest by age, each with its menu, several selected at once, and the history’s settings.',
  accessibility:
    "The history is a `nav` named by `labels.history` («Conversaciones con Arbi»); each conversation's menu is named for its title. Deleting asks first and its confirming button carries `data-agent-confirm`; deleting everything asks to type the word, so neither a slip nor an agent does it.",
  examples: [
    { title: 'The history', render: () => <History /> },
    {
      title: 'Loading',
      render: () => (
        <div className="bg-paper h-[300px] w-[300px] overflow-hidden rounded-2xl">
          <ConversationList
            conversations={[]}
            loading
            hrefOf={() => '#'}
            onNew={() => undefined}
            onPin={async () => await later(true)}
            onArchive={async () => await later(true)}
            onRename={async () => await later(true)}
            onDelete={async () => await later(0)}
          />
        </div>
      ),
    },
  ],
};
