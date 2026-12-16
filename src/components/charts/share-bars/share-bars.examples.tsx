import type { ComponentDocs } from '../../../docs/component-docs';
import { ShareBars } from './share-bars';

export const docs: ComponentDocs = {
  title: 'Share bars',
  category: 'Charts',
  description:
    'Wholes as bars of the same length, each split by share, to compare how they divide: the population against its services, by age group. Born in Ambar.',
  examples: [
    {
      title: 'Ejemplo: concentración de atenciones por edad',
      render: () => (
        <ShareBars
          label="Ejemplo: concentración de atenciones por edad"
          kinds={[
            { key: 'young', label: 'Menos de 60' },
            { key: 'sixties', label: '60 a 69' },
            { key: 'older', label: '70 o más' },
          ]}
          rows={[
            {
              key: 'population',
              label: 'Afiliados',
              note: '60 o más · 14,2 %',
              parts: [
                { key: 'young', share: 85.8 },
                { key: 'sixties', share: 8.1 },
                { key: 'older', share: 6.1 },
              ],
            },
            {
              key: 'services',
              label: 'Atenciones',
              note: '60 o más · 38,5 %',
              parts: [
                { key: 'young', share: 61.5 },
                { key: 'sixties', share: 19.7 },
                { key: 'older', share: 18.8 },
              ],
            },
          ]}
        />
      ),
    },
  ],
};
