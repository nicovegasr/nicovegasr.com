// The contact form in the browser: checks each field once the visitor leaves it, keeps checking it as they
// type, lets the mascot remark on what is hard to believe and posts the message.
import { doubtAbout, type Doubt } from '@/features/contact/contact-doubts';
import {
  CONTACT_LIMITS,
  isValidField,
  readContactMessage,
  type ContactField,
} from '@/features/contact/contact-message';

const FIELDS: readonly ContactField[] = ['name', 'email', 'message'];
// How long the mascot waits after the last key before it says something.
const REMARK_DELAY_MS = 600;

type TurnstileWindow = Window & { turnstile?: { reset: () => void } };

const controlOf = (form: HTMLFormElement, field: ContactField) =>
  form.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${field}"]`);

const doubtText = (form: HTMLFormElement, doubt: Doubt): string => {
  const texts: Record<Doubt, string | undefined> = {
    unbelievable: form.dataset.doubtUnbelievable,
    unreadable: form.dataset.doubtUnreadable,
    shouting: form.dataset.doubtShouting,
  };
  return texts[doubt] ?? '';
};

/**
 * Paints one field: tick when right, error once touched, and the mascot's remark when it doubts what it reads,
 * right or wrong. Remarks come once the field is touched or the visitor pauses typing.
 */
const paintField = (form: HTMLFormElement, field: ContactField, touched: boolean, remarks = touched): boolean => {
  const container = form.querySelector<HTMLElement>(`[data-field="${field}"]`);
  const control = controlOf(form, field);
  if (!container || !control) return true;

  const isValid = isValidField(field, control.value);
  const showsError = touched && !isValid;
  container.dataset.state = isValid ? 'valid' : showsError ? 'invalid' : '';
  control.toggleAttribute('aria-invalid', showsError);
  const error = container.querySelector<HTMLElement>('[data-error]');
  if (error) error.hidden = !showsError;

  const doubt = remarks ? doubtAbout(field, control.value) : undefined;
  // A tick beside "I don't believe you" would contradict the mascot.
  if (doubt && isValid) container.dataset.state = 'doubted';
  const remark = container.querySelector<HTMLElement>('[data-doubt]');
  const remarkText = container.querySelector<HTMLElement>('[data-doubt-text]');
  if (remark && remarkText) {
    const text = doubt ? doubtText(form, doubt) : '';
    if (remarkText.textContent !== text) remarkText.textContent = text;
    remark.hidden = doubt === undefined;
  }
  return isValid;
};

const paintCounter = (form: HTMLFormElement) => {
  const counter = form.querySelector<HTMLElement>('[data-counter]');
  const message = controlOf(form, 'message');
  if (!counter || !message) return;
  const length = message.value.trim().length;
  counter.textContent = `${length} / ${CONTACT_LIMITS.message.max} ${counter.dataset.counterLabel ?? ''}`;
  counter.classList.toggle('is-short', length > 0 && length < CONTACT_LIMITS.message.min);
};

const showSent = (form: HTMLFormElement) => {
  form.hidden = true;
  const sent = form.closest('.form-card')?.querySelector<HTMLElement>('[data-sent]');
  if (sent) {
    sent.hidden = false;
    sent.focus();
  }
};

const post = async (form: HTMLFormElement) => {
  const data = Object.fromEntries(new FormData(form));
  const reading = readContactMessage(data);
  if (reading.kind === 'invalid') return;

  const status = form.querySelector<HTMLElement>('[data-status]');
  const failure = form.querySelector<HTMLElement>('[data-failure]');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const turnstileToken = data['cf-turnstile-response'];
  if (typeof turnstileToken !== 'string' || turnstileToken.length === 0) {
    if (status) status.textContent = form.dataset.verifying ?? '';
    return;
  }

  if (failure) failure.hidden = true;
  if (status) status.textContent = form.dataset.sending ?? '';
  if (button) button.disabled = true;

  const response = await fetch(form.action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...reading.contact, website: data.website, locale: form.dataset.locale, turnstileToken }),
  }).catch(() => undefined);

  if (status) status.textContent = '';
  if (button) button.disabled = false;

  if (response?.ok) {
    showSent(form);
    return;
  }
  if (failure) failure.hidden = false;
  // A Turnstile token is good for one check: ask for a new one before the next try.
  (window as TurnstileWindow).turnstile?.reset();
};

export const setUpContactForm = (form: HTMLFormElement) => {
  const touched = new Set<ContactField>();
  const pendingRemarks = new Map<ContactField, number>();

  FIELDS.forEach((field) => {
    const control = controlOf(form, field);
    control?.addEventListener('blur', () => {
      if (control.value.trim().length > 0) touched.add(field);
      paintField(form, field, touched.has(field));
    });
    control?.addEventListener('input', () => {
      if (field === 'message') paintCounter(form);
      paintField(form, field, touched.has(field));
      window.clearTimeout(pendingRemarks.get(field));
      pendingRemarks.set(
        field,
        window.setTimeout(() => paintField(form, field, touched.has(field), true), REMARK_DELAY_MS),
      );
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    FIELDS.forEach((field) => touched.add(field));
    // Paint every field before choosing where to go: a short-circuiting find would leave the rest unmarked.
    const invalidFields = FIELDS.filter((field) => !paintField(form, field, true));
    const firstInvalid = invalidFields[0];
    if (firstInvalid) {
      controlOf(form, firstInvalid)?.focus();
      return;
    }
    void post(form);
  });
};
