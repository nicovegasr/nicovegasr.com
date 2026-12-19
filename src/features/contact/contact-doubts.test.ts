import { describe, expect, it } from 'vitest';
import { doubtAbout, doubtsAbout } from '@/features/contact/contact-doubts';

describe('doubtAbout', () => {
  it.each([
    'Ana López',
    'María José',
    "O'Brien",
    'Zhāng Wěi',
    'Íñigo',
    'María de los Ángeles García de la Torre',
    'Ludwig van der Berg',
  ])('believes the name %s', (name) => {
    expect(doubtAbout('name', name)).toBeUndefined();
  });

  it.each([
    'asdf',
    'Test',
    'Pepe123',
    'aaaaaa',
    'sdfghjk',
    '!!!',
    'nombre',
    'sdasdasdasdasdasdasdasdasdasd',
    'Jajaja',
    'limpiar · 🔴 se está yendo de madre) y',
    'el que lo lea es tonto y además lo sabe',
  ])('doubts the name %s', (name) => {
    expect(doubtAbout('name', name)).toBe('unbelievable');
  });

  it.each(['ana@gmail.com', 'nico.vegas@empresa.es', 'hola@studio.dev'])('believes the address %s', (email) => {
    expect(doubtAbout('email', email)).toBeUndefined();
  });

  it.each([
    'asdasdasd@gmail.com',
    'sdasdasd@gmail.com',
    'aasdkslandksnald',
    'test@gmail.com',
    'ana@example.com',
    'ada@ejemplo.com',
    'a@x.com',
    'qwerty@yahoo.es',
    'aaaa@b.co',
  ])('doubts the address %s', (email) => {
    expect(doubtAbout('email', email)).toBe('unbelievable');
  });

  it('reads an ordinary message without remarks', () => {
    expect(doubtAbout('message', 'Tengo una idea para una app de reservas y no sé por dónde empezar.')).toBeUndefined();
  });

  it('cannot read a keyboard mash', () => {
    expect(doubtAbout('message', 'sdfghjkl qwrtzxcv asdkfjh')).toBe('unreadable');
  });

  it('cannot read a message without words', () => {
    expect(doubtAbout('message', '1234 !!!! ????')).toBe('unreadable');
  });

  it('hears a message written in capitals', () => {
    expect(doubtAbout('message', 'NECESITO UNA WEB PARA MAÑANA URGENTE')).toBe('shouting');
  });

  it('lets a short acronym pass', () => {
    expect(doubtAbout('message', 'Hola, ¿haces APIs REST en AWS para una pyme?')).toBeUndefined();
  });

  it('leaves empty fields to the validation', () => {
    expect(doubtAbout('name', '  ')).toBeUndefined();
  });
});

describe('doubtsAbout', () => {
  it('names only the fields it doubts', () => {
    expect(
      doubtsAbout({ name: 'asdf', email: 'ana@gmail.com', message: 'Quiero montar una tienda online para mi taller.' }),
    ).toEqual({ name: 'unbelievable' });
  });
});
