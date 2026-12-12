import type { ComponentDocs } from '../../docs/component-docs';
import { InlineInput } from '../inline-input/inline-input';
import { FieldLabel, FieldRoot } from './field';

export const docs: ComponentDocs = {
  title: 'FieldRoot',
  category: 'Forms',
  description:
    "ui-sdk's field in Guadua's field column: a label, a control of one's own and its message, tied together for a screen reader.",
  examples: [
    {
      title: 'A control of its own',
      render: () => (
        <FieldRoot name="code" className="max-w-[360px]">
          <FieldLabel className="text-muted text-[13px]">Código</FieldLabel>
          <InlineInput className="ui-input" placeholder="I10" />
        </FieldRoot>
      ),
    },
  ],
};
