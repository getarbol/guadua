import type { ComponentDocs } from '../../../docs/component-docs';
import { chartPercent } from '../chart-scale';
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

// Shares of an invented population of 24.000 people, the older ages the reading is about.
const shares = [
  ['80+', 1.6, 1.4, 384, 336],
  ['70–79', 2.1, 1.9, 504, 456],
  ['60–69', 4.2, 3.8, 1008, 912],
  ['50–59', 5.6, 5.1, 1344, 1224],
  ['40–49', 6.8, 6.1, 1632, 1464],
  ['30–39', 8.9, 8.2, 2136, 1968],
  ['20–29', 9.4, 8.8, 2256, 2112],
  ['10–19', 8.6, 8.9, 2064, 2136],
  ['0–9', 8.7, 9, 2088, 2160],
].map(([label, left, right, women, men]) => ({
  key: String(label),
  label: String(label),
  left: Number(left),
  right: Number(right),
  quiet: !String(label).startsWith('6') && !String(label).startsWith('7') && !String(label).startsWith('8'),
  tip: `${String(label)} · Mujeres ${Number(women).toLocaleString('es-CO')} · Hombres ${Number(men).toLocaleString('es-CO')}`,
}));

export const docs: ComponentDocs = {
  title: 'Mirror bars',
  category: 'Charts',
  description:
    'Two series mirrored around their names on one scale, each figure at its bar’s end: a population by age, women to the left and men to the right. Quiet rows step back in grey without their figures; a row with a tip is a keyboard stop. Born in Ambar.',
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
    {
      title: 'Ejemplo: afiliados de 60 o más, con su tip',
      render: () => (
        <MirrorBars
          label="Ejemplo: afiliados por edad y sexo"
          names={{ left: 'Mujeres', right: 'Hombres' }}
          rows={shares}
          format={(value) => chartPercent(value)}
        />
      ),
    },
  ],
};
