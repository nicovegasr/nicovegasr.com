// Where a post's markdown lives, and how its body splits into the blocks the page renders.
// Used only by the local editor (dev server); nothing here ships in the build.
import { join } from 'node:path';

const LOCALES = ['es', 'en'];
// Slugs are file names: lowercase letters, digits and hyphens. Anything else could climb out of the folder.
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FRONT_MATTER = /^(---\r?\n[\s\S]*?\r?\n---\r?\n)([\s\S]*)$/;

export type BlockKind = 'heading' | 'paragraph' | 'list' | 'code' | 'table' | 'quote' | 'rule';

/** One top-level markdown block: what renders as one element of the article. Offsets index the body. */
export type Block = { readonly kind: BlockKind; readonly start: number; readonly end: number };

export type BlockEdit = { readonly index: number; readonly source: string };

export const postFilePath = (root: string, locale: string, slug: string): string | null =>
  LOCALES.includes(locale) && SLUG.test(slug) ? join(root, 'src', 'content', 'posts', locale, `${slug}.md`) : null;

export const splitPost = (source: string): { frontMatter: string; body: string } => {
  const match = FRONT_MATTER.exec(source);
  return match ? { frontMatter: match[1] ?? '', body: match[2] ?? '' } : { frontMatter: '', body: source };
};

const FENCE = /^(```|~~~)/;
const LIST_ITEM = /^\s*(?:[-*+]|\d+[.)])\s/;
const kindOf = (line: string): BlockKind => {
  if (/^#{1,6}\s/.test(line)) return 'heading';
  if (FENCE.test(line)) return 'code';
  if (line.startsWith('|')) return 'table';
  if (line.startsWith('>')) return 'quote';
  if (/^(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) return 'rule';
  if (LIST_ITEM.test(line)) return 'list';
  return 'paragraph';
};

/** Splits a body into its top-level blocks, as the page renders them one element each. */
export const splitBlocks = (body: string): Block[] => {
  const lines = body.split('\n');
  const offsets: number[] = [];
  lines.reduce((offset, line) => (offsets.push(offset), offset + line.length + 1), 0);
  const lineEnd = (index: number): number => (offsets[index] ?? 0) + (lines[index] ?? '').length;
  const isBlank = (index: number): boolean => (lines[index] ?? '').trim() === '';

  const blocks: Block[] = [];
  let index = 0;
  while (index < lines.length) {
    if (isBlank(index)) {
      index += 1;
      continue;
    }
    const first = index;
    const kind = kindOf(lines[index] ?? '');
    if (kind === 'heading' || kind === 'rule') {
      index += 1;
    } else if (kind === 'code') {
      const fence = FENCE.exec(lines[index] ?? '')?.[1] ?? '```';
      index += 1;
      while (index < lines.length && !(lines[index] ?? '').startsWith(fence)) index += 1;
      index += 1;
    } else {
      // A block runs until a blank line; a list also continues across one when the next item follows.
      while (index < lines.length && !isBlank(index)) index += 1;
      while (kind === 'list' && isBlank(index) && LIST_ITEM.test(lines[index + 1] ?? '')) {
        index += 1;
        while (index < lines.length && !isBlank(index)) index += 1;
      }
    }
    const last = Math.min(index, lines.length) - 1;
    blocks.push({ kind, start: offsets[first] ?? 0, end: lineEnd(last) });
  }
  return blocks;
};

export const blockSources = (body: string): { kind: BlockKind; source: string }[] =>
  splitBlocks(body).map(({ kind, start, end }) => ({ kind, source: body.slice(start, end) }));

/**
 * Rewrites only the edited blocks; separators and every other block stay byte for byte.
 * Returns null when the body no longer has the blocks the editor saw (the file changed meanwhile).
 */
export const replaceBlocks = (body: string, expectedCount: number, edits: readonly BlockEdit[]): string | null => {
  const blocks = splitBlocks(body);
  if (blocks.length !== expectedCount || edits.some(({ index }) => blocks[index] === undefined)) return null;
  return [...edits]
    .sort((a, b) => b.index - a.index)
    .reduce((text, { index, source }) => {
      const block = blocks[index] as Block;
      return text.slice(0, block.start) + source.trim() + text.slice(block.end);
    }, body);
};
