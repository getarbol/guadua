import { createContext, useContext } from 'react';

import type { DictationLabels } from '../../audio/use-dictation';
import type { ApprovalLabels, PendingApproval } from '../approval-card/approval-card';
import type { ApprovalRequest } from '../approval-card/describe-approvals';
import type { ChatSettings } from '../chat-context';
import type { ChatAttachOptions, ChatMentionOptions } from '../composer/chat-composer';
import type { ChatDueReminder } from '../eve/resources';
import type { EveTurnOptions } from '../eve/turn';
import type { ChatSentDocument } from '../eve/use-eve-chat';
import type { ChatFile, ChatLink, ChatShortcut } from '../types';
import type { Assistant } from './assistant';

/** The documents a question carries: the product keeps them, and its assistant reads them from there. */
export interface AssistantDocuments {
  /** How the field keeps one. */
  attach: ChatAttachOptions<ChatSentDocument> | undefined;
  /** The address the assistant reads one from. */
  urlOf: (document: ChatSentDocument) => string;
  /** A document's id in the address a message carries, or undefined when it is not the product's. */
  idOf: (url: string | undefined) => string | undefined;
  /** Its bytes, to open it over the conversation. */
  read?: ((file: ChatFile) => Promise<Blob>) | undefined;
  /** A PDF's pages (`drawPages`). */
  pages?: ((data: Blob) => Promise<Blob[]>) | undefined;
}

/** What every chat of a product shares, beside its words, its face and its router (`ChatSettings`). */
export interface AssistantSettings extends ChatSettings, Pick<EveTurnOptions, 'kindOf' | 'linksOf'> {
  assistant: Assistant;
  /** Who is signed in and where, such as `organization:user`: a history is theirs alone. */
  person: string;
  /** The language of Guadua's words. Default Spanish; `labels` changes any of them. */
  language?: 'es' | 'en' | undefined;
  /** Tells the changes it asks to make in the product's words. Default `describeApprovals`. */
  describe?: ((requests: readonly ApprovalRequest[]) => PendingApproval[]) | undefined;
  /** The documents a question carries. Without them, the field takes words alone. */
  documents?: AssistantDocuments | undefined;
  /** The person's «/» shortcuts. */
  shortcuts?: readonly ChatShortcut[] | undefined;
  /** `@` mentions of the product's records, and where one opens. */
  mentions?: ChatMentionOptions | undefined;
  mentionHref?: ((mention: { id: string; kind: string; label: string }) => string | undefined) | undefined;
  /** Where each reminder due leads; with it, they show above the history. */
  reminderLinks?: ((reminder: ChatDueReminder) => readonly ChatLink[]) | undefined;
}

/** The settings as the blocks read them: the changes always told, and the words that are not the chat's own. */
type Shared = Omit<AssistantSettings, keyof ChatSettings | 'language'> & {
  describe: NonNullable<AssistantSettings['describe']>;
  words: { approval: ApprovalLabels; dictation: DictationLabels };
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
