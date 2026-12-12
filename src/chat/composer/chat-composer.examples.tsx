import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { later } from '../sample-conversation';
import type { ChatMention } from '../types';
import { ChatComposer } from './chat-composer';

const PATIENTS: ChatMention[] = [
  { id: 'pat_1', kind: 'patient', label: 'Marta Ejemplo', detail: 'CC 0000000001' },
  { id: 'pat_2', kind: 'patient', label: 'Mario Muestra', detail: 'CC 0000000002' },
];

function Sending() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <div className="grid gap-3">
      <ChatComposer
        onSend={(text) => {
          setSent(text);
        }}
        suggestion="¿Qué laboratorios le pido?"
        shortcuts={[{ key: '/nota', text: 'Escribe la nota de evolución en formato SOAP' }]}
        mentions={{
          find: (query) => PATIENTS.filter((item) => item.label.toLowerCase().includes(query.toLowerCase())),
        }}
        attach={{
          upload: async (file) =>
            await later({ id: `doc_${file.name}`, name: file.name, mediaType: file.type }),
        }}
      />
      {sent !== null && <p className="text-muted text-[13px]">Enviado: {sent}</p>}
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'ChatComposer',
  category: 'Chat',
  description:
    'Where the person asks: Enter sends, Shift and Enter starts a line. «/» offers shortcuts, «@» mentions records, Tab takes the suggested question; documents are picked with +, dropped or pasted.',
  examples: [
    { title: 'The field', description: 'Try «/», «@» and Tab.', render: () => <Sending /> },
    {
      title: 'While it answers',
      render: () => <ChatComposer onSend={() => undefined} busy onStop={() => undefined} />,
    },
    {
      title: 'A change waiting',
      render: () => (
        <ChatComposer
          onSend={() => undefined}
          approvals={[
            {
              id: 'i1',
              title: 'Crear un recordatorio',
              fields: [{ label: 'Texto', values: ['Llamar a Marta Ejemplo'] }],
            },
          ]}
          onApprovals={async () => await later(true)}
        />
      ),
    },
    {
      title: 'Floating, on the assistant’s page',
      render: () => <ChatComposer onSend={() => undefined} floating centered />,
    },
  ],
};
