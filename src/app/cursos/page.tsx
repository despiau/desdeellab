import Link from 'next/link';
import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import Reveal from '@/components/Reveal';
import WaitlistForm from '@/components/WaitlistForm';
import CourseSession from '@/components/CourseSession';
import CourseCTA from '@/components/CourseCTA';
import LoopVideo from '@/components/LoopVideo';
import ModuleGrid from '@/components/ModuleGrid';
import StickyCTA from '@/components/StickyCTA';
import { WaitlistButton } from '@/components/Bits';
import BlurIn from '@/components/BlurIn';
import * as I from '@/lib/icons';
import { COURSE } from '@/lib/cats';
import { ABIERTAS, href } from '@/lib/curso';
import { SITE } from '@/lib/site';

// Página que presenta el curso. Sin precio y sin la palabra "gratis": el curso se anuncia como "Pronto" y lo que hay es un preview con cuenta.
const DESC =
  'El curso básico de péptidos de Desde El Lab: 6 módulos y 20 lecciones en video para entender qué son, cómo actúan, cómo se estudian y cómo leer la evidencia. Abre pronto. La introducción y el módulo 1 ya se pueden ver como preview.';

export const metadata: Metadata = {
  title: 'Curso básico de péptidos en español (pronto)',
  description: DESC,
  alternates: { canonical: '/cursos/' },
  openGraph: { title: 'Curso básico de péptidos | Desde El Lab', description: DESC, url: '/cursos/', images: [{ url: '/og-curso.jpg', width: 1200, height: 630 }] },
};

const DENTRO = [
  {
    img: '/cursos/basico/f/1-3/04.webp',
    w: 960,
    h: 540,
    alt: 'Cuadro de la lección 1.3: las enzimas del estómago cortan la cadena del péptido',
    title: 'El video',
    text: 'Cinco o seis minutos, con el laboratorio y las moléculas en 3D.',
  },
  {
    img: '/img/curso/datos-1.webp',
    w: 2160,
    h: 746,
    alt: 'Gráfica de la lección 1.1: la regla del 40, con los aminoácidos de semaglutida, tirzepatida, una cadena de 45 e insulina',
    title: 'Los datos',
    text: 'Las gráficas y los diagramas de la lección, con sus fuentes.',
  },
  {
    img: '/img/curso/datos-3.webp',
    w: 1168,
    h: 782,
    alt: 'Una pregunta de la lección 1.2 con sus cuatro opciones',
    title: 'Las preguntas',
    text: 'Una a la vez, en orden distinto cada vez. Aciertes o falles, te explico por qué.',
  },
];

const FAQ = [
  { q: '¿Cuándo abre el curso?', a: 'Pronto. Todavía no hay fecha anunciada. Deja tu email y te escribo el día que abra.' },
  { q: '¿Qué puedo ver ya?', a: 'La introducción y las cuatro lecciones del módulo 1, como preview: el video, las gráficas de la lección y las preguntas. Para verlas solo tienes que crear tu cuenta.' },
  { q: '¿Necesito saber química o medicina?', a: 'No. El curso empieza desde cero y está explicado con ejemplos que se ven, no con fórmulas.' },
  { q: '¿El curso trae dosis?', a: 'El básico no trae ni una, a propósito. Primero se entiende y después se habla de números. Las dosificaciones y la reconstitución están en el curso avanzado.' },
  { q: '¿El certificado es oficial?', a: 'Es un certificado de completación: dice que terminaste el curso y pasaste el examen, con tu nombre, la fecha y un código QR que cualquiera puede verificar. No somos una institución acreditada.' },
  { q: '¿Esto es consejo médico?', a: 'No. Es información, no indicación médica. Ninguna lección sustituye una consulta con tu médico.' },
];

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Course',
      '@id': `${SITE.url}/cursos/#curso`,
      name: 'Curso básico de péptidos: qué son los péptidos',
      description: DESC,
      url: `${SITE.url}/cursos/`,
      inLanguage: 'es',
      educationalLevel: 'Principiante',
      provider: { '@type': 'Organization', name: SITE.name, url: SITE.url },
      author: { '@id': `${SITE.url}/#autor` },
      teaches: COURSE.modules.map(m => m.out),
      syllabusSections: COURSE.modules.map(m => ({ '@type': 'Syllabus', name: `Módulo ${m.n}: ${m.title}`, description: m.desc })),
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ],
};

