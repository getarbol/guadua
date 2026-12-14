import type { ComponentDocs } from '../../docs/component-docs';
import { Avatar } from '../avatar/avatar';
import { Button } from '../button/button';
import { button, settingsPanel, settingsRow } from '../recipes';
import { Section } from './section';

const MEMBERS = ['Dra. Ana Gómez', 'Carlos Restrepo', 'Lucía de la Torre'];

export const docs: ComponentDocs = {
  title: 'Section',
  category: 'Layout',
  description:
    'A titled part of a page: a serif title, a count beside it, and its one action at the right. Its list is a `settingsPanel` of `settingsRow`s.',
  examples: [
    {
      title: 'A settings list',
      render: () => (
        <Section
          title="Miembros"
          count={MEMBERS.length}
          action={<Button className={button({ size: 'sm' })}>Invitar</Button>}
        >
          <ul className={settingsPanel}>
            {MEMBERS.map((name) => (
              <li key={name} className={settingsRow}>
                <Avatar name={name} />
                <span className="text-[15px] font-medium">{name}</span>
              </li>
            ))}
          </ul>
        </Section>
      ),
    },
    {
      title: 'A chapter, its name beside it',
      render: () => (
        <Section
          layout="beside"
          title="Miembros"
          description="Quienes entran a la organización, con su rol."
          action={<Button className={button({ size: 'sm' })}>Invitar</Button>}
        >
          <ul>
            {MEMBERS.map((name) => (
              <li key={name} className={settingsRow}>
                <Avatar name={name} />
                <span className="text-[15px] font-medium">{name}</span>
              </li>
            ))}
          </ul>
        </Section>
      ),
    },
  ],
};
