/**
 * MDX globals registry — components available inside MDX without `import`.
 * Wired via `<Content components={components} />` in `[...slug].astro`.
 * Add new components here as you build (or install) them.
 */

import ExampleFrame from './components/examples/ExampleFrame.astro';
import { Aside } from './components/ui/aside';
import { Card } from './components/ui/card';
import { CardGrid } from './components/ui/card-grid';
import { CodeGroup } from './components/ui/code-group';
import { CopyPrompt } from './components/ui/copy-prompt';
import { LinkCard } from './components/ui/link-card';
import { PackageManagers } from './components/ui/package-managers';
import { Step, Steps } from './components/ui/steps';
import { Switch } from './components/ui/switch';
import { Tabs, TabItem } from './components/ui/tabs';

export const components = {
  Aside,
  Card,
  CardGrid,
  CodeGroup,
  CopyPrompt,
  ExampleFrame,
  LinkCard,
  PackageManagers,
  Step,
  Steps,
  Switch,
  TabItem,
  Tabs,
};
