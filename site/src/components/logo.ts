/**
 * The site's logo, drawn once for every place it appears: the header and the
 * docs layout (Logo.astro) and the social cards (src/pages/og/_card.ts).
 *
 * Guadua's own logo, from the family kit (`brand/guadua-logo-ink.svg`): two
 * guadua canes crossed, each cut at its knot, and «guadua» written in strokes
 * on the proportions of Arbol's wordmark. It is a line drawing: each place
 * strokes it with its own text colour. Change it in the kit first, then here.
 */

/** One stroke of the drawing. `cane` says which cane a stroke of the mark belongs to (Logo.astro draws them in turn). */
export interface LogoStroke {
  tag: 'path' | 'ellipse';
  d?: string;
  cx?: string;
  cy?: string;
  rx?: string;
  ry?: string;
  cap?: 'round' | 'butt';
  cane?: 1 | 2;
}

export const logo = {
  /** The drawing's box, as `viewBox`; callers size it by height and keep the ratio. */
  viewBox: '-10 9 520.7 122',
  width: 520.7,
  height: 122,
  /** The mark sits at (-2, 20) and the word at (118, 0), as in every lockup of the family. */
  markAt: 'translate(-2 20)',
  wordAt: 'translate(118 0)',
  markStroke: 12,
  wordStroke: 13.5,
  mark: [
    { tag: 'path', d: 'M18.00,92.00 L18.21,91.66', cap: 'round', cane: 1 },
    { tag: 'path', d: 'M18.00,92.00 L38.31,58.14', cap: 'butt', cane: 1 },
    { tag: 'path', d: 'M40.89,53.86 L66.00,12.00', cap: 'butt', cane: 1 },
    { tag: 'path', d: 'M65.79,12.34 L66.00,12.00', cap: 'round', cane: 1 },
    { tag: 'path', d: 'M82.00,92.00 L81.79,91.66', cap: 'round', cane: 2 },
    { tag: 'path', d: 'M82.00,92.00 L61.69,58.14', cap: 'butt', cane: 2 },
    { tag: 'path', d: 'M59.11,53.86 L34.00,12.00', cap: 'butt', cane: 2 },
    { tag: 'path', d: 'M34.21,12.34 L34.00,12.00', cap: 'round', cane: 2 },
  ] as LogoStroke[],
  word: [
    { tag: 'ellipse', cx: '27.4', cy: '79', rx: '20.65', ry: '19.75' },
    { tag: 'path', d: 'M48.05,53.0 V103 A17,17 0 0 1 31.05,120 H8', cap: 'butt' },
    { tag: 'path', d: 'M75.55,53.0 V79.75 A18.5,18.5 0 0 0 112.55,79.75', cap: 'butt' },
    { tag: 'path', d: 'M112.55,53.0 V104.5', cap: 'butt' },
    { tag: 'ellipse', cx: '158.2', cy: '79', rx: '20.65', ry: '19.75' },
    { tag: 'path', d: 'M178.85,53.0 V104.5', cap: 'butt' },
    { tag: 'ellipse', cx: '224.5', cy: '79', rx: '20.65', ry: '19.75' },
    { tag: 'path', d: 'M245.15,35.0 V104.5', cap: 'butt' },
    { tag: 'path', d: 'M272.65,53.0 V79.75 A18.5,18.5 0 0 0 309.65,79.75', cap: 'butt' },
    { tag: 'path', d: 'M309.65,53.0 V104.5', cap: 'butt' },
    { tag: 'ellipse', cx: '355.3', cy: '79', rx: '20.65', ry: '19.75' },
    { tag: 'path', d: 'M375.95,53.0 V104.5', cap: 'butt' },
  ] as LogoStroke[],
};
