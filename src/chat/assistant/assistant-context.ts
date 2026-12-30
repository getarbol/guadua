import { createContext, useContext } from 'react';

import type { DictationLabels } from '../../audio/use-dictation';
import type { ApprovalLabels, PendingApproval } from '../approval-card/approval-card';
import type { ApprovalRequest } from '../approval-card/describe-approvals';
import type { ChatSettings } from '../chat-context';
import type { ChatAttachOptions, ChatMentionOptions } from '../composer/chat-composer';
import type { ChatDueReminder } from '../eve/resources';
import type { EveTurnOptions } from '../eve/turn';
import type { ChatLink, ChatShortcut } from '../types';
import type { Assistant } from './assistant';

/** What every chat of a product shares, beside its words, its face and its router (`ChatSettings`). */
export interface AssistantSettings extends ChatSettings, Pick<EveTurnOptions, 'kindOf' | 'linksOf'> {
  assistant: Assistant;
  /** Who is signed in and where, such as `organization:user`: a history is theirs alone. */
  person: string;
  /** The organization's name, said on every change it asks to make in Arbol: a person can work in several. */
  organization?: string | undefined;
  /** The language of Guadua's words. Default Spanish; `labels` changes any of them. */
  language?: 'es' | 'en' | undefined;
  /**
   * Tells the changes it asks to make in the product, in the product's words. Default `describeApprovals`. Its own
   * (a reminder, a template of the person, what it keeps of the organization) are told in Guadua's.
   */
  describe?: ((requests: readonly ApprovalRequest[]) => PendingApproval[]) | undefined;
  /** Whether the field takes documents here. Default true, when the assistant declares where they are kept. */
  attach?: boolean | undefined;
  /** The person's «/» shortcuts. */
  shortcuts?: readonly ChatShortcut[] | undefined;
  /** `@` mentions of the product's records, and where one opens. */
  mentions?: ChatMentionOptions | undefined;
  mentionHref?: ((mention: { id: string; kind: string; label: string }) => string | undefined) | undefined;
  /** Where a reminder due leads. Default the page it names, as `linksOf` says it, and the chat it was asked in. */
  reminderLinks?: ((reminder: ChatDueReminder) => readonly ChatLink[]) | undefined;
}

/** The settings as the blocks read them: the changes always told, and the words that are not the chat's own. */
type Shared = Omit<AssistantSettings, keyof ChatSettings | 'language'> & {
  describe: NonNullable<AssistantSettings['describe']>;
  words: {
    approval: ApprovalLabels;
    attach: Pick<ChatAttachOptions, 'labels' | 'thumbLabels'>;
    dictation: DictationLabels;
  };
};

export const AssistantContext = createContext<Shared | null>(null);

/** The product's assistant and what its chats share, for the blocks inside `AssistantProvider`. */
export function useAssistant(): Shared {
  const shared = useContext(AssistantContext);
  if (!shared) {
    throw new Error('An assistant’s chat goes inside <AssistantProvider>.');
  }
  return shared;
}
