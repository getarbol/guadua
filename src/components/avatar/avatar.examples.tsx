import type { ComponentDocs } from '../../docs/component-docs';
import { Avatar, PersonInitial } from './avatar';

export const docs: ComponentDocs = {
  title: 'Avatar',
  category: 'Layout',
  description:
    'A person’s photo, or their initials in a round tile, past any title such as «Dra.». Always beside the written name.',
  examples: [
    {
      title: 'Sizes and tones',
      render: () => (
        <div className="flex items-center gap-3">
          <Avatar name="Dra. Ana Gómez" size="sm" />
          <Avatar name="Dra. Ana Gómez" />
          <Avatar name="Dra. Ana Gómez" size="lg" />
          <PersonInitial name="Carlos Restrepo" tone="ink" />
        </div>
      ),
    },
  ],
};
