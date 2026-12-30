import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import type { ReactNode } from 'react';

import { DICTATION_ENGLISH, DICTATION_SPANISH } from '../../audio/use-dictation';
import { APPROVAL_ENGLISH, APPROVAL_SPANISH } from '../approval-card/approval-card';
import { describeApprovals } from '../approval-card/describe-approvals';
import { ChatProvider } from '../chat-context';
import { CHAT_ENGLISH, CHAT_SPANISH } from '../labels';
import { AssistantContext } from './assistant-context';
import type { AssistantSettings } from './assistant-context';

const WORDS = {
  es: { chat: CHAT_SPANISH, approval: APPROVAL_SPANISH, dictation: DICTATION_SPANISH },
  en: { chat: CHAT_ENGLISH, approval: APPROVAL_ENGLISH, dictation: DICTATION_ENGLISH },
};

/**
 * A product's assistant around its chats: which one it is, who is signed in, and what every chat of the product shares.
 *
 * @example
 * <AssistantProvider assistant={arbi} person={`${organizationId}:${userId}`} face={ArbiFace} renderLink={routerLink}>
 *   <AssistantPage conversationId={id} onOpen={open} onNew={leave} hrefOf={(each) => `/arbi/${each}`} />
 * </AssistantProvider>
 */
export function AssistantProvider({
  assistant,
  person,
  language = 'es',
  describe = describeApprovals,
  documents,
  kindOf,
  linksOf,
  shortcuts,
  mentions,
  mentionHref,
  reminderLinks,
  labels,
  children,
  ...chat
}: AssistantSettings & { children: ReactNode }) {
  const words = WORDS[language];
  const voice = useQuery(assistant.voice());
  const shared = useMemo(
    () => ({
      assistant,
      person,
      describe,
      documents,
      kindOf,
      linksOf,
      shortcuts,
      mentions,
      mentionHref,
      reminderLinks,
      words,
    }),
    [
      assistant,
      person,
      describe,
      documents,
      kindOf,
      linksOf,
      shortcuts,
      mentions,
      mentionHref,
      reminderLinks,
      words,
    ]
  );
  const said = useMemo(() => ({ ...words.chat, ...labels }), [words, labels]);
  return (
    <AssistantContext value={shared}>
      <ChatProvider labels={said} speech={voice.data ? assistant.speech : undefined} {...chat}>
        {children}
      </ChatProvider>
    </AssistantContext>
  );
}
