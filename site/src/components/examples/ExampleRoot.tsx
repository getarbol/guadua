/**
 * What every live example renders inside: a guest of the site (`Guest`), as a product drawn with another library shows a
 * piece of Guadua. The build keeps the library's stylesheet to it (astro.config.ts), so the library and the site's own
 * theme never restyle each other. Guadua draws in light, on white paper, whatever the site's mode: its examples
 * show it as a product shows it. The popups an example opens (ui-sdk's) stay where they are rendered, in the
 * browser's top layer, so they stay inside the guest too.
 *
 * Examples render on the server, so a page's HTML holds them before any JavaScript runs. A component that reads the
 * browser while rendering turns, through the Suspense boundary, into a client render of that example alone instead of
 * failing the page.
 */
import '../../../../src/guest.css';
import { Suspense } from 'react';
import type { ReactNode } from 'react';

import { Guest } from '../../../../src/components/guest/guest';

/** The example as a component of its own, so hooks an example's `render` calls stay its own. */
const Rendered = ({ render }: { render: () => ReactNode }) => render();

/** Renders one example's `render()` in Guadua's styles. */
export const ExampleRoot = ({ render }: { render: (() => ReactNode) | undefined }) => (
  <div className="ui-example-root" lang="es-CO">
    <Guest>
      <Suspense fallback={<div className="ui-example-pending" />}>
        {render === undefined ? null : <Rendered render={render} />}
      </Suspense>
    </Guest>
  </div>
);
