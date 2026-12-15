import type { ReactElement, ReactNode } from 'react';

import { Button } from '../../components/button/button';
import { EmptyState } from '../../components/empty-state/empty-state';
import { Icon } from '../../components/icon/icon';
import type { IconName } from '../../components/icon/icons';
import { button } from '../../components/recipes';
import { plainLink } from '../../components/shell/nav-link';
import type { RenderLink } from '../../components/shell/nav-link';
import type { PageBack } from '../../components/shell/page-heading';
import { pageGutter } from '../page/page';
import { ProblemMark } from './problem-mark';

/**
 * Why a page or a list could not be shown, which decides what the person reads and can do:
 * - `notFound`: it does not exist here, a 404 (go back);
 * - `forbidden`: the person's role does not open it, a 403 (go back, ask for access);
 * - `offline`: the device has no connection (try again once it is back);
 * - `session`: the sign-in ended or was refused, a 401 (sign in again);
 * - `server`: anything else, a 5xx or an unknown failure (try again).
 */
export type ProblemKind = 'notFound' | 'forbidden' | 'offline' | 'session' | 'server';

/** The OAuth and OpenID Connect error codes that mean the person has to sign in again. */
const SIGN_IN_REQUIRED: ReadonlySet<string> = new Set([
  'consent_required',
  'interaction_required',
  'invalid_grant',
  'login_required',
  'missing_refresh_token',
]);

/** How far into `cause` and `response` a failure's status and code are looked for. */
const MAX_DEPTH = 3;

function statusOf(error: unknown, depth: number): number | undefined {
  if (typeof error !== 'object' || error === null || depth > MAX_DEPTH) {
    return undefined;
  }
  if ('status' in error && typeof error.status === 'number') {
    return error.status;
  }
  if ('statusCode' in error && typeof error.statusCode === 'number') {
    return error.statusCode;
  }
  const fromResponse = 'response' in error ? statusOf(error.response, depth + 1) : undefined;
  if (fromResponse !== undefined) {
    return fromResponse;
  }
  return 'cause' in error ? statusOf(error.cause, depth + 1) : undefined;
}

function codeOf(error: unknown, depth: number): string | undefined {
  if (typeof error !== 'object' || error === null || depth > MAX_DEPTH) {
    return undefined;
  }
  if ('code' in error && typeof error.code === 'string') {
    return error.code;
  }
  if ('error' in error && typeof error.error === 'string') {
    return error.error;
  }
  return 'cause' in error ? codeOf(error.cause, depth + 1) : undefined;
}

/** TanStack Router's `notFound()`, recognised without importing the router. */
function isRouterNotFound(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'isNotFound' in error && error.isNotFound === true;
}

/** A `fetch` that never reached the server rejects with a `TypeError`, whatever the browser words it. */
function isFetchFailure(error: unknown): boolean {
  return error instanceof TypeError && /fetch|network|load failed/iu.test(error.message);
}

/**
 * The kind of a failure, read wherever an API client or an SDK puts it: an HTTP `status` (or `statusCode`) on the
 * error, its `response` or its `cause`; a stable `code` (`UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, any `…_NOT_FOUND`
 * such as `PATIENT_NOT_FOUND`, `NETWORK_ERROR`); an OAuth `error` that asks to sign in again (`login_required`);
 * TanStack Router's `notFound()`; a `fetch` that never left. While the browser says it has no connection, any failure
 * is `offline`. Everything else is `server`. It takes a thrown error or an answer's problem (`{ status, code }`) alike.
 *
 * @example
 * problemKindOf({ status: 404, code: 'PATIENT_NOT_FOUND' }); // 'notFound'
 * problemKindOf(new Error('Request failed', { cause: { status: 403 } })); // 'forbidden'
 */
