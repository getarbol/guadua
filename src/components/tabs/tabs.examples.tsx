import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Tabs } from './tabs';

export const docs: ComponentDocs = {
  title: 'Tabs',
  category: 'Actions',
  description:
    'The sections of a page on a line, the one shown in medium ink with a line under it that slides in 250 ms. A section that is its own address gives the router\'s link in render. variant="pill" is the quieter set for a few views inside a card.',
  accessibility:
    "A tab list named by `label`: the arrow keys move between tabs, Home and End reach the ends, and only the current tab is in the Tab order. A count is read with its tab («Consultas, 4»). A tab that is a link (`render`) keeps the browser's own behaviour: open in a new tab, copy the address.",
  examples: [
    {
      title: 'Sections of a page',
      render: () => <LineExample />,
    },
    {
      title: 'Counts, at 16 px',
      render: () => <CountExample />,
    },
    {
      title: 'Views inside a card',
      render: () => <PillExample />,
    },
  ],
};

const LineExample = () => {
  const [section, setSection] = useState('summary');
  return (
    <Tabs
      label="Secciones del paciente"
      value={section}
      onValueChange={setSection}
      items={[
        { value: 'summary', label: 'Resumen', icon: 'user' },
        { value: 'consultations', label: 'Consultas', icon: 'stethoscope' },
        { value: 'medications', label: 'Medicamentos', icon: 'pill' },
        { value: 'measures', label: 'Medidas', icon: 'activity' },
      ]}
    >
      <p className="text-ink-2 text-[15px]">Lo que muestra la sección «{section}».</p>
    </Tabs>
  );
};

const PillExample = () => {
  const [view, setView] = useState('note');
  return (
    <Tabs
      variant="pill"
      label="Vista de la consulta"
      value={view}
      onValueChange={setView}
      items={[
        { value: 'note', label: 'Consulta' },
        { value: 'transcript', label: 'Transcripción' },
      ]}
    />
  );
};

const CountExample = () => {
  const [tab, setTab] = useState('note');
  return (
    <Tabs
      size="lg"
      label="La consulta"
      value={tab}
      onValueChange={setTab}
      items={[
        { value: 'note', label: 'Nota' },
        { value: 'history', label: 'Historia clínica' },
        { value: 'files', label: 'Documentos', count: 3 },
      ]}
    />
  );
};
