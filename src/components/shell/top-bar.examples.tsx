import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { button } from '../recipes';
import { TopBar } from './top-bar';

export const docs: ComponentDocs = {
  title: 'TopBar',
  category: 'Shell',
  description:
    'The bar across a page that folds the menu away: the way back at the left, the page’s controls, and its actions at the right. As the page narrows, words give way to icons.',
  examples: [
    {
      title: 'A consultation',
      render: () => (
        <div className="border-hairline overflow-hidden rounded-[18px] border">
          <TopBar
            back={{ href: '#consultas', label: 'Consultas' }}
            start={<span className="text-muted text-[15px]">Medicina general</span>}
          >
            <Button className={button({ tone: 'ink', size: 'sm' })}>Terminar</Button>
          </TopBar>
        </div>
      ),
    },
  ],
};
