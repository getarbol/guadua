import { useState } from 'react';

import type { ComponentDocs } from '../../docs/component-docs';
import { SAMPLE_MESSAGES } from '../sample-conversation';
import { ChatThread } from '../thread/chat-thread';
import { ChatButton, ChatDrawer } from './chat-drawer';

function Docked() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <p className="text-muted text-[14px]">
        The button sits at the bottom right of the screen; ⌘J opens it too.
      </p>
      <ChatButton open={open} onOpenChange={setOpen} />
      <ChatDrawer open={open} onOpenChange={setOpen}>
        <ChatThread place="narrow" messages={SAMPLE_MESSAGES} onAsk={() => undefined} />
      </ChatDrawer>
    </>
  );
}

export const docs: ComponentDocs = {
  title: 'ChatDrawer',
  category: 'Chat',
  description:
    'The assistant docked at the right of any screen, without a backdrop so the work beside it stays in reach, and the round button that opens it.',
  accessibility:
    '⌘J (Ctrl+J) opens and closes the chat from any page (`ChatButton`), which says whether it is open; Escape closes the drawer. The drawer is a region named for the assistant.',
  examples: [{ title: 'Docked', render: () => <Docked /> }],
};
