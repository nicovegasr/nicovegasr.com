# Contact mailer

The worker behind the contact form (`/contacto/`, `/en/contact/`). The page posts to `/api/contact`, a Pages Function (`functions/api/contact.ts`) that hands the request to this worker through a service binding, because Pages Functions cannot send email.

It checks the Turnstile token, reads the message with the same rules as the form (`src/features/contact/contact-message.ts`) and sends it with Cloudflare Email Service to my verified inbox, with the visitor's address as `Reply-To`.

## Set up once

1. Cloudflare → `nicovegasr.com` → Email: enable Email Routing, verify `nicovegasr@gmail.com` as a destination address and onboard the domain for sending.
2. Turnstile: create a widget for `nicovegasr.com` (and `localhost` for testing).
3. From this folder: `npx wrangler deploy`, then `npx wrangler secret put TURNSTILE_SECRET` with the widget's secret key.
4. Pages project → Settings:
   - Bindings → Service binding `CONTACT_MAILER` → worker `contact-mailer` (production and preview).
   - Variables → `PUBLIC_TURNSTILE_SITE_KEY` with the widget's site key (read at build time).
5. Redeploy the site.

Without `PUBLIC_TURNSTILE_SITE_KEY` the form uses Cloudflare's test key, which the real secret refuses: the form shows its error and the address to write to directly.
