import type { ComponentDocs } from '../../docs/component-docs';
import { AgoTime } from './ago-time';

const MINUTE = 60_000;

export const docs: ComponentDocs = {
  title: 'AgoTime',
  category: 'Data',
  description:
    'How long ago something happened, kept current on one shared clock, with the exact moment in its tip. For a message, a change or a sync; a record’s date is a short date.',
  examples: [
    {
      title: 'A few moments',
      render: () => (
        <ul className="text-ink-2 grid gap-1 text-[14px]">
          <li>
            <AgoTime at={Date.now() - 10_000} />
          </li>
          <li>
            <AgoTime at={Date.now() - 5 * MINUTE} />
          </li>
          <li>
            <AgoTime at={Date.now() - 3 * 60 * MINUTE} label={(time) => `Enviado: ${time}`} />
          </li>
          <li>
            <AgoTime at={Date.now() - 20 * 24 * 60 * MINUTE} />
          </li>
        </ul>
      ),
    },
    {
      title: 'In English',
      render: () => (
        <AgoTime at={Date.now() - 5 * MINUTE} locale="en-US" className="text-muted text-[14px]" />
      ),
    },
  ],
};
