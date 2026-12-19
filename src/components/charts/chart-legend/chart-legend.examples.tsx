import type { ComponentDocs } from '../../../docs/component-docs';
import { ChartLegend } from './chart-legend';

export const docs: ComponentDocs = {
  title: 'Chart legend',
  category: 'Charts',
  description:
    'The marks of a chart and their words, in one row that wraps. Each mark draws what the chart draws (a bar, a line, a rule, a dashed target, the agreed band, a hatch, a status dot), so a reader matches them by shape, never by colour alone.',
  examples: [
    {
      title: 'Every mark',
      render: () => (
        <ChartLegend
          items={[
            { mark: 'bar', label: 'Atenciones' },
            { mark: 'line', label: 'Acumulado' },
            { mark: 'secondary', label: 'Año anterior' },
            { mark: 'rule', label: 'Esperado' },
            { mark: 'dashed', label: 'Meta' },
            { mark: 'band', label: 'Banda pactada' },
            { mark: 'hatch', label: 'Proyectado' },
            { mark: 'partial', label: 'Mes en curso' },
            { mark: 'dot', status: 'within', label: 'Dentro de la banda' },
            { mark: 'dot', status: 'under', label: 'Bajo el piso' },
            { mark: 'dot', status: 'over', label: 'Sobre el techo' },
            { mark: 'dot', status: 'small', label: 'Pocos datos' },
          ]}
        />
      ),
    },
  ],
};
