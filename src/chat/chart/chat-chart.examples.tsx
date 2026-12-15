import type { ComponentDocs } from '../../docs/component-docs';
import type { ChatChartData } from '../types';
import { ChatChart, ChatCharts } from './chat-chart';

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DONE = [812, 905, 870, 948, 1012, 964, 1040, 998, 1075, 1120];

/** Ambar's comparisons, as an answer asks for them: invented figures. */
const COMPARISONS: ChatChartData[] = [
  {
    kind: 'periods',
    title: 'Atenciones por mes frente a lo esperado (Ejemplo)',
    unit: 'atenciones',
    names: { value: 'Atenciones', versus: 'Esperado' },
    band: { floor: 90, ceiling: 110 },
    points: MONTHS.map((label, index) => ({
      label,
      value: DONE[index] ?? 980,
      versus: 950,
      projected: index >= DONE.length,
    })),
  },
  {
    kind: 'cumulative',
    title: 'Acumulado del año frente a la meta (Ejemplo)',
    unit: 'atenciones',
    names: { value: 'Acumulado', versus: 'Meta' },
    band: { floor: 90, ceiling: 110 },
    points: DONE.map((_, index) => ({
      label: MONTHS[index] ?? '',
      value: DONE.slice(0, index + 1).reduce((sum, value) => sum + value, 0),
      versus: 950 * (index + 1),
    })),
  },
  {
    kind: 'band',
    title: 'Ejecución por grupo de servicios (Ejemplo)',
    unit: '%',
    band: { floor: 90, ceiling: 110 },
    points: [
      { label: 'Consulta externa', value: 102 },
      { label: 'Laboratorio clínico', value: 81 },
      { label: 'Imágenes diagnósticas', value: 124 },
      { label: 'Terapias', value: 95 },
    ],
  },
  {
    kind: 'rank',
    title: 'Servicios más usados (Ejemplo)',
    unit: 'atenciones',
    points: [
      { label: 'Consulta de medicina general', value: 1840 },
      { label: 'Hemograma completo', value: 1210 },
      { label: 'Glucosa en ayunas', value: 980 },
      { label: 'Consulta de odontología', value: 760 },
    ],
  },
  {
    kind: 'diverging',
    title: 'Uso por edad frente a la población (Ejemplo)',
    unit: '%',
    points: [
      { label: '0–14', value: -6 },
      { label: '15–44', value: -11 },
      { label: '45–59', value: 7 },
      { label: '60 y más', value: 24, highlight: true },
    ],
  },
  {
    kind: 'mirror',
    title: 'Atendidos por edad y sexo (Ejemplo)',
    unit: 'personas',
    names: { value: 'Mujeres', versus: 'Hombres' },
    points: [
      { label: '60 y más', value: 640, versus: 512 },
      { label: '45–59', value: 690, versus: 512 },
      { label: '15–44', value: 1050, versus: 640 },
      { label: '0–14', value: 400, versus: 430 },
    ],
  },
  {
    kind: 'tiles',
    title: 'Diagnósticos por trimestre (Ejemplo)',
    unit: 'personas',
    points: [],
    groups: [
      {
        title: 'Hipertensión',
        detail: 'I10',
        points: [410, 450, 470, 520].map((value, index) => ({ label: `T${index + 1}`, value })),
      },
      {
        title: 'Diabetes tipo 2',
        detail: 'E11',
        points: [180, 190, 205, 230].map((value, index) => ({ label: `T${index + 1}`, value })),
      },
      {
        title: 'Enfermedad renal crónica',
        detail: 'N18',
        points: [42, 51, 77, 88].map((value, index) => ({ label: `T${index + 1}`, value })),
      },
    ],
  },
];

