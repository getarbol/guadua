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
      title: 'A whole page that failed',
      description:
        "`full`: Arbol's mark weaves in and its last ring reaches for its end in coral without closing. Try again first, the way home, and signing out last.",
      render: () => (
        <ProblemState
          full
          kind="server"
          onRetry={() => undefined}
          back={{ href: '#', label: 'Ir al inicio' }}
          onSignOut={() => undefined}
          reference="WORKOS_UNAVAILABLE"
        />
      ),
    },
    {
      title: 'A whole page, offline',
      description: 'The last ring in coral dots that come and go until the connection is back.',
      render: () => <ProblemState full kind="offline" onRetry={() => undefined} />,
    },
    {
      title: 'A whole page, the session ended',
      description: 'The last ring open in grey, waiting for the person to sign in again.',
      render: () => <ProblemState full kind="session" onSignIn={() => undefined} />,
    },
    {
      title: 'A whole page, no access',
      description: 'Every ring closed, the last as a hairline: it is there, out of reach.',
      render: () => (
        <ProblemState
          full
          kind="forbidden"
          back={{ href: '#', label: 'Ir al inicio' }}
          onSignOut={() => undefined}
        />
      ),
    },
    {
      title: 'A record that does not exist',
      description: 'Only the trace of the last ring.',
      render: () => <ProblemState full kind="notFound" back={{ href: '#', label: 'Volver a consultas' }} />,
    },
  ],
};
