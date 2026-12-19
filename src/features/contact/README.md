# Contact

The contact page (`/contacto/`, `/en/contact/`): what I can help with and a form that sends the message to my inbox.

## Inside

- `ContactPage.astro`: the page the routes render.
- `components/ContactForm.astro`: the form, its Turnstile check and the browser script that posts it.
- `contact-message.ts`: the rules for a valid message and the email it becomes, with unit tests. The mailer worker uses the same module.
- `copy.ts`: every interface text of the page.

## Notes

- The form posts to `/api/contact` (`functions/api/contact.ts`), which hands it to the `contact-mailer` worker (`workers/contact-mailer/`): it holds the Turnstile secret and the send-email binding.
- The help list repeats what the home page says I bring; change both together.
