import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { button } from '../recipes';
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleRoot,
  CollapsibleTrigger,
  DisclosureChevron,
} from './collapsible';

export const docs: ComponentDocs = {
  title: 'Collapsible',
  category: 'Layout',
  description:
    'What a person opens only when they need it, on ui-sdk: the panel opens to its own height and stays findable with find in page while folded. `CollapsibleRoot` and its parts take every prop ui-sdk documents.',
  accessibility:
    'Its trigger is a button that says whether the panel is open (`aria-expanded`); Enter or Space opens and closes it.',
  examples: [
    {
      title: 'More, when needed',
      render: () => (
        <Collapsible label="Cómo darle permiso al micrófono" panelClassName="pt-2">
          <p className="text-muted m-0 text-[15px] leading-relaxed">
            Abre la configuración del navegador, busca Micrófono y permite este sitio.
          </p>
        </Collapsible>
      ),
    },
    {
      title: 'Opened from outside',
      render: () => <ControlledExample />,
    },
    {
      title: 'Composed from its parts',
      render: () => (
        <CollapsibleRoot className="border-hairline border-t pt-3">
          <CollapsibleTrigger className="font-medium">
            Antecedentes
            <DisclosureChevron />
          </CollapsibleTrigger>
          <CollapsiblePanel hiddenUntilFound>
            <p className="text-ink-2 m-0 pt-2 text-[15px]">HTA desde 2015. Alergia a penicilina.</p>
          </CollapsiblePanel>
        </CollapsibleRoot>
      ),
    },
  ],
};

const ControlledExample = () => {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid gap-3">
      <Button
        className={button({ size: 'sm' })}
        onClick={() => {
          setOpen(!open);
        }}
      >
        {open ? 'Cerrar' : 'Abrir'} desde afuera
      </Button>
      <Collapsible label="Detalles" open={open} onOpenChange={setOpen} panelClassName="pt-2">
        <p className="text-muted m-0 text-[15px]">Grabada el 4 dic 2026 a las 09:58.</p>
      </Collapsible>
    </div>
  );
};
