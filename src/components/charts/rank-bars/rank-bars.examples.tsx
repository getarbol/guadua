import type { ComponentDocs } from '../../../docs/component-docs';
import { RankBars } from './rank-bars';

const rows = [
  { key: '1', label: 'Consulta de medicina general', value: 1840 },
  { key: '2', label: 'Hemograma completo', value: 1210 },
  { key: '3', label: 'Glucosa en ayunas', value: 980 },
  { key: '4', label: 'Consulta de odontología', value: 760 },
  { key: '5', label: 'Radiografía de tórax', value: 410, tone: 'muted' as const },
  { key: '6', label: 'Terapia física', value: 260 },
].map((row) => ({ ...row, valueText: row.value.toLocaleString('es-CO') }));

export const docs: ComponentDocs = {
  title: 'Rank bars',
  category: 'Charts',
  description:
    'The largest items of a list, ordered, each with its figure at the end of its bar. A muted bar is one outside what is being measured (a service outside the agreement), named in words beside the chart. The label sits above the bar on a narrow column and beside it on a wide one. Born in Ambar.',
  examples: [
    {
      title: 'Ejemplo: los servicios más usados',
      render: () => <RankBars label="Ejemplo: servicios más usados" rows={rows} />,
    },
  ],
};
