import {
  Accordion as AccordionPart,
  AccordionHeader as AccordionHeaderPart,
  AccordionItem as AccordionItemPart,
  AccordionPanel as AccordionPanelPart,
  AccordionTrigger as AccordionTriggerPart,
  createAccordionController,
} from '@ui-sdk/react/accordion';
import type { ComponentProps, ReactNode } from 'react';

import { DisclosureChevron } from '../collapsible/collapsible';
import { styledPart } from '../parts';
import { accordionItem, accordionPanel, accordionRoot, accordionTrigger } from '../recipes';

/** The accordion's root: `value`, `onValueChange`, `multiple`, `collapsible` and `controller` live here. */
export const AccordionRoot = styledPart(AccordionPart, accordionRoot);

/** One item: a hairline under it, none under the last. */
export const AccordionItem = styledPart(AccordionItemPart, accordionItem);

/** The heading that holds the trigger, an `h3` unless `render` says otherwise. */
export const AccordionHeader = styledPart(AccordionHeaderPart, 'm-0');

/** The row that opens an item, as tall as a control; put {@link DisclosureChevron} inside to turn. */
export const AccordionTrigger = styledPart(AccordionTriggerPart, accordionTrigger);

/** What an item holds, opening to its own height in 250 ms. */
export const AccordionPanel = styledPart(AccordionPanelPart, accordionPanel);

export { createAccordionController };
export type { AccordionController } from '@ui-sdk/react/accordion';

/** One section of an {@link Accordion}. */
export interface AccordionSection {
  value: string;
  /** The row's words. */
  title: ReactNode;
  /** What shows quiet at the end of the row, before the chevron: a count, a state. */
  aside?: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

/**
 * Sections of a page or a panel that open one at a time (`multiple` for several): rows divided by hairlines, each
 * opening to the height of what it holds. `value` and `onValueChange` hold which are open, as on any ui-sdk accordion;
 * closed sections stay findable with the browser's find in page.
 *
 * @example
 * <Accordion sections={[{ value: 'diagnosis', title: 'Diagnóstico', content: … }]} />
 */
export function Accordion({
  sections,
  panelClassName = 'px-1 pb-4',
  hiddenUntilFound = true,
  ...root
}: Omit<ComponentProps<typeof AccordionPart<string>>, 'children'> & {
  sections: AccordionSection[];
  /** The room inside every open section. */
  panelClassName?: string;
}) {
  return (
    <AccordionRoot hiddenUntilFound={hiddenUntilFound} {...root}>
      {sections.map((section) => (
        <AccordionItem key={section.value} value={section.value} disabled={section.disabled}>
          <AccordionHeader>
            <AccordionTrigger>
              <span className="min-w-0 flex-1 truncate">{section.title}</span>
              {section.aside !== undefined && (
                <span className="text-muted shrink-0 text-[14px] font-normal">{section.aside}</span>
              )}
              <DisclosureChevron />
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <div className={panelClassName}>{section.content}</div>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </AccordionRoot>
  );
}
