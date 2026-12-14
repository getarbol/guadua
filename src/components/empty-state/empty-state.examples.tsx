import type { ComponentDocs } from '../../docs/component-docs';
import { Button } from '../button/button';
import { button } from '../recipes';
import { EmptyState } from './empty-state';

export const docs: ComponentDocs = {
  title: 'EmptyState',
  category: 'Feedback',
  description:
    'An empty or failed list explains its scope and offers the next step. Its icon floats slowly, so the page reads as waiting for you rather than broken.',
  examples: [
    {
      title: 'Empty',
      render: () => (
        <EmptyState
          icon="users"
          title="Aún no hay pacientes"
          actions={<Button className={button({ tone: 'ink' })}>Nuevo paciente</Button>}
        >
          Los pacientes que registres aparecen aquí, del más reciente al más antiguo.
        </EmptyState>
      ),
    },
    {
      title: 'Error',
      render: () => (
        <EmptyState
          tone="error"
          icon="circle-alert"
          title="No se pudo cargar la lista"
          actions={<Button className={button()}>Intentar de nuevo</Button>}
        >
          Revisa tu conexión e inténtalo otra vez.
        </EmptyState>
      ),
    },
    {
      title: 'A whole page',
      render: () => (
        <EmptyState
          page
          tone="error"
          icon="circle-alert"
          title="No se pudo leer"
          actions={<Button className={button()}>Intentar de nuevo</Button>}
        />
      ),
    },
    {
      title: 'Compact',
      render: () => <EmptyState compact icon="search" title="Nada coincide con «Gómez»" />,
    },
    {
      title: 'Plain',
      description: 'A tab or a panel with nothing in it yet: centred, on no ground, with its one action.',
      render: () => (
        <EmptyState
          plain
          title="Aún no hay medidas"
          actions={<Button className={button()}>Añadir medida</Button>}
        >
          Las medidas de cada consulta aparecen aquí.
        </EmptyState>
      ),
    },
  ],
};
