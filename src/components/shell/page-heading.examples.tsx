import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { button } from '../recipes';
import { PageHeading } from './page-heading';
import { DetailSkeleton, ListSkeleton } from './page-skeleton';

export const docs: ComponentDocs = {
  title: 'PageHeading',
  category: 'Shell',
  description:
    "A page's title on a computer: the serif at 44 px, its count on paper, and its one main action. On a phone the shell's bar says the title, so it hides there. While the page loads, its outline says the same shape.",
  examples: [
    {
      title: 'A list page',
      render: () => (
        <PageHeading
          title="Pacientes"
          count={1284}
          action={
            <Button className={button({ tone: 'ink' })}>
              <Icon name="plus" />
              Nuevo paciente
            </Button>
          }
        />
      ),
    },
    {
      title: 'The outline of a list',
      description:
        '`ListSkeleton`: the heading, the toolbar and eight rows of different lengths, at their final sizes.',
      render: () => <ListSkeleton />,
    },
    {
      title: 'The outline of a record',
      description:
        '`DetailSkeleton`: who it is, its tabs and four cards. `DocumentSkeleton` draws a document being written.',
      render: () => <DetailSkeleton />,
    },
  ],
};
