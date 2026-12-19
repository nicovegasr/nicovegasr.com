// The contact form's mailer: checks Turnstile, reads the message with the form's own rules
// and sends it to my inbox, with the visitor's address as Reply-To.
import { describeContactMessage, readContactMessage } from '../../src/features/contact/contact-message';

type Env = {
  EMAIL: {
    send: (message: {
      to: string;
      from: { email: string; name: string };
      replyTo: { email: string; name: string };
      subject: string;
      text: string;
    }) => Promise<{ messageId: string }>;
  };
  TURNSTILE_SECRET: string;
  CONTACT_FROM: string;
  CONTACT_TO: string;
};

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const json = (status: number, body: Record<string, unknown>): Response => Response.json(body, { status });

const isHuman = async (token: unknown, secret: string, ip: string | null): Promise<boolean> => {
  if (typeof token !== 'string' || token.length === 0) return false;
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const response = await fetch(TURNSTILE_VERIFY_URL, { method: 'POST', body: form });
  const outcome: { success?: boolean } = await response.json();
  return outcome.success === true;
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== 'POST') return json(405, { error: 'method' });

    const body: Record<string, unknown> | null = await request.json().catch(() => null);
    if (body === null) return json(400, { error: 'body' });

    // The hidden field only bots fill: answer as if it went through, so they learn nothing.
    if (typeof body.website === 'string' && body.website.length > 0) return json(200, { sent: true });

    const reading = readContactMessage(body);
    if (reading.kind === 'invalid') return json(422, { error: 'fields', fields: reading.fields });

    if (!(await isHuman(body.turnstileToken, env.TURNSTILE_SECRET, request.headers.get('CF-Connecting-IP')))) {
      return json(403, { error: 'turnstile' });
    }

    const { contact } = reading;
    const locale = body.locale === 'en' ? 'en' : 'es';
    try {
      await env.EMAIL.send({
        to: env.CONTACT_TO,
        from: { email: env.CONTACT_FROM, name: 'nicovegasr.com' },
        replyTo: { email: contact.email, name: contact.name },
        ...describeContactMessage(contact, locale),
      });
    } catch (error) {
      console.error('contact-mailer: send failed', error);
      return json(502, { error: 'send' });
    }
    return json(200, { sent: true });
  },
};
