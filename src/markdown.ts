/**
 * @arbol-ai/guadua/markdown: `MarkdownEditor`, where a long text is written in Markdown and seen formatted as it is
 * written. Its own entry because the editor brings Tiptap and ProseMirror, which a product without long texts never
 * loads. Needs the `@tiptap/*` peers 3 (core, extensions, markdown, pm, react, starter-kit); its look is `.md-doc` and
 * `.md-field` in theme.css.
 */
export { MarkdownEditor } from './components/markdown-editor/markdown-editor';
export type {
  MarkdownEditorProps,
  MarkdownEditorVariant,
} from './components/markdown-editor/markdown-editor';
export type { MarkdownEditorLabels } from './components/markdown-editor/labels';
export type { LineTimes } from './components/markdown-editor/written-at';
