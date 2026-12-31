import { HoverCard, HoverCardContent, HoverCardTrigger } from '@ui-sdk/react/hover-card';
import { createContext, isValidElement, useContext, useEffect, useRef, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import type { IconSize } from '../../components/icon/icon';
import { say } from '../../components/toast/toast';
import { csvFile, pastedCells } from '../cells';
import { useChatSettings } from '../chat-context';
import { ChatDiagram } from '../diagram/chat-diagram';
import { saveFile } from '../save-file';
import { AnswerTool, AnswerTools, CopyTool } from './answer-tools';

/** A source an answer cites: its address, its title and, when known, its date, as the assistant read it. */
export interface AnswerSource {
  title: string;
  url: string;
  date?: string | undefined;
}

/**
 * The sources an answer cites, so a citation pill previews the page's title and date when rested on. Provide it around
 * the answer; a citation whose address is not listed previews its own label.
 *
 * @example
 * <AnswerSources.Provider value={turn.sources}>
 *   <AnswerText text={turn.text} />
 * </AnswerSources.Provider>
 */
export const AnswerSources = createContext<readonly AnswerSource[]>([]);

function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(textOf).join('');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return textOf(node.props.children);
  }
  return '';
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/**
 * The text an answer shows while it streams: it follows what has arrived a few words at a time, at a pace that slows as
 * it catches up, so words flow instead of landing in bursts. Once the stream ends it catches up and stops; with reduced
 * motion it shows what arrived at once.
 */
export function useSmoothText(text: string, streaming: boolean): string {
  const [shown, setShown] = useState(streaming ? '' : text);
  const [flowing, setFlowing] = useState(streaming);
  const [reduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION).matches
  );
  // An answer that starts streaming again (a retry) flows again.
  if (streaming && !flowing) {
    setFlowing(true);
  }
  const target = useRef(text);
  const stillStreaming = useRef(streaming);
  useEffect(() => {
    target.current = text;
    stillStreaming.current = streaming;
  });
  useEffect(() => {
    if (!flowing || reduced) {
      return;
    }
    let frame = 0;
    const tick = () => {
      const goal = target.current;
      let caughtUp = false;
      setShown((previous) => {
        if (!goal.startsWith(previous) || previous.length >= goal.length) {
          caughtUp = true;
          return goal;
        }
        const remaining = goal.length - previous.length;
        let end = previous.length + Math.max(2, Math.ceil(remaining / 14));
        const space = goal.indexOf(' ', end);
        if (space !== -1 && space - end < 10) {
          end = space + 1;
        }
        return goal.slice(0, end);
      });
      if (caughtUp && !stillStreaming.current) {
        setFlowing(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [flowing, reduced]);
  return flowing && !reduced ? shown : text;
}

/**
 * The site a link leads to, as a person reads it: `minsalud.gov.co`, without `www.`. An address that does not parse is
 * returned as it is.
 *
 * @example
 * siteOf('https://www.minsalud.gov.co/guia.pdf'); // 'minsalud.gov.co'
 */
export function siteOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./u, '');
  } catch {
    return url;
  }
}

/** The card that previews a link rested on. */
const PREVIEW =
  'raised shadow-dialog z-50 w-[300px] origin-[var(--transform-origin)] rounded-2xl bg-white p-3.5 transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0';

function plainText(children: ReactNode): string {
  if (typeof children === 'string') {
    return children;
  }
  return Array.isArray(children) && children.every((child) => typeof child === 'string')
    ? children.join('')
    : '';
}

function citationLabel(children: ReactNode, href: string) {
  const text = plainText(children).trim();
  const bare = !text || text === href || /^\[?\d+\]?$/u.test(text);
  return bare || text.length > 32 ? siteOf(href) : text;
}

