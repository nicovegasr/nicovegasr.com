import { describe, expect, it } from 'vitest';
import { blockSources, postFilePath, replaceBlocks, splitPost } from '@/features/posts/editor/post-file';

const BODY = [
  '',
  'First paragraph,',
  'still the first.',
  '',
  '![A diagram](../images/a.png)',
  '',
  '## A heading',
  '',
  '- one',
  '- two',
  '',
  '- three, same list',
  '',
  '```bash',
  'echo one',
  '',
  'echo two',
  '```',
  '',
  '| a | b |',
  '| --- | --- |',
  '| 1 | 2 |',
  '',
  '> A quote',
  '',
  '---',
  '',
  'Last.',
  '',
].join('\n');

describe('postFilePath', () => {
  it('points at the post markdown of a locale', () => {
    expect(postFilePath('/blog', 'es', 'un-post')).toBe('/blog/src/content/posts/es/un-post.md');
  });

  it.each([
    ['fr', 'un-post'],
    ['es', '../secrets'],
    ['es', 'Un_Post'],
    ['es', ''],
  ])('refuses locale %s with slug %s', (locale, slug) => {
    expect(postFilePath('/blog', locale, slug)).toBeNull();
  });
});

describe('splitPost', () => {
  it('separates the front matter from the body', () => {
    expect(splitPost('---\ntitle: "A"\n---\n\nText.\n')).toEqual({
      frontMatter: '---\ntitle: "A"\n---\n',
      body: '\nText.\n',
    });
  });
});

describe('blockSources', () => {
  it('splits the body into the blocks the page renders, one element each', () => {
    expect(blockSources(BODY).map(({ kind }) => kind)).toEqual([
      'paragraph',
      'paragraph',
      'heading',
      'list',
      'code',
      'table',
      'quote',
      'rule',
      'paragraph',
    ]);
  });

  it('keeps a code block whole across its blank lines', () => {
    expect(blockSources(BODY)[4]?.source).toBe('```bash\necho one\n\necho two\n```');
  });
});

describe('replaceBlocks', () => {
  it('rewrites only the edited block and leaves the rest byte for byte', () => {
    const edited = replaceBlocks(BODY, 9, [{ index: 2, source: '## A better heading' }]);

    expect(edited).toBe(BODY.replace('## A heading', '## A better heading'));
  });

  it('refuses to save when the file no longer has the blocks the editor saw', () => {
    expect(replaceBlocks(BODY, 8, [{ index: 0, source: 'x' }])).toBeNull();
  });
});