export const docs: ComponentDocs = {
  title: 'ChatChart',
  category: 'Chat',
  description:
    'A small chart an answer draws: a line, bars or a breakdown in rows, and several of them side by side with ChatCharts. recharts loads only when an answer has a line or bars (an optional peer).',
  examples: [
    {
      title: 'A line',
      render: () => (
        <ChatChart
          chart={{
            kind: 'line',
            title: 'Presión sistólica (Ejemplo)',
            unit: 'mmHg',
            points: [
              { label: 'Ene', value: 152 },
              { label: 'Mar', value: 146 },
              { label: 'May', value: 138 },
              { label: 'Jul', value: 131 },
            ],
          }}
        />
      ),
    },
    {
      title: 'Bars',
      render: () => (
        <ChatChart
          chart={{
            kind: 'bar',
            title: 'Consultas por mes (Ejemplo)',
            points: [
              { label: 'Ene', value: 42 },
              { label: 'Feb', value: 51 },
              { label: 'Mar', value: 47 },
            ],
          }}
        />
      ),
    },
    {
      title: 'A line that compares',
      description:
        'What it is compared with is a second, quieter line, and each line says its name at its end: never a legend to match by colour.',
      render: () => (
        <ChatChart
          chart={{
            kind: 'line',
            title: 'Llamadas contestadas por día (Ejemplo)',
            unit: 'llamadas',
            names: { value: 'Esta semana', versus: 'Semana pasada' },
            points: [
              { label: 'lun', value: 31, versus: 27 },
              { label: 'mar', value: 38, versus: 35 },
              { label: 'mié', value: 35, versus: 39 },
              { label: 'jue', value: 44, versus: 33 },
              { label: 'vie', value: 36, versus: 30 },
            ],
          }}
        />
      ),
    },
    {
      title: 'What Arbol did',
      description:
        'tone="arbol" draws in gold what Arbol did, and tone="critical" in coral what cannot wait: the two series the brand colours. Every other chart is ink.',
      render: () => (
        <ChatChart
          chart={{
            kind: 'bar',
            title: 'Citas que agendó Arbol por semana (Ejemplo)',
            unit: 'citas',
            tone: 'arbol',
            points: [
              { label: '17 nov', value: 112 },
              { label: '24 nov', value: 128 },
              { label: '1 dic', value: 121 },
              { label: '8 dic', value: 146 },
            ],
          }}
        />
      ),
    },
    {
      title: 'A breakdown',
      description:
        'A row for each name with its figure and a bar, for names too long to stand under a bar or more of them than fit. It needs no recharts.',
      render: () => (
        <ChatChart
          chart={{
            kind: 'breakdown',
            title: 'Citas por especialidad (Ejemplo)',
            unit: 'citas',
            points: [
              { label: 'Medicina general', value: 412 },
              { label: 'Ginecología y obstetricia', value: 268 },
              { label: 'Pediatría', value: 231 },
              { label: 'Medicina interna', value: 174 },
              { label: 'Ortopedia y traumatología', value: 96 },
            ],
          }}
        />
      ),
    },
    {
      title: 'Several charts',
      description:
        'ChatCharts stands them two abreast where the answer is wide enough to read two, and one under another on a phone and in a drawer.',
      render: () => (
        <ChatCharts
          charts={[
            {
              kind: 'line',
              title: 'Llamadas por día (Ejemplo)',
              unit: 'llamadas',
              points: [
                { label: 'lun', value: 52 },
                { label: 'mar', value: 61 },
                { label: 'mié', value: 58 },
                { label: 'jue', value: 70 },
                { label: 'vie', value: 49 },
              ],
            },
            {
              kind: 'bar',
              title: 'Llamadas por franja (Ejemplo)',
              unit: 'llamadas',
              points: [
                { label: '7–10', value: 96 },
                { label: '10–13', value: 88 },
                { label: '13–16', value: 61 },
                { label: '16–19', value: 45 },
              ],
            },
            {
              kind: 'breakdown',
              title: 'Cómo terminaron (Ejemplo)',
              unit: 'llamadas',
              points: [
                { label: 'Cita agendada', value: 184 },
                { label: 'No contestó', value: 97 },
                { label: 'Pidió que la llamen después', value: 9 },
              ],
            },
          ]}
        />
      ),
    },
    {
      title: 'Comparisons, in the green tone',
      description:
        'The kinds drawn by Guadua itself (periods, cumulative, band, rank, diverging, mirror, tiles), inside a container with data-chart-tone="green", as Ambar and Manglar draw them.',
      render: () => (
        <div data-chart-tone="green">
          <ChatCharts charts={COMPARISONS} />
        </div>
      ),
    },
  ],
};
