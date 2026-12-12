import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { Checkbox, CheckboxGroup } from './checkbox';

export const docs: ComponentDocs = {
  title: 'Checkbox',
  category: 'Forms',
  description:
    'A yes or no sent with a form or chosen among several, on ui-sdk. The words beside it are its label. For a setting that applies at once use `Switch`; inside a TanStack form, `CheckboxField`.',
  accessibility:
    'A checkbox named by its label; Space toggles it. While `indeterminate` it shows a minus and is announced as mixed.',
  examples: [
    {
      title: 'With its words',
      render: () => <SingleExample />,
    },
    {
      title: 'Several, one value',
      description: 'The parent checks or unchecks all, and shows a minus while only some are checked.',
      render: () => <GroupExample />,
    },
    {
      title: 'Alone, in a row',
      render: () => <Checkbox aria-label="Elegir a Marta Gómez" defaultChecked />,
    },
  ],
};

const SingleExample = () => {
  const [invite, setInvite] = useState(true);
  return (
    <Checkbox
      checked={invite}
      onCheckedChange={(next) => {
        setInvite(next === true);
      }}
    >
      Invitar por correo
    </Checkbox>
  );
};

const GroupExample = () => {
  const [chosen, setChosen] = useState<string[]>(['note']);
  return (
    <CheckboxGroup value={chosen} onValueChange={setChosen} allValues={['note', 'transcript', 'audio']}>
      <Checkbox parent>Todo</Checkbox>
      <Checkbox value="note">La nota</Checkbox>
      <Checkbox value="transcript">La transcripción</Checkbox>
      <Checkbox value="audio">El audio</Checkbox>
    </CheckboxGroup>
  );
};
