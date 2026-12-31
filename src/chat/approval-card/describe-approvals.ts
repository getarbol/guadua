import type { PendingApproval } from './approval-card';
import { fieldsOf } from './describe';
import type { DescribeOptions } from './describe';

/** A change the assistant waits on, as it arrives: which call, and what it would send. */
export interface ApprovalRequest {
  id: string;
  /** The call's name, such as `folium__updatePatient`. */
  name: string;
  input: unknown;
  /** The question the assistant's server asks for it, when it words its own: what changes, in the person's language. */
  prompt?: string | undefined;
}

/** How a product names its changes. */
export interface DescribeApprovalsOptions extends DescribeOptions {
  /** What each call is called, by its name without the connection's prefix: `{ updatePatient: 'Actualizar…' }`. */
  actions?: Readonly<Record<string, string>>;
  /** What a call the product does not name is called. Default «Cambio». */
  generic?: string;
  /** The connection's prefix taken off a name before it is looked up, such as `folium__`. */
  prefix?: string | RegExp;
  /** Draws what a call would change, as a diff, beside its fields. */
  preview?: ((request: ApprovalRequest) => PendingApproval['diff']) | undefined;
}

/**
 * The changes an assistant waits on, as `ApprovalDock` shows them: each call's name as the person reads it and its
 * fields in words. The product names its own calls and fields; a call it does not name reads as `generic`.
 *
 * @example
 * <ChatThread approvals={describeApprovals(chat.approvals, { actions: ACTIONS, names: FIELDS, prefix: 'folium__' })} />
 */
export function describeApprovals(
  requests: readonly ApprovalRequest[],
  options: DescribeApprovalsOptions = {}
): PendingApproval[] {
  const { actions = {}, generic = 'Cambio', prefix, preview, ...describe } = options;
  return requests.map((request) => {
    const operation = prefix ? request.name.replace(prefix, '') : request.name;
    const approval: PendingApproval = {
      id: request.id,
      title: actions[operation] ?? generic,
      fields: fieldsOf(request.input, describe),
    };
    if (preview) {
      approval.diff = preview(request);
    }
    return approval;
  });
}
