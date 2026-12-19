// What a visitor sends from the contact form. The browser and the mailer worker read it with the same rules,
// so the form never accepts what the worker would refuse.

export type ContactMessage = {
  readonly name: string;
  readonly email: string;
  readonly message: string;
};

export type ContactField = keyof ContactMessage;

export const CONTACT_LIMITS: Record<ContactField, number> = { name: 100, email: 254, message: 5000 };

export type ContactReading =
  | { readonly kind: 'valid'; readonly contact: ContactMessage }
  | { readonly kind: 'invalid'; readonly fields: readonly ContactField[] };

// Deliberately loose: one @, something on each side and a dot in the domain. The reply proves the rest.
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const textOf = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

// A name goes into the subject line, where a line break would start a new header.
const singleLine = (text: string): string => text.replace(/\s+/g, ' ');

const isWithinLimit = (field: ContactField, text: string): boolean =>
  text.length > 0 && text.length <= CONTACT_LIMITS[field];

export const readContactMessage = (input: unknown): ContactReading => {
  const fields = typeof input === 'object' && input !== null ? (input as Record<string, unknown>) : {};
  const contact: ContactMessage = {
    name: singleLine(textOf(fields.name)),
    email: textOf(fields.email),
    message: textOf(fields.message),
  };

  const invalidFields = (Object.keys(CONTACT_LIMITS) as ContactField[]).filter(
    (field) => !isWithinLimit(field, contact[field]) || (field === 'email' && !EMAIL_SHAPE.test(contact.email)),
  );

  return invalidFields.length === 0 ? { kind: 'valid', contact } : { kind: 'invalid', fields: invalidFields };
};

/** The email I receive: who wrote, how to answer and what they said. */
export const describeContactMessage = (contact: ContactMessage, locale: string) => ({
  subject: `Contacto desde nicovegasr.com: ${contact.name}`,
  text: [`${contact.name} <${contact.email}> (${locale})`, '', contact.message].join('\n'),
});