// Made once, never per render: a new map gives React a new component for every paragraph each time words arrive, so it
// rebuilds the whole answer and every paragraph fades in again while the answer is written.
const COMPONENTS: Components = {
  h1: ({ children }) => <h3 className="mt-6 mb-2 text-[16px] font-semibold">{children}</h3>,
  h2: ({ children }) => <h3 className="mt-6 mb-2 text-[16px] font-semibold">{children}</h3>,
  h3: ({ children }) => <h4 className="mt-5 mb-1.5 text-[15px] font-semibold">{children}</h4>,
  h4: ({ children }) => <h5 className="mt-4 mb-1 text-[15px] font-semibold">{children}</h5>,
  p: ({ children }) => <p className="my-3">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  ul: ({ children }) => <ul className="marker:text-faint my-3 list-disc space-y-1.5 ps-5">{children}</ul>,
  ol: ({ children }) => <ol className="marker:text-muted my-3 list-decimal space-y-1.5 ps-5">{children}</ol>,
  li: ({ children }) => <li className="ps-1">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="text-muted my-4 text-[14px] [&>p]:my-1">{children}</blockquote>
  ),
  hr: () => <hr className="border-hairline my-6" />,
  code: ({ children, className }) =>
    className ? (
      <code className={className}>{children}</code>
    ) : (
      <code className="bg-paper rounded-md px-1.5 py-0.5 font-mono text-[14px]">{children}</code>
    ),
  pre: ({ children }) => {
    const diagram = diagramSource(children);
    if (diagram !== undefined) {
      return <AnswerDiagram source={diagram} />;
    }
    return (
      <div className="group/code bg-paper relative my-4 rounded-xl">
        <CopyCode text={textOf(children)} />
        <pre className="overflow-x-auto p-4 pe-12 font-mono text-[13px] leading-[1.6]">{children}</pre>
      </div>
    );
  },
  table: ({ children }) => <AnswerTable>{children}</AnswerTable>,
  th: ({ children }) => (
    <th className="text-muted border-hairline border-b py-2 pe-6 text-start text-[13px] font-normal whitespace-nowrap">
      {children}
    </th>
  ),
  td: ({ children }) => <td className="border-hairline border-b py-2.5 pe-6 align-top">{children}</td>,
  a: ({ href, children }) => <AnswerAnchor href={href}>{children}</AnswerAnchor>,
  // A picture is never loaded: the text comes from a model, and its address could carry out what it read. It is a
  // link the person opens, named as the answer names it.
  img: ({ src, alt }) => <AnswerAnchor href={src}>{[alt, src && siteOf(src)].find(Boolean)}</AnswerAnchor>,
};

/** Whether the answer is still arriving, so a diagram and what is done with a table wait for all of it. */
const AnswerStreaming = createContext(false);

/** A ```mermaid block's text, when the code block is one. */
function diagramSource(children: ReactNode): string | undefined {
  if (!isValidElement<{ className?: string; children?: ReactNode }>(children)) {
    return undefined;
  }
  if (children.props.className !== 'language-mermaid') {
    return undefined;
  }
  return textOf(children.props.children).trim();
}

/** A diagram inside an answer: drawn once the answer has finished arriving. */
function AnswerDiagram({ source }: { source: string }) {
  const streaming = useContext(AnswerStreaming);
  return <ChatDiagram source={source} whole={!streaming} />;
}

/** The copy button in the corner of a block of code. */
function CopyCode({ text }: { text: string }) {
  const { labels } = useChatSettings();
  return (
    <CopyTool
      label={labels.copy}
      text={() => text.replace(/\n$/u, '')}
      className="text-muted hover:text-ink absolute top-2 right-2 grid size-7 place-items-center rounded-md bg-white/70 opacity-60 transition-opacity group-hover/code:opacity-100 focus-visible:opacity-100"
    />
  );
}

/**
 * A table of an answer: it scrolls sideways rather than squeeze its words, and its rows go elsewhere, copied as the cells
 * of a spreadsheet or saved as a CSV file.
 */
function AnswerTable({ children }: { children?: ReactNode }) {
  const { labels } = useChatSettings();
  const streaming = useContext(AnswerStreaming);
  const table = useRef<HTMLTableElement>(null);
  const rows = () =>
    [...(table.current?.rows ?? [])].map((row) => [...row.cells].map((cell) => cell.textContent));
  return (
    <div className="my-5">
      <div className="-mx-1 [scrollbar-width:thin] [scrollbar-color:var(--color-line-2)_transparent] overflow-x-auto px-1 pb-1">
        <table ref={table} className="w-full min-w-max border-collapse text-[14px] leading-[1.5]">
          {children}
        </table>
      </div>
      <div className={streaming ? 'invisible' : undefined}>
        <AnswerTools>
          <CopyTool label={labels.copyTable} text={() => pastedCells(rows())} />
          <AnswerTool
            icon="download"
            label={labels.saveTable}
            onClick={() => {
              saveFile(csvFile(rows()), `${labels.tableFile}.csv`);
            }}
          />
        </AnswerTools>
      </div>
    </div>
  );
}

