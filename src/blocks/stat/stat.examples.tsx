import { card, cardTitle } from '../../components/recipes';
import { Sparkline } from '../../components/sparkline/sparkline';
import type { ComponentDocs } from '../../docs/component-docs';
import { Stat, StatGrid } from './stat';

const DAY = 86_400_000;
const today = Date.parse('2026-12-04T15:00:00Z');

export const docs: ComponentDocs = {
  title: 'Stat',
  category: 'Charts',
  description:
    'One figure: its name, the figure with its unit, how it moved (a `Sparkline`) and when it was counted, with its change written with a sign and never coloured. `StatGrid` stacks several divided by hairlines, or sets them side by side.',
  examples: [
    {
      title: 'Loading',
      render: () => (
        <StatGrid layout="tiles" columns={3} label="Pacientes">
          <Stat label="Pacientes activos" value="" loading />
          <Stat label="Con teléfono registrado" value="" loading />
          <Stat label="Sin teléfono" value="" loading />
        </StatGrid>
      ),
    },
    {
      title: 'A card of measures',
      render: () => (
        <section className={`${card} max-w-[420px]`}>
          <h3 className={`${cardTitle} mb-2.5`}>Medidas</h3>
          <StatGrid>
            <Stat
              label="Peso"
              value={68.5}
              unit="kg"
              trend={
                <Sparkline
                  label="Peso"
                  unit="kg"
                  points={[
                    { at: today - 84 * DAY, value: 70.4 },
                    { at: today - 30 * DAY, value: 69.1 },
                    { at: today, value: 68.5 },
                  ]}
                />
              }
              note="4 dic"
              change="−0,6"
              since="desde el 5 nov"
            />
            <Stat label="Hemoglobina glicosilada" value={7.4} unit="%" note="14 sept" />
          </StatGrid>
        </section>
      ),
    },
    {
      title: 'Headline figures',
      render: () => (
        <StatGrid layout="tiles" columns={3} label="Cifras del mes">
          <Stat size="lg" label="Consultas" value={1284} change="+96" since="desde noviembre" />
          <Stat size="lg" label="Pacientes nuevos" value={212} />
          <Stat size="lg" label="Tiempo por consulta" value={18} unit="min" />
        </StatGrid>
      ),
    },
  ],
};
