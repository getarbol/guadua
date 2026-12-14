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
        "`full`: Arbol's tree draws itself and a coral leaf falls. Try again alone in ink; the way home and signing out as quiet words under it.",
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
      description: 'The coral leaf hangs on its branch, flickering until the connection is back.',
      render: () => <ProblemState full kind="offline" onRetry={() => undefined} />,
    },
    {
      title: 'A whole page, the session ended',
      description: 'The tree at rest, its leaves pale, waiting for the person to sign in again.',
      render: () => <ProblemState full kind="session" onSignIn={() => undefined} />,
    },
    {
      title: 'A whole page, no access',
      description: 'The tree pale and still: it is there, out of reach. The way back leads, in ink.',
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
      description: 'Only the dotted trace of the tree, no leaves.',
      render: () => <ProblemState full kind="notFound" back={{ href: '#', label: 'Volver a consultas' }} />,
    },
  ],
};
