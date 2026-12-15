import type { ComponentDocs } from '../../docs/component-docs';
import { Table, TableCell, TableRow } from './table';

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

export const docs: ComponentDocs = {
  title: 'Table',
  category: 'Data',
  description:
    'A table of records that reads on a phone too: on a computer a head on paper and rows divided by hairlines; under 1024 px each row becomes a block, its lead cell first and every other cell under its label, so nothing scrolls sideways. For sorting, columns and many rows, drive it with TanStack Table.',
  accessibility:
    'A real `table` with a header row; on a phone each row becomes a block whose cells keep their `label`, so a value is never read without its name. A row that is a link has one link, the whole row its target.',
  examples: [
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
  ],
};
