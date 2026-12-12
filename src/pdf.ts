/**
 * @arbol-ai/guadua/pdf: a PDF's pages drawn as pictures in the browser, by pdf.js, for a viewer or a thumbnail. Needs
 * `pdfjs-dist` 6 (an optional peer) and its worker served from the product's own origin. The root entry never imports
 * it: `FileViewerDialog` takes `renderPages`, which `pdfPageRenderer` makes.
 */
export { drawFirstPage, drawPages, pdfPageRenderer } from './pdf/draw-pages';
export type { DrawPagesOptions } from './pdf/draw-pages';
