// El curso básico como lista: módulos con sus lecciones y cuáles ya están abiertas. Los textos viven en cats.ts.
import { COURSE } from './cats';

export type Leccion = { n: string; title: string; slug: string | null; min?: number; img?: string };

const abierta = (slug: string) => COURSE.preview.find(p => p.slug === slug);
export const href = (slug: string) => `/cursos/basico/${slug}/`;

const intro = abierta('intro')!;
export const INTRO: Leccion = { n: 'Intro', title: 'Cómo funciona el curso', slug: 'intro', min: intro.min, img: intro.img };

export const MODULOS = COURSE.modules.map(m => ({
  n: m.n,
  title: m.title,
  desc: m.desc,
  out: m.out,
  img: `/img/curso/m${m.n}.webp`,
  abierto: !!m.preview,
  lessons: m.lessons.map((title, i): Leccion => {
    const p = m.preview ? abierta(`${m.n}-${i + 1}`) : undefined;
    return { n: `${m.n}.${i + 1}`, title, slug: p ? p.slug : null, min: p?.min, img: p?.img };
  }),
}));

/** Las que ya se pueden ver, en orden: la introducción y el módulo 1. */
export const ABIERTAS: Leccion[] = [INTRO, ...MODULOS.flatMap(m => m.lessons).filter(l => l.slug)];
/** Todos los videos del curso: las veinte lecciones y la introducción. */
export const VIDEOS = COURSE.stats.lecciones + 1;

/** A dónde va quien todavía no tiene cuenta. */
export const crearCuenta = (next = '/cursos/basico/') => `/cursos/cuenta/?m=crear&next=${encodeURIComponent(next)}`;
