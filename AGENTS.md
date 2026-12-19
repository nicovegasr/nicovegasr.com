# Project instructions

- This blog is worked on from the author's workspace, where the private studio
  repository lives at `../../content/blog-studio/`. Before any work, read and follow
  [`../../content/blog-studio/AGENTS.md`](../../content/blog-studio/AGENTS.md): it holds the
  editorial, image and working-material rules. If it is missing, ask for it.
- Before changing code, follow
  [Development and verification](docs/technical/architecture.md#development-and-verification),
  including its rules learned the hard way.
- This repository holds only what the published site uses and its
  documentation; drafts, proposals and any other working material live in the
  studio repository.
- Run `MOCK_CONTACT=success npm run dev` to submit `/contacto/` or `/en/contact/` locally without sending email (dev server only).
- Under `npm run dev`, each post has a local editor (floating "Editar" button, bottom right) that rewrites its markdown body; it never reaches the build, and `post-editor.e2e.ts` checks that against the built site.
