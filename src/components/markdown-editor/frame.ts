/**
 * How each kind of Markdown field is framed, shared by the editor and the preview that stands in for it while it
 * loads, so nothing moves when it arrives. Their look is in theme.css (`.md-field`, `.md-docked`).
 * - `card`: a box with its toolbar always above the text.
 * - `inline`: a card that may name itself, with its toolbar and count docked at its foot while it is written; on a
 *   page of many fields only the one in use shows its tools.
 * - `bare`: no box, for text already inside a cell or a sheet that is the field itself; its toolbar docks the same way.
 */
export const FIELD_FRAME = {
  card: 'md-field md-field-card',
  inline: 'md-field md-field-inline md-docked',
  bare: 'md-docked md-docked-bare',
} as const;

/** How a Markdown field is framed: `card`, `inline` or `bare` (see `FIELD_FRAME`). */
export type FieldVariant = keyof typeof FIELD_FRAME;

/** The frame's classes, with the time gutter's when the lines show when they were written. */
export function frameOf(variant: FieldVariant, showTimes: boolean): string {
  return showTimes ? `${FIELD_FRAME[variant]} md-timed` : FIELD_FRAME[variant];
}

/** The space between a field's frame and its text: under a caption, the caption already holds the top. */
export function bodyOf(variant: FieldVariant, captioned: boolean): string {
  if (variant === 'card') {
    return 'px-4 py-3.5';
  }
  if (variant === 'inline') {
    return captioned ? 'px-3.5 pb-2.5' : 'px-3.5 py-2.5';
  }
  return '';
}

/** How full the text is, shown as `900 / 1000` once it nears the limit; it turns coral closer still. */
export function countOf(
  value: string,
  maxLength: number | undefined
): { text: string; near: boolean } | null {
  // Far from the limit a count is noise: it shows from four fifths of the way.
  if (maxLength === undefined || value.length < maxLength * 0.8) {
    return null;
  }
  return { text: `${value.length} / ${maxLength}`, near: value.length >= maxLength * 0.9 };
}
