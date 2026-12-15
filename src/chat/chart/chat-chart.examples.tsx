import type { ComponentDocs } from '../../docs/component-docs';
import { ChatChart, ChatCharts } from './chat-chart';

export const docs: ComponentDocs = {
  title: 'ChatChart',
  category: 'Chat',
  description:
    'A small chart an answer draws: a line, bars or a breakdown in rows, and several of them side by side with ChatCharts. recharts loads only when an answer has a line or bars (an optional peer).',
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
    {
      title: 'A line that compares',
      description:
        'What it is compared with is a second, quieter line, and each line says its name at its end: never a legend to match by colour.',
      render: () => (
        <ChatChart
          chart={{
            kind: 'line',
            title: 'Llamadas contestadas por día (Ejemplo)',
            unit: 'llamadas',
            names: { value: 'Esta semana', versus: 'Semana pasada' },
            points: [
              { label: 'lun', value: 31, versus: 27 },
              { label: 'mar', value: 38, versus: 35 },
              { label: 'mié', value: 35, versus: 39 },
              { label: 'jue', value: 44, versus: 33 },
              { label: 'vie', value: 36, versus: 30 },
            ],
          }}
        />
      ),
    },
    {
      title: 'What Arbol did',
      description:
        'tone="arbol" draws in gold what Arbol did, and tone="critical" in coral what cannot wait: the two series the brand colours. Every other chart is ink.',
      render: () => (
        <ChatChart
          chart={{
            kind: 'bar',
            title: 'Citas que agendó Arbol por semana (Ejemplo)',
            unit: 'citas',
            tone: 'arbol',
            points: [
              { label: '17 nov', value: 112 },
              { label: '24 nov', value: 128 },
              { label: '1 dic', value: 121 },
              { label: '8 dic', value: 146 },
            ],
          }}
        />
      ),
    },
    {
      title: 'A breakdown',
      description:
        'A row for each name with its figure and a bar, for names too long to stand under a bar or more of them than fit. It needs no recharts.',
      render: () => (
        <ChatChart
          chart={{
            kind: 'breakdown',
            title: 'Citas por especialidad (Ejemplo)',
            unit: 'citas',
            points: [
              { label: 'Medicina general', value: 412 },
              { label: 'Ginecología y obstetricia', value: 268 },
              { label: 'Pediatría', value: 231 },
              { label: 'Medicina interna', value: 174 },
              { label: 'Ortopedia y traumatología', value: 96 },
            ],
          }}
        />
      ),
    },
    {
      title: 'Several charts',
      description:
        'ChatCharts stands them two abreast where the answer is wide enough to read two, and one under another on a phone and in a drawer.',
      render: () => (
        <ChatCharts
          charts={[
            {
              kind: 'line',
              title: 'Llamadas por día (Ejemplo)',
              unit: 'llamadas',
              points: [
                { label: 'lun', value: 52 },
                { label: 'mar', value: 61 },
                { label: 'mié', value: 58 },
                { label: 'jue', value: 70 },
                { label: 'vie', value: 49 },
              ],
            },
            {
              kind: 'bar',
              title: 'Llamadas por franja (Ejemplo)',
              unit: 'llamadas',
              points: [
                { label: '7–10', value: 96 },
                { label: '10–13', value: 88 },
                { label: '13–16', value: 61 },
                { label: '16–19', value: 45 },
              ],
            },
            {
              kind: 'breakdown',
              title: 'Cómo terminaron (Ejemplo)',
              unit: 'llamadas',
              points: [
                { label: 'Cita agendada', value: 184 },
                { label: 'No contestó', value: 97 },
                { label: 'Pidió que la llamen después', value: 9 },
              ],
            },
          ]}
        />
      ),
    },
  ],
};
