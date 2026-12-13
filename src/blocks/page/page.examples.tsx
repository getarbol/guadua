import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { button, card } from '../../components/recipes';
import { PageHeading } from '../../components/shell/page-heading';
import type { ComponentDocs } from '../../docs/component-docs';
import { Page, pageBleed, pageGutter } from './page';

export const docs: ComponentDocs = {
  title: 'Page',
  category: 'Layout',
  description:
    "The frame every page sits in: the gutter (16 px on a phone, 32 px on a computer), the room under the phone's bar and at the foot, and the width of what it holds: `list`, `read`, `form` or `full`. `pageBleed` pulls a sticky bar out over the gutter to the screen's edges.",
  examples: [
    {
      title: 'A list',
      description: 'The whole width, its toolbar bleeding to the edges so rows pass under it.',
      render: () => (
        <Page width="list">
          <PageHeading
            title="Plantillas"
            count={12}
            action={
              <Button className={button({ tone: 'ink' })}>
                <Icon name="plus" />
                Nueva plantilla
              </Button>
            }
          />
          <div className={`${pageBleed} ${pageGutter} bg-paper flex h-[68px] items-center text-[14px]`}>
            Barra que llega a los bordes
          </div>
        </Page>
      ),
    },
    {
      title: 'A record read on its own',
      description: '`read`: 820 px from the left, under the title.',
      render: () => (
        <Page width="read">
          <PageHeading title="Ajustes" />
          <div className={`${card} p-6 text-[15px]`}>Tu perfil, tu organización y la extensión.</div>
        </Page>
      ),
    },
    {
      title: 'A form on its own page',
      description: '`form`: one column of 640 px.',
      render: () => (
        <Page width="form">
          <PageHeading title="Nueva plantilla" back={{ href: '#', label: 'Plantillas' }} />
          <div className={`${card} p-6 text-[15px]`}>Los campos de la plantilla.</div>
        </Page>
      ),
    },
  ],
};
