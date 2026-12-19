// The contact form in the browser: checks each field once the visitor leaves it, keeps checking it as they
// type, lets the mascot remark on what is hard to believe and posts the message. Once the visitor tries to send,
// what the mascot does not believe stops the form too, marked in red like any other error.
import { doubtAbout, type Doubt } from '@/features/contact/contact-doubts';
import {
  CONTACT_LIMITS,
  isValidField,
  readContactMessage,
  type ContactField,
} from '@/features/contact/contact-message';
import { unlockAchievements } from '@/shared/achievements/store';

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

type Painting = {
  /** The visitor has left the field, or tried to send. */
  readonly touched: boolean;
  /** The mascot may speak: the field is touched or the visitor paused typing. */
  readonly remarks: boolean;
  /** The visitor tried to send: a doubt now fails the field. */
  readonly doubtsFail: boolean;
};

/**
 * Paints one field: tick when right, error once touched, and the mascot's remark when it doubts what it reads,
 * right or wrong. Returns whether the field may be sent.
 */
const paintField = (form: HTMLFormElement, field: ContactField, painting: Painting): boolean => {
  const container = form.querySelector<HTMLElement>(`[data-field="${field}"]`);
  const control = controlOf(form, field);
  if (!container || !control) return true;

  const isValid = isValidField(field, control.value);
  const doubt = painting.remarks || painting.doubtsFail ? doubtAbout(field, control.value) : undefined;
  const isDoubtFailing = painting.doubtsFail && doubt !== undefined;
  const showsError = painting.touched && !isValid;
  const fails = showsError || isDoubtFailing;

  // A tick beside "I don't believe you" would contradict the mascot.
  container.dataset.state = fails ? 'invalid' : doubt ? 'doubted' : isValid ? 'valid' : '';
  container.toggleAttribute('data-doubt-failing', isDoubtFailing);
  control.toggleAttribute('aria-invalid', fails);
  const error = container.querySelector<HTMLElement>('[data-error]');
  if (error) error.hidden = !showsError;

  const remark = container.querySelector<HTMLElement>('[data-doubt]');
  const remarkText = container.querySelector<HTMLElement>('[data-doubt-text]');
  if (remark && remarkText) {
    const text = doubt ? doubtText(form, doubt) : '';
    if (remarkText.textContent !== text) remarkText.textContent = text;
    remark.hidden = doubt === undefined;
  }
  // Each kind of remark is an easter egg: the first time the mascot says it, it unlocks an achievement.
  if (doubt) unlockAchievements([`contact/${doubt}`]);
  return isValid && !isDoubtFailing;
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
  if (failure) {
    failure.hidden = false;
    failure.focus({ preventScroll: true });
    const actions = failure.closest('.actions') ?? failure;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    actions.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'nearest' });
  }
  // A Turnstile token is good for one check: ask for a new one before the next try.
  (window as TurnstileWindow).turnstile?.reset();
};

export const setUpContactForm = (form: HTMLFormElement) => {
  const touched = new Set<ContactField>();
  const pendingRemarks = new Map<ContactField, number>();
  let triedToSend = false;
  const painting = (field: ContactField, remarks = touched.has(field)): Painting => ({
    touched: touched.has(field),
    remarks,
    doubtsFail: triedToSend,
  });

  FIELDS.forEach((field) => {
    const control = controlOf(form, field);
    control?.addEventListener('blur', () => {
      if (control.value.trim().length > 0) touched.add(field);
      paintField(form, field, painting(field));
    });
    control?.addEventListener('input', () => {
      if (field === 'message') paintCounter(form);
      paintField(form, field, painting(field));
      window.clearTimeout(pendingRemarks.get(field));
      pendingRemarks.set(
        field,
        window.setTimeout(() => paintField(form, field, painting(field, true)), REMARK_DELAY_MS),
      );
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const failure = form.querySelector<HTMLElement>('[data-failure]');
    if (failure) failure.hidden = true;
    FIELDS.forEach((field) => touched.add(field));
    triedToSend = true;
    // Paint every field before choosing where to go: a short-circuiting find would leave the rest unmarked.
    const failingFields = FIELDS.filter((field) => !paintField(form, field, painting(field, true)));
    const status = form.querySelector<HTMLElement>('[data-status]');
    if (status) {
      status.textContent = failingFields.length > 0 ? (form.dataset.review ?? '') : '';
      status.toggleAttribute('data-error', failingFields.length > 0);
    }
    const firstFailing = failingFields[0];
    if (firstFailing) {
      controlOf(form, firstFailing)?.focus();
      return;
    }
    void post(form);
  });
};
