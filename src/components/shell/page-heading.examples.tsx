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
    "A page's title on a computer: the serif at 44 px, its count on paper, its actions with the main one last, and a way back. On a phone the shell's bar says the title, so it hides there, and `phoneAction` goes into that bar. While the page loads, its outline says the same shape.",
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
      title: 'A record, with the way back',
      description:
        "`back` draws a link above the title through the product's router (`renderLink`); `actions` sit before the main one; `description` is a fact the person needs, shown on a phone too.",
      render: () => (
        <PageHeading
          title="Editar plantilla"
          back={{ href: '#', label: 'Plantillas' }}
          description="Historia clínica general · la usan 3 personas"
          actions={<Button className={button({ tone: 'soft' })}>Duplicar</Button>}
          action={<Button className={button({ tone: 'ink' })}>Guardar</Button>}
        />
      ),
    },
    {
      title: 'A count the list stopped at',
      description:
        '`countCap`: at or past it the pill reads «1.000+»; `countLabel` is what a screen reader hears.',
      render: () => (
        <PageHeading
          title="Pacientes"
          count={1000}
          countCap={1000}
          countLabel={(written) => `${written} pacientes`}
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
