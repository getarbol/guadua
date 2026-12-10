import type { ComponentDocs } from '../../docs/component-docs';
import { DocumentId } from './document-id';

export const docs: ComponentDocs = {
  title: 'DocumentId',
  category: 'Data',
  description:
    "A document as people read it: its type small and muted, its number in groups of three in the text's own face. Never monospace: that is for codes a person copies sign by sign.",
  examples: [
    {
      title: 'Documents',
      render: () => (
        <div className="grid gap-2">
          <DocumentId type="CC" number="12345678" />
          <DocumentId type="TI" number="1034567890" />
          <DocumentId type="CE" number="456789" />
          <DocumentId type="PA" number="AB1234567" />
        </div>
      ),
    },
  ],
};
