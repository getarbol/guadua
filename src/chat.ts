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
  APPROVAL_SPANISH,
  ApprovalAnswered,
  ApprovalCard,
  ApprovalDock,
} from './chat/approval-card/approval-card';
export type { ApprovalLabels, PendingApproval } from './chat/approval-card/approval-card';
export { HIDDEN_KEYS, fieldsOf, labelOf, nameOf, valuesOf } from './chat/approval-card/describe';
export type { ApprovalField, DescribeOptions } from './chat/approval-card/describe';

export { DOCUMENT_TYPES, useAttachments } from './chat/attachments/use-attachments';
export type { Attachment, AttachmentRefusals, KeptDocument } from './chat/attachments/use-attachments';
export { AttachmentCards, DocumentThumb } from './chat/attachments/attachment-cards';
export type { DocumentThumbLabels } from './chat/attachments/attachment-cards';

export { LiveCaptions } from './chat/live-captions/live-captions';
export type { LiveCaptionsLabels } from './chat/live-captions/live-captions';
