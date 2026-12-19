// What a visitor sends from the contact form. The browser and the mailer worker read it with the same rules,
// so the form never accepts what the worker would refuse.

export type ContactMessage = {
  readonly name: string;
  readonly email: string;
  readonly message: string;
};

export type ContactField = keyof ContactMessage;

/** Shortest and longest text each field accepts, once trimmed. */
export const CONTACT_LIMITS: Record<ContactField, { readonly min: number; readonly max: number }> = {
  name: { min: 2, max: 100 },
  email: { min: 6, max: 254 },
  message: { min: 20, max: 5000 },
};

export type ContactReading =
  | { readonly kind: 'valid'; readonly contact: ContactMessage }
  | { readonly kind: 'invalid'; readonly fields: readonly ContactField[] };

// Deliberately loose: one @, something on each side and a dot in the domain. The reply proves the rest.
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const textOf = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

// A name goes into the subject line, where a line break would start a new header.
const singleLine = (text: string): string => text.replace(/\s+/g, ' ');

/** Whether one field, as the visitor typed it, would be accepted. */
export const isValidField = (field: ContactField, value: string): boolean => {
  const text = field === 'name' ? singleLine(value.trim()) : value.trim();
  const { min, max } = CONTACT_LIMITS[field];
  const fitsLimits = text.length >= min && text.length <= max;
  return field === 'email' ? fitsLimits && EMAIL_SHAPE.test(text) : fitsLimits;
};

export const readContactMessage = (input: unknown): ContactReading => {
  const fields = typeof input === 'object' && input !== null ? (input as Record<string, unknown>) : {};
  const contact: ContactMessage = {
    name: singleLine(textOf(fields.name)),
    email: textOf(fields.email),
    message: textOf(fields.message),
  };

  const invalidFields = (Object.keys(CONTACT_LIMITS) as ContactField[]).filter(
    (field) => !isValidField(field, contact[field]),
  );

  return invalidFields.length === 0 ? { kind: 'valid', contact } : { kind: 'invalid', fields: invalidFields };
};

/** The email I receive: who wrote, how to answer and what they said. */
export const describeContactMessage = (contact: ContactMessage, locale: string) => ({
  subject: `Contacto desde nicovegasr.com: ${contact.name}`,
  text: [`${contact.name} <${contact.email}> (${locale})`, '', contact.message].join('\n'),
});
