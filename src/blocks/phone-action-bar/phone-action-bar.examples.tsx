import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { button } from '../../components/recipes';
import type { ComponentDocs } from '../../docs/component-docs';
import { PhoneActionBar } from './phone-action-bar';

export const docs: ComponentDocs = {
  title: 'PhoneActionBar',
  category: 'Shell',
  description:
    "A page's main action fixed at the foot of a phone's screen, over white that fades in above it and the room the home indicator needs. It keeps its own height of room at the end of the page. Hidden on a computer: narrow the window to see it.",
  examples: [
    {
      title: 'One action',
      render: () => (
        <PhoneActionBar>
          <Button className={`${button({ tone: 'ink', size: 'lg', wide: true })} shadow-float`}>
            <Icon name="mic" />
            Empezar consulta
          </Button>
        </PhoneActionBar>
      ),
    },
  ],
};
