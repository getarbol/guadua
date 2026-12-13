import { card } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { Property, PropertyList } from './property-list';

export const docs: ComponentDocs = {
  title: 'PropertyList',
  category: 'Data',
  description:
    "A record's properties as labels and values, one `<dl>`: `stacked` (the label over its value, in columns), `inline` (one line each, divided by hairlines) or `row` (small capitals, on one line once there is room). An empty value says «Sin definir», never a dash.",
  examples: [
    {
      title: 'Stacked, in two columns',
      render: () => (
        <div className={card}>
          <PropertyList columns={2}>
            <Property label="País">Colombia</Property>
            <Property label="Ciudad">Medellín</Property>
            <Property label="Aseguradoras">Sura, Sanitas</Property>
            <Property label="Fuentes de búsqueda">{null}</Property>
          </PropertyList>
        </div>
      ),
    },
    {
      title: 'Inline',
      description: 'Dates and amounts, the value at the end of its line.',
      render: () => (
        <div className="max-w-[360px]">
          <PropertyList layout="inline">
            <Property label="Emitida">4 dic 2026</Property>
            <Property label="Vence">18 dic 2026</Property>
            <Property label="Total">$ 1.240.000</Property>
          </PropertyList>
        </div>
      ),
    },
    {
      title: 'Row',
      description: "The facts under a record's name: in pairs while narrow, on one line from 600 px.",
      render: () => (
        <PropertyList layout="row">
          <Property label="Paciente" wide>
            Marta Lucía Gómez Restrepo
          </Property>
          <Property label="Edad y sexo">54 años · Femenino</Property>
          <Property label="Aseguradora">Sura</Property>
        </PropertyList>
      ),
    },
  ],
};
