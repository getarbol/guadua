import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Icon } from '../icon/icon';
import { Toggle } from './toggle';

export const docs: ComponentDocs = {
  title: 'Toggle',
  category: 'Forms',
  description: 'A chip that stays pressed: one switch of a view, with a word, beside a list’s filters.',
  examples: [
    {
      title: 'Only mine',
      render: () => <MineExample />,
    },
  ],
};

const MineExample = () => {
  const [mine, setMine] = useState(false);
  return (
    <Toggle pressed={mine} onPressedChange={setMine}>
      <Icon name="user" />
      Mis pacientes
    </Toggle>
  );
};
