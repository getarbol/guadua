import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icon';
import { button, pendingPill } from '../recipes';
import { ThreadMap } from './thread-map';
import type { ThreadMapColumn, ThreadMapLink } from './thread-map';

function Mark({ icon }: { icon: IconName }) {
  return (
    <span className="bg-paper-2 text-ink-2 grid size-7 place-items-center rounded-[22%]">
      <Icon name={icon} size={14} />
    </span>
  );
}

const COLUMNS: ThreadMapColumn[] = [
  {
    title: 'Equipos',
    nodes: [
      { id: 'doctors', name: 'Médicos', detail: '64', href: '#medicos' },
      { id: 'nurses', name: 'Enfermería', detail: '58', href: '#enfermeria' },
      { id: 'desk', name: 'Recepción', detail: '31', href: '#recepcion' },
      { id: 'night', name: 'Turno de noche', detail: '12', href: '#noche' },
      { id: 'billing', name: 'Facturación', detail: '9', href: '#facturacion' },
      { id: 'direction', name: 'Dirección', detail: '5', href: '#direccion' },
      { id: 'apart', name: 'Aparte de un equipo', detail: '4' },
    ],
  },
  {
    title: 'Aplicaciones',
    nodes: [
      {
        id: 'records',
        name: 'Historias',
        detail: '127 personas',
        mark: <Mark icon="file-text" />,
        href: '#historias',
      },
      { id: 'agenda', name: 'Citas', detail: '109 personas', mark: <Mark icon="calendar" />, href: '#citas' },
      {
        id: 'chats',
        name: 'Conversaciones',
        detail: '48 personas',
        mark: <Mark icon="message-circle" />,
        href: '#conversaciones',
      },
      {
        id: 'bills',
        name: 'Cuentas',
        detail: '14 personas',
        mark: <Mark icon="file-check" />,
        href: '#cuentas',
      },
    ],
  },
  {
    title: 'Conexiones',
    nodes: [
      {
        id: 'lab',
        name: 'Laboratorio',
        detail: 'Resultados',
        mark: <Mark icon="flask-conical" />,
        href: '#laboratorio',
      },
      {
        id: 'insurer',
        name: 'Aseguradora',
        detail: 'Derechos',
        mark: <Mark icon="plug" />,
        href: '#aseguradora',
      },
      {
        id: 'tax',
        name: 'Factura electrónica',
        detail: <span className={pendingPill}>Sin conexión</span>,
        mark: <Mark icon="plug" />,
        href: '#factura',
      },
    ],
  },
];

const LINKS: ThreadMapLink[] = [
  { from: 'doctors', to: 'records', weight: 64, label: 'Escribe y firma' },
  { from: 'doctors', to: 'agenda', weight: 64, label: 'Ve sus citas' },
  { from: 'nurses', to: 'records', weight: 58, label: 'Escribe notas' },
  { from: 'desk', to: 'agenda', weight: 31, label: 'Asigna y mueve' },
  { from: 'desk', to: 'chats', weight: 31, label: 'Responde' },
  { from: 'night', to: 'chats', weight: 12, label: 'Responde' },
  { from: 'night', to: 'agenda', weight: 12, label: 'Solo consulta' },
  { from: 'billing', to: 'bills', weight: 9, label: 'Factura' },
  { from: 'direction', to: 'records', weight: 5, label: 'Solo consulta' },
  { from: 'direction', to: 'bills', weight: 5, label: 'Solo consulta' },
  { from: 'direction', to: 'chats', weight: 5, label: 'Solo consulta' },
  { from: 'apart', to: 'agenda', weight: 2, separate: true, label: '2 personas' },
  { from: 'records', to: 'lab', weight: 20 },
  { from: 'agenda', to: 'insurer', weight: 20 },
  { from: 'bills', to: 'insurer', weight: 20 },
  { from: 'bills', to: 'tax', weight: 20 },
  // What a team reaches two columns away: not drawn, and what its threads are followed to.
  { from: 'doctors', to: 'lab', label: 'La usa' },
  { from: 'nurses', to: 'lab', label: 'La usa' },
  { from: 'desk', to: 'insurer', label: 'La usa' },
  { from: 'billing', to: 'insurer', label: 'La usa' },
  { from: 'billing', to: 'tax', label: 'La administra' },
];

/** One team's own columns and links, for its page. */
function threadsOf(id: string): { columns: ThreadMapColumn[]; links: ThreadMapLink[] } {
  const reached = new Set([id, ...LINKS.filter(({ from }) => from === id).map(({ to }) => to)]);
  return {
    columns: COLUMNS.map((column) => ({
      ...column,
      nodes: column.nodes.filter((node) => reached.has(node.id)),
    })),
    links: LINKS.filter(({ from, to }) => reached.has(from) && reached.has(to)),
  };
}

function WithCaption() {
  const [picked, setPicked] = useState<string | null>('desk');
  const name = COLUMNS.flatMap(({ nodes }) => nodes).find(({ id }) => id === picked)?.name;
  return (
    <div className="w-full">
      <div className="mb-6 flex min-h-[46px] items-center justify-between gap-6">
        <p className="title-serif m-0 text-[22px] leading-[1.35]" aria-live="polite">
          {name ?? '183 personas en 6 equipos'}
        </p>
        {picked && (
          <Button
            className={button({ tone: 'soft', size: 'sm' })}
            onClick={() => {
              setPicked(null);
            }}
          >
            Soltar
          </Button>
        )}
      </div>
      <ThreadMap
        label="Qué abre cada equipo"
        columns={COLUMNS}
        links={LINKS}
        selected={picked}
        onSelectedChange={setPicked}
      />
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'ThreadMap',
  category: 'Charts',
  description:
    'Who reaches what, and through what: names in columns joined by fine threads. Pointing at a name leaves bright only what it is linked to, and a press keeps it so; each linked name then says what the link means. Up to some fifteen names a column; for more, group them first.',
  accessibility:
    'The drawing is hidden from a screen reader and every name says the same in words: its description lists what it is linked to and what each link means. Each name is a button with `aria-pressed`, in a list named by its column. Tab moves through the names and brightens each one as the pointer does, Enter or Space picks it, Escape lets it go. In a `single` map the names are links. Under 640 px of its own width the map is a list, one column at a time.',
  examples: [
    {
      title: 'A whole team',
      description:
        'Point at a name, or press it to keep it. The width of a thread says how many people go through it; a dashed one is what someone has outside a team.',
      render: () => (
        <ThreadMap label="Qué abre cada equipo" columns={COLUMNS} links={LINKS} className="w-full" />
      ),
    },
    {
      title: 'With a line above that says the picked name',
      description:
        'Keep the picked name in the product with `selected` and `onSelectedChange`, and give the words above the map a fixed height, so the threads stay in their place.',
      render: () => <WithCaption />,
    },
    {
      title: 'One record',
      description: '`single`: the threads of one team alone, for its page. The names open their own.',
      render: () => <ThreadMap single label="Qué abre Recepción" {...threadsOf('desk')} className="w-full" />,
    },
  ],
};
