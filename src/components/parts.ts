import { createElement } from 'react';
import type { ComponentType, ReactNode } from 'react';

/** A ui-sdk part's `className`: classes, or a function of the part's state that returns them. */
export type PartClassName<State> = string | ((state: State) => string | undefined) | undefined;

/** Joins class lists, skipping the empty ones. */
export function joinClasses(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

/**
 * Guadua's classes for a part, then the caller's, which come last so they read as the caller's word. A caller's class
 * that sets the same property as Guadua's wins only where Tailwind orders it later; mark it `!` when it must win
 * (`p-0!`). A `className` that is a function of the part's state stays one, so ui-sdk still hands it the state.
 */
export function composeClassName<State>(
  base: string,
  className: PartClassName<State>
): string | ((state: State) => string) {
  if (typeof className === 'function') {
    return (state: State) => joinClasses(base, className(state));
  }
  return joinClasses(base, className);
}

function isPartClassName(value: unknown): value is PartClassName<unknown> {
  return value === undefined || typeof value === 'string' || typeof value === 'function';
}

/**
 * A ui-sdk part wearing Guadua's look: every prop the part takes still reaches it (`render`, `open`, `agent`, its
 * handlers), `defaults` fill what the caller leaves out (a popup's `sideOffset`), and `base` goes before the caller's
 * `className`. Its type is the part's own, so a product that composes Guadua's parts writes exactly what ui-sdk's
 * documentation shows.
 */
export function styledPart<Part extends (props: never) => ReactNode>(
  part: Part,
  base: string,
  defaults: Record<string, unknown> = {}
): Part {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- the part renders with the props it was given
  const Render = part as unknown as ComponentType<Record<string, unknown>>;
  function Styled(props: Record<string, unknown>) {
    const given = props.className;
    const className = isPartClassName(given) ? composeClassName(base, given) : base;
    return createElement(Render, { ...defaults, ...props, className });
  }
  Styled.displayName = `Guadua(${part.name})`;
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- the styled part takes exactly the part's props
  return Styled as unknown as Part;
}
