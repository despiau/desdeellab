import * as I from './icons';

export const CAT_ICON: Record<string, I.IconData> = {
  'bajar-de-peso': I.weight,
  hormonas: I.dna,
  recuperacion: I.dumbbell,
  longevidad: I.hourglass,
  cerebro: I.brain,
  'como-se-usan': I.syringe,
  calidad: I.shield,
  noticias: I.news,
  canal: I.megaphone,
};

export const COURSE = {
  stats: { modulos: 6, lecciones: 20, preguntas: 40, cursos: 3 },
  preview: [
    { n: '0.0', slug: 'intro', title: 'Introducción: cómo funciona el curso', min: 5, img: '/cursos/basico/f/intro/01.webp' },
    { n: '1.1', slug: '1-1', title: '¿Qué es un péptido?', min: 6, img: '/cursos/basico/f/1-1/09.webp' },
    { n: '1.2', slug: '1-2', title: 'Péptido, proteína, molécula pequeña y coenzima', min: 5, img: '/cursos/basico/f/1-2/09.webp' },
    { n: '1.3', slug: '1-3', title: 'Por qué casi todos se inyectan', min: 5, img: '/cursos/basico/f/1-3/04.webp' },
    { n: '1.4', slug: '1-4', title: 'Por qué un compuesto tiene cinco nombres', min: 5, img: '/cursos/basico/f/1-4/01.webp' },
  ],
  modules: [
    {
      n: 1,
      title: 'Qué es un péptido, y qué no lo es',
      desc: 'La pieza, la unión y el tamaño. Al final sabes mirar un vial y decir si lo que hay adentro es un péptido.',
      out: 'Mirar un vial y saber si lo que hay adentro es un péptido.',
      preview: true,
      lessons: ['¿Qué es un péptido?', 'Péptido, proteína, molécula pequeña y coenzima', 'Por qué casi todos se inyectan', 'Por qué un compuesto tiene cinco nombres'],
    },
    {
      n: 2,
      title: 'Cómo actúa en el cuerpo',
      desc: 'Receptores, vida media y las tres palabras que vas a ver en todas partes.',
      out: 'Entender receptores, vida media y la diferencia entre agonista, antagonista y análogo.',
      lessons: ['Receptores: la llave y la cerradura', 'Vida media: el número que decide la frecuencia', 'Agonista, antagonista y análogo'],
    },
    {
      n: 3,
      title: 'Las nueve familias',
      desc: 'El mapa completo. Al final sabes a qué familia pertenece cualquier compuesto que te mencionen y qué sistema toca.',
      out: 'Ubicar cualquier compuesto en su familia y saber qué sistema toca.',
      lessons: ['El mapa: qué sistema toca cada familia', 'Recorrido 1: metabólicos, crecimiento, reparación, mitocondrial', 'Recorrido 2: neuro, inmunes, melanocortinas, piel y biorreguladores'],
    },
    {
      n: 4,
      title: 'Cómo se estudia un péptido',
      desc: 'De la placa de laboratorio a la aprobación. Esto es lo que te permite juzgar cualquier afirmación que leas.',
      out: 'Distinguir un resultado en células, en animales y en humanos, y qué significa cada fase.',
      lessons: ['In vitro, animales y humanos', 'Las fases 1, 2 y 3', 'Qué significa aprobado por la FDA', 'Por qué muchos nunca llegan a un ensayo'],
    },
    {
      n: 5,
      title: 'El mercado',
      desc: 'RUO, compounding y por qué tu médico nunca estudió esto. El módulo que explica cómo llegó todo esto a tus manos.',
      out: 'Saber qué significa Research Use Only y qué es compounding.',
      lessons: ['Qué significa Research Use Only', 'Compounding y lo que cambió en 2026', 'Por qué tu médico nunca estudió esto'],
    },
    {
      n: 6,
      title: 'Leer evidencia sin ser científico',
      desc: 'El módulo que te deja listo para el resto del curso y para cualquier cosa que leas después.',
      out: 'Leer un estudio y hacer la pregunta que resuelve casi todo: medido cómo.',
      lessons: ['Los niveles de evidencia, de A a E', 'Grupo control, placebo y por qué una foto no es dato', 'La pregunta que resuelve casi todo: medido cómo'],
    },
  ],
  path: [
    { n: '01', name: 'Básico', desc: 'Qué son los péptidos, los tipos y las categorías. Sin una sola dosis, a propósito.', now: true },
    { n: '02', name: 'Intermedio', desc: 'Los usos: qué se ha medido en humanos y qué se queda todavía en animales.' },
    { n: '03', name: 'Avanzado', desc: 'Dosificaciones, reconstitución y cómo se manufactura un péptido.' },
  ],
};
