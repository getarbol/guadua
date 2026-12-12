import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Switch } from '../switch/switch';
import { ReorderHandle, ReorderItem, ReorderList } from './reorder-list';

export const docs: ComponentDocs = {
  title: 'ReorderList',
  category: 'Data',
  description:
    'A list a person puts in order: by dragging, or from the keyboard on its handle (Space, the arrows, Space). The new order arrives once an item is dropped; while it moves, the others make room for it.',
  accessibility:
    "Every row can move without a pointer: its handle takes focus, Space lifts it, the arrows move it and Space drops it. Each move is announced with the row's new place (`reorderMessageEs`).",
  examples: [
    {
      title: 'Sections with a handle',
      description:
        'Each row has a switch of its own, so it moves only from its grip. A screen reader hears the item taken, each step and where it landed.',
      render: () => <SectionsExample />,
    },
    {
      title: 'Cards in a grid',
      description:
        'A card whose whole face is a button moves by dragging its face; a press that does not move still opens it. Its keyboard order is the application’s: it changes `value` itself.',
      render: () => <CardsExample />,
    },
  ],
};

const SECTIONS: Record<string, string> = {
  reason: 'Motivo de consulta',
  illness: 'Enfermedad actual',
  history: 'Antecedentes',
  vitals: 'Signos vitales',
  plan: 'Plan',
};

const SectionsExample = () => {
  const [order, setOrder] = useState(Object.keys(SECTIONS));
  const [inNote, setInNote] = useState<Record<string, boolean>>({
    reason: true,
    illness: true,
    history: true,
    vitals: true,
    plan: true,
  });
  return (
    <ReorderList
      aria-label="Orden de la nota"
      value={order}
      onValueChange={setOrder}
      itemLabel={(key) => SECTIONS[key]}
      className="m-0 flex max-w-sm list-none flex-col gap-0.5 p-0"
    >
      {(shown) =>
        shown.map((key, index) => (
          <ReorderItem
            key={key}
            value={key}
            handle
            className="hover:bg-paper/60 flex min-h-11 items-center gap-1 rounded-xl pr-2 pl-0.5"
          >
            <ReorderHandle aria-label={`Mover «${SECTIONS[key]}»`} />
            <span className="figures text-faint w-5 shrink-0 text-[13px]">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="text-ink-2 min-w-0 flex-1 truncate text-[15px]">{SECTIONS[key]}</span>
            <Switch
              small
              checked={inNote[key] ?? true}
              label={`«${SECTIONS[key]}» va en la nota`}
              onChange={(checked) => {
                setInNote({ ...inNote, [key]: checked });
              }}
            />
          </ReorderItem>
        ))
      }
    </ReorderList>
  );
};

const CARDS: Record<string, string> = {
  pressure: 'Presión arterial',
  pulse: 'Frecuencia cardiaca',
  breathing: 'Frecuencia respiratoria',
  temperature: 'Temperatura',
  saturation: 'Saturación de oxígeno',
  weight: 'Peso',
};

const CardsExample = () => {
  const [order, setOrder] = useState(Object.keys(CARDS));
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <div className="grid gap-3">
      <ReorderList
        aria-label="Campos de «Signos vitales»"
        orientation="grid"
        value={order}
        onValueChange={setOrder}
        itemLabel={(key) => CARDS[key]}
        className="m-0 grid max-w-xl list-none grid-cols-3 gap-1 p-0"
      >
        {(shown) =>
          shown.map((key) => (
            <ReorderItem key={key} value={key} className="flex min-w-0">
              <button
                type="button"
                className="hover:bg-paper shadow-hairline flex min-h-[60px] min-w-0 flex-1 cursor-pointer flex-col rounded-[10px] px-2.5 py-2 text-left"
                onClick={() => {
                  setOpened(key);
                }}
              >
                <span className="text-ink block w-full truncate text-[15px]">{CARDS[key]}</span>
              </button>
            </ReorderItem>
          ))
        }
      </ReorderList>
      <p className="text-muted text-[13px]">
        {opened ? `Abierto: ${CARDS[opened]}` : 'Pulsa un campo para abrirlo.'}
      </p>
    </div>
  );
};
