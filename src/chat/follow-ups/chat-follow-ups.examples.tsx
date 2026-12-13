import type { ComponentDocs } from '../../docs/component-docs';
import { SAMPLE_TURN } from '../sample-conversation';
import { ChatFollowUps, ChatTurnDetails } from './chat-follow-ups';

export const docs: ComponentDocs = {
  title: 'ChatFollowUps',
  category: 'Chat',
  description:
    'The questions the assistant expects next, under its latest answer, and what else a turn carries.',
  examples: [
    {
      title: 'Follow-ups',
      render: () => (
        <ChatFollowUps
          questions={['¿Qué laboratorios le pido?', '¿Cada cuánto la controlo?']}
          onAsk={() => undefined}
        />
      ),
    },
    {
      title: 'A turn’s details',
      description: 'Its chart, its links and its follow-ups.',
      render: () => (
        <ChatTurnDetails
          turn={{ ...SAMPLE_TURN, links: [{ label: 'Abrir la historia (Ejemplo)', href: '#historia' }] }}
          latest
          busy={false}
          onAsk={() => undefined}
        />
      ),
    },
  ],
};
