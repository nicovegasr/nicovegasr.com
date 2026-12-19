// Local editing of posts: a dev-server-only endpoint that reads a post's blocks and rewrites the edited ones.
// It exists only while `astro dev` runs; the static build has no server and never includes it.
import type { IncomingMessage, ServerResponse } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import type { AstroIntegration } from 'astro';
import { blockSources, postFilePath, replaceBlocks, splitPost, type BlockEdit } from './post-file';
import { POST_EDITOR_ENDPOINT, POST_EDITOR_HEADER } from './post-editor-contract';

const LARGEST_BODY_BYTES = 1_000_000;

type SaveRequest = { locale?: string; slug?: string; blockCount?: number; edits?: BlockEdit[] };

const readJson = async (request: IncomingMessage): Promise<SaveRequest> => {
  let raw = '';
  for await (const chunk of request) {
    raw += chunk;
    if (raw.length > LARGEST_BODY_BYTES) throw new Error('Body too large');
  }
  return JSON.parse(raw) as SaveRequest;
};

const isEditList = (edits: unknown): edits is BlockEdit[] =>
  Array.isArray(edits) &&
  edits.every((edit) => Number.isInteger(edit?.index) && typeof edit?.source === 'string' && edit.source.trim() !== '');

export const postEditor = (): AstroIntegration => ({
  name: 'post-editor',
  hooks: {
    'astro:server:setup': ({ server }) => {
      const root = server.config.root;

      const handle = async (request: IncomingMessage, response: ServerResponse, next: () => void): Promise<void> => {
        const url = new URL(request.url ?? '/', 'http://localhost');
        if (url.pathname !== POST_EDITOR_ENDPOINT) return next();
        const reply = (status: number, payload: object) => {
          response.statusCode = status;
          response.setHeader('Content-Type', 'application/json');
          response.end(JSON.stringify(payload));
        };
        if (request.headers[POST_EDITOR_HEADER] !== '1') return reply(403, { error: 'Missing editor header' });

        try {
          if (request.method === 'GET') {
            const path = postFilePath(root, url.searchParams.get('locale') ?? '', url.searchParams.get('slug') ?? '');
            if (path === null) return reply(400, { error: 'Unknown post' });
            return reply(200, { blocks: blockSources(splitPost(await readFile(path, 'utf8')).body) });
          }
          if (request.method === 'POST') {
            const { locale = '', slug = '', blockCount, edits } = await readJson(request);
            const path = postFilePath(root, locale, slug);
            if (path === null || typeof blockCount !== 'number' || !isEditList(edits)) {
              return reply(400, { error: 'Invalid request' });
            }
            const { frontMatter, body } = splitPost(await readFile(path, 'utf8'));
            const edited = replaceBlocks(body, blockCount, edits);
            if (edited === null) return reply(409, { error: 'The file changed; reload the page' });
            await writeFile(path, frontMatter + edited);
            return reply(200, { saved: edits.length });
          }
          return reply(405, { error: 'Method not allowed' });
        } catch (error) {
          return reply(500, { error: error instanceof Error ? error.message : 'Could not save' });
        }
      };

      server.middlewares.use((request, response, next) => {
        void handle(request, response, next);
      });
    },
  },
});
