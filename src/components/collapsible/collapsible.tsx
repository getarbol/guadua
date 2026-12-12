import {
  Collapsible as CollapsiblePart,
  CollapsiblePanel as CollapsiblePanelPart,
  CollapsibleTrigger as CollapsibleTriggerPart,
  createCollapsibleController,
} from '@ui-sdk/react/collapsible';
import type { ComponentProps, ReactNode } from 'react';

import { Icon } from '../icon/icon';
import { styledPart } from '../parts';
import { collapsiblePanel, disclosureChevron, disclosureTrigger } from '../recipes';

/** The collapsible's root, ui-sdk's own: `open`, `onOpenChange`, `disabled` and `controller` live here. */
export const CollapsibleRoot = CollapsiblePart;

/** The words that open it: quiet ink that darkens under the pointer. Put {@link DisclosureChevron} inside to turn. */
export const CollapsibleTrigger = styledPart(CollapsibleTriggerPart, disclosureTrigger);

/** What it hides, opening to its own height in 250 ms. `hiddenUntilFound` lets find in page open it. */
export const CollapsiblePanel = styledPart(CollapsiblePanelPart, collapsiblePanel);

export { createCollapsibleController };
export type { CollapsibleController } from '@ui-sdk/react/collapsible';

/** The chevron of a disclosure: right while folded, down once open. Inside a trigger drawn with Guadua's recipe. */
export function DisclosureChevron() {
  return <Icon name="chevron-right" className={disclosureChevron} />;
}

/**
 * What a person opens only when they need it: settings behind «Más opciones», the details of an answer. The trigger is
 * its words with a chevron that turns; the panel opens to the height of what it holds and stays findable with the
 * browser's find in page while folded. `open` and `onOpenChange` open it from outside, as on any ui-sdk collapsible.
 *
 * @example
 * <Collapsible label="Cómo darle permiso al micrófono">…</Collapsible>
 */
export function Collapsible({
  label,
  children,
  chevron = true,
  triggerClassName,
  panelClassName,
  hiddenUntilFound = true,
  ...root
}: Omit<ComponentProps<typeof CollapsiblePart>, 'children'> & {
  /** The trigger's words. */
  label: ReactNode;
  children: ReactNode;
  /** Shows the chevron after the words. */
  chevron?: boolean;
  triggerClassName?: string;
  /** The panel's own classes: its room (`pt-2`), never its motion. */
  panelClassName?: string;
  hiddenUntilFound?: boolean;
}) {
  return (
    <CollapsibleRoot {...root}>
      <CollapsibleTrigger className={triggerClassName}>
        {label}
        {chevron && <DisclosureChevron />}
      </CollapsibleTrigger>
      <CollapsiblePanel hiddenUntilFound={hiddenUntilFound}>
        <div className={panelClassName}>{children}</div>
      </CollapsiblePanel>
    </CollapsibleRoot>
  );
}
