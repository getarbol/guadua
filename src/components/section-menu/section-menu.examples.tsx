import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { SectionMenu } from './section-menu';

const SECTIONS = [
  { value: 'reason', label: 'Motivo de consulta' },
  { value: 'history', label: 'Enfermedad actual', marked: true },
  { value: 'exam', label: 'Examen físico' },
  { value: 'plan', label: 'Plan', marked: true },
];

function Example() {
  const [current, setCurrent] = useState('reason');
  return <SectionMenu sections={SECTIONS} current={current} onSelect={setCurrent} />;
}

export const docs: ComponentDocs = {
  title: 'SectionMenu',
  category: 'Shell',
  description:
    'The way through a long document: its sections numbered, the one being read in medium, a gold dot on each that waits for the person and their count on the button.',
  examples: [{ title: 'Sections of a note', render: () => <Example /> }],
};
