import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { button } from '../recipes';
import { DataInspector } from './data-inspector';

function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        className={button()}
        onClick={() => {
          setOpen(true);
        }}
      >
        Ver el paso
      </Button>
      <DataInspector
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        title="Revisó los pacientes"
        description="Ejemplo"
        input={{ query: 'Gómez', limit: 10 }}
        output={{
          object: 'list',
          data: [
            { id: 'pat_01jexample00000000', givenName: 'Marta Lucía', familyName: 'Gómez Restrepo' },
            { id: 'pat_01jexample00000001', givenName: 'Andrés', familyName: 'Gómez' },
          ],
        }}
        reading={{ fieldLabels: { query: 'Búsqueda', limit: null } }}
      />
    </>
  );
}

export const docs: ComponentDocs = {
  title: 'DataInspector',
  category: 'Data',
  description:
    'Any call in full: what it asked for and what came back, read as a screen reads a record, or exactly as JSON for whoever wants to check it.',
  examples: [{ title: 'A search', render: () => <Example /> }],
};
