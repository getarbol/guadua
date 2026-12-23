import { Icon } from '../../components/icon/icon';
import type { ComponentDocs } from '../../docs/component-docs';
import { GroupedRows } from './grouped-rows';

interface Visit {
  id: string;
  time: string;
  name: string;
}

const GROUPS = [
  {
    key: '2026-12-04',
    heading: 'Hoy',
    items: [
      { id: 'a', time: '09:58', name: 'Marta Lucía Gómez Restrepo' },
      { id: 'b', time: '11:20', name: 'Andrés Felipe Rojas' },
    ],
  },
  {
    key: '2026-12-03',
    heading: 'Ayer',
    items: [{ id: 'c', time: '16:05', name: 'Paula Andrea Ospina' }],
  },
  {
    key: '2025-09-24',
    heading: 'Miércoles 24 de septiembre de 2025',
    items: [{ id: 'd', time: '08:30', name: 'Marta Lucía Gómez Restrepo' }],
  },
];

const row = (visit: Visit) => (
  <a
    href="/consultations/demo"
    className="hover:bg-paper flex min-h-[62px] items-center gap-4 px-5 transition-colors duration-100"
  >
    <span className="figures text-ink-2 w-14 text-[18px]">{visit.time}</span>
    <span className="flex-1 truncate text-[16px] font-medium">{visit.name}</span>
    <Icon name="chevron-right" className="text-faint" />
  </a>
);

export const docs: ComponentDocs = {
  title: 'GroupedRows',
  category: 'Data',
  description:
    'A list cut into groups inside one card: each group named on paper with how many it holds, its rows divided by hairlines. For a list read by when (a day) or by a state.',
  examples: [
    {
      title: 'By day',
      render: () => (
        <GroupedRows
          groups={GROUPS}
          itemKey={(visit) => visit.id}
          renderItem={row}
          labels={{ count: (written, count) => `${written} ${count === 1 ? 'consulta' : 'consultas'}` }}
        />
      ),
    },
  ],
};
