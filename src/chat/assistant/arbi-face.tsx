import { Blobatar } from '@blobatar/react';

/**
 * Drawn a little past its box, as the creature keeps a margin inside its own. Styles, not classes: a product drawn with
 * another library shows the face in its own menu, where Guadua's classes do not reach.
 */
const FACE = {
  name: 'Arbi',
  hue: 179,
  style: { width: '100%', height: '100%', transform: 'scale(1.3)' },
} as const;

/**
 * Arbi's face, the same in every product: a small creature drawn from its name in the green of Arbol's brand. It is
 * decoration, so what holds it carries the name. `alive`, it breathes, blinks and looks around while the pointer rests
 * on what holds it (an entry of the menu, a button) or that is the page open, with `@arbol-ai/guadua/arbi-face.css`;
 * otherwise it is still, as beside each answer. It is the face of every `AssistantProvider` that says no other.
 *
 * @example
 * <Button><ArbiFace alive className="size-4" /> Preguntar a Arbi</Button>
 */
export function ArbiFace({
  className = 'size-4',
  alive = false,
}: {
  /** Its size, and its place. Default 16 px. */
  className?: string;
  /** It comes alive with the pointer. Default false. */
  alive?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`arbi-face ${className}`}
      // A menu dims its icons: the face keeps its own colours.
      style={{ position: 'relative', display: 'inline-block', flexShrink: 0, opacity: 1 }}
    >
      {alive ? <Blobatar {...FACE} animate="hover" /> : <Blobatar {...FACE} />}
    </span>
  );
}
