import { useEffect, useId, useState } from 'react';

import { useGround } from '../../components/guest/ground';
import { Skeleton } from '../../components/skeleton/skeleton';
import { AnswerTool, AnswerTools } from '../answer-text/answer-tools';
import { useChatSettings } from '../chat-context';
import { saveFile } from '../save-file';

/** The height a diagram holds while it is drawn, so the answer does not jump twice. */
const DRAWING_HEIGHT = 180;

/** Light or dark where the diagram is (`data-theme`, on <html> or on the guest it is in), followed as it changes. */
function useTheme(ground: HTMLElement | null): 'light' | 'dark' {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  useEffect(() => {
    const root = ground ?? document.documentElement;
    const read = () => {
      setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      observer.disconnect();
    };
  }, [ground]);
  return theme;
}

/** A token of brand.css as a colour Mermaid can read: it draws into an SVG of its own and knows no CSS variable. */
function token(style: CSSStyleDeclaration, name: string, fallback: string): string {
  const value = style.getPropertyValue(name).trim();
  return value === '' ? fallback : value;
}

/**
 * Arbol's look for a diagram, read from the page's own tokens so dark follows: white boxes edged by a hairline, ink
 * words in the product's face, ink-2 arrows, paper for a group. Nothing in colour: a diagram shows how things connect,
 * and its words say what each thing is.
 */
function brandTheme(ground: HTMLElement | null) {
  const style = getComputedStyle(ground ?? document.documentElement);
  const ink = token(style, '--ink', '#121210');
  const ink2 = token(style, '--ink-2', '#3b3a36');
  const muted = token(style, '--muted', '#5f5e59');
  const white = token(style, '--white', '#ffffff');
  const paper = token(style, '--paper', '#f6f5f1');
  const line = token(style, '--stone-300', '#c9c3b2');
  const fontFamily = token(style, '--sans', 'Arial, sans-serif');
  return {
    fontFamily,
    fontSize: '14px',
    background: white,
    mainBkg: white,
    primaryColor: white,
    primaryTextColor: ink,
    primaryBorderColor: line,
    secondaryColor: paper,
    secondaryTextColor: ink,
    secondaryBorderColor: line,
    tertiaryColor: paper,
    tertiaryTextColor: ink,
    tertiaryBorderColor: line,
    clusterBkg: paper,
    clusterBorder: line,
    lineColor: ink2,
    textColor: ink,
    titleColor: ink,
    nodeTextColor: ink,
    edgeLabelBackground: white,
    labelBackground: white,
    noteBkgColor: paper,
    noteTextColor: ink2,
    noteBorderColor: line,
    actorBkg: white,
    actorBorder: line,
    actorTextColor: ink,
    signalColor: ink2,
    signalTextColor: ink,
    labelTextColor: muted,
  };
}

type Drawn =
  | { status: 'drawing' }
  /** `file` is the drawing whole, as it is saved; the page shows its two parts apart. */
  | { status: 'drawn'; file: string; svg: string; css: string }
  | { status: 'failed' };

/** Mermaid's `<style>` elements inside an SVG. */
const STYLE_ELEMENT = /<style[^>]*>([\s\S]*?)<\/style>/gu;

/**
 * Mermaid writes its look as a `<style>` inside the SVG, which a page whose policy allows only its own styles
 * (`style-src 'self'`) refuses, leaving black boxes. The rules leave the SVG and reach the page as a constructed
 * stylesheet, which that policy allows; they are scoped to the diagram's id, so they touch nothing else.
 */
function splitStyles(svg: string): { svg: string; css: string } {
  const rules = [...svg.matchAll(STYLE_ELEMENT)].map((match) => match[1] ?? '');
  return { svg: svg.replaceAll(STYLE_ELEMENT, ''), css: rules.join('\n') };
}

/** Adopts a diagram's rules while it is shown, and drops them when it leaves or is drawn again. */
function useDiagramStyles(css: string | undefined) {
  useEffect(() => {
    if (!css) {
      return;
    }
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    return () => {
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter((adopted) => adopted !== sheet);
    };
  }, [css]);
}

/** One drawing at a time: Mermaid keeps its settings in one place, so two diagrams drawn at once would share them. */
let queue: Promise<unknown> = Promise.resolve();

