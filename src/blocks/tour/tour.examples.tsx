import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { button } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { Tour, TourButton, useTour } from './tour';

const STEPS = [
  {
    target: 'example-views',
    title: 'Cuatro formas de verlo',
    text: 'Las personas, los grupos, las aplicaciones y las preguntas sobre quién puede qué.',
  },
  {
    target: 'example-search',
    side: 'right' as const,
    title: 'Busca y filtra',
    text: 'Por nombre o correo, por grupo, por aplicación o por estado.',
  },
  {
    target: 'example-invite',
    side: 'left' as const,
    title: 'Agrega personas',
    text: 'Con los roles con que entran, bajo la aplicación que abre cada uno.',
  },
];

function Screen() {
  // `auto: false` here: a documentation page should not open a tour by itself.
  const tour = useTour('guadua.example', { auto: false });
  return (
    <div className="grid gap-5 p-2">
      <div className="flex items-center justify-between gap-4">
        <span data-tour="example-views" className="text-ink-2 flex gap-5 text-[15px]">
          <span className="text-ink font-medium">Personas</span>
          <span>Grupos</span>
          <span>Aplicaciones</span>
        </span>
        <Button data-tour="example-invite" className={button({ tone: 'ink' })}>
          <Icon name="plus" />
          Invitar
        </Button>
      </div>
      <span
        data-tour="example-search"
        className="bg-paper text-faint flex h-11 w-[280px] items-center rounded-full px-4 text-[15px]"
      >
        Nombre, correo o grupo
      </span>
      <span className="flex items-center gap-3 justify-self-start">
        <TourButton onClick={tour.start} />
        <TourButton look="icon" onClick={tour.start} />
      </span>
      <Tour open={tour.open} onClose={tour.close} steps={STEPS} />
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'Tour',
  category: 'Overlays',
  description:
    "A screen's first steps: a bubble in ink beside each part marked data-tour, one after the other, the part ringed in bloom. useTour opens it by itself once in each browser, on a computer; «Cómo funciona» opens it again.",
  examples: [{ title: 'Three steps', render: () => <Screen /> }],
};
