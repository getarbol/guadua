import { Extension, getChangedRanges } from '@tiptap/core';
import type { Node as ProseNode } from '@tiptap/pm/model';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import type { Transaction } from '@tiptap/pm/state';
import { Mapping } from '@tiptap/pm/transform';

/** The blocks a line of writing is: each one keeps when it was first written. */
const TIMED = ['paragraph', 'heading'];

/**
 * The second each line was first written, by the line's words. The page keeps it, outside any one editor, so a line
 * keeps its time when the editor is drawn again (another view, a floating window) or the text comes back from
 * elsewhere.
 */
export type LineTimes = Map<string, number>;

/** How long into the recording, as a person reads it beside the line: `3:07`, or `1:02:45` past an hour. */
function clockLabel(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const rest = String(whole % 60).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${rest}`;
  }
  return `${minutes}:${rest}`;
}

export interface WrittenAtOptions {
  /** The second of the recording now, or null when nothing is being recorded: then no line is marked. */
  clock: () => number | null;
  /** Where the times outlive this editor; without it they last as long as the editor does. */
  times: LineTimes | null;
}

/** The words a line is known by: what it says, without the spaces around it. */
function wordsOf(node: ProseNode): string {
  return node.textContent.trim();
}

/** Each timed line of a document with where it starts. */
function linesOf(doc: ProseNode): { node: ProseNode; position: number }[] {
  const lines: { node: ProseNode; position: number }[] = [];
  doc.descendants((node, position) => {
    if (!TIMED.includes(node.type.name)) {
      return true;
    }
    lines.push({ node, position });
    return false;
  });
  return lines;
}

/** Gives back to each line without a time the one it had before, when its words are known. */
function restore(doc: ProseNode, tr: Transaction, times: LineTimes) {
  for (const { node, position } of linesOf(doc)) {
    const known = times.get(wordsOf(node));
    if (node.attrs.writtenAt === null && known !== undefined) {
      tr.setNodeAttribute(position, 'writtenAt', known);
    }
  }
}

/** The ranges of the newest document that the person's changes touched. */
function touched(transactions: readonly Transaction[], typed: readonly Transaction[]): [number, number][] {
  const ranges: [number, number][] = [];
  for (const [index, transaction] of transactions.entries()) {
    if (!typed.includes(transaction)) {
      continue;
    }
    // A transaction's ranges are in the document it made; the ones after it may have moved them since.
    const later = new Mapping(transactions.slice(index + 1).flatMap((after) => after.mapping.maps));
    for (const { newRange } of getChangedRanges(transaction)) {
      ranges.push([later.mapResult(newRange.from, -1).pos, later.mapResult(newRange.to, 1).pos]);
    }
  }
  return ranges;
}

/**
 * Marks each line with the second of a recording in which it was first written, so a note can be traced back to what
 * was being said at that moment. Only lines a change touched are marked, once: text that was there before keeps no
 * time, and editing a line later keeps the time it was first written. A new line starts without one and takes the time
 * of its first letter; a line emptied loses its time; a line moved by Enter at its start keeps it.
 */
export const WrittenAt = Extension.create<WrittenAtOptions, { ready: boolean }>({
  name: 'writtenAt',

  addOptions() {
    return { clock: () => null, times: null };
  },

  addStorage() {
    // Until the editor has put back the times it is drawn with, what it holds is not yet what the page knows.
    return { ready: false };
  },

  onCreate() {
    const { times } = this.options;
    this.storage.ready = true;
    if (!times || times.size === 0) {
      return;
    }
    const { state, view } = this.editor;
    const { tr } = state;
    restore(state.doc, tr, times);
    if (tr.docChanged) {
      view.dispatch(tr.setMeta('addToHistory', false));
    }
  },

  addGlobalAttributes() {
    return [
      {
        types: TIMED,
        attributes: {
          writtenAt: {
            default: null,
            keepOnSplit: false,
            parseHTML: () => null,
            renderHTML: (attributes: { writtenAt?: number | null }) => {
              const at = attributes.writtenAt;
              if (typeof at !== 'number') {
                return {};
              }
              return { 'data-written-at': clockLabel(at) };
            },
          },
        },
      },
    ];
  },

  addProseMirrorPlugins() {
    const { clock, times } = this.options;
    const { storage } = this;
    return [
      new Plugin({
        key: new PluginKey('writtenAt'),
        appendTransaction: (transactions, _before, after) => {
          const changed = transactions.filter((transaction) => transaction.docChanged);
          if (changed.length === 0) {
            return null;
          }
          const { tr } = after;
          // Text put in from elsewhere (an earlier version, a discard, an agent) was not written now, but its lines
          // may be ones already written: they keep their times.
          const typed = changed.filter((transaction) => !transaction.getMeta('preventUpdate'));
          if (times && typed.length < changed.length) {
            restore(after.doc, tr, times);
          }
          const now = clock();
          const { size } = after.doc.content;
          for (const [from, to] of touched(transactions, typed)) {
            after.doc.nodesBetween(Math.max(0, from), Math.min(size, to), (node, position) => {
              if (!TIMED.includes(node.type.name)) {
                return true;
              }
              const words = wordsOf(node);
              if (words === '') {
                // An empty line has not been written yet: what is typed into it later takes that moment.
                if (node.attrs.writtenAt !== null) {
                  tr.setNodeAttribute(position, 'writtenAt', null);
                }
                return false;
              }
              if (node.attrs.writtenAt !== null) {
                return false;
              }
              // Words that were already written (a line moved down by Enter at its start) keep their time.
              const at = times?.get(words) ?? now;
              if (at !== null) {
                tr.setNodeAttribute(position, 'writtenAt', at);
              }
              return false;
            });
          }
          if (times && storage.ready) {
            times.clear();
            for (const { node } of linesOf(tr.doc)) {
              if (typeof node.attrs.writtenAt === 'number') {
                times.set(wordsOf(node), node.attrs.writtenAt);
              }
            }
          }
          if (!tr.docChanged) {
            return null;
          }
          // Marking a line is not an edit of its own: undo takes back the typing, not the time.
          return tr.setMeta('addToHistory', false);
        },
      }),
    ];
  },
});
