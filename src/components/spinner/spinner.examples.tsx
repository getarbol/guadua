import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { useRefreshing } from '../../hooks/use-refreshing';
import { Button } from '../button/button';
import { button, card } from '../recipes';
import { RefreshBar, RefreshingList } from '../refreshing/refreshing';
import { Spinner } from './spinner';

export const docs: ComponentDocs = {
  title: 'Spinner',
  category: 'Feedback',
  description:
    'A short wait on content already on screen. Pages load as skeletons; buttons use their own `loading` prop. Pair with RefreshBar and RefreshingList when a list or page is refreshing.',
  examples: [
    {
      title: 'Named wait',
      description:
        'With `label` it is a status region; alone it is a decorative mark for a parent that already announces.',
      render: () => (
        <div className="flex flex-wrap items-center gap-6">
          <Spinner label="Guardando…" />
          <Spinner large label="Abriendo la historia…" />
        </div>
      ),
    },
    {
      title: 'List refresh in place',
      description:
        '`useRefreshing` waits 150 ms before showing the gold `RefreshBar`. The list dims with `RefreshingList` instead of becoming a skeleton.',
      render: () => <ListRefreshExample />,
    },
  ],
};

const ListRefreshExample = () => {
  const [waiting, setWaiting] = useState(false);
  const shown = useRefreshing(waiting);
  const refresh = () => {
    setWaiting(true);
    window.setTimeout(() => {
      setWaiting(false);
    }, 1800);
  };
  return (
    <div className={`${card} relative max-w-[420px] overflow-hidden p-0`}>
      <div className="border-hairline flex items-center justify-between gap-3 border-b px-4 py-3">
        <h3 className="text-ink text-[15px] font-medium">Consultas de hoy</h3>
        <Button className={button({ size: 'sm' })} loading={waiting} onClick={refresh}>
          Actualizar
        </Button>
      </div>
      <RefreshBar shown={shown} label="Actualizando la lista…" />
      <RefreshingList refreshing={shown} className="grid gap-0 px-4 py-2">
        {['Ana Torres · 9:00', 'Luis Gómez · 9:30', 'María Peña · 10:00'].map((row) => (
          <div key={row} className="text-ink border-hairline border-b py-2.5 text-[14px] last:border-0">
            {row}
          </div>
        ))}
      </RefreshingList>
    </div>
  );
};
