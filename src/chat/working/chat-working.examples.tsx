import type { ComponentDocs } from '../../docs/component-docs';
import { ChatHistorySkeleton, ChatSkeleton, ChatWorking, ChatWorkingFace, WritingDots } from './chat-working';

export const docs: ComponentDocs = {
  title: 'ChatWorking',
  category: 'Chat',
  description:
    'What the assistant is doing and for how long, the dots that say it is still writing, and the outlines of a conversation and a history still loading.',
  examples: [
    {
      title: 'Working',
      render: () => (
        <p className="text-muted flex items-center gap-3 text-[14px]">
          <ChatWorkingFace />
          <ChatWorking label="Buscando en internet" since={Date.now() - 12_000} />
        </p>
      ),
    },
    { title: 'Still writing', render: () => <WritingDots /> },
    { title: 'A conversation loading', render: () => <ChatSkeleton /> },
    { title: 'A history loading', render: () => <ChatHistorySkeleton /> },
  ],
};
