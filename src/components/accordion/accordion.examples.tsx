import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { DisclosureChevron } from '../collapsible/collapsible';
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionRoot,
  AccordionTrigger,
} from './accordion';

export const docs: ComponentDocs = {
  title: 'Accordion',
  category: 'Layout',
  description:
    'Sections that open one at a time, on ui-sdk: rows divided by hairlines, each opening to its own height. `Accordion` takes its sections as data; `AccordionRoot` and its parts take every prop ui-sdk documents.',
  accessibility:
    'Each header is a button that says whether its panel is open; Enter or Space opens and closes it.',
  examples: [
    {
      title: 'Sections of a template',
      render: () => (
        <Accordion
          sections={[
            {
              value: 'reason',
              title: 'Motivo de consulta',
              aside: 'Texto',
              content: <p className="text-ink-2 m-0 text-[15px]">Lo que el paciente cuenta.</p>,
            },
            {
              value: 'diagnosis',
              title: 'Diagnóstico',
              aside: 'CIE-10',
              content: <p className="text-ink-2 m-0 text-[15px]">Uno o varios códigos.</p>,
            },
            {
              value: 'plan',
              title: 'Plan',
              disabled: true,
              content: null,
            },
          ]}
        />
      ),
    },
    {
      title: 'Which are open, held outside',
      render: () => <ControlledExample />,
    },
    {
      title: 'Composed from its parts',
      render: () => (
        <AccordionRoot multiple>
          <AccordionItem value="one">
            <AccordionHeader>
              <AccordionTrigger>
                <span className="flex-1">Signos vitales</span>
                <DisclosureChevron />
              </AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>
              <p className="text-ink-2 m-0 px-1 pb-4 text-[15px]">148/92 mmHg · 72 lpm</p>
            </AccordionPanel>
          </AccordionItem>
        </AccordionRoot>
      ),
    },
  ],
};

const ControlledExample = () => {
  const [open, setOpen] = useState<string[]>(['a']);
  return (
    <div className="grid gap-2">
      <Accordion
        value={open}
        onValueChange={setOpen}
        sections={[
          { value: 'a', title: 'Primera', content: <p className="m-0 text-[15px]">Abierta al empezar.</p> },
          { value: 'b', title: 'Segunda', content: <p className="m-0 text-[15px]">Cerrada al empezar.</p> },
        ]}
      />
      <span className="text-muted text-[13px]">Abiertas: {open.join(', ') || 'ninguna'}</span>
    </div>
  );
};