/** A page of the web. Every other scheme a model might write, `javascript:` first, is dropped unless `linkOf` knows it. */
const WEB = /^https?:\/\//iu;
/** Another site written as a page of the product, which is how a browser reads `//host`: it leads nowhere. */
const DISGUISED = /^[/\\]{2}/u;

const PAGE_LINK =
  'text-ink decoration-line-2 hover:decoration-ink underline underline-offset-[3px] transition-colors';

/** A link of the answer: a page of the web is a citation, and what `linkOf` knows is the product's own. */
function AnswerAnchor({ href = '', children }: { href?: string | undefined; children?: ReactNode }) {
  const { linkOf, renderLink } = useChatSettings();
  if (WEB.test(href)) {
    return <Citation href={href} label={citationLabel(children, href)} />;
  }
  const link = href && !DISGUISED.test(href) ? linkOf?.(href) : undefined;
  if (!link) {
    return <span>{children}</span>;
  }
  if ('onPress' in link) {
    return <AnswerAction onPress={link.onPress}>{children}</AnswerAction>;
  }
  const page = renderLink({ href: link.href, className: PAGE_LINK, children });
  return link.preview ? <PreviewedLink link={page} preview={link.preview} /> : page;
}

/** A page of the product whose record is drawn when rested on, and not before. */
function PreviewedLink({ link, preview }: { link: ReactElement; preview: () => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <HoverCard open={open} onOpenChange={setOpen}>
      <HoverCardTrigger render={link} />
      {/* Inside a sentence there is room only for spans. */}
      <HoverCardContent side="top" sideOffset={8} className={`${PREVIEW} block`} render={<span />}>
        {open && preview()}
      </HoverCardContent>
    </HoverCard>
  );
}

/** Something an answer hands over, such as the report it made: pressed, it does it, and says so when it cannot. */
function AnswerAction({
  onPress,
  children,
}: {
  onPress: (words: string) => Promise<void>;
  children?: ReactNode;
}) {
  const { labels } = useChatSettings();
  const [busy, setBusy] = useState(false);
  const press = async () => {
    setBusy(true);
    await onPress(textOf(children)).catch(() => {
      say(labels.viewerUnavailable);
    });
    setBusy(false);
  };
  return (
    <Button
      aria-busy={busy}
      disabled={busy}
      onClick={() => {
        void press();
      }}
      className="bg-paper text-ink hover:bg-ghost inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 align-middle text-[14px] transition-colors"
    >
      <Icon name="download" className="text-muted shrink-0" />
      <span className="truncate">{children}</span>
    </Button>
  );
}

// A paragraph keeps its element as words join it, so each one fades in once, when it appears (`ui-enter`, brand.css).
/** The parts of a Markdown tree a plugin walks: a node's kind, its text and what it holds. */
interface MarkdownNode {
  type: string;
  value?: string;
  children?: MarkdownNode[];
}

/**
 * Keeps a figure and its percent sign on one line: a model writes «64 %» with a plain space, and a narrow column
 * would leave «%» alone at the start of the next line. Only prose is touched; code keeps what was written.
 */
function keepPercentWhole(node: MarkdownNode): void {
  if (node.type === 'text' && node.value !== undefined) {
    node.value = node.value.replaceAll(/(\d) %/gu, '$1\u00A0%');
    return;
  }
  for (const child of node.children ?? []) {
    keepPercentWhole(child);
  }
}

const remarkPercentWhole = () => keepPercentWhole;

const ENTERING =
  'motion-safe:[&_li]:animate-[ui-enter_400ms_var(--ease)] motion-safe:[&_p]:animate-[ui-enter_400ms_var(--ease)]';