export function problemKindOf(error: unknown): ProblemKind {
  const status = statusOf(error, 0);
  const code = codeOf(error, 0);
  // Only a browser that says so is offline: a server, or a runtime without `navigator.onLine`, is not.
  const browserOffline = !globalThis.navigator?.onLine;
  if (browserOffline || code === 'NETWORK_ERROR' || isFetchFailure(error)) {
    return 'offline';
  }
  if (status === 401 || code === 'UNAUTHORIZED' || (code !== undefined && SIGN_IN_REQUIRED.has(code))) {
    return 'session';
  }
  if (status === 403 || code === 'FORBIDDEN') {
    return 'forbidden';
  }
  const notFoundCode = code !== undefined && (code === 'NOT_FOUND' || code.endsWith('_NOT_FOUND'));
  if (status === 404 || notFoundCode || isRouterNotFound(error)) {
    return 'notFound';
  }
  return 'server';
}

/** What a problem says of each kind, and the words of its actions. Spanish (Colombia) by default. */
export interface ProblemStateLabels {
  titles: Record<ProblemKind, string>;
  descriptions: Record<ProblemKind, string>;
  /** The button that tries again. */
  retry: string;
  /** The button that signs in again. */
  signIn: string;
  /** What comes before `reference`: «Referencia». */
  reference: string;
  /** The quiet way out of a whole page that failed: «Cerrar sesión». */
  signOut?: string;
}

/**
 * The words a problem says by default: a title of two or three words and one short line with the step that helps,
 * never a status code, an error's name or an explanation of the system. The code a person reads to support goes in
 * `reference`, small and last.
 */
export const PROBLEM_LABELS_ES: ProblemStateLabels = {
  titles: {
    notFound: 'No se encontró',
    forbidden: 'Sin acceso',
    offline: 'Sin conexión',
    session: 'Tu sesión terminó',
    server: 'No se pudo cargar',
  },
  descriptions: {
    notFound: 'No existe en esta organización.',
    forbidden: 'Pide acceso a un administrador.',
    offline: 'Revisa tu conexión.',
    session: 'Inicia sesión de nuevo.',
    server: 'Inténtalo de nuevo.',
  },
  retry: 'Intentar de nuevo',
  signIn: 'Iniciar sesión',
  reference: 'Referencia',
  signOut: 'Cerrar sesión',
};

/** The same words in English, for a product read in English. */
export const PROBLEM_LABELS_EN: ProblemStateLabels = {
  titles: {
    notFound: 'Not found',
    forbidden: 'No access',
    offline: 'Offline',
    session: 'Your session ended',
    server: "Couldn't load",
  },
  descriptions: {
    notFound: "It doesn't exist in this organization.",
    forbidden: 'Ask an administrator for access.',
    offline: 'Check your connection.',
    session: 'Sign in again.',
    server: 'Try again.',
  },
  retry: 'Try again',
  signIn: 'Sign in',
  reference: 'Reference',
  signOut: 'Sign out',
};

const SPANISH = PROBLEM_LABELS_ES;

/**
 * Only a failure support can look into carries its code: a page the person may not open, a record that is not there or
 * a session that ended says all there is, and a code beside it («INTERNAL_ERROR» under «Sin acceso») only confuses.
 */
function referenceFor(kind: ProblemKind, reference: string | undefined): string | undefined {
  return kind === 'server' || kind === 'offline' ? reference : undefined;
}

const ICONS: Record<ProblemKind, IconName> = {
  notFound: 'search',
  forbidden: 'lock',
  offline: 'globe',
  session: 'user',
  server: 'circle-alert',
};

/** What `problemActions` and `sceneActions` read. */
interface ActionsInput {
  kind: ProblemKind;
  back: PageBack | undefined;
  renderLink: RenderLink;
  onRetry: (() => void) | undefined;
  onSignIn: (() => void) | undefined;
  onSignOut: (() => void) | undefined;
  action: ReactNode;
  labels: ProblemStateLabels;
}

/** Which steps apply to this kind. */
function stepsOf({ kind, onRetry, onSignIn, onSignOut }: ActionsInput) {
  const retries = onRetry !== undefined && (kind === 'offline' || kind === 'server');
  const signsIn = onSignIn !== undefined && kind === 'session';
  // Signing in again already leaves; elsewhere signing out is the way out of a page that keeps failing.
  const signsOut = onSignOut !== undefined && kind !== 'session';
  return { retries, signsIn, signsOut };
}

