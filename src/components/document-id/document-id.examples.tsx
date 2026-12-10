import type { ComponentDocs } from '../../docs/component-docs';
import { DocumentId, formatDocumentNumber } from './document-id';

export const docs: ComponentDocs = {
  title: 'DocumentId',
  category: 'Data',
  description:
    'A Colombian identity document: type in mono, number grouped for reading. `formatDocumentNumber` is the same grouping without the mark.',
  examples: [
    {
      title: 'Documents',
      description: 'CC, TI, CE and PA as they appear on a patient header.',
      render: () => (
        <div className="grid gap-2">
          <DocumentId type="CC" number="12345678" />
          <DocumentId type="TI" number="1034567890" />
          <DocumentId type="CE" number="456789" />
          <DocumentId type="PA" number="AB1234567" />
        </div>
      ),
    },
    {
      title: 'Number only',
      description: 'When the type already sits in a field label, format the digits alone.',
      render: () => (
        <p className="text-ink text-[15px]">
          Documento: <span className="figures">{formatDocumentNumber('52314889')}</span>
        </p>
      ),
    },
  ],
};
