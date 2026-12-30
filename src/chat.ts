/**
 * @arbol-ai/guadua/chat: the pieces of a conversation with an assistant. `AnswerText` (a streamed Markdown answer with
 * its citations), the approval of a change the assistant asks to make, the documents a question carries, and live
 * captions. Its own entry because an answer brings `react-markdown` and `remark-gfm`, which a product without an
 * assistant never loads. Needs those two peers; the rest is Guadua's own.
 */
export {
  AnswerSources,
  AnswerText,
  Citation,
  SiteIcon,
  siteOf,
  useSmoothText,
} from './chat/answer-text/answer-text';
export type { AnswerSource, AnswerTextLabels } from './chat/answer-text/answer-text';

export {
  APPROVAL_ENGLISH,
  APPROVAL_SPANISH,
  ApprovalAnswered,
  ApprovalCard,
  ApprovalDock,
} from './chat/approval-card/approval-card';
export type { ApprovalLabels, PendingApproval } from './chat/approval-card/approval-card';
export { HIDDEN_KEYS, fieldsOf, labelOf, nameOf, valuesOf } from './chat/approval-card/describe';
export type { ApprovalField, DescribeOptions } from './chat/approval-card/describe';

export {
  DOCUMENT_TYPES,
  REFUSALS_ENGLISH,
  REFUSALS_SPANISH,
  useAttachments,
} from './chat/attachments/use-attachments';
export type { Attachment, AttachmentRefusals, KeptDocument } from './chat/attachments/use-attachments';
export {
  AttachmentCards,
  DocumentThumb,
  THUMB_ENGLISH,
  THUMB_SPANISH,
} from './chat/attachments/attachment-cards';
export type { DocumentThumbLabels } from './chat/attachments/attachment-cards';

export { LiveCaptions } from './chat/live-captions/live-captions';
export type { LiveCaptionsLabels } from './chat/live-captions/live-captions';

export { CHAT_ENGLISH, CHAT_SPANISH } from './chat/labels';
export type { ChatLabels } from './chat/labels';
export { ChatFace, ChatProvider, useChatSettings } from './chat/chat-context';
export type { AnswerLink, ChatSettings, ResolvedChatSettings } from './chat/chat-context';
export type {
  ChatApproval,
  ChatBranch,
  ChatChartBand,
  ChatChartData,
  ChatChartGroup,
  ChatChartPoint,
  ChatContext,
  ChatConversation,
  ChatDocument,
  ChatFile,
  ChatInteraction,
  ChatLink,
  ChatLive,
  ChatMention,
  ChatMessage,
  ChatNote,
  ChatPanelGroup,
  ChatReminder,
  ChatRole,
  ChatShortcut,
  ChatSource,
  ChatStatus,
  ChatStep,
  ChatStepKind,
  ChatSuggestion,
  ChatTurn,
  StepReading,
} from './chat/types';

export { ChatThread, ChatInteractions } from './chat/thread/chat-thread';
export type { ChatPlace, ChatWelcomeContent } from './chat/thread/chat-thread';
export { ChatQuestion, ClockTime, QUESTION_LIMIT } from './chat/question/chat-question';
export { ChatAnswer } from './chat/answer/chat-answer';
export { VersionSwitch } from './chat/answer/version-switch';
export { ChatComposer, NO, YES, shortcutsFor } from './chat/composer/chat-composer';
export type {
  ChatAttachOptions,
  ChatComposerHandle,
  ChatMentionOptions,
} from './chat/composer/chat-composer';
export { ChatWelcome } from './chat/welcome/chat-welcome';
export { ChatLiveBar } from './chat/live-bar/chat-live-bar';
export {
  ChatClock,
  ChatHistorySkeleton,
  ChatSkeleton,
  ChatWorking,
  ChatWorkingFace,
  WritingDots,
} from './chat/working/chat-working';
export { ChatFollowUps, ChatTurnDetails } from './chat/follow-ups/chat-follow-ups';
export { ChatChart, ChatCharts } from './chat/chart/chat-chart';
export { ChatDiagram } from './chat/diagram/chat-diagram';
export { ChatChartsReport, ChatReport } from './chat/report/chat-report';
export type { ChatDiagramLabels } from './chat/diagram/chat-diagram';
export {
  StepsPanel,
  chatPanelGroups,
  defaultStepReading,
  stepTitleOf,
  useStepTitle,
} from './chat/steps/steps-panel';
export type { ReadStep, ReadSteps } from './chat/steps/steps-panel';
export { ChatFileViewer } from './chat/file-viewer/chat-file-viewer';
export { describeApprovals } from './chat/approval-card/describe-approvals';
export type { ApprovalRequest, DescribeApprovalsOptions } from './chat/approval-card/describe-approvals';
export { ConversationList } from './chat/conversation-list/conversation-list';
export type { ConversationDeletion } from './chat/conversation-list/conversation-list';
export { ChatReminders } from './chat/reminders/chat-reminders';
export { DocumentsDialog } from './chat/documents/documents-dialog';
export { NotesDialog } from './chat/notes/notes-dialog';
export { ChatLayout, downloadTranscript, transcriptOf } from './chat/layout/chat-layout';
export { ALL_ANSWERS, ChatSideContext } from './chat/layout/chat-side';
export type { ChatSide } from './chat/layout/chat-side';
export { ChatButton, ChatDrawer, ChatPanel } from './chat/drawer/chat-drawer';
export {
  MENTION_SCHEME,
  draftPieces,
  mentionAt,
  mentionLink,
  mentionsIn,
  messagePieces,
  plainMentions,
  serializeMentions,
} from './chat/mentions/mentions';
export type { MentionPiece } from './chat/mentions/mentions';