/** The steps a problem in a list offers, the one that helps in `ink`; `undefined` when it offers none. */
function problemActions(input: ActionsInput): ReactElement | undefined {
  const { back, renderLink, onRetry, onSignIn, onSignOut, action, labels } = input;
  const { retries, signsIn, signsOut } = stepsOf(input);
  const hasActions = back !== undefined || retries || signsIn || signsOut || action !== undefined;
  if (!hasActions) {
    return undefined;
  }
  // Only the step that helps is `ink`: try again or sign in when they are offered, else the way back.
  const backTone = retries || signsIn ? 'line' : 'ink';
  return (
    <>
      {retries && (
        <Button className={button({ tone: 'ink' })} onClick={onRetry}>
          <Icon name="refresh-cw" />
          {labels.retry}
        </Button>
      )}
      {signsIn && (
        <Button className={button({ tone: 'ink' })} onClick={onSignIn}>
          {labels.signIn}
        </Button>
      )}
      {back !== undefined &&
        renderLink({
          href: back.href,
          className: button({ tone: backTone }),
          children: (
            <>
              <Icon name="chevron-left" />
              {back.label}
            </>
          ),
        })}
      {action}
      {signsOut && (
        <Button className={button({ tone: 'ghost' })} onClick={onSignOut}>
          {labels.signOut ?? SPANISH.signOut}
        </Button>
      )}
    </>
  );
}

/**
 * The steps of a whole page that failed, in two levels so three never compete: the one that helps alone, large and in
 * ink (try again, sign in, or else the way back); under it, the ways out as quiet words with their icon, divided by a
 * hairline (back, another action, sign out). On a phone the first spans a thumb's reach and the others stay on one line.
 */
function sceneActions(input: ActionsInput): ReactElement | undefined {
  const { back, renderLink, onRetry, onSignIn, onSignOut, action, labels } = input;
  const { retries, signsIn, signsOut } = stepsOf(input);
  const primary = `${button({ tone: 'ink', size: 'lg' })} ui-problem__primary`;
  const backLeads = !retries && !signsIn && back !== undefined;
  const backLink =
    back === undefined
      ? undefined
      : renderLink({
          href: back.href,
          className: backLeads ? primary : 'ui-problem__way',
          children: (
            <>
              <Icon name="arrow-left" />
              {back.label}
            </>
          ),
        });
  const showsBack = !backLeads && backLink !== undefined;
  const hasWays = showsBack || action !== undefined || signsOut;
  const lead = (
    <>
      {retries && (
        <Button className={primary} onClick={onRetry}>
          <Icon name="refresh-cw" />
          {labels.retry}
        </Button>
      )}
      {signsIn && (
        <Button className={primary} onClick={onSignIn}>
          {labels.signIn}
        </Button>
      )}
      {backLeads && backLink}
    </>
  );
  const leads = retries || signsIn || backLeads;
  if (!leads && !hasWays) {
    return undefined;
  }
  return (
    <>
      {leads && lead}
      {hasWays && (
        <div className="ui-problem__ways">
          {showsBack && backLink}
          {action}
          {signsOut && (
            <Button className="ui-problem__way" onClick={onSignOut}>
              <Icon name="log-out" />
              {labels.signOut ?? SPANISH.signOut}
            </Button>
          )}
        </div>
      )}
    </>
  );
}

/**
 * A whole page that could not be shown: Arbol's tree telling what happened (see {@link ProblemMark}), the words in
 * the serif, the steps, and the reference last and small. Centred in the space the page would fill, with no ground and
 * no box, so on a phone and on a computer it is the one thing on the screen. Each part rises after the one before it.
 */
