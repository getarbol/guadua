import type { ComponentDocs } from '../../../docs/component-docs';
import { TrendTiles } from './trend-tiles';
import type { TrendTile } from './trend-tiles';

const QUARTERS = ['T1 25', 'T2 25', 'T3 25', 'T4 25', 'T1 26', 'T2 26'];

function tile(
  key: string,
  title: string,
  detail: string,
  values: (number | null)[],
  change: string
): TrendTile {
  return {
    key,
    title,
    detail,
    change,
    span: `${QUARTERS[0]} → ${QUARTERS.at(-1)}`,
    periods: values.map((value, index) => ({
      key: String(index),
      value,
      description: value === null ? `${QUARTERS[index]}: sin dato` : `${QUARTERS[index]}: ${value} personas`,
    })),
    footnote: `${(values.at(-1) ?? 0).toLocaleString('es-CO')} personas en el último trimestre`,
  };
}

export const docs: ComponentDocs = {
  title: 'Trend tiles',
  category: 'Charts',
  description:
    'Small multiples of one measure over the same periods: a tile per subject with its change written large and a bar per period, the latest in the series colour and the rest quiet. The sign says the direction; no colour does. Two tiles abreast on a narrow column, up to four on a wide one. Born in Ámbar.',
  examples: [
    {
      title: 'Ejemplo: diagnósticos por trimestre',
      render: () => (
        <TrendTiles
          label="Ejemplo: diagnósticos por trimestre"
          tiles={[
            tile('hta', 'Hipertensión', 'I10', [410, 432, 450, 470, 498, 520], '+27 %'),
            tile('dm', 'Diabetes tipo 2', 'E11', [180, 176, 190, 205, 214, 230], '+28 %'),
            tile('erc', 'Enfermedad renal crónica', 'N18', [42, 48, 51, 60, 77, 88], '×2,1'),
            tile('epoc', 'EPOC', 'J44', [96, 90, null, 84, 80, 78], '−19 %'),
          ]}
        />
      ),
    },
  ],
};
