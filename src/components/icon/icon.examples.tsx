import type { ComponentDocs } from '../../docs/component-docs';
import { Icon } from './icon';
import { ICONS } from './icons';
import type { IconName } from './icons';

const isIconName = (name: string): name is IconName => name in ICONS;

const NAMES = Object.keys(ICONS).filter(isIconName);

export const docs: ComponentDocs = {
  title: 'Icon',
  category: 'Foundations',
  description:
    'One drawing for every icon: a line of 1.6 on a square of 24, in the colour of the text around it. Beside words it takes their size and two pixels more; alone in a control it says one of six sizes.',
  examples: [
    {
      title: 'Beside words',
      description: 'The row says its text size; the icon follows it without being told.',
      render: () => (
        <div className="text-ink grid gap-3">
          <span className="inline-flex items-center gap-2 text-[13px]">
            <Icon name="calendar" />
            13 px: 4 dic 2025
          </span>
          <span className="inline-flex items-center gap-2 text-[15px]">
            <Icon name="calendar" />
            15 px: 4 dic 2025
          </span>
          <span className="inline-flex items-center gap-2 text-[18px]">
            <Icon name="calendar" />
            18 px: 4 dic 2025
          </span>
        </div>
      ),
    },
    {
      title: 'Alone, at its six sizes',
      description:
        '12 for a mark in a shape of 16 to 20 px, 14 for a control of 24 to 28, 16 for 32, 18 for 36 to 40, 20 for 44 to 48, 22 where the icon is the picture.',
      render: () => (
        <div className="text-ink flex items-end gap-5">
          <Icon name="stethoscope" size={12} label="12" />
          <Icon name="stethoscope" size={14} label="14" />
          <Icon name="stethoscope" size={16} label="16" />
          <Icon name="stethoscope" size={18} label="18" />
          <Icon name="stethoscope" size={20} label="20" />
          <Icon name="stethoscope" size={22} label="22" />
        </div>
      ),
    },
    {
      title: 'Every icon',
      render: () => (
        <ul className="text-ink-2 grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-x-4 gap-y-3 text-[13px]">
          {NAMES.map((name) => (
            <li key={name} className="flex items-center gap-2">
              <Icon name={name} size={18} />
              <span className="text-muted truncate font-mono text-[12px]">{name}</span>
            </li>
          ))}
        </ul>
      ),
    },
  ],
};
