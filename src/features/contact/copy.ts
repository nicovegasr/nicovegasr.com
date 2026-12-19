import { defineCopy } from '@/i18n/copy';

const es = {
  title: 'Contacto',
  metaDescription: 'Escribe a Nicolás Vegas: en qué te puede ayudar y un formulario para contarle tu proyecto.',
  kicker: '¿Hablamos?',
  lead: 'Si tienes un proyecto entre manos, cuéntamelo. Te respondo al correo que me dejes.',
  helpTitle: 'En qué puedo ayudarte',
  help: [
    {
      title: 'Dar con la causa de un problema',
      detail: 'Un fallo que no se reproduce, un servicio lento, un log que no llega: lo aíslo hasta entenderlo.',
    },
    {
      title: 'Hacer más fiable lo que ya funciona',
      detail: 'Servicios en producción que fallen menos y se recuperen solos, sin reescribirlos desde cero.',
    },
    {
      title: 'Backend y arquitectura sin complejidad de más',
      detail: 'Entender qué necesita el negocio y construir la solución completa, con la tecnología que se justifique.',
    },
    {
      title: 'Despliegue, observabilidad y automatización',
      detail: 'Cómo se construye, se despliega y se vigila lo que haces, y que lo repetitivo lo haga el sistema.',
    },
  ],
  formTitle: 'Escríbeme',
  fields: {
    name: 'Nombre',
    email: 'Tu correo',
    message: 'Mensaje',
  },
  placeholders: {
    name: 'Cómo te llamas',
    email: 'Donde te respondo',
    message: 'Qué tienes entre manos y en qué te puedo ayudar',
  },
  invalid: {
    name: 'Dime cómo te llamas.',
    email: 'Necesito un correo válido para responderte.',
    message: 'Cuéntame algo en el mensaje.',
  },
  send: 'Enviar',
  sending: 'Enviando…',
  sentTitle: '¡Recibido!',
  sent: 'Te respondo al correo que me has dejado.',
  failed: 'No se ha podido enviar. Prueba otra vez o escríbeme directamente a',
  verifying: 'Espera un momento a que termine la comprobación anti-spam.',
  direct: 'También puedes escribirme directamente a',
};

const en: typeof es = {
  title: 'Contact',
  metaDescription: 'Write to Nicolás Vegas: what he can help you with and a form to tell him about your project.',
  kicker: 'Shall we talk?',
  lead: 'If you have a project in hand, tell me about it. I will reply to the address you leave.',
  helpTitle: 'What I can help you with',
  help: [
    {
      title: 'Finding the cause of a problem',
      detail:
        'A failure that will not reproduce, a slow service, a log that never arrives: I isolate it until I understand it.',
    },
    {
      title: 'Making what already works more reliable',
      detail: 'Production services that fail less and recover on their own, without rewriting them from scratch.',
    },
    {
      title: 'Backend and architecture without extra complexity',
      detail:
        'Understanding what the business needs and building the complete solution, with the technology it justifies.',
    },
    {
      title: 'Deployment, observability and automation',
      detail: 'How your work is built, deployed and monitored, and letting the system do the repetitive parts.',
    },
  ],
  formTitle: 'Write to me',
  fields: {
    name: 'Name',
    email: 'Your email',
    message: 'Message',
  },
  placeholders: {
    name: 'What is your name',
    email: 'Where I reply',
    message: 'What you have in hand and how I can help',
  },
  invalid: {
    name: 'Tell me your name.',
    email: 'I need a valid address to reply.',
    message: 'Tell me something in the message.',
  },
  send: 'Send',
  sending: 'Sending…',
  sentTitle: 'Received!',
  sent: 'I will reply to the address you left.',
  failed: 'It could not be sent. Try again or write to me directly at',
  verifying: 'Wait a moment for the spam check to finish.',
  direct: 'You can also write to me directly at',
};

export const contactCopy = defineCopy({ es, en });

export type ContactCopy = typeof es;
