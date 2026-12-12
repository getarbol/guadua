import type { ComponentDocs } from '../../docs/component-docs';
import { ProblemState } from './problem-state';

export const docs: ComponentDocs = {
  title: 'ProblemState',
  category: 'Feedback',
  description:
    'Why a page or a list could not be shown, in words that fit the kind (not found, no access, offline, session ended, a failure), with the one step that helps. `problemKindOf` reads the kind from what was thrown or answered.',
  accessibility:
    'Its words fit the kind, never a status code. The one step it offers is a link or a button in the Tab order, and the reference is plain text a person can select and copy.',
  examples: [
    {
      title: 'A record that does not exist',
      render: () => (
        <ProblemState
          kind="notFound"
          title="No encontramos a este paciente"
          back={{ href: '#', label: 'Volver a pacientes' }}
        />
      ),
    },
    {
      title: 'No access',
      render: () => <ProblemState kind="forbidden" back={{ href: '#', label: 'Volver al inicio' }} />,
    },
    {
      title: 'Offline',
      render: () => <ProblemState kind="offline" onRetry={() => undefined} />,
    },
    {
      title: 'The session ended',
      render: () => <ProblemState kind="session" onSignIn={() => undefined} />,
    },
    {
      title: 'A failure, with its reference',
      render: () => <ProblemState kind="server" onRetry={() => undefined} reference="req_01JF8Z2K7Q" />,
    },
    {
      title: 'The whole page',
      description: "`full`: in the page's gutter, for a record that could not be opened.",
      render: () => <ProblemState full kind="notFound" back={{ href: '#', label: 'Volver a consultas' }} />,
    },
  ],
};
