import type { ComponentDocs } from '../../../docs/component-docs';
import { DivergingBars } from './diverging-bars';

const AGES = [
  ['0–4', 4],
  ['5–14', -8],
  ['15–29', -12],
  ['30–44', 2],
  ['45–59', 9],
  ['60–69', 21],
  ['70–79', 34],
  ['80 y más', 18],
] as const;

export const docs: ComponentDocs = {
  title: 'Diverging bars',
  category: 'Charts',
  description:
    'How much each group differs from a reference, to the left when less and to the right when more, around one line. The groups the reading is about are in the series colour and the rest are quiet. Each bar says its difference in words. Born in Ambar (attendance by age against the population).',
  examples: [
    {
      title: 'Ejemplo: uso por edad frente a la población',
      render: () => (
        <DivergingBars
          label="Ejemplo: uso por edad frente a la población"
          rows={AGES.map(([label, value], index) => ({
            key: label,
            label,
            value,
            emphasis: index >= 5,
            description: `${label} años: ${value} % frente a la población`,
          }))}
        />
      ),
    },
  ],
};
