// What makes the mascot raise an eyebrow: a field that is valid but hard to believe.
// While typing a doubt is only a remark; once the visitor tries to send, it stops the form (contact-form.ts).
import type { ContactField, ContactMessage } from '@/features/contact/contact-message';

export type Doubt = 'unbelievable' | 'unreadable' | 'shouting';

const PLACEHOLDER_WORDS = ['test', 'prueba', 'asdf', 'qwerty', 'aaaa', 'xxx', 'nombre', 'name', 'foo', 'bar'];
const PLACEHOLDER_DOMAINS = ['example.com', 'ejemplo.com', 'test.com', 'x.com', 'a.com', 'asdf.com', 'mail.com'];

const REPEATED_CHARACTER = /(.)\1{3,}/u;
// Five consonants in a row hardly happen in Spanish or English words, and always when a hand slides on a keyboard.
const KEYBOARD_MASH = /[bcdfghjklmnñpqrstvwxz]{5,}/iu;
const LETTER = /\p{L}/u;
// Letters, accents, spaces, apostrophes, hyphens and dots: what real names are made of.
const NAME_CHARACTERS = /^[\p{L}\p{M}' .-]+$/u;
// Long Spanish names exist: "María de los Ángeles García de la Torre Pérez".
const LONGEST_BELIEVABLE_NAME = 60;
// A word this long is a hand on the keyboard, not a name.
const LONGEST_BELIEVABLE_WORD = 20;
// A hand going back and forth on the keyboard: two letters three times ("jajaja") or three or four letters
// twice in a row ("sdasdasd").
const REPEATED_CHUNK = /(\p{L}{2})\1{2,}|(\p{L}{3,4})\2/iu;
// Particles join a name's parts ("de los", "van der") without being one, so they do not count as words.
const NAME_PARTICLES = new Set([
  'de',
  'del',
  'la',
  'las',
  'los',
  'y',
  'e',
  'i',
  'da',
  'das',
  'do',
  'dos',
  'di',
  'du',
  'van',
  'von',
  'der',
  'den',
  'le',
  'al',
  'bin',
  'ben',
]);
const MOST_WORDS_IN_A_NAME = 5;

const countNameWords = (name: string): number =>
  name.split(/\s+/).filter((word) => !NAME_PARTICLES.has(word.toLowerCase())).length;

const isPlaceholderWord = (text: string): boolean =>
  PLACEHOLDER_WORDS.some((word) => text.toLowerCase().replace(/[^a-z]/g, '') === word);

const doubtAboutName = (name: string): Doubt | undefined =>
  !NAME_CHARACTERS.test(name) ||
  !LETTER.test(name) ||
  name.length > LONGEST_BELIEVABLE_NAME ||
  countNameWords(name) > MOST_WORDS_IN_A_NAME ||
  name.split(/\s+/).some((word) => word.length > LONGEST_BELIEVABLE_WORD) ||
  REPEATED_CHUNK.test(name) ||
  REPEATED_CHARACTER.test(name) ||
  KEYBOARD_MASH.test(name) ||
  isPlaceholderWord(name)
    ? 'unbelievable'
    : undefined;

const doubtAboutEmail = (email: string): Doubt | undefined => {
  const [local = '', domain = ''] = email.toLowerCase().split('@');
  return isPlaceholderWord(local) ||
    PLACEHOLDER_DOMAINS.includes(domain) ||
    REPEATED_CHARACTER.test(local) ||
    REPEATED_CHUNK.test(local) ||
    KEYBOARD_MASH.test(local)
    ? 'unbelievable'
    : undefined;
};

const doubtAboutMessage = (message: string): Doubt | undefined => {
  const words = message.split(/\s+/).filter((word) => LETTER.test(word));
  const mashed = words.filter((word) => KEYBOARD_MASH.test(word) || REPEATED_CHARACTER.test(word));
  if (words.length === 0 || mashed.length * 3 >= words.length) return 'unreadable';

  const letters = message.replace(/[^\p{L}]/gu, '');
  const shouts = letters.length >= 12 && letters === letters.toUpperCase() && letters !== letters.toLowerCase();
  return shouts ? 'shouting' : undefined;
};

const DOUBTS: Record<ContactField, (value: string) => Doubt | undefined> = {
  name: doubtAboutName,
  email: doubtAboutEmail,
  message: doubtAboutMessage,
};

/** The doubt one field raises, if any. Empty fields raise none: that is the form's job. */
export const doubtAbout = (field: ContactField, value: string): Doubt | undefined => {
  const text = value.trim();
  return text.length === 0 ? undefined : DOUBTS[field](text);
};

export const doubtsAbout = (contact: ContactMessage): Partial<Record<ContactField, Doubt>> =>
  Object.fromEntries(
    (Object.keys(DOUBTS) as ContactField[])
      .map((field) => [field, doubtAbout(field, contact[field])] as const)
      .filter(([, doubt]) => doubt !== undefined),
  );
