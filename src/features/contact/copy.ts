import { defineCopy } from '@/i18n/copy';

const es = {
  title: 'Contacto',
  metaDescription: 'Escribe a Nicolás Vegas: en qué te puede ayudar y un formulario para contarle tu proyecto.',
  kicker: '¿Hablamos?',
  hello: '¡hola!',
  lead: 'Si tienes una idea o un proyecto entre manos, cuéntamelo. Te respondo al correo que me dejes.',
  helpTitle: 'En qué puedo ayudarte',
  idea: {
    kicker: 'Si tienes una idea',
    title: '¿Tienes una idea y no sabes por dónde empezar?',
    detail: 'Te ayudo a convertirla en algo que funcione, aunque no sepas nada de tecnología.',
    steps: [
      'Entiendo qué necesitas, con tus palabras.',
      'Te propongo lo más sencillo que lo resuelva, sin tecnología que no se justifique.',
      'Pongo en marcha la solución, con herramientas que ya existen o desarrollando algo a medida.',
    ],
  },
  business: {
    kicker: 'Si tienes un negocio',
    title: '¿Hay algo en tu negocio que debería funcionar mejor?',
    detail:
      'Procesos a mano, información repartida entre herramientas, tareas repetitivas o errores que te cuestan tiempo y dinero. Te ayudo a ver dónde está el problema y a resolverlo de la forma más sencilla.',
  },
  systemsTitle: 'Si ya tienes un sistema',
  helpLead: 'Problemas que ya he resuelto, con el resultado que dejaron.',
  // Most figures repeat the trail's explainers on the home page: change both together.
  help: [
    {
      problem: '¿Procesos pesados que se caen a medias o duplican trabajo?',
      result: '1.000.000',
      caption: 'registros en 5 minutos',
      detail:
        'Procesamiento asíncrono bajo mucha carga: lotes, reintentos, leases para repartir el trabajo e idempotencia, para que repetir nunca duplique.',
    },
    {
      problem: '¿Tu equipo despliega en Kubernetes sin saber qué pasa dentro?',
      result: 'Visión',
      caption: 'de cómo funciona, para todo el equipo de desarrollo',
      detail: 'Explico cómo se despliega una aplicación y dónde mirar cuando una subida falla: pods, eventos y logs.',
    },
    {
      problem: '¿Un fallo que nadie sabe explicar?',
      result: 'Causa raíz',
      caption: 'aislando campo a campo un log que no llegaba',
      detail: 'Formulo hipótesis, reproduzco el problema aislado y sigo logs y métricas hasta entenderlo.',
    },
    {
      problem: '¿Una consulta lenta entre millones de filas?',
      result: '+100K → 4',
      caption: 'páginas de PostgreSQL leídas para encontrar 1 fila entre 10 millones',
      detail: 'Diseño para el volumen cuando el problema lo requiere: índices, particionado e integridad referencial.',
    },
    {
      problem: '¿Tu equipo quiere trabajar con IA sin perder el control del código?',
      result: 'Guardarraíles',
      caption: 'en la memoria de cada agente, no solo en un repositorio',
      detail:
        'Sé cómo funcionan los agentes por dentro (contexto, herramientas y memoria) y ayudo a cada desarrollador a integrarlos en su día a día: qué delegar, con qué criterios y cómo revisar lo que entregan.',
    },
  ],
  formTitle: 'Escríbeme',
  fields: {
    name: 'Nombre',
    email: 'Tu correo',
    message: 'Mensaje',
  },
  placeholders: {
    name: 'Ada Lovelace',
    email: 'ada@ejemplo.com',
    message: 'Una idea, un problema, un proyecto… cuéntamelo con tus palabras',
  },
  hints: {
    email: 'Solo para responderte; no lo comparto con nadie.',
  },
  invalid: {
    name: 'Dime cómo te llamas.',
    email: 'Revisa el correo: algo como nombre@dominio.com.',
    message: 'Cuéntame un poco más, al menos 20 caracteres.',
  },
  doubts: {
    unbelievable: 'no te creo',
    unreadable: 'eso no hay quien lo lea',
    shouting: 'sin gritar, que te oigo',
  },
  characters: 'caracteres',
  review: 'Revisa lo marcado en rojo antes de enviarlo.',
  send: 'Enviar',
  sending: 'Enviando…',
  sentTitle: '¡Recibido!',
  sent: 'Te respondo al correo que me has dejado.',
  failed: 'No se ha podido enviar. Prueba otra vez o escríbeme directamente a',
  verifying: 'Espera un momento a que termine la comprobación anti-spam.',
};

