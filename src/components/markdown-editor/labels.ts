/**
 * The words the Markdown editor says on its own: its toolbar's name, the styles of a line and each format's name. A
 * product in another language passes its own; Spanish (Colombia) is the default.
 */
export interface MarkdownEditorLabels {
  /** The toolbar's name, from the field's label: «Formato de «Indicaciones»». */
  toolbar: (label: string) => string;
  /** The line-style menu's name, from the style the line has: «Estilo: Título». */
  blockStyle: (style: string) => string;
  /** A line of plain text. */
  paragraph: string;
  /** The largest title (`# `). */
  heading1: string;
  /** The second title (`## `). */
  heading2: string;
  /** The smallest title (`### `). */
  heading3: string;
  bold: string;
  italic: string;
  bulletList: string;
  numberedList: string;
  quote: string;
}

/** The editor's words in Spanish (Colombia), its default. */
export const SPANISH: MarkdownEditorLabels = {
  toolbar: (label) => `Formato de «${label}»`,
  blockStyle: (style) => `Estilo: ${style}`,
  paragraph: 'Texto',
  heading1: 'Título',
  heading2: 'Subtítulo',
  heading3: 'Título pequeño',
  bold: 'Negrita',
  italic: 'Cursiva',
  bulletList: 'Lista',
  numberedList: 'Lista numerada',
  quote: 'Cita',
};
