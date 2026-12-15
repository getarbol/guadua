import { card, cardTitle } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { BreakdownList } from './breakdown-list';

export const docs: ComponentDocs = {
  title: 'BreakdownList',
  category: 'Charts',
  description:
    "How a whole splits into its parts, as meters: each row's name, its figure and share, and a bar under it in one ink. A row with `href` links to what it counts.",
  examples: [
    {
      title: 'Appointments by state',
      render: () => (
        <section className={`${card} max-w-[420px]`}>
          <h3 className={`${cardTitle} mb-2.5`}>Citas por estado</h3>
          <BreakdownList
            label="Citas por estado"
            showShare
            items={[
              { id: 'confirmed', label: 'Confirmadas', value: 812, href: '#confirmed' },
              { id: 'pending', label: 'Por confirmar', value: 143, href: '#pending' },
              { id: 'cancelled', label: 'Canceladas', value: 64, detail: '12 por el paciente' },
            ]}
          />
        </section>
      ),
    },
    { title: 'Loading', render: () => <BreakdownList label="Citas por estado" items={[]} loading /> },
    {
      title: 'Loading, with its rows named',
      render: () => (
        <BreakdownList
          label="Citas por estado"
          loading
          items={[
            { id: 'confirmed', label: 'Confirmadas', value: null },
            { id: 'pending', label: 'Por confirmar', value: null },
            { id: 'cancelled', label: 'Canceladas', value: null },
          ]}
        />
      ),
    },
  ],
};
