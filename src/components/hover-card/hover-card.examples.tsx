import type { ComponentDocs } from '../../docs/component-docs';
import { textLink } from '../recipes';
import { HoverCard, HoverCardContent, HoverCardRoot, HoverCardTrigger } from './hover-card';

export const docs: ComponentDocs = {
  title: 'HoverCard',
  category: 'Overlays',
  description:
    'More about a link while the pointer rests on it, on ui-sdk. A preview, never the only way to what it shows: the trigger stays a link. `HoverCardRoot` and its parts take every prop ui-sdk documents.',
  accessibility:
    'Opens on hover and on keyboard focus of its trigger, a link that works on its own; nothing a person needs lives only in the card.',
  examples: [
    {
      title: 'A source in an answer',
      render: () => (
        <p className="text-ink m-0 text-[15px]">
          Según la{' '}
          <HoverCard
            trigger={
              <a className={textLink} href="#guia">
                guía de práctica clínica
              </a>
            }
          >
            <span className="text-muted block text-[12px]">minsalud.gov.co</span>
            <span className="text-ink mt-1.5 block text-[14px] leading-[1.45] font-medium">
              Guía de práctica clínica de hipertensión arterial primaria
            </span>
            <span className="text-faint mt-1 block text-[12px]">2024</span>
          </HoverCard>
          , la meta es menos de 140/90 mmHg.
        </p>
      ),
    },
    {
      title: 'Composed from its parts',
      render: () => (
        <HoverCardRoot delay={200}>
          <HoverCardTrigger className={textLink} href="#marta">
            Marta Lucía Gómez Restrepo
          </HoverCardTrigger>
          <HoverCardContent side="bottom" className="w-[260px]">
            <span className="text-ink block text-[15px] font-medium">Marta Lucía Gómez Restrepo</span>
            <span className="text-muted block text-[13px]">CC 12.345.678 · 58 años</span>
          </HoverCardContent>
        </HoverCardRoot>
      ),
    },
  ],
};