function ProblemScene({
  kind,
  title,
  description,
  actions,
  reference,
  labels,
}: {
  kind: ProblemKind;
  title: ReactNode;
  description: ReactNode;
  actions: ReactElement | undefined;
  reference: string | undefined;
  labels: ProblemStateLabels;
}) {
  return (
    <section className="ui-problem" data-kind={kind} role={kind === 'notFound' ? undefined : 'alert'}>
      <ProblemMark kind={kind} />
      <h1 className="ui-problem__title">{title}</h1>
      {description && <p className="ui-problem__text">{description}</p>}
      {actions && <div className="ui-problem__actions">{actions}</div>}
      {reference !== undefined && (
        <p className="ui-problem__reference">
          {labels.reference} <code className="select-all">{reference}</code>
        </p>
      )}
    </section>
  );
}

/**
 * Why a page or a list could not be shown, in words that fit the kind, with the one step that helps: back to where the
 * person came from (`back`), try again (`onRetry`, for `offline` and `server`), sign in again (`onSignIn`, for
 * `session`). A missing record reads as empty, not as an error; every other kind is announced as an alert.
 * `reference` is the code a person reads to support (a request's id), in mono. `full` is the whole page: a page or a
 * record that could not be opened, drawn as Arbol's tree with one leaf telling the kind (`ProblemMark`), centred where the
 * page would be, with `onSignOut` as the quiet way out when trying again is not enough. Without `full`, it sits where
 * a list's rows would be.
 *
 * Read the kind from what was thrown or answered with {@link problemKindOf}.
 *
 * @example
 * <ProblemState
 *   full
 *   kind={problemKindOf(problem)}
 *   back={{ href: '/patients', label: 'Volver a pacientes' }}
 *   renderLink={routerLink}
 *   onRetry={() => void answer.refetch()}
 * />
 */
export function ProblemState({
  kind,
  full = false,
  title,
  description,
  back,
  renderLink = plainLink,
  onRetry,
  onSignIn,
  onSignOut,
  reference,
  action,
  labels = SPANISH,
}: {
  /** What went wrong; see {@link problemKindOf}. */
  kind: ProblemKind;
  /** The whole page, centred with Arbol's tree, instead of a block in a list. `false` by default. */
  full?: boolean;
  /** Says it more precisely than the kind («No encontramos a este paciente»). The kind's words by default. */
  title?: ReactNode;
  /** One or two lines on what happened or what to do. The kind's words by default. */
  description?: ReactNode;
  /** A link back to where the person came from, drawn with `renderLink`. None by default. */
  back?: PageBack;
  /** Draws `back` with the product's router. A plain anchor by default. */
  renderLink?: RenderLink;
  /** Tries again; its button shows for `offline` and `server`. None by default. */
  onRetry?: () => void;
  /** Signs in again; its button shows for `session`. None by default. */
  onSignIn?: () => void;
  /** Signs out; a quiet button after the others, for every kind but `session`. None by default. */
  onSignOut?: () => void;
  /** A code the person can read to support (a request's id), in mono. None by default. */
  reference?: string;
  /** Another action, after the others. None by default. */
  action?: ReactNode;
  /** The words, for another language. Spanish (Colombia) by default. */
  labels?: ProblemStateLabels;
}) {
  const input = { kind, back, renderLink, onRetry, onSignIn, onSignOut, action, labels };

  if (full) {
    const actions = sceneActions(input);
    return (
      <div className={pageGutter}>
        <ProblemScene
          kind={kind}
          title={title ?? labels.titles[kind]}
          description={description ?? labels.descriptions[kind]}
          actions={actions}
          reference={referenceFor(kind, reference)}
          labels={labels}
        />
      </div>
    );
  }

  const actions = problemActions(input);
  const state = (
    <EmptyState
      tone={kind === 'notFound' ? 'empty' : 'error'}
      icon={ICONS[kind]}
      title={title ?? labels.titles[kind]}
      actions={actions}
    >
      {description ?? labels.descriptions[kind]}
      {referenceFor(kind, reference) !== undefined && (
        <span className="text-muted mt-2 block text-[13px]">
          {labels.reference}: <code className="font-mono text-[13px] select-all">{reference}</code>
        </span>
      )}
    </EmptyState>
  );

  return state;
}
