import type { ComponentDocs } from '../../../docs/component-docs';
import { ChartLegend } from '../chart-legend/chart-legend';
import { PeriodBars } from './period-bars';
import type { PeriodBarsPoint } from './period-bars';

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const VALUES = [812, 905, 870, 948, 1012, 964, 1040, 998, 1075, 1120, 690, 0];

const points: PeriodBarsPoint[] = MONTHS.map((month, index) => {
  const value = VALUES[index] ?? 0;
  const projected = index >= 10;
  const shown = projected ? 980 : value;
  return {
    key: `2026-${String(index + 1).padStart(2, '0')}`,
    label: month,
    value: shown,
    expected: 950,
    projected,
    description: `${month} 2026: ${shown} atenciones${projected ? ' proyectadas' : ''}, se esperaban 950`,
  };
});

export const docs: ComponentDocs = {
  title: 'Period bars',
  category: 'Charts',
  description:
    'One measure per period against what was expected: a bar per period, the expected value as an ink rule with a white halo, the range an agreement allows as a green wash, and the periods still to come hatched after a gold rule that marks today. Walk the periods with the arrow keys; each says its figure and its expected value. Born in Ambar.',
  examples: [
    {
      title: 'Ejemplo: atenciones por mes con su banda',
      render: () => (
        <div className="grid gap-3">
          <ChartLegend
            items={[
              { mark: 'bar', label: 'Atenciones' },
              { mark: 'rule', label: 'Esperado' },
              { mark: 'band', label: 'Banda pactada' },
              { mark: 'hatch', label: 'Proyectado' },
            ]}
          />
          <PeriodBars
            label="Ejemplo: atenciones por mes"
            points={points}
            band={{ floor: 90, ceiling: 110 }}
          />
        </div>
      ),
    },
    {
      title: 'Without a band or an expected value',
      render: () => (
        <PeriodBars
          label="Ejemplo: consultas por semana"
          points={[38, 44, 41, 52, 47, 55].map((value, index) => ({
            key: String(index),
            label: `S${index + 1}`,
            value,
            description: `Semana ${index + 1}: ${value} consultas`,
          }))}
        />
      ),
    },
  ],
};
