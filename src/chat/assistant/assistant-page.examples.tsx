import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

import { Button } from '../../components/button/button';
import { button } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { SAMPLE_CONVERSATIONS, SAMPLE_DOCUMENTS, SAMPLE_NOTES, later } from '../sample-conversation';
import { createAssistant } from './assistant';
import { AssistantChat } from './assistant-chat';
import { createAssistantDock } from './assistant-dock';
import { AssistantPage } from './assistant-page';
import { AssistantPanel } from './assistant-panel';
import { AssistantProvider } from './assistant-provider';

/** What an assistant's server knows, invented: a few conversations and a reminder, and no agent behind to answer. */
const server = async (address: RequestInfo | URL) => {
  const { pathname } = new URL(address instanceof Request ? address.url : address);
  const answers: Record<string, unknown> = {
    '/eve/v1/clinic/conversations': { conversations: SAMPLE_CONVERSATIONS },
    '/eve/v1/clinic/reminders': {
      reminders: [
        {
          id: 'laboratory',
          text: 'Llamar al laboratorio',
          dueAt: new Date().toISOString(),
          openPage: '/patients',
        },
      ],
    },
    '/eve/v1/clinic/documents': { documents: SAMPLE_DOCUMENTS },
    '/eve/v1/clinic/notes': { notes: SAMPLE_NOTES },
    '/oauth/status': { connected: false },
  };
  return await later(Response.json(answers[pathname] ?? {}), 300);
};

const options = {
  origin: 'https://agent.example.com',
  channel: 'clinic',
  token: () => 'token',
  fetch: server,
};
const clinic = createAssistant(options);
const withPermission = createAssistant({ ...options, consent: true });
const dock = createAssistantDock('guadua.example.assistant');

const client = new QueryClient();

const WELCOME = {
  title: 'Hola, Ana',
  text: 'Pregúntame por tus pacientes, tus consultas o la agenda de hoy.',
  suggestions: [
    { label: 'Pendientes de hoy', icon: 'calendar' as const, question: '¿Qué tengo pendiente hoy?' },
  ],
};

function WholePage() {
  const [archived, setArchived] = useState(false);
  return (
    <QueryClientProvider client={client}>
      <AssistantProvider
        assistant={clinic}
        person="organization:ana"
        linksOf={({ openPage }) =>
          openPage === '/patients' ? [{ href: '#patients', label: 'Pacientes' }] : undefined
        }
      >
        <div className="overflow-hidden rounded-2xl shadow-[inset_0_0_0_1px_var(--color-hairline)]">
          <AssistantPage
            height="h-[640px]"
            hrefOf={(id) => `#${id}`}
            onOpen={() => undefined}
            onNew={() => undefined}
            showArchived={archived}
            onShowArchived={setArchived}
            welcome={WELCOME}
          />
        </div>
      </AssistantProvider>
    </QueryClientProvider>
  );
}

function BesideWork() {
  return (
    <QueryClientProvider client={client}>
      <AssistantProvider assistant={withPermission} person="organization:ana">
        <div className="flex h-[480px] max-w-[420px] flex-col overflow-hidden rounded-2xl shadow-[inset_0_0_0_1px_var(--color-hairline)]">
          <AssistantChat place="narrow" onOpen={() => undefined} welcome={WELCOME} />
        </div>
      </AssistantProvider>
    </QueryClientProvider>
  );
}

/** A record on screen goes with the question; the panel is remembered in this browser, open or closed. */
function Panel() {
  const { open, conversationId, request } = dock.use();
  return (
    <QueryClientProvider client={client}>
      <AssistantProvider assistant={clinic} person="organization:ana">
        <Button
          className={button({ tone: 'line' })}
          aria-expanded={open}
          onClick={() => {
            dock.toggle();
          }}
        >
          Preguntar a Arbi
        </Button>
        {open && (
          <div className="mt-4 flex h-[480px] max-w-[420px] flex-col overflow-hidden rounded-2xl shadow-[inset_0_0_0_1px_var(--color-hairline)]">
            <AssistantPanel
              conversationId={conversationId}
              onOpen={dock.show}
              onClose={dock.close}
              onExpand={() => undefined}
              hrefOf={(id) => `#${id}`}
              request={request}
              about={{ label: 'Marta Lucía Gómez', context: { page: '/patients/pat_1' } }}
              welcome={WELCOME}
            />
          </div>
        )}
      </AssistantProvider>
    </QueryClientProvider>
  );
}

export const docs: ComponentDocs = {
  title: 'AssistantPage',
  category: 'Chat',
  description:
    'A product’s whole assistant from its address: the history, the conversation, the versions of a changed question, the changes to approve, the documents it made, what it remembers, the voice and the person’s permission, all from the assistant’s server. `AssistantPanel` is the same beside any page, and `AssistantChat` the chat alone.',
  accessibility:
    'What `ChatLayout`, `ConversationList` and `ChatThread` say of themselves holds. The permission opens in a tab of its own, from a named button; its status is announced, and the chat takes its place back when it is given.',
  examples: [
    {
      title: 'The page',
      description: 'No agent answers in this documentation, so a question asked here offers to try again.',
      render: () => <WholePage />,
    },
    {
      title: 'Beside any page',
      description:
        '`createAssistantDock` remembers it in this browser. The record on screen goes with the question until it is taken off.',
      render: () => <Panel />,
    },
    {
      title: 'Beside other work, asking the person’s permission first',
      render: () => <BesideWork />,
    },
  ],
};
