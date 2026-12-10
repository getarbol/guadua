import type { ComponentDocs } from '../docs/component-docs';
import { card, cardTitle, criticalPill, paperCard, pendingPill, rowHover, tag } from './recipes';

export const docs: ComponentDocs = {
  title: 'Surfaces',
  category: 'Foundations',
  description:
    'Cards, rows and pills as recipes, for any element. A card is a hairline inside its edge; one the product wrote is paper. Never a card inside a card, and never a colour without its word.',
  examples: [
    {
      title: 'Cards',
      render: () => (
        <div className="grid gap-4 sm:grid-cols-2">
          <section className={card}>
            <h3 className={cardTitle}>Signos vitales</h3>
            <p className="text-ink-2 mt-2 text-[15px]">TA 150/95 mmHg · FC 88 lpm · SatO2 97 %</p>
          </section>
          <section className={paperCard}>
            <h3 className={cardTitle}>Resumen</h3>
            <p className="text-ink-2 mt-2 text-[15px]">Mujer de 58 años con HTA y dislipidemia.</p>
          </section>
        </div>
      ),
    },
    {
      title: 'Pills',
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <span className={criticalPill}>Penicilina</span>
          <span className={pendingPill}>Por revisar</span>
          <span className={tag}>Control</span>
        </div>
      ),
    },
    {
      title: 'Rows',
      description:
        'Rows are divided by hairlines; under the pointer the whole row turns to paper and its lines hide.',
      render: () => (
        <ul className="max-w-[520px]">
          {['Marta Lucía Gómez Restrepo', 'Jorge Iván Castaño Mejía', 'Luz Dary Ospina Henao'].map((name) => (
            <li key={name} className={`border-hairline border-b px-3 py-3 ${rowHover}`}>
              <div className="text-ink text-[15px] font-medium">{name}</div>
              <div className="text-muted text-[14px]">Última visita 4 dic</div>
            </li>
          ))}
        </ul>
      ),
    },
  ],
};
