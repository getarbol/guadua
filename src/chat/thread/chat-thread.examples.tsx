import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { describeApprovals } from '../approval-card/describe-approvals';
import { SAMPLE_MESSAGES, SAMPLE_TURN, later } from '../sample-conversation';
import type { ChatMessage } from '../types';
import { ChatThread } from './chat-thread';

/** When the example's question was asked: a fixed moment, so the page draws the same every time. */
const ASKED_AT = Date.parse('2026-12-01T14:05:00-05:00');

const WELCOME = {
  title: 'Hola, Ana',
  text: 'Pregúntame por tus pacientes, tus consultas o la agenda de hoy.',
  suggestions: [
    {
      label: 'Resumir la última consulta',
      icon: 'clipboard-list' as const,
      question: 'Resume la última consulta',
    },
    { label: 'Pendientes de hoy', icon: 'calendar' as const, question: '¿Qué tengo pendiente hoy?' },
    { label: 'Escribir algo', icon: 'pen-line' as const },
  ],
};

/** A conversation that answers on its own, as a server would, with invented words. */
function Conversation({ place }: { place: 'page' | 'column' | 'narrow' }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const ask = async (text: string) => {
    setMessages((current) => [...current, { id: `q${current.length}`, role: 'user', text, at: ASKED_AT }]);
    setBusy(true);
    await later(null, 1400);
    setMessages((current) => [
      ...current,
      {
        id: `a${current.length}`,
        role: 'assistant',
        text: 'Esto es una respuesta de ejemplo: la conversación de la documentación no lee ningún dato real.',
        at: Date.now(),
        thought: 1,
        turn: { ...SAMPLE_TURN, chart: undefined },
      },
    ]);
    setBusy(false);
  };
  return (
    <div className="flex h-[560px] flex-col overflow-hidden rounded-2xl shadow-[inset_0_0_0_1px_var(--color-hairline)]">
      <ChatThread
        place={place}
        messages={messages}
        busy={busy}
        welcome={WELCOME}
        onAsk={(text) => void ask(text)}
        onStop={() => {
          setBusy(false);
        }}
        shortcuts={[
          { key: '/nota', text: 'Escribe la nota de evolución en formato SOAP' },
          { key: '/resumen', text: 'Resume lo más importante de esta conversación' },
        ]}
      />
    </div>
  );
}

function WithApproval() {
  const [waiting, setWaiting] = useState(true);
  const approvals = waiting
    ? describeApprovals(
        [
          {
            id: 'i1',
            name: 'records__updatePatient',
            input: { phone: '300 000 0000', email: 'marta@ejemplo.co' },
          },
        ],
        {
          actions: { updatePatient: 'Actualizar los datos del paciente' },
          names: { phone: 'Teléfono', email: 'Correo' },
          prefix: 'records__',
        }
      )
    : [];
  return (
    <div className="flex h-[520px] flex-col overflow-hidden rounded-2xl shadow-[inset_0_0_0_1px_var(--color-hairline)]">
      <ChatThread
        messages={[
          { id: 'q1', role: 'user', text: 'Actualiza el teléfono de Marta Ejemplo', at: ASKED_AT },
          { id: 'a1', role: 'assistant', text: '' },
        ]}
        approvals={approvals}
        onApprovals={async () => {
          await later(null);
          setWaiting(false);
          return true;
        }}
        onAsk={() => undefined}
      />
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'ChatThread',
  category: 'Chat',
  description:
    'A whole conversation with an assistant: the welcome, the questions and answers, the field and the side panel with each answer’s sources and steps. Data in, callbacks out; `useEveChat` from `/chat/eve` feeds it from an eve agent.',
  accessibility:
    '⌘/ (Ctrl+/) puts focus in the field from anywhere on the page; Escape closes the side panel. The answers are a polite live region, so a screen reader hears an answer once it settles, not every word as it streams; a failure is an alert. When the person has scrolled up, a button named «Ir a lo último» takes them back.',
  examples: [
    { title: 'On the assistant’s page', render: () => <Conversation place="page" /> },
    {
      title: 'An answer with its work',
      description: 'Its sources, its chart, its follow-ups; «Pensó 14 s» and «⋯» open the side panel.',
      render: () => (
        <div className="flex h-[620px] flex-col overflow-hidden rounded-2xl shadow-[inset_0_0_0_1px_var(--color-hairline)]">
          <ChatThread messages={SAMPLE_MESSAGES} onAsk={() => undefined} />
        </div>
      ),
    },
    { title: 'In a narrow column', render: () => <Conversation place="narrow" /> },
    {
      title: 'A change waiting for approval',
      description: 'Docked above the field; a «sí» or «no» written in it answers too.',
      render: () => <WithApproval />,
    },
  ],
};
