import type { ComponentDocs } from '../../docs/component-docs';
import { Sparkline } from './sparkline';

const DAY = 86_400_000;
const today = Date.parse('2026-12-04T15:00:00Z');

export const docs: ComponentDocs = {
  title: 'Sparkline',
  category: 'Charts',
  description:
    'How one measure moved, small enough to sit beside its latest value: points placed by their date, the scale said by two hairlines, the period under it, and the nearest measure named under the pointer. No colour, no motion.',
  examples: [
    {
      title: 'One measure over months',
      render: () => (
        <Sparkline
          label="Peso"
          unit="kg"
          points={[
            { at: today - 112 * DAY, value: 71.2 },
            { at: today - 84 * DAY, value: 70.4 },
            { at: today - 30 * DAY, value: 69.1 },
            { at: today - 9 * DAY, value: 68.9 },
            { at: today, value: 68.5 },
          ]}
        />
      ),
    },
    {
      title: 'Two series on one scale',
      description:
        'A blood pressure: systolic above diastolic, from the highest systolic to the lowest diastolic.',
      render: () => (
        <Sparkline
          label="Presión arterial"
          unit="mmHg"
          format={(value) => value.toFixed(0)}
          points={[
            { at: today - 200 * DAY, value: 152, second: 94 },
            { at: today - 90 * DAY, value: 141, second: 90 },
            { at: today - 20 * DAY, value: 139, second: 88 },
            { at: today, value: 132, second: 84 },
          ]}
        />
      ),
    },
  ],
};
