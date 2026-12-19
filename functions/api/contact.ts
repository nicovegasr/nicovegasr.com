// POST /api/contact: Pages Functions cannot send email, so the request goes as it is to the
// contact-mailer worker through a service binding (CONTACT_MAILER, set in the Pages project).
type Context = {
  request: Request;
  env: { CONTACT_MAILER: { fetch: (request: Request) => Promise<Response> } };
};

export const onRequestPost = ({ request, env }: Context): Promise<Response> => env.CONTACT_MAILER.fetch(request);
