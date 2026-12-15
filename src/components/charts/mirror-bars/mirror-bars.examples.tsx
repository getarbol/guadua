import type { ComponentDocs } from '../../../docs/component-docs';
import { MirrorBars } from './mirror-bars';

const rows = [
  ['80 y más', 120, 84],
  ['70–79', 310, 246],
  ['60–69', 520, 430],
  ['45–59', 690, 512],
  ['30–44', 640, 380],
  ['15–29', 410, 260],
  ['5–14', 220, 238],
  ['0–4', 180, 192],
].map(([label, left, right]) => ({
  key: String(label),
  label: String(label),
  left: Number(left),
  right: Number(right),
}));

export const docs: ComponentDocs = {
  title: 'Mirror bars',
  category: 'Charts',
  description:
    'Two series mirrored around their names on one scale, each figure at its bar’s end: a population by age, women to the left and men to the right. Born in Ambar.',
  examples: [
    {
      title: 'Ejemplo: atendidos por edad y sexo',
      render: () => (
        <MirrorBars
          label="Ejemplo: atendidos por edad y sexo"
          names={{ left: 'Mujeres', right: 'Hombres' }}
          rows={rows}
        />
      ),
    },
  ],
};
