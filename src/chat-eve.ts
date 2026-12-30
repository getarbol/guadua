/**
 * @arbol-ai/guadua/chat/eve: a conversation with an eve agent in the chat's terms. `useEveChat` streams one
 * conversation into what `ChatThread` draws; `eveTurnOf` reads an answer's calls into steps, sources and a chart;
 * `createChatResources` reaches what the agent's server keeps beside its sessions (conversations, branches, reminders,
 * documents), with presets for Amate (`amatePaths`, any channel through `evePaths`) and Arbi (`arbiPaths`). Its own entry because it needs the `eve`
 * peer, which a product that draws a chat from its own data never loads.
 */
export { useEveChat } from './chat/eve/use-eve-chat';
export type {
  AnsweredApproval,
  ChatQuestionDraft,
  ChatSentDocument,
  EveChat,
  EveChatOptions,
  EveClientContext,
  EveHeaders,
} from './chat/eve/use-eve-chat';

export { FAILED_STATES, LIVE_STATES, WEB_TOOLS, eveStepKind, eveTurnOf } from './chat/eve/turn';
export type { EvePresentation, EveTurnOptions } from './chat/eve/turn';

export { RETRY_MARK, withVersions } from './chat/eve/versions';

export {
  CHAT_ERRORS_SPANISH,
  ChatRequestError,
  arbiPaths,
  chatErrorText,
  createChatResources,
  amatePaths,
  evePaths,
  foliumPaths,
} from './chat/eve/resources';
export type {
  ChatBranches,
  ChatBulk,
  ChatConsent,
  ChatDueReminder,
  ChatErrorCode,
  ChatHeaders,
  ChatPaths,
  ChatPlacement,
  ChatResourceOptions,
  ChatResources,
} from './chat/eve/resources';
