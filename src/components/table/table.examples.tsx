import { useCallback, useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Table, TableCell, TableRow } from './table';
import type { TableSort } from './table';

const MEDICINES = [
  { since: '12 mar 2024', name: 'Losartán', dose: '50 mg', every: 'Cada 12 h' },
  { since: '3 ago 2025', name: 'Atorvastatina', dose: '20 mg', every: 'En la noche' },
  { since: '4 dic 2025', name: 'Metformina', dose: '850 mg', every: 'Con el almuerzo' },
];

const SERVICES = [
  { name: 'Consulta de medicina general', done: '26.495', share: '51 %' },
  { name: 'Consulta de control', done: '6.294', share: '12 %' },
  { name: 'Electrocardiograma', done: '5.389', share: '10 %' },
];

const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'] as const;

const SITES = [
  { name: 'Sede Norte', done: 1240, months: [198, 204, 211, 207, 209, 211] },
  { name: 'Sede Centro', done: 2315, months: [380, 391, 377, 388, 392, 387] },
  { name: 'Sede Sur', done: 860, months: [141, 139, 148, 142, 146, 144] },
];

/** A report the person orders from its heads; the order is the screen's (or the address's), the rows sorted here. */
const ACTIVITY_TOTAL = 120;

/** A log that grows as it scrolls, its head held at the top and the way back on. */
function GrowingLog() {
  const [shown, setShown] = useState(30);
  const showMore = useCallback(() => {
    setTimeout(() => {
      setShown((current) => Math.min(ACTIVITY_TOTAL, current + 30));
    }, 400);
  }, []);
  return (
    <Table
      head={['Persona', 'Acción', { title: 'Hace', align: 'end' }]}
      label="Actividad"
      stickyHead="top"
      more={{ shown, total: ACTIVITY_TOTAL, onReach: showMore }}
      backToTop
    >
      {Array.from({ length: shown }, (_, index) => (
        <TableRow key={index}>
          <TableCell label="Persona" lead>
            persona{index + 1}@ejemplo.co
          </TableCell>
          <TableCell label="Acción">Vio la lista de organizaciones</TableCell>
          <TableCell label="Hace" figures>
            {index + 1} min
          </TableCell>
        </TableRow>
      ))}
    </Table>
  );
}

function SortedReport() {
  const [sort, setSort] = useState<TableSort>({ key: 'done', direction: 'descending' });
  const rows = SITES.toSorted((a, b) => {
    const order = sort.key === 'name' ? a.name.localeCompare(b.name, 'es') : a.done - b.done;
    return sort.direction === 'ascending' ? order : -order;
  });
  return (
    <Table
      head={[
        { title: 'Sede', sortKey: 'name' },
        { title: 'Atenciones', align: 'end', sortKey: 'done' },
        ...MONTHS.map((month) => ({ title: month, align: 'end' as const })),
      ]}
      label="Atenciones por sede"
      sort={sort}
      onSortChange={setSort}
      stickyFirstColumn
    >
      {rows.map((site) => (
        <TableRow key={site.name}>
          <TableCell label="Sede" lead nowrap>
            {site.name}
          </TableCell>
          <TableCell label="Atenciones" figures align="end">
            {site.done.toLocaleString('es-CO')}
          </TableCell>
          {MONTHS.map((month, index) => (
            <TableCell key={month} label={month} figures align="end">
              {site.months[index]?.toLocaleString('es-CO')}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </Table>
  );
}

export const docs: ComponentDocs = {
  title: 'Table',
  category: 'Data',
  description:
    'A table of records that reads on a phone too: on a computer a head on paper and rows divided by hairlines; under 1024 px each row becomes a block, its lead cell first and every other cell under its label, so nothing scrolls sideways. `stickyHead` holds the head in sight while the page scrolls, `more` grows the list as it scrolls and `backToTop` adds the way back to its start. A column with a `sortKey` is ordered from its head (`sort`, `onSortChange`), and `stickyFirstColumn` keeps the first column of a wide report in place while it scrolls sideways. For many rows, drive it with TanStack Table.',
  accessibility:
    'A real `table` with a header row; on a phone each row becomes a block whose cells keep their `label`, so a value is never read without its name. A row that is a link has one link, the whole row its target. A sortable head is a button inside the `th`, whose `aria-sort` says the order the rows are in; the name of the button says what pressing it asks for (`labels.sortBy`, Spanish by default).',
  examples: [
    {
      title: 'Loading',
      render: () => (
        <Table label="Pacientes" head={['Paciente', 'Documento', 'Estado', 'Última cita']} loading={4} />
      ),
    },
    {
      title: 'A list that grows as it scrolls',
      description:
        "`stickyHead` keeps the head in sight, `more` asks for the next page as the end comes into view, and `backToTop` (off by default) brings a round button that takes the page back to the table's start once it has scrolled well down.",
      render: () => <GrowingLog />,
    },
    {
      title: 'Records',
      description: 'Narrow the window under 1024 px to see each row become a block.',
      render: () => (
        <Table head={['Medicamento', 'Desde', 'Dosis', 'Frecuencia']} label="Medicamentos">
          {MEDICINES.map((medicine) => (
            <TableRow key={medicine.name} link>
              <TableCell label="Medicamento" lead>
                {medicine.name}
              </TableCell>
              <TableCell label="Desde" nowrap>
                {medicine.since}
              </TableCell>
              <TableCell label="Dosis" figures>
                {medicine.dose}
              </TableCell>
              <TableCell label="Frecuencia">{medicine.every}</TableCell>
            </TableRow>
          ))}
        </Table>
      ),
    },
    {
      title: 'Columns of figures',
      description: 'A column of figures ends on the right on a computer, its head with it.',
      render: () => (
        <Table
          head={['Servicio', { title: 'Servicios', align: 'end' }, { title: '% del total', align: 'end' }]}
          label="Servicios del periodo"
        >
          {SERVICES.map((service) => (
            <TableRow key={service.name}>
              <TableCell label="Servicio" lead>
                {service.name}
              </TableCell>
              <TableCell label="Servicios" figures align="end">
                {service.done}
              </TableCell>
              <TableCell label="% del total" figures align="end">
                {service.share}
              </TableCell>
            </TableRow>
          ))}
        </Table>
      ),
    },
    {
      title: 'Sorted, wide report',
      description:
        'Press a head with an arrow to order the rows by it. On a narrow computer window the report scrolls sideways and the site stays in place.',
      render: () => <SortedReport />,
    },
  ],
};
