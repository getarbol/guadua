import type { ComponentDocs } from '../../../docs/component-docs';
import { ChartLegend } from '../chart-legend/chart-legend';
import { YearLines } from './year-lines';

const contract = [2019, 2020, 2021, 2023, 2024, 2025].map((year, index) => ({
  year,
  value: [412, 398, 455, 470, 488, 236][index] ?? 0,
  partial: year === 2025,
  description: `${year} · ${[412, 398, 455, 470, 488, 236][index]} por mil afiliados`,
}));
const region = [2019, 2020, 2021, 2022, 2023, 2024, 2025].map((year, index) => ({
  year,
  value: [380, 371, 402, 418, 431, 440, 212][index] ?? 0,
  partial: year === 2025,
  description: `${year} · ${[380, 371, 402, 418, 431, 440, 212][index]} por mil afiliados`,
}));

export const docs: ComponentDocs = {
  title: 'Year lines',
  category: 'Charts',
  description:
    'A measure year by year, one line per series, each figure written at its point. A partial year is a hollow point and a missing year breaks the line, so a gap never reads as a trend. Born in Ambar.',
  examples: [
    {
      title: 'Ejemplo: atenciones por mil afiliados',
      render: () => (
        <div className="grid gap-3">
          <ChartLegend
            items={[
              { mark: 'line', label: 'Contrato' },
              { mark: 'secondary', label: 'Región' },
              { mark: 'partial', label: 'Año en curso' },
            ]}
          />
          <YearLines
            label="Ejemplo: atenciones por mil afiliados"
            series={[
              { key: 'contract', label: 'Contrato', points: contract },
              { key: 'region', label: 'Región', points: region },
            ]}
          />
        </div>
      ),
    },
  ],
};
