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
      description:
        '`neutral` for drafts, `active` for work in progress, `done` when signed, `pending` (amber) when someone must act, `critical` (coral) for allergies or blocks, `ink` for quiet emphasis.',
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
    {
      title: 'Beside a patient row',
      description: 'Keep the word short; put the explanation in the row or a Notice, not in the badge.',
      render: () => (
        <div className="border-hairline text-ink flex max-w-[420px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[15px]">
          <div>
            <div className="font-medium">Marta Lucía Gómez</div>
            <div className="text-muted text-[13px]">CC 52.314.889 · Control hipertensión</div>
          </div>
          <Badge tone="pending">Por firmar</Badge>
        </div>
      ),
    },
  ],
};
