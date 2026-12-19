import { describe, expect, it } from 'vitest';
import { CONTACT_LIMITS, describeContactMessage, readContactMessage } from '@/features/contact/contact-message';

const validInput = { name: 'Ana López', email: 'ana@example.com', message: 'Hola, tengo un proyecto.' };

describe('readContactMessage', () => {
  it('accepts a complete message and trims every field', () => {
    expect(
      readContactMessage({ name: ' Ana López ', email: ' ana@example.com ', message: ' Hola, tengo un proyecto. ' }),
    ).toEqual({
      kind: 'valid',
      contact: { name: 'Ana López', email: 'ana@example.com', message: 'Hola, tengo un proyecto.' },
    });
  });

  it('names every empty field', () => {
    expect(readContactMessage({ name: ' ', email: '', message: '' })).toEqual({
      kind: 'invalid',
      fields: ['name', 'email', 'message'],
    });
  });

  it('refuses an address without a domain', () => {
    expect(readContactMessage({ ...validInput, email: 'ana@example' })).toEqual({
      kind: 'invalid',
      fields: ['email'],
    });
  });

  it.each([
    'http://localhost:4391/contacto/@gmail.com',
    'ana@@gmail.com',
    'ana lopez@gmail.com',
    'ana@gmail',
    '.ana@gmail.com',
  ])('refuses the address %s', (email) => {
    expect(readContactMessage({ ...validInput, email })).toEqual({ kind: 'invalid', fields: ['email'] });
  });

  it.each(['ana.lopez+web@gmail.com', 'nico_v@empresa.co.uk', 'A.B@Sub-Dominio.ES'])(
    'accepts the address %s',
    (email) => {
      expect(readContactMessage({ ...validInput, email }).kind).toBe('valid');
    },
  );

  it('refuses a message over its limit', () => {
    const message = 'a'.repeat(CONTACT_LIMITS.message.max + 1);

    expect(readContactMessage({ ...validInput, message })).toEqual({ kind: 'invalid', fields: ['message'] });
  });

  it('keeps the name on one line, so it cannot add a header to the subject', () => {
    const reading = readContactMessage({ ...validInput, name: 'Ana\r\nBcc: someone@example.com' });

    expect(reading).toEqual({
      kind: 'valid',
      contact: { ...validInput, name: 'Ana Bcc: someone@example.com' },
    });
  });

  it('refuses a message too short to say anything', () => {
    expect(readContactMessage({ ...validInput, message: 'Hola' })).toEqual({ kind: 'invalid', fields: ['message'] });
  });

  it('refuses a one-letter name', () => {
    expect(readContactMessage({ ...validInput, name: 'A' })).toEqual({ kind: 'invalid', fields: ['name'] });
  });

  it('treats anything that is not an object as an empty form', () => {
    expect(readContactMessage('hola')).toEqual({ kind: 'invalid', fields: ['name', 'email', 'message'] });
  });

  it('ignores fields that are not text', () => {
    expect(readContactMessage({ ...validInput, name: 42 })).toEqual({ kind: 'invalid', fields: ['name'] });
  });
});

describe('describeContactMessage', () => {
  it('puts the sender in the subject and how to answer at the top of the text', () => {
    expect(describeContactMessage(validInput, 'es')).toEqual({
      subject: 'Contacto desde nicovegasr.com: Ana López',
      text: 'Ana López <ana@example.com> (es)\n\nHola, tengo un proyecto.',
    });
  });
});
