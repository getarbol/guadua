import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { iconButton } from '../recipes';
import { Hint, Tip, TipGroupBubble, useTipGroup } from './tip';

export const docs: ComponentDocs = {
  title: 'Tip',
  category: 'Overlays',
  description:
    'One tip for every screen: ink, white 14 px on one line. `Tip` names what an icon does, `Hint` explains a word in a sentence, and neighbours share one tip that slides between them. It is help, never the only place something lives.',
  accessibility:
    "Shown on hover and on keyboard focus, after a short delay. A tip only repeats what a control's name already says: an icon-only button keeps its own `aria-label`.",
  examples: [
    {
      title: 'Naming an icon',
      render: () => (
        <div className="flex gap-2">
          <Tip label="Copiar" side="top">
            <Button className={iconButton} aria-label="Copiar">
              <Icon name="copy" size={18} />
            </Button>
          </Tip>
          <Tip label="Descargar" side="top">
            <Button className={iconButton} aria-label="Descargar">
              <Icon name="download" size={18} />
            </Button>
          </Tip>
        </div>
      ),
    },
    {
      title: 'Explaining a word',
      render: () => (
        <span className="text-ink inline-flex items-center gap-1 text-[15px]">
          Copago
          <Hint label="Qué es el copago">
            Lo que el paciente paga en cada consulta, según su afiliación y su nivel.
          </Hint>
        </span>
      ),
    },
    {
      title: 'Neighbours share one tip',
      render: () => <NeighboursShareOneTipExample />,
    },
  ],
};

const NeighboursShareOneTipExample = () => {
  const group = useTipGroup();
  return (
    <div className="flex gap-1">
      {(['bold', 'italic', 'list', 'list-ordered'] as const).map((name) => (
        <Tip key={name} label={name} group={group}>
          <Button className={iconButton} aria-label={name}>
            <Icon name={name} size={16} />
          </Button>
        </Tip>
      ))}
      <TipGroupBubble group={group} side="top" />
    </div>
  );
};
