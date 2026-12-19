import { getCollection, render, type CollectionEntry } from 'astro:content';
import type { Locale } from '@/i18n/locale';
import { isHosted, sharedTagCountWith, type Post } from '@/features/posts/post';
import { isPublished } from '@/shared/publication/publication';
import { calculateReadingTimeInMinutes } from '@/shared/reading-time/reading-time';
import { parseLocalizedEntryIdentifier } from '@/i18n/entry-identifier';

const toPost = (entry: CollectionEntry<'posts'>): Post | null => {
  const identifier = parseLocalizedEntryIdentifier(entry.id);
  if (identifier === null) {
    return null;
  }

  return {
    slug: identifier.slug,
    locale: identifier.locale,
    title: entry.data.title,
    summary: entry.data.summary,
    publicationDate: entry.data.publicationDate,
    lastUpdateDate: entry.data.lastUpdateDate,
    tags: entry.data.tags,
    readingTimeInMinutes: entry.data.external?.readingTimeInMinutes ?? calculateReadingTimeInMinutes(entry.body ?? ''),
    translationSlug: entry.data.translationSlug,
    external: entry.data.external && {
      url: entry.data.external.url,
      publisher: entry.data.external.publisher,
    },
    syndication: entry.data.syndication && {
      publisher: entry.data.syndication.publisher,
      url: entry.data.syndication.url,
    },
  };
};

const byNewestFirst = (a: Post, b: Post): number => b.publicationDate.getTime() - a.publicationDate.getTime();

export const findAllPosts = async (locale: Locale): Promise<readonly Post[]> => {
  const entries = await getCollection('posts');

  return entries
    .map(toPost)
    .filter((post): post is Post => post !== null)
    .filter((post) => post.locale === locale)
    .filter((post) => isPublished(post))
    .sort(byNewestFirst);
};

export const findHostedPosts = async (locale: Locale): Promise<readonly Post[]> => {
  const posts = await findAllPosts(locale);
  return posts.filter(isHosted);
};

type PostSource = {
  post: Post;
  markdown: string;
};

export type PostSection = { readonly slug: string; readonly text: string };

type RenderablePost = PostSource & {
  Content: Awaited<ReturnType<typeof render>>['Content'];
  sections: readonly PostSection[];
};

const findHostedPostEntry = async (
  locale: Locale,
  slug: string,
): Promise<{ entry: CollectionEntry<'posts'>; post: Post } | null> => {
  const entries = await getCollection('posts');
  const entry = entries.find((candidate) => {
    const identifier = parseLocalizedEntryIdentifier(candidate.id);
    return identifier?.locale === locale && identifier.slug === slug;
  });
  if (entry === undefined) {
    return null;
  }

  const post = toPost(entry);
  if (post === null || !isPublished(post) || !isHosted(post)) {
    return null;
  }
  return { entry, post };
};

export const findPostSource = async (locale: Locale, slug: string): Promise<PostSource | null> => {
  const found = await findHostedPostEntry(locale, slug);
  return found && { post: found.post, markdown: found.entry.body ?? '' };
};

// Returns the post entity plus its rendered markdown body. The only place that
// touches astro:content's render(); the detail page consumes both together.
export const findRenderablePost = async (locale: Locale, slug: string): Promise<RenderablePost | null> => {
  const found = await findHostedPostEntry(locale, slug);
  if (found === null) {
    return null;
  }

  const { Content, headings } = await render(found.entry);
  // Only the second-level headings: they are the article's sections, the ones its index lists.
  const sections = headings.filter((heading) => heading.depth === 2).map(({ slug, text }) => ({ slug, text }));
  return { post: found.post, markdown: found.entry.body ?? '', Content, sections };
};

const RELATED_POSTS_LIMIT = 3;

export const findRelatedPosts = async (
  locale: Locale,
  slug: string,
  limit: number = RELATED_POSTS_LIMIT,
): Promise<readonly Post[]> => {
  const posts = await findAllPosts(locale);
  const target = posts.find((post) => post.slug === slug);
  if (target === undefined) {
    return [];
  }

  return posts
    .filter((post) => post.slug !== target.slug)
    .map((post) => ({ post, score: sharedTagCountWith(post, target) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || byNewestFirst(a.post, b.post))
    .slice(0, limit)
    .map(({ post }) => post);
};
