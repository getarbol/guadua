import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { SAMPLE_REMINDERS } from '../sample-conversation';
import { ChatReminders } from './chat-reminders';

function Due() {
  const [reminders, setReminders] = useState(SAMPLE_REMINDERS);
  return (
    <div className="w-[300px]">
      <ChatReminders
        reminders={reminders}
        onDismiss={(id) => {
          setReminders((current) => current.filter((item) => item.id !== id));
        }}
      />
    </div>
  );
}

export const docs: ComponentDocs = {
  title: 'ChatReminders',
  category: 'Chat',
  description:
    'The reminders the person asked the assistant for that came due, above the history, each one dismissed with «listo».',
  examples: [{ title: 'Due', render: () => <Due /> }],
};
