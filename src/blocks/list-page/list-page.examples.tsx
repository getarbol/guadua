import { useState } from 'react';

import { Button } from '../../components/button/button';
import { EmptyState } from '../../components/empty-state/empty-state';
import { Icon } from '../../components/icon/icon';
import { ListPager } from '../../components/list-pager/list-pager';
import { button } from '../../components/recipes';
import { SearchField } from '../../components/search-field/search-field';
import { useSearchText } from '../../components/search-field/use-search-text';
import { PageHeading } from '../../components/shell/page-heading';
import type { ComponentDocs } from '../../docs/component-docs';
import { ListPage, ListToolbar } from './list-page';
import { useCursorPager } from './use-cursor-pager';
import type { CursorPageInfo } from './use-cursor-pager';

const PATIENTS = [
  'Marta Lucía Gómez Restrepo',
  'Andrés Felipe Rojas',
  'Paula Andrea Ospina',
  'Juan Camilo Arango',
  'Luisa Fernanda Patiño',
  'Santiago Ríos Mejía',
];

const PAGE_SIZE = 3;

const newButton = (
  <Button className={button({ tone: 'ink' })}>
    <Icon name="plus" />
    Nuevo paciente
  </Button>
);

export const docs: ComponentDocs = {
  title: 'ListPage',
  category: 'Layout',
  description:
    'A page that lists things, whole: its frame, heading and toolbar, and the one state that applies: the problem, «nothing matches», «nothing yet», or the rows and the pager. `ListToolbar`, `ListStates` and `useCursorPager` are its parts.',
  accessibility:
    "The page's one `h1` is its `PageHeading`. The toolbar's search keeps focus while the rows refresh, and the gold line says «loading» to a screen reader; the rows stay where they are instead of turning into a skeleton, so a reader's place is kept.",
  examples: [
    {
      title: 'Search and pages',
      description:
        'Type to search; an empty search result offers to clear it. The pager comes from `useCursorPager`.',
      render: () => <PatientsExample />,
    },
    {
      title: 'Nothing yet',
      render: () => (
        <ListPage
          heading={<PageHeading title="Pacientes" action={newButton} />}
          itemCount={0}
          empty={
            <EmptyState icon="users" title="Aún no hay pacientes" actions={newButton}>
              Los pacientes que registres aparecen aquí.
            </EmptyState>
          }
        />
      ),
    },
  ],
};

function PatientsExample() {
  const [query, setQuery] = useState<string | undefined>();
  const [page, setPage] = useState(1);
  const box = useSearchText(query, (text) => {
    setQuery(text);
    setPage(1);
  });
  const matching = PATIENTS.filter((name) => name.toLowerCase().includes((query ?? '').toLowerCase()));
  const shown = matching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const pageInfo: CursorPageInfo = {
    hasPreviousPage: page > 1,
    hasNextPage: page * PAGE_SIZE < matching.length,
    nextCursor: String(page + 1),
    previousCursor: String(page - 1),
  };
  const pager = useCursorPager({
    pageInfo,
    page,
    onNavigate: (target) => {
      setPage(target.page);
    },
  });
  return (
    <ListPage
      heading={<PageHeading title="Pacientes" count={PATIENTS.length} action={newButton} />}
      toolbar={
        <ListToolbar
          search={
            <SearchField
              box={box}
              label="Buscar paciente"
              placeholder="Buscar por nombre"
              clearLabel="Borrar"
            />
          }
        />
      }
      itemCount={shown.length}
      filtered={Boolean(query)}
      empty={<EmptyState icon="users" title="Aún no hay pacientes" />}
      noMatch={
        <EmptyState
          icon="search"
          title={`Nada coincide con «${query ?? ''}»`}
          actions={
            <Button className={button()} onClick={box.clear}>
              Borrar la búsqueda
            </Button>
          }
        />
      }
      pager={
        <ListPager
          {...pager}
          count={shown.length}
          noun={{ one: 'paciente', many: 'pacientes' }}
          busy={false}
        />
      }
    >
      <ul className="divide-hairline border-hairline m-0 list-none divide-y border-y p-0">
        {shown.map((name) => (
          <li key={name} className="flex min-h-[62px] items-center text-[16px] font-medium">
            {name}
          </li>
        ))}
      </ul>
    </ListPage>
  );
}