/**
 * An assistant's answer, written in Markdown (with GitHub's tables and lists), as a person reads it: headings scaled to
 * the 15 px text, code blocks with a copy button, tables that leave for a spreadsheet, a ```mermaid block drawn as a
 * diagram (`ChatDiagram`), and every link a quiet citation pill named after its site. While
 * `streaming`, the text flows in a few words at a time and each new paragraph fades in once. Raw HTML is never drawn, a
 * picture is a link to it, and only `http(s)` links are kept, and those the product knows (`linkOf`): the text comes
 * from a model.
 *
 * @example
 * <AnswerSources.Provider value={sources}>
 *   <AnswerText text={answer} streaming={!done} />
 * </AnswerSources.Provider>
 */
export function AnswerText({
  text,
  streaming = false,
}: {
  /** The answer's Markdown, as much as has arrived. */
  text: string;
  /** More text is still arriving. Default false. */
  streaming?: boolean;
}) {
  const shown = useSmoothText(text, streaming);
  const { linkOf } = useChatSettings();
  return (
    <div
      className={`text-ink text-[15px] leading-[1.65] [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 ${
        streaming ? ENTERING : ''
      }`}
    >
      <AnswerStreaming.Provider value={streaming}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkPercentWhole]}
          skipHtml
          urlTransform={(address) => (WEB.test(address) || linkOf?.(address) ? address : undefined)}
          components={COMPONENTS}
        >
          {shown}
        </ReactMarkdown>
      </AnswerStreaming.Provider>
    </div>
  );
}

/**
 * A source named in the text: a quiet gray pill with the site's name, beside the sentence it supports. Resting on it
 * previews the page: its site, title and date, from {@link AnswerSources}. `AnswerText` draws one for every link; use
 * it alone to cite outside an answer.
 *
 * @example
 * <Citation href="https://www.minsalud.gov.co/guia.pdf" label="MinSalud" />
 */
export function Citation({ href, label }: { href: string; label: string }) {
  const sources = useContext(AnswerSources);
  const source = sources.find((item) => item.url === href);
  return (
    <HoverCard>
      <HoverCardTrigger
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="bg-ghost text-muted hover:bg-ink data-open:bg-ink ms-1 inline-flex h-[19px] max-w-[160px] items-center rounded-full px-2 align-[1px] text-[12px] leading-none whitespace-nowrap no-underline transition-colors hover:text-white data-open:text-white"
      >
        <span className="truncate">{label}</span>
      </HoverCardTrigger>
      <HoverCardContent side="top" sideOffset={8} className={PREVIEW}>
        <a href={href} target="_blank" rel="noopener noreferrer" className="block no-underline">
          <span className="text-muted flex items-center gap-1.5 text-[12px]">
            <SiteIcon url={href} size={14} />
            {siteOf(href)}
          </span>
          <span className="text-ink mt-1.5 line-clamp-3 block text-[14px] leading-[1.45] font-medium">
            {source?.title ?? label}
          </span>
          {source?.date && <span className="text-faint mt-1 block text-[12px]">{source.date}</span>}
        </a>
      </HoverCardContent>
    </HoverCard>
  );
}

/**
 * The icon a site shows in its tab, which the browser fetches by the site's name alone: a source's domain is public,
 * and nothing of the conversation goes with it. Google's service, because it knows the most clinical sites and draws a
 * plain globe, as a browser tab does, for one it does not know. A product's Content-Security-Policy must allow
 * `https://t1.gstatic.com` in `img-src`; when the request fails, the site's first letter takes its place.
 *
 * @example
 * <SiteIcon url="https://www.who.int/" size={14} />
 */
export function SiteIcon({ url, size = 14 }: { url: string; size?: IconSize }) {
  const site = siteOf(url);
  const [missing, setMissing] = useState(false);
  if (missing) {
    return (
      <span
        aria-hidden="true"
        style={{ width: size, height: size, fontSize: Math.round(size * 0.65) }}
        className="bg-ink-2 grid shrink-0 place-items-center rounded-full leading-none text-white uppercase"
      >
        {site.charAt(0)}
      </span>
    );
  }
  return (
    <img
      src={`https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(`http://${site}`)}&size=32`}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        setMissing(true);
      }}
      className="shrink-0 rounded-[3px]"
    />
  );
}
