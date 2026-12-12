import { useState } from 'react';

import { DocumentId } from '../../components/document-id/document-id';
import { card, cardTitle } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { Property, PropertyList } from '../property-list/property-list';
import { RecordHeader } from '../record-header/record-header';
import { RecordPage } from './record-page';

const SECTIONS = [
  { value: 'summary', label: 'Resumen' },
  { value: 'consultations', label: 'Consultas', count: 4 },
  { value: 'measures', label: 'Medidas', count: 12 },
];

function PatientPage() {
  const [section, setSection] = useState('summary');
  return (
    <RecordPage
      header={
        <RecordHeader
          compactOnScroll
          back={{ href: '#', label: 'Pacientes' }}
          title="Marta Lucía Gómez Restrepo"
          compactMeta={<DocumentId type="CC" number="12345678" />}
          meta={['Femenino', '54 años']}
        />
      }
      tabs={{ label: 'Historia de Marta', value: section, onValueChange: setSection, items: SECTIONS }}
      aside={
        <div className={card}>
          <PropertyList>
            <Property label="Aseguradora">Sura</Property>
            <Property label="Teléfono">300 123 4567</Property>
          </PropertyList>
        </div>
      }
      asideLabel="Datos del paciente"
    >
      <section className={card}>
        <h3 className={cardTitle}>{SECTIONS.find((item) => item.value === section)?.label}</h3>
      </section>
    </RecordPage>
  );
}

export const docs: ComponentDocs = {
  title: 'RecordPage',
  category: 'Layout',
  description:
    "A record's page: its head, a sticky line of sections under the head's bar, the shown section, and an aside that stays beside it from 1280 px. Sections that are addresses give their router links in `tabs.items[].render`.",
  accessibility:
    'The sections are a tab list named by `tabs.label`: the arrow keys move between them. The aside is a region named by `asideLabel`.',
  examples: [{ title: 'A patient', render: () => <PatientPage /> }],
};
