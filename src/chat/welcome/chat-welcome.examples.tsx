import type { ComponentDocs } from '../../docs/component-docs';
import { ChatWelcome } from './chat-welcome';

const SUGGESTIONS = [
  {
    label: 'Resumir la última consulta',
    icon: 'clipboard-list' as const,
    question: 'Resume la última consulta',
  },
  { label: 'Pendientes de hoy', icon: 'calendar' as const, question: '¿Qué tengo pendiente hoy?' },
];

export const docs: ComponentDocs = {
  title: 'ChatWelcome',
  category: 'Chat',
  description: 'Before the first question: who the assistant is, what it reads, and what to ask it first.',
  examples: [
    {
      title: 'On the assistant’s page',
      render: () => (
        <ChatWelcome
          page
          title="Hola, Ana"
          text="Pregúntame por tus pacientes o la agenda de hoy."
          suggestions={SUGGESTIONS}
          onAsk={() => undefined}
        />
      ),
    },
    {
      title: 'In a column',
      render: () => (
        <ChatWelcome title="¿En qué te ayudo?" suggestions={SUGGESTIONS} onAsk={() => undefined} />
      ),
    },
  ],
};
