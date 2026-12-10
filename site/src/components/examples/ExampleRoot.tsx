/**
 * What every live example renders inside: Guadua's stylesheet, scoped to `.ui-scope` so the library and the site's
 * own theme never restyle each other. Guadua draws in light, on white paper, whatever the site's mode: its examples
 * show it as a product shows it. The popups an example opens (ui-sdk's) stay where they are rendered, in the
 * browser's top layer, so they stay inside the scope too.
 *
 * Examples render on the server, so a page's HTML holds them before any JavaScript runs. A component that reads the
 * browser while rendering turns, through the Suspense boundary, into a client render of that example alone instead of
 * failing the page.
 */
import './examples.css';

import { Suspense } from 'react';
import type { ReactNode } from 'react';

/** The example as a component of its own, so hooks an example's `render` calls stay its own. */
const Rendered = ({ render }: { render: () => ReactNode }) => render();

/** Renders one example's `render()` in Guadua's styles. */
export const ExampleRoot = ({ render }: { render: (() => ReactNode) | undefined }) => (
  <div className="ui-scope ui-example-root" lang="es-CO">
    <Suspense fallback={<div className="ui-example-pending" />}>
      {render === undefined ? null : <Rendered render={render} />}
    </Suspense>
  </div>
);
