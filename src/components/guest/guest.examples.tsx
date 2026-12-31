import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { button } from '../recipes';
import { Guest, Host } from './guest';

export const docs: ComponentDocs = {
  title: 'Guest',
  category: 'Shell',
  description:
    'A piece of Guadua inside a product drawn with another library, such as the assistant’s chat. Import `@arbol-ai/guadua/guest.css` beside it: the whole look, already built, with every rule kept to what is inside. The examples of this documentation are guests of it.',
  examples: [
    {
      title: 'A piece of Guadua in another page',
      render: () => (
        <Guest>
          <div className="shadow-hairline grid justify-items-start gap-3 rounded-2xl bg-white p-5">
            <h3 className="title-serif text-[28px] leading-tight">Hola, Ana</h3>
            <p className="text-muted text-[15px]">Tienes 3 consultas pendientes de hoy.</p>
            <Button className={button({ tone: 'ink' })}>Ver las consultas</Button>
          </div>
        </Guest>
      ),
    },
    {
      title: 'What the page puts inside, with the page’s own look',
      render: () => (
        <Guest>
          <div className="shadow-hairline flex items-center gap-3 rounded-2xl bg-white p-5">
            <Host>
              <a href="/components/">Todos los componentes</a>
            </Host>
            <p className="text-muted text-[15px]">El enlace es de esta página; el texto, de Guadua.</p>
          </div>
        </Guest>
      ),
    },
    {
      title: 'In dark, as the page around it',
      render: () => (
        <Guest dark>
          <div className="shadow-hairline rounded-2xl bg-white p-5">
            <p className="text-ink text-[15px]">Los colores siguen a la página.</p>
          </div>
        </Guest>
      ),
    },
  ],
};