/** Draws the source into an SVG with Arbol's look, or fails: also when what draws it does not load. */
async function draw(id: string, source: string, ground: HTMLElement | null): Promise<Drawn> {
  try {
    const { default: mermaid } = await import('mermaid');
    mermaid.initialize({
      startOnLoad: false,
      // The source comes from a model: no HTML in its labels, no links, no scripts.
      securityLevel: 'strict',
      htmlLabels: false,
      theme: 'base',
      themeVariables: brandTheme(ground),
      // A diagram keeps its drawn size and scrolls sideways on a phone: shrunk to fit, its words fall below 12 px.
      flowchart: { curve: 'linear', useMaxWidth: false },
      sequence: { useMaxWidth: false, actorFontSize: 14, messageFontSize: 14, noteFontSize: 13 },
    });
    const { svg } = await mermaid.render(id, source);
    return { status: 'drawn', file: svg, ...splitStyles(svg) };
  } catch {
    return { status: 'failed' };
  }
}

/** Draws after the diagrams before it have been drawn. */
async function drawInTurn(...drawing: Parameters<typeof draw>): Promise<Drawn> {
  const turn = queue.then(async () => await draw(...drawing));
  // `draw` never rejects, so the next drawing always follows this one.
  queue = turn;
  return await turn;
}

/**
 * A diagram an answer draws from Mermaid's text: a flow, a sequence, a state, a timeline. It wears Arbol's look (white
 * boxes edged by a hairline, ink words, ink-2 arrows) in light and dark, and is drawn once its text is whole, so a
 * diagram that is still arriving holds its room instead of flickering. It can be saved as a picture. Text that is not a
 * diagram stays readable as the text it is. `mermaid` loads with the first diagram, never with the chat: a product that draws one installs it
 * (an optional peer). `AnswerText` draws one for every ```mermaid block.
 *
 * @example
 * <ChatDiagram source={'flowchart LR\n  A[Fuente] --> B[Bandeja] --> C[Bodega]'} />
 */
export function ChatDiagram({
  source,
  whole = true,
}: {
  /** Mermaid's text. */
  source: string;
  /** The text is complete. While false, the diagram holds its room. Default true. */
  whole?: boolean;
}) {
  const { labels } = useChatSettings();
  const id = `diagram-${useId().replaceAll(':', '')}`;
  const ground = useGround();
  const theme = useTheme(ground);
  const [drawn, setDrawn] = useState<Drawn>({ status: 'drawing' });
  useDiagramStyles(drawn.status === 'drawn' ? drawn.css : undefined);

  useEffect(() => {
    if (!whole) {
      setDrawn({ status: 'drawing' });
      return;
    }
    let current = true;
    // A new theme draws it again, under a new id, with the page's colours of now.
    const show = async () => {
      const result = await drawInTurn(`${id}-${theme}`, source, ground);
      if (current) {
        setDrawn(result);
      }
    };
    void show();
    return () => {
      current = false;
    };
  }, [id, source, whole, theme, ground]);

  if (drawn.status === 'failed') {
    return (
      <figure className="my-4">
        <pre className="bg-paper overflow-x-auto rounded-xl p-4 font-mono text-[13px] leading-[1.6]">
          {source}
        </pre>
        <figcaption className="text-muted mt-2 text-[13px]">{labels.diagramFailed}</figcaption>
      </figure>
    );
  }
  if (drawn.status === 'drawing') {
    return (
      <div role="status" aria-label={labels.diagramDrawing} className="my-4">
        <Skeleton height={DRAWING_HEIGHT} className="block rounded-xl" />
      </div>
    );
  }
  return (
    <figure className="my-4">
      <div
        className="border-hairline overflow-x-auto rounded-xl border bg-white p-4 [&_svg]:mx-auto [&_svg]:max-w-none"
        // Mermaid's own output, drawn with `securityLevel: 'strict'`, which sanitizes it and keeps no HTML label,
        // link or script from the model's text.
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: drawn.svg }}
      />
      <AnswerTools>
        <AnswerTool
          icon="download"
          label={labels.saveDiagram}
          onClick={() => {
            saveFile(new Blob([drawn.file], { type: 'image/svg+xml' }), `${labels.diagramFile}.svg`);
          }}
        />
      </AnswerTools>
    </figure>
  );
}
