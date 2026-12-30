import { createContext, useContext } from 'react';

/** The guest a piece of Guadua is in, if any: see `Guest`. */
export const GroundContext = createContext<HTMLElement | null>(null);

/**
 * The element whose tokens a piece reads when CSS cannot reach what it draws (a diagram drawn into an SVG of its own):
 * the guest it is in, or null for the page itself.
 */
export function useGround() {
  return useContext(GroundContext);
}
