import type { ComponentDocs } from '../../../docs/component-docs';
import { ChartLegend } from '../chart-legend/chart-legend';
import { BandBullets } from './band-bullets';
import type { BandBullet } from './band-bullets';

const rows: BandBullet[] = [
  {
    key: 'total',
    label: 'Total del contrato',
    percent: 97,
    status: 'within',
    statusText: 'Dentro de la banda',
    tip: '97 % de lo esperado',
    total: true,
  },
  {
    key: 'consulta',
    label: 'Consulta externa',
    detail: '890201',
    percent: 102,
    status: 'within',
    statusText: 'Dentro de la banda',
    tip: '102 % de lo esperado',
  },
  {
    key: 'laboratorio',
    label: 'Laboratorio clínico',
    detail: '903',
    percent: 81,
    status: 'under',
    statusText: 'Bajo el piso',
    tip: '81 % de lo esperado',
  },
  {
    key: 'imagenes',
    label: 'Imágenes diagnósticas',
    detail: '87',
    percent: 124,
    status: 'over',
    statusText: 'Sobre el techo',
    tip: '124 % de lo esperado',
  },
  {
    key: 'terapias',
    label: 'Terapias',
    detail: '93',
    percent: null,
    status: 'small',
    statusText: 'Pocos datos',
    tip: 'Menos de 10 atenciones: no se compara',
  },
];

export const docs: ComponentDocs = {
  title: 'Band bullets',
  category: 'Charts',
  description:
    'Many lines measured against one agreed band: a dot per line on a track, the band as a green wash, 100 % as a dashed rule, and each line’s state written beside it, never only coloured (within in ink, under in amber, over in coral). Lines with too little data keep their place and say why. Born in Ambar.',
  examples: [
    {
      title: 'Ejemplo: ejecución por grupo de servicios',
      render: () => (
        <div className="grid gap-3">
          <ChartLegend
            items={[
              { mark: 'band', label: 'Banda 90 %–110 %' },
              { mark: 'dot', status: 'within', label: 'Dentro de la banda' },
              { mark: 'dot', status: 'under', label: 'Bajo el piso' },
              { mark: 'dot', status: 'over', label: 'Sobre el techo' },
            ]}
          />
          <BandBullets label="Ejemplo: ejecución por grupo" rows={rows} floor={90} ceiling={110} />
        </div>
      ),
    },
  ],
};
