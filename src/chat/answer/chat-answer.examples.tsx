import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { SAMPLE_ANSWER, SAMPLE_TURN, minutesAgo } from '../sample-conversation';
import { ChatAnswer } from './chat-answer';
import { VersionSwitch } from './version-switch';

function Versions() {
  const [index, setIndex] = useState(1);
  return <VersionSwitch index={index} total={3} onChoose={setIndex} />;
}

export const docs: ComponentDocs = {
  title: 'ChatAnswer',
  category: 'Chat',
  description:
    'The assistant’s answer beside its face: its text, the step it is on, its chart and follow-ups, and under it copy, read aloud, its sources and a menu to ask again.',
  accessibility:
    "An answer's versions are switched with two named buttons, and «2 de 3» is a polite live region.",
  examples: [
    {
      title: 'An answer',
      render: () => (
        <ChatAnswer
          message={SAMPLE_ANSWER}
          latest
          onAsk={() => undefined}
          onPanel={() => undefined}
          onRetry={() => undefined}
        />
      ),
    },
    {
      title: 'While it works',
      render: () => (
        <ChatAnswer
          message={{
            id: 'a',
            role: 'assistant',
            text: '',
            turn: {
              ...SAMPLE_TURN,
              chart: undefined,
              steps: [
                {
                  id: 's',
                  name: 'records__getPatient',
                  kind: 'read',
                  live: true,
                  failed: false,
                  input: {},
                  output: undefined,
                },
              ],
            },
          }}
          busy
          latest
          onPanel={() => undefined}
        />
      ),
    },
    {
      title: 'Asked for again',
      description: '«‹ 2 de 2 ›» goes back to the earlier attempt.',
      render: () => (
        <ChatAnswer
          message={{
            id: 'a',
            role: 'assistant',
            text: 'Segunda versión de la respuesta (Ejemplo).',
            at: minutesAgo(1),
            versions: [
              {
                id: 'a1',
                role: 'assistant',
                text: 'Primera versión de la respuesta (Ejemplo).',
                at: minutesAgo(4),
              },
              {
                id: 'a2',
                role: 'assistant',
                text: 'Segunda versión de la respuesta (Ejemplo).',
                at: minutesAgo(1),
              },
            ],
          }}
        />
      ),
    },
    {
      title: 'Nothing written',
      render: () => (
        <ChatAnswer
          message={{ id: 'a', role: 'assistant', text: '', thought: 3 }}
          onRetry={() => undefined}
        />
      ),
    },
    { title: 'VersionSwitch', render: () => <Versions /> },
  ],
};
