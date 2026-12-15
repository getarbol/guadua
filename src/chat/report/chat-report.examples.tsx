import { useState } from 'react';

import { button } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import type { ChatChartData } from '../types';
import { ChatChartsReport, ChatReport } from './chat-report';

const BY_DAY: ChatChartData = {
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
};

const BY_OUTCOME: ChatChartData = {
  kind: 'breakdown',
  title: 'Cómo terminaron (Ejemplo)',
  unit: 'llamadas',
  points: [
    { label: 'Cita agendada', value: 184 },
    { label: 'No contestó', value: 97 },
    { label: 'Pidió que lo llamen después', value: 12 },
  ],
};

const BY_HOUR: ChatChartData = {
  kind: 'bar',
  title: 'Citas que agendó Arbol por franja (Ejemplo)',
  unit: 'citas',
  tone: 'arbol',
  names: { value: 'Esta semana', versus: 'Semana pasada' },
  points: [
    { label: '7–10', value: 96, versus: 81 },
    { label: '10–13', value: 88, versus: 90 },
    { label: '13–16', value: 61, versus: 52 },
    { label: '16–19', value: 45, versus: 41 },
  ],
};

/** The report opened by a button, as a product that draws it on its own does. */
function OpenedReport() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={button({ tone: 'line', size: 'sm' })}
        onClick={() => {
          setOpen(true);
        }}
      >
        Abrir el informe
      </button>
      <ChatReport
        open={open}
        onOpenChange={setOpen}
        title="Llamadas de esta semana (Ejemplo)"
        charts={[BY_DAY, BY_OUTCOME, BY_HOUR]}
      />
    </>
  );
}

export const docs: ComponentDocs = {
  title: 'ChatReport',
  category: 'Chat',
  description:
    "An answer's charts opened as a report over the whole screen, like an artifact: each chart larger with the figure that sums it up and a table that compares every point. It saves the figures as a CSV and prints, or saves as a PDF, as it is shown. ChatChartsReport is what an answer draws: its charts with the buttons that open the report and save the CSV.",
  examples: [
    {
      title: "An answer's charts",
      render: () => <ChatChartsReport charts={[BY_DAY, BY_OUTCOME, BY_HOUR]} />,
    },
    {
      title: 'The report',
      description:
        'Its table compares each point with what it is compared with: the gap and the change, never coloured.',
      render: () => <OpenedReport />,
    },
  ],
};
