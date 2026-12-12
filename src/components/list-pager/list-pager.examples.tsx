import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { ListPager } from './list-pager';

export const docs: ComponentDocs = {
  title: 'ListPager',
  category: 'Data',
  description:
    'The foot of a list that pages: which page, and the way to the previous and the next. A list that fits on one page says only how many it holds.',
  accessibility:
    'A `nav` named «Paginación» (`labels.navigation`); the count and the page are a polite live region, so a screen reader hears the new page once it arrives. The buttons are disabled at the ends rather than hidden, and keep their place while the next page loads (`busy`).',
  examples: [
    {
      title: 'Pages',
      render: () => <PagesExample />,
    },
    {
      title: 'One page',
      render: () => (
        <ListPager
          page={1}
          count={7}
          noun={{ one: 'paciente', many: 'pacientes' }}
          hasPrevious={false}
          hasNext={false}
          busy={false}
          onPrevious={() => undefined}
          onNext={() => undefined}
        />
      ),
    },
  ],
};

const PagesExample = () => {
  const [page, setPage] = useState(2);
  return (
    <ListPager
      page={page}
      count={57}
      noun={{ one: 'paciente', many: 'pacientes' }}
      hasPrevious={page > 1}
      hasNext={page < 3}
      busy={false}
      onPrevious={() => {
        setPage(page - 1);
      }}
      onNext={() => {
        setPage(page + 1);
      }}
    />
  );
};
