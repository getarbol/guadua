import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { button } from '../recipes';
import { BulkBar } from './bulk-bar';

function Selecting() {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <div className="border-hairline relative h-44 max-w-[420px] overflow-hidden rounded-xl border p-3">
      <Button
        className={button({ size: 'sm' })}
        onClick={() => {
          setOpen(true);
        }}
      >
        Seleccionar
      </Button>
      {open && (
        <Button
          className={`${button({ size: 'sm' })} ms-2`}
          onClick={() => {
            setCount((current) => current + 1);
          }}
        >
          Marcar una más
        </Button>
      )}
      <BulkBar
        open={open}
        count={count}
        actions={[
          {
            label: 'Todas',
            onClick: () => {
              setCount(12);
            },
            needsSelection: false,
          },
          {
            label: 'Archivar',
            onClick: () => {
              setCount(0);
            },
          },
          {
            label: 'Eliminar',
            onClick: () => {
              setCount(0);
            },
            tone: 'danger',
            confirm: 'Eliminar las conversaciones',
          },
        ]}
        onClose={() => {
          setOpen(false);
          setCount(0);
        }}
      />
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'BulkBar',
  category: 'Data',
  description:
    'The bar that rises from the foot of a list while rows are selected: how many, the actions for all of them, and the way out.',
  accessibility:
    "How many are chosen is a polite live region; the bar's actions are buttons in the Tab order, and an irreversible one carries `data-agent-confirm`.",
  examples: [{ title: 'Selecting rows', render: () => <Selecting /> }],
};
