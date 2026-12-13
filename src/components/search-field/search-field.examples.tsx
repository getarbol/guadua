import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { SearchField } from './search-field';
import { useSearchText } from './use-search-text';

export const docs: ComponentDocs = {
  title: 'SearchField',
  category: 'Forms',
  description:
    'A search box that sends what was typed after a pause (`useSearchText`), at once on Enter, and clears with Escape. The list it filters stays in place and dims while it refreshes.',
  accessibility:
    'The field is named by `label` (a placeholder is an example, never its name). Enter searches at once instead of waiting for the pause; Escape clears what was typed; the clear button is named by `clearLabel`. Results that refresh stay in place, so a screen reader is not sent back to the top.',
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
