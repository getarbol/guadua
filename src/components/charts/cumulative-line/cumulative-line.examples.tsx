import type { ComponentDocs } from '../../../docs/component-docs';
import { ChartLegend } from '../chart-legend/chart-legend';
import { CumulativeLine } from './cumulative-line';
import type { CumulativePoint } from './cumulative-line';

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTHLY = [812, 905, 870, 948, 1012, 964, 1040, 998, 1075, 1120];

let running = 0;
const points: CumulativePoint[] = MONTHS.map((month, index) => {
  const monthly = MONTHLY[index];
  if (monthly !== undefined) {
    running += monthly;
  }
  const target = 950 * (index + 1);
  const value = monthly === undefined ? null : running;
  return {
    key: String(index),
    label: month,
    value,
    target,
    floor: target * 0.9,
    ceiling: target * 1.1,
    description:
      value === null
        ? `${month}: se esperan ${target.toLocaleString('es-CO')}`
        : `${month}: ${value.toLocaleString('es-CO')} acumuladas de ${target.toLocaleString('es-CO')} esperadas`,
  };
});

export const docs: ComponentDocs = {
  title: 'Cumulative line',
  category: 'Charts',
  description:
    'A running total against its target: the line in the series colour, the target as a dashed ink line, and the range an agreement allows as a green wedge that widens with it. The last value is written at its end; the arrow keys walk the periods. Born in Ambar.',
  examples: [
    {
      title: 'Ejemplo: atenciones acumuladas del año',
      render: () => (
        <div className="grid gap-3">
          <ChartLegend
            items={[
              { mark: 'line', label: 'Acumulado' },
              { mark: 'dashed', label: 'Meta' },
              { mark: 'band', label: 'Banda pactada' },
            ]}
          />
          <CumulativeLine label="Ejemplo: atenciones acumuladas" points={points} />
        </div>
      ),
    },
  ],
};
