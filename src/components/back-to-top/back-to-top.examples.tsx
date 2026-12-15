import { useRef } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { BackToTop } from './back-to-top';

function LongPage() {
  const start = useRef<HTMLDivElement>(null);
  return (
    <div ref={start}>
      <ul className="divide-hairline divide-y">
        {Array.from({ length: 80 }, (_, index) => (
          <li key={index} className="py-2 text-[14px]">
            Registro {index + 1}
          </li>
        ))}
      </ul>
      <BackToTop target={start} />
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'BackToTop',
  category: 'Data',
  description:
    "The way back to the start of a long list, as in a document: a round ink button at the lower right that shows once the page has scrolled a screen and a half and takes it back to the list's start. Opt-in; `Table` turns it on with `backToTop`.",
  accessibility:
    "A real button named by `label` («Volver arriba» by default), out of the tab order while hidden. Pressed, the focus moves to the list's start so the keyboard starts where the eye does; with reduced motion the page jumps instead of gliding.",
  examples: [{ title: 'A long page', render: () => <LongPage /> }],
};
