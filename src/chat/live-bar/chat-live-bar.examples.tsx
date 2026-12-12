import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { ChatLiveBar } from './chat-live-bar';

function Live() {
  const [on, setOn] = useState(true);
  return (
    <ChatLiveBar
      live={{
        on,
        onChange: setOn,
        topic: 'la presión arterial',
        questions: ['¿Cuál es su meta de presión?', '¿Ajusto el losartán?'],
        tips: ['Falta preguntar por la adherencia al tratamiento'],
      }}
      frequent={[{ label: 'Resumir la consulta', question: 'Resume la consulta' }]}
      started
      ready
      onAsk={() => undefined}
    />
  );
}

export const docs: ComponentDocs = {
  title: 'ChatLiveBar',
  category: 'Chat',
  description:
    'Live help above the field while something is recorded: what is being talked about, what is still missing and questions a tap asks, with its switch.',
  examples: [{ title: 'Listening', render: () => <Live /> }],
};
