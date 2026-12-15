import type { ComponentDocs } from '../../../docs/component-docs';
import { TimelineBar } from './timeline-bar';

const months = Array.from({ length: 22 }, (_, index) => {
  const month = index % 12;
  const year = 2025 + Math.floor(index / 12);
  return `${year}-${String(month + 1).padStart(2, '0')}`;
});

export const docs: ComponentDocs = {
  title: 'Timeline bar',
  category: 'Charts',
  description:
    'A span of months on one line, from its first month to today: the months with data in the series colour, the months being read outlined in ink and today as a gold rule. Born in Ambar (a contract’s validity).',
  examples: [
    {
      title: 'Ejemplo: vigencia de un contrato',
      render: () => (
        <TimelineBar
          label="Ejemplo: vigencia de enero de 2025 a hoy, con datos hasta octubre de 2026"
          first="2025-01"
          today="2026-12-15"
          withData={months}
          selected={['2026-08', '2026-09', '2026-10']}
          start="ene 2025"
          legend="Leídos: ago – oct 2026"
          end="Hoy"
        />
      ),
    },
  ],
};