const en: typeof es = {
  title: 'Contact',
  metaDescription: 'Write to Nicolás Vegas: what he can help you with and a form to tell him about your project.',
  kicker: 'Shall we talk?',
  hello: 'hi!',
  lead: 'If you have an idea or a project in hand, tell me about it. I will reply to the address you leave.',
  helpTitle: 'What I can help you with',
  idea: {
    kicker: 'If you have an idea',
    title: 'Have an idea and do not know where to start?',
    detail: 'I help you turn it into something that works, even if you know nothing about technology.',
    steps: [
      'I understand what you need, in your own words.',
      'I propose the simplest thing that solves it, without technology it does not justify.',
      'I put the solution to work, with tools that already exist or by building something to measure.',
    ],
  },
  business: {
    kicker: 'If you run a business',
    title: 'Is there something in your business that should work better?',
    detail:
      'Manual processes, information scattered across tools, repetitive tasks or mistakes that cost you time and money. I help you see where the problem is and solve it the simplest way.',
  },
  systemsTitle: 'If you already have a system',
  helpLead: 'Problems I have already solved, with the result they left.',
  help: [
    {
      problem: 'Heavy jobs that fail halfway or do the work twice?',
      result: '1,000,000',
      caption: 'records in 5 minutes',
      detail:
        'Asynchronous processing under heavy load: batches, retries, leases to share out the work and idempotency, so repeating never duplicates.',
    },
    {
      problem: 'Your team deploys to Kubernetes without knowing what happens inside?',
      result: 'Insight',
      caption: 'into how it works, for the whole development team',
      detail: 'I explain how an application is deployed and where to look when a release fails: pods, events and logs.',
    },
    {
      problem: 'A failure nobody can explain?',
      result: 'Root cause',
      caption: 'isolating, field by field, a log that never arrived',
      detail:
        'I form hypotheses, reproduce the problem in isolation and follow logs and metrics until I understand it.',
    },
    {
      problem: 'A slow query among millions of rows?',
      result: '100K+ → 4',
      caption: 'PostgreSQL pages read to find 1 row among 10 million',
      detail: 'I design for volume when the problem calls for it: indexes, partitioning and referential integrity.',
    },
    {
      problem: 'Your team wants to work with AI without losing control of the code?',
      result: 'Guardrails',
      caption: "in every agent's memory, not just in a repository",
      detail:
        'I know how agents work inside (context, tools and memory) and help each developer bring them into their daily work: what to delegate, with which criteria and how to review what they deliver.',
    },
  ],
  formTitle: 'Write to me',
  fields: {
    name: 'Name',
    email: 'Your email',
    message: 'Message',
  },
  placeholders: {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    message: 'An idea, a problem, a project… tell me in your own words',
  },
  hints: {
    email: 'Only to reply to you; I never share it.',
  },
  invalid: {
    name: 'Tell me your name.',
    email: 'Check the address: something like name@domain.com.',
    message: 'Tell me a little more, at least 20 characters.',
  },
  doubts: {
    unbelievable: "I don't believe you",
    unreadable: 'nobody can read that',
    shouting: 'no need to shout, I can hear you',
  },
  characters: 'characters',
  review: 'Check what is marked in red before sending it.',
  send: 'Send',
  sending: 'Sending…',
  sentTitle: 'Received!',
  sent: 'I will reply to the address you left.',
  failed: 'It could not be sent. Try again or write to me directly at',
  verifying: 'Wait a moment for the spam check to finish.',
};

export const contactCopy = defineCopy({ es, en });

export type ContactCopy = typeof es;
