import type { ComponentDocs } from '../../docs/component-docs';
import { ChatChart } from './chat-chart';

export const docs: ComponentDocs = {
  title: 'ChatChart',
  category: 'Chat',
  description:
    'A small chart an answer draws: a line or bars, loaded with recharts only when an answer has one (an optional peer).',
  examples: [
    {
      title: 'A line',
      render: () => (
        <ChatChart
          chart={{
            kind: 'line',
            title: 'Presión sistólica (Ejemplo)',
            unit: 'mmHg',
            points: [
              { label: 'Ene', value: 152 },
              { label: 'Mar', value: 146 },
              { label: 'May', value: 138 },
              { label: 'Jul', value: 131 },
            ],
          }}
        />
      ),
    },
    {
      title: 'Bars',
      render: () => (
        <ChatChart
          chart={{
            kind: 'bar',
            title: 'Consultas por mes (Ejemplo)',
            points: [
              { label: 'Ene', value: 42 },
              { label: 'Feb', value: 51 },
              { label: 'Mar', value: 47 },
            ],
          }}
        />
      ),
    },
  ],
};
