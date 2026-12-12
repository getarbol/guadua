import type { ComponentDocs } from '../../docs/component-docs';
import { ConversationList } from '../conversation-list/conversation-list';
import { SAMPLE_CONVERSATIONS, SAMPLE_MESSAGES, later } from '../sample-conversation';
import { ChatThread } from '../thread/chat-thread';
import { ChatLayout } from './chat-layout';

export const docs: ComponentDocs = {
  title: 'ChatLayout',
  category: 'Chat',
  description:
    'The assistant’s own page: the history in a column that folds (a drawer on a phone), the conversation under a header with its title, and the side panel beside it.',
  accessibility:
    '⌘⇧O (Ctrl+Shift+O) starts a new conversation when the page gives `onNew`. The history is a named region that folds; on a phone it is a drawer that closes once a conversation is chosen. The download and «Nueva conversación» buttons are named.',
  examples: [
    {
      title: 'The page',
      render: () => (
        <div className="overflow-hidden rounded-2xl shadow-[inset_0_0_0_1px_var(--color-hairline)]">
          <ChatLayout
            height="h-[640px]"
            title="Presión de Marta Ejemplo"
            conversationKey="c1"
            onNew={() => undefined}
            onDownload={() => undefined}
            history={(close) => (
              <ConversationList
                conversations={SAMPLE_CONVERSATIONS}
                activeId="c1"
                hrefOf={(conversation) => `#${conversation.id}`}
                onNew={() => undefined}
                onNavigate={close}
                onPin={async () => await later(true)}
                onArchive={async () => await later(true)}
                onRename={async () => await later(true)}
                onDelete={async () => await later(0)}
              />
            )}
          >
            <ChatThread place="page" messages={SAMPLE_MESSAGES} onAsk={() => undefined} />
          </ChatLayout>
        </div>
      ),
    },
  ],
};
