import { useState } from 'react';

import type { ComponentDocs } from '../docs/component-docs';
import { Button } from './button/button';
import { EmptyState } from './empty-state/empty-state';
import { Icon } from './icon/icon';
import { button, rowHover } from './recipes';
import { RefreshBar } from './refreshing/refreshing';

const PATIENTS = [
  'Marta Lucía Gómez Restrepo',
  'Jorge Iván Castaño Mejía',
  'Luz Dary Ospina Henao',
  'Andrés Felipe Rojas Cardona',
  'Claudia Patricia Vélez Arango',
];

export const docs: ComponentDocs = {
  title: 'Motion',
  category: 'Foundations',
  description:
    'Four durations (100, 150, 250 and 400 ms) on one curve, fast at first and long to settle. Only what the person did moves, leaving is one step shorter than arriving, and reduced motion stops all of it. Press each example to see it again.',
  examples: [
    {
      title: 'A logo drawing itself: ui-logo',
      description:
        'Any product mark drawn in strokes of length 1 (`pathLength="1"`). `data-motion="arrive"` draws each `data-draw` stroke once, in the product\'s order (`--draw-time`, `--draw-after`); `data-redraw` draws again under the pointer on a `ui-logo-host`; `data-motion="wait"` loops the `data-wait` strokes while something loads, as on a button\'s `loader`. `ui-reveal-late` keeps a loading screen hidden for its first 300 ms.',
      render: () => <LogoExample />,
    },
    {
      title: 'A list arriving: rows-rise',
      description:
        'Put `rows-rise` on a list: its first rows rise into place 20 ms apart, so a page of records reads as one movement from the top. Use it when a list first arrives, never when a search refines it.',
      render: () => <RowsExample />,
    },
    {
      title: 'Press: 100 ms',
      description:
        'A button sinks while pressed and the ink one lifts under the pointer. `steady-hit` keeps the place that answers the pointer still, so the hand never flickers on its edge.',
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <Button className={button({ tone: 'ink' })}>Empezar consulta</Button>
          <Button className={button()}>Ver historia</Button>
        </div>
      ),
    },
    {
      title: 'Waiting: the leaf on a button',
      description:
        'A button that creates something can show a mark of its own while it waits (`loader`), which turns in with `animate-button-mark` (400 ms).',
      render: () => <MarkExample />,
    },
    {
      title: 'A page loading: RefreshBar',
      description:
        'A thin line that grows at the top while the next page loads (`animate-page-progress`), shown only after a moment so a fast change shows nothing.',
      render: () => <RefreshExample />,
    },
    {
      title: 'An empty list: state-float',
      description:
        'An empty state arrives in 400 ms and its icon floats slowly, every 3.6 s, so the page reads as waiting for you rather than broken. It is one of the few scenes with a clock of its own.',
      render: () => <EmptyState icon="calendar" title="Nadie agendado hoy" compact />,
    },
  ],
};

const RowsExample = () => {
  const [round, setRound] = useState(0);
  return (
    <div className="grid max-w-[520px] gap-4">
      <Button
        className={`${button({ size: 'sm' })} justify-self-start`}
        onClick={() => {
          setRound(round + 1);
        }}
      >
        <Icon name="refresh-cw" />
        Ver otra vez
      </Button>
      <ul key={round} className="rows-rise">
        {PATIENTS.map((name) => (
          <li key={name} className={`border-hairline border-b px-3 py-3 ${rowHover}`}>
            <div className="text-ink text-[15px] font-medium">{name}</div>
            <div className="text-muted text-[14px]">Última visita 4 dic</div>
          </li>
        ))}
      </ul>
    </div>
  );
};

const LEAF = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
  </svg>
);

const MarkExample = () => {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      className={button({ tone: 'ink' })}
      loading={busy}
      loader={LEAF}
      onClick={() => {
        setBusy(true);
        window.setTimeout(() => {
          setBusy(false);
        }, 1800);
      }}
    >
      Crear plantilla
    </Button>
  );
};

const RefreshExample = () => {
  const [shown, setShown] = useState(false);
  return (
    <div className="border-hairline relative grid gap-3 overflow-hidden rounded-[12px] border p-4 pt-6">
      <RefreshBar shown={shown} />
      <Button
        className={`${button({ size: 'sm' })} justify-self-start`}
        onClick={() => {
          setShown(true);
          window.setTimeout(() => {
            setShown(false);
          }, 2600);
        }}
      >
        Abrir otra página
      </Button>
    </div>
  );
};

/** An invented mark: a line, an arc under it and a dot above, drawn in that order. */
function ExampleMark({ motion }: { motion: 'arrive' | 'wait' }) {
  const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 10, strokeLinecap: 'round' } as const;
  return (
    <svg viewBox="0 0 100 100" className="ui-logo size-16" data-motion={motion} aria-hidden="true">
      <path pathLength={1} data-draw d="M14,52 H86" {...stroke} />
      <path
        pathLength={1}
        data-draw
        data-redraw
        d="M20,52 A30,32 0 0 0 80,52"
        className="[--draw-after:0.25s] [--draw-time:0.6s]"
        {...stroke}
      />
      <path
        pathLength={1}
        data-draw
        data-wait
        d="M50,14 a11,11 0 1 1 0,22 a11,11 0 1 1 0,-22"
        className="[--draw-after:0.7s]"
        {...stroke}
      />
    </svg>
  );
}

function LogoExample() {
  const [round, setRound] = useState(0);
  return (
    <div className="flex flex-wrap items-center gap-10">
      <button
        type="button"
        className="ui-logo-host text-ink"
        onClick={() => {
          setRound((n) => n + 1);
        }}
      >
        <ExampleMark key={round} motion="arrive" />
        <span className="sr-only">Dibujar de nuevo</span>
      </button>
      <span className="text-muted">
        <ExampleMark motion="wait" />
      </span>
    </div>
  );
}
