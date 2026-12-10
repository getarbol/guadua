import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { SearchField } from './search-field';
import { useSearchText } from './use-search-text';

export const docs: ComponentDocs = {
  title: 'SearchField',
  category: 'Forms',
  description:
    'A search box that sends what was typed after a pause (`useSearchText`), at once on Enter, and clears with Escape. The list it filters stays in place and dims while it refreshes.',
  examples: [
    {
      title: 'Search',
      render: () => <SearchExample />,
    },
  ],
};

const SearchExample = () => {
  const [query, setQuery] = useState<string | undefined>(undefined);
  const box = useSearchText(query, setQuery);
  return (
    <div className="grid max-w-[460px] gap-2">
      <SearchField
        box={box}
        label="Buscar pacientes"
        placeholder="Nombre o número de documento"
        clearLabel="Borrar la búsqueda"
      />
      <span className="text-muted text-[13px]">Buscando: {query ?? 'nada'}</span>
    </div>
  );
};
