import type { ComponentDocs } from '../../docs/component-docs';
import { Badge } from './badge';

export const docs: ComponentDocs = {
  title: 'Badge',
  category: 'Feedback',
  description:
    'A state in a word, led by a dot. Colour never stands alone: amber says something waits, coral that it is critical, and the word says which.',
  examples: [
    {
      title: 'Tones',
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Borrador</Badge>
          <Badge tone="active">En curso</Badge>
          <Badge tone="done">Firmada</Badge>
          <Badge tone="pending">Por revisar</Badge>
          <Badge tone="critical">Alergia</Badge>
          <Badge tone="ink">Nuevo</Badge>
        </div>
      ),
    },
  ],
};