export default function CoursePage() {
  return (
    <>
      <CourseSession />

      {/* ───────── Hero ───────── */}
      <section className="relative isolate overflow-hidden pb-12 pt-[96px] md:pb-20 md:pt-[150px]">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="grid-dots absolute inset-0" />
          <div className="pool absolute -top-[200px] left-1/2 h-[620px] w-[1100px] -translate-x-1/2" />
        </div>
        <div className="wrap grid items-center gap-x-12 gap-y-9 lg:grid-cols-[1.08fr_1fr]">
          <div>
            <p className="tag tag-lime">
              <span className="dot-live" />
              Curso básico · Pronto
            </p>
            <h1 className="h-display mt-5 text-[clamp(40px,5.4vw,72px)]">
              <BlurIn text="Entiende los péptidos" />
              <BlurIn text="de verdad." delay={260} className="text-lime" />
            </h1>
            <p className="lead mt-5 max-w-[50ch]">
              Seis módulos y veinte lecciones en video, en español y con el estudio detrás de cada dato. Todavía no abre, pero
              el módulo 1 ya lo puedes ver.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <CourseCTA className="btn btn-lime max-xs:w-full" />
              <WaitlistButton origen="curso-hero" className="btn btn-ghost max-xs:w-full">
                Avísame cuando abra
              </WaitlistButton>
            </div>
          </div>
          <div className="relative">
            <div aria-hidden="true" className="pool absolute inset-[-14%]" />
            <figure className="relative">
              <div className="overflow-hidden rounded-[22px] border border-line-2 bg-panel shadow-[0_40px_90px_-30px_rgb(0_0_0/0.9)] sm:rounded-[28px]">
                <LoopVideo src="/img/curso/clases.mp4" poster="/img/curso/clases.webp" width={960} height={540} label="Momentos de las lecciones del curso" className="block aspect-video w-full object-cover" />
              </div>
              <figcaption className="mt-3 text-center text-[13.5px] text-mute">Momentos de las lecciones que ya están abiertas.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ───────── Todos los módulos ───────── */}
      <section id="temario" className="hairline py-12 md:py-24">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div>
              <h2 className="h-section">Seis módulos, en orden.</h2>
              <p className="lead mt-3 max-w-[52ch]">Cada uno se apoya en el anterior. Toca un módulo para ver sus videos.</p>
            </div>
            <Link href="/cursos/basico/" className="btn btn-ghost max-md:hidden">
              Ver todos los videos
              <Icon icon={I.arrowRight} size={18} />
            </Link>
          </div>
          <ModuleGrid base="/cursos/basico/" className="mt-7 md:mt-10" />
          <p className="mt-4 flex items-start gap-3 text-[15px] leading-snug text-soft md:mt-6">
            <span className="text-lime">
              <Icon icon={I.certificate} size={20} />
            </span>
            Al final, un examen de treinta preguntas y un certificado de completación con tu nombre.
          </p>
        </div>
      </section>

      {/* ───────── Los videos que ya se pueden ver ───────── */}
      <section id="preview" className="hairline relative isolate overflow-hidden py-12 md:py-24">
        <div aria-hidden="true" className="pool absolute -left-52 top-24 -z-10 h-[560px] w-[760px]" />
        <div className="wrap">
          <h2 className="h-section">Cinco videos ya están abiertos.</h2>
          <p className="lead mt-3 max-w-[56ch]">La introducción y el módulo 1 completo. Solo necesitas tu cuenta.</p>
          <ul className="rail rail-5 mt-7 auto-cols-[72%] xs:auto-cols-[58%] sm:auto-cols-[40%] md:mt-10">
            {ABIERTAS.map(l => (
              <li key={l.slug}>
                <Link href={href(l.slug!)} className="group block h-full overflow-hidden rounded-[22px] border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:border-lime/40">
                  <span className="relative block overflow-hidden">
                    <img src={l.img} alt="" width={960} height={540} loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span className="absolute bottom-2.5 right-2.5 grid size-10 place-items-center rounded-full bg-lime text-lime-ink">
                      <Icon icon={I.play} size={18} />
                    </span>
                  </span>
                  <span className="block p-4">
                    <span className="font-mono text-[11.5px] text-mute">
                      {l.n === 'Intro' ? 'Introducción' : l.n} · {l.min} min
                    </span>
                    <span className="mt-1.5 block font-display text-[17.5px] font-bold leading-[1.15] tracking-[-0.02em]">{l.title}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <CourseCTA className="btn btn-lime mt-7 max-xs:w-full">Crear mi cuenta</CourseCTA>
        </div>
      </section>

      {/* ───────── Cómo es una lección ───────── */}
      <section className="hairline py-12 md:py-24">
        <div className="wrap">
          <h2 className="h-section">Así es cada lección.</h2>
          <ul className="rail mt-7 auto-cols-[78%] xs:auto-cols-[62%] sm:auto-cols-[46%] md:mt-10 lg:mx-0 lg:grid-flow-row lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:pb-0">
            {DENTRO.map(d => (
              <li key={d.title} className="overflow-hidden rounded-[22px] border border-line bg-surface">
                <img src={d.img} alt={d.alt} width={d.w} height={d.h} loading="lazy" decoding="async" className="aspect-[16/10] w-full border-b border-line bg-panel object-cover object-left-top" />
                <div className="p-5">
                  <h3 className="font-display text-[21px] font-bold leading-tight tracking-[-0.02em]">{d.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-snug text-soft">{d.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── Qué queda al terminar ───────── */}
      <section className="hairline py-12 md:py-24">
        <div className="wrap grid gap-x-14 gap-y-7 lg:grid-cols-[0.82fr_1.18fr]">
          <h2 className="h-section lg:max-w-[12ch]">Vas a poder juzgar lo que lees, no solo repetirlo.</h2>
          <ul>
            {COURSE.modules.map(m => (
              <li key={m.n} className="flex gap-3.5 border-t border-line py-3.5 text-[16.5px] leading-snug text-ink md:py-4 md:text-[18px]">
                <span className="mt-0.5 text-lime">
                  <Icon icon={I.check} size={19} stroke={2.1} />
                </span>
                {m.out}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── Quién lo da ───────── */}
      <section className="hairline py-12 md:py-24">
        <div className="wrap grid items-center gap-x-14 gap-y-7 lg:grid-cols-[0.62fr_1.38fr]">
          <Reveal className="relative mx-auto w-full max-w-[250px] lg:max-w-[330px]">
            <div aria-hidden="true" className="pool absolute inset-[-16%]" />
            <div className="relative overflow-hidden rounded-[28px] border border-line-2 bg-gradient-to-b from-surface-2 to-surface">
              <img src="/img/lab/luis.webp" alt="Luis Despiau, El Desarrollador" width={843} height={900} loading="lazy" decoding="async" className="aspect-[1] w-full object-cover object-top" />
            </div>
          </Reveal>
          <div>
            <p className="kicker kicker-lime">Luis Despiau, El Desarrollador</p>
            <h2 className="h-section mt-3">Te lo explico como me hubiese gustado que me lo explicaran a mí.</h2>
            <p className="lead mt-4 max-w-[62ch]">
              Vengo de radiología y de microbiología, y después de la tecnología. He trabajado en una de las compañías de
              péptidos más conocidas de Estados Unidos y creé la plataforma de telehealth de una compañía certificada por
              LegitScript. Pero no te pido que me creas por eso: cada dato lo verifico contra el estudio y te digo cuál es.
            </p>
          </div>
        </div>
      </section>

      {/* ───────── Preguntas, pequeñas ───────── */}
      <section className="hairline py-12 md:py-20">
        <div className="wrap">
          <h2 className="font-display text-[clamp(24px,2.8vw,34px)] font-bold leading-tight tracking-[-0.03em]">Preguntas frecuentes</h2>
          <div className="mt-4 grid gap-x-10 md:mt-6 md:grid-cols-2">
            {FAQ.map(f => (
              <details key={f.q} className="faq">
                <summary>
                  {f.q}
                  <span className="tree-x">
                    <Icon icon={I.chevronDown} size={17} />
                  </span>
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Cierre ───────── */}
      <section className="hairline relative isolate overflow-hidden py-16 md:py-28">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="grid-dots absolute inset-0" />
          <div className="pool absolute left-1/2 top-[10%] h-[520px] w-[900px] -translate-x-1/2" />
        </div>
        <Reveal className="wrap flex flex-col items-center text-center">
          <h2 className="h-display max-w-[14ch] text-[clamp(38px,6vw,76px)]">Empieza por el módulo 1.</h2>
          <CourseCTA className="btn btn-lime mt-7" />
          <p className="mt-9 max-w-[44ch] text-[16px] leading-snug text-soft">¿Prefieres esperar al curso completo? Deja tu email y te escribo el día que abra.</p>
          <WaitlistForm origen="curso-final" className="mt-4 w-full max-w-[520px] text-left" />
        </Reveal>
      </section>

      <StickyCTA />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
