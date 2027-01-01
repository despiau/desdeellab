import Link from 'next/link';
import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import Reveal from '@/components/Reveal';
import SectionHead from '@/components/SectionHead';
import WaitlistForm from '@/components/WaitlistForm';
import CourseSession from '@/components/CourseSession';
import StickyCTA from '@/components/StickyCTA';
import { WaitlistButton } from '@/components/Bits';
import BlurIn from '@/components/BlurIn';
import ShinyText from '@/rb/ShinyText';
import SpotlightCard from '@/rb/SpotlightCard';
import TiltedCard from '@/rb/TiltedCard';
import StarBorder from '@/rb/StarBorder';
import * as I from '@/lib/icons';
import { COURSE } from '@/lib/cats';
import { SITE } from '@/lib/site';

const DESC =
  'El curso básico de péptidos de Desde El Lab: 6 módulos y 20 lecciones en video para entender qué son, cómo actúan, cómo se estudian y cómo leer la evidencia. Abre pronto. La introducción y el módulo 1 ya se pueden ver como preview.';

export const metadata: Metadata = {
  title: 'Curso básico de péptidos en español (pronto)',
  description: DESC,
  alternates: { canonical: '/cursos/' },
  openGraph: { title: 'Curso básico de péptidos | Desde El Lab', description: DESC, url: '/cursos/', images: [{ url: '/og-curso.jpg', width: 1200, height: 630 }] },
};

const STEPS = [
  {
    icon: I.video,
    title: 'Ves el video',
    text: 'Cinco o seis minutos. Aparezco cuando hace falta explicar algo de frente; cuando no, ves el laboratorio, las máquinas y las gráficas.',
  },
  {
    icon: I.chart,
    title: 'Repasas con los datos',
    text: 'Debajo del video están las gráficas y los diagramas de la lección, y el texto completo por si prefieres leer.',
  },
  {
    icon: I.question,
    title: 'Contestas las preguntas',
    text: 'Las respuestas se barajan cada vez que abres la página, así que no sirve memorizar la letra. Aciertes o falles, te explico por qué.',
  },
  {
    icon: I.certificate,
    title: 'Terminas con el examen',
    text: 'Treinta preguntas al azar. Si lo pasas, recibes tu certificado de completación con tu nombre, la fecha y un código QR.',
  },
];

const WHO = [
  { icon: I.sparkles, title: 'Estás empezando', text: 'Y no sabes ni qué preguntar. Aquí se empieza desde cero, sin asumir que sabes química.' },
  { icon: I.syringe, title: 'Ya llevas tiempo con péptidos', text: 'Y quieres entender lo que haces, no solo repetir lo que te dijeron.' },
  { icon: I.stethoscope, title: 'Trabajas en salud', text: 'Y este tema nunca te lo dieron en la universidad, como a la mayoría.' },
];

const CLEAR = [
  { n: '01', title: 'Información, no indicación médica.', text: 'Yo no soy tu médico, y ninguna lección sustituye una consulta.' },
  { n: '02', title: 'Cada dato con su estudio.', text: 'Te digo de cuál viene. Y cuando la evidencia es floja, también te lo digo.' },
  { n: '03', title: 'Certificado de completación.', text: 'No somos una institución acreditada. El certificado dice que terminaste el curso y pasaste el examen. Eso es lo que es.' },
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
  const first = COURSE.preview[1];
  return (
    <>
      <CourseSession />

      {/* ───────── Hero ───────── */}
      <section className="relative isolate overflow-hidden pb-14 pt-[118px] md:pb-20 md:pt-[160px]">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="grid-dots absolute inset-0" />
          <div className="glow-lime absolute -top-[200px] left-1/2 h-[620px] w-[1100px] -translate-x-1/2" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-bg to-transparent" />
        </div>

        <div className="wrap grid items-center gap-x-12 gap-y-12 lg:grid-cols-[1.02fr_0.98fr]">
          <div>
            <p className="tag tag-lime animate-rise">
              <span className="dot-live" />
              <ShinyText text="Curso 1 de 3 · Pronto" color="#c6f24e" shineColor="#ffffff" speed={3.2} />
            </p>
            <h1 className="h-display mt-6 text-[clamp(40px,5.2vw,68px)]">
              <BlurIn text="El curso básico de péptidos." />
              <BlurIn text="Cada dato con su estudio." delay={350} className="text-lime" />
            </h1>
            <p className="lead mt-6 max-w-[54ch] animate-rise [animation-delay:120ms]">
              Veinte lecciones en video para entender de qué se está hablando: qué es un péptido, cómo actúa en el cuerpo, cómo
              se estudia y cómo leer la evidencia. Sin una sola dosis, a propósito.
            </p>
            <WaitlistForm origen="curso-hero" className="mt-8 max-w-[540px] animate-rise [animation-delay:200ms]" />
            <p className="mt-6 animate-rise text-[15.5px] text-soft [animation-delay:260ms]">
              ¿Quieres verlo antes?{' '}
              <a href="#preview" className="link-u font-medium text-ink">
                El módulo 1 ya está como preview
              </a>
              .
            </p>
          </div>

          <div className="animate-rise [animation-delay:160ms]">
            <Link href="/cursos/basico/intro/" aria-label="Ver el preview del curso" className="group relative block">
              <div aria-hidden="true" className="glow-lime absolute inset-[-14%]" />
              <div className="relative aspect-[16/10] sm:aspect-[16/9.6]">
                <TiltedCard
                  imageSrc={first.img}
                  altText="Un cuadro de la lección 1.1: la regla de los 40 aminoácidos, con semaglutida, tirzepatida e insulina sobre la regla"
                  containerWidth="100%"
                  containerHeight="100%"
                  imageWidth="100%"
                  imageHeight="100%"
                  radius={26}
                  rotateAmplitude={7}
                  scaleOnHover={1.02}
                  showTooltip={false}
                  flipOnClick={false}
                  gyroscope={false}
                  glare={0.35}
                  className="!absolute inset-0"
                >
                  <span className="absolute inset-0 z-[3] bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                  <span className="absolute inset-x-5 bottom-5 z-[4] flex items-end justify-between gap-4">
                    <span>
                      <span className="tag tag-solid">Preview</span>
                      <span className="mt-2.5 block font-display text-[clamp(20px,2.4vw,28px)] font-bold leading-[1.05] tracking-[-0.03em] text-white">
                        Lección {first.n}: {first.title}
                      </span>
                    </span>
                    <span className="grid size-16 flex-none place-items-center rounded-full bg-lime text-lime-ink shadow-[0_10px_40px_-6px_rgb(198_242_78/0.7)] transition-transform duration-300 group-hover:scale-110">
                      <Icon icon={I.play} size={28} />
                    </span>
                  </span>
                </TiltedCard>
              </div>
            </Link>
          </div>
        </div>

        <dl className="wrap mt-14 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-line pt-8 md:mt-20 md:grid-cols-4">
          {[
            { n: COURSE.stats.modulos, l: 'módulos, en orden' },
            { n: COURSE.stats.lecciones, l: 'lecciones en video' },
            { n: COURSE.stats.preguntas, l: 'preguntas para comprobar' },
            { n: 1, l: 'examen final con certificado de completación' },
          ].map(s => (
            <div key={s.l} className="flex items-baseline gap-3.5">
              <dd className="font-display text-[clamp(38px,4.6vw,58px)] font-bold leading-none tracking-[-0.04em] text-ink">{s.n}</dd>
              <dt className="max-w-[16ch] text-[14.5px] leading-snug text-mute">{s.l}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* ───────── Resultado: qué vas a poder hacer ───────── */}
      <section className="sec hairline">
        <div className="wrap">
          <Reveal>
            <SectionHead
              kicker="Al terminar"
              title="Vas a poder juzgar lo que lees, no solo repetirlo."
              lead="Cada módulo te deja una capacidad concreta. Estas son las seis."
            />
          </Reveal>
          <ul className="mt-11 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {COURSE.modules.map((m, i) => (
              <Reveal as="li" key={m.n} delay={(i % 3) * 70}>
                <SpotlightCard
                  spotlightColor="#c6f24e"
                  intensity={0.16}
                  borderGlow={0.8}
                  className="flex h-full flex-col !p-6"
                  style={{ '--spotlight-card-surface': '#0d0f0e' } as React.CSSProperties}
                >
                  <span className="font-mono text-[12.5px] font-medium uppercase tracking-[0.1em] text-lime">Módulo {m.n}</span>
                  <span className="mt-4 block font-display text-[22px] font-bold leading-[1.12] tracking-[-0.03em]">{m.out}</span>
                  <span className="mt-auto block pt-5 text-[14.5px] leading-snug text-mute">{m.title}</span>
                </SpotlightCard>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── Cómo es una lección ───────── */}
      <section className="sec hairline relative isolate overflow-hidden">
        <div aria-hidden="true" className="glow-lime absolute -right-56 top-40 -z-10 h-[520px] w-[720px]" />
        <div className="wrap">
          <Reveal>
            <SectionHead kicker="Cómo funciona" title="Cada lección, en cuatro pasos." lead="Pensada para que lo entiendas, lo compruebes y te lo lleves apuntado." />
          </Reveal>
          <ol className="mt-10 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 60}>
                <div className="flex h-full flex-col rounded-3xl border border-line bg-surface p-6">
                  <span className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-lime/[0.12] text-lime">
                      <Icon icon={s.icon} size={23} />
                    </span>
                    <span className="font-mono text-[13px] font-medium text-mute">0{i + 1}</span>
                  </span>
                  <span className="mt-5 block font-display text-[21px] font-bold leading-tight tracking-[-0.02em]">{s.title}</span>
                  <span className="mt-2 block text-[15px] leading-snug text-soft">{s.text}</span>
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal className="mt-3.5">
            <div className="rail auto-cols-[86%] sm:auto-cols-[60%] lg:mx-0 lg:grid-flow-row lg:grid-cols-[2fr_1fr_1fr] lg:overflow-visible lg:px-0 lg:pb-0">
              <figure className="overflow-hidden rounded-3xl border border-line-2 bg-[#0d0f0e]">
                <img src="/img/curso/datos-1.webp" alt="Una gráfica de la lección 1.1: la regla del 40, con los aminoácidos de semaglutida, tirzepatida, una cadena de 45 e insulina" width={2160} height={746} loading="lazy" decoding="async" className="h-[250px] w-full object-cover object-left-top lg:h-[300px]" />
              </figure>
              <figure className="overflow-hidden rounded-3xl border border-line-2 bg-[#0d0f0e]">
                <img src="/img/curso/datos-2.webp" alt="Un diagrama de la lección 1.3: el camino de un péptido hasta la sangre por boca, donde llega menos del 1 al 2 %" width={1168} height={1528} loading="lazy" decoding="async" className="h-[250px] w-full object-cover object-top lg:h-[300px]" />
              </figure>
              <figure className="overflow-hidden rounded-3xl border border-line-2 bg-[#0d0f0e]">
                <img src="/img/curso/datos-3.webp" alt="Una pregunta de comprobación de la lección 1.2, con sus cuatro opciones" width={1168} height={782} loading="lazy" decoding="async" className="h-[250px] w-full object-cover object-left-top lg:h-[300px]" />
              </figure>
            </div>
            <p className="kicker mt-4 text-center">Pantallas reales de las lecciones del módulo 1</p>
          </Reveal>
        </div>
      </section>

      {/* ───────── Preview ───────── */}
      <section id="preview" className="sec hairline relative isolate overflow-hidden">
        <div aria-hidden="true" className="glow-lime absolute -left-52 top-24 -z-10 h-[560px] w-[760px]" />
        <div className="wrap">
          <Reveal>
            <SectionHead
              kicker="Preview"
              title="El módulo 1 ya se puede ver."
              lead="La introducción y las cuatro lecciones del primer módulo, completas: el video, las gráficas y las preguntas. Solo necesitas tu cuenta."
              action={
                <a href="/cursos/cuenta/?m=crear&next=%2Fcursos%2Fbasico%2Fintro%2F" className="btn btn-lime">
                  Crear mi cuenta
                  <Icon icon={I.arrowRight} size={18} />
                </a>
              }
            />
          </Reveal>
          <ul className="rail rail-5 mt-10 auto-cols-[78%] xs:auto-cols-[62%] sm:auto-cols-[44%]">
            {COURSE.preview.map(l => (
              <li key={l.slug}>
                <Link href={`/cursos/basico/${l.slug}/`} className="group block h-full overflow-hidden rounded-3xl border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:border-lime/40">
                  <span className="relative block overflow-hidden">
                    <img src={l.img} alt="" width={960} height={540} loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span className="absolute bottom-3 right-3 grid size-11 place-items-center rounded-full bg-lime text-lime-ink">
                      <Icon icon={I.play} size={20} />
                    </span>
                  </span>
                  <span className="block p-5">
                    <span className="kicker kicker-lime text-[11.5px]">
                      Lección {l.n} · {l.min} min
                    </span>
                    <span className="mt-2 block font-display text-[19px] font-bold leading-[1.15] tracking-[-0.02em]">{l.title}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── Temario ───────── */}
      <section id="temario" className="sec hairline">
        <div className="wrap grid gap-x-14 gap-y-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal className="lg:sticky lg:top-[110px] lg:self-start">
            <SectionHead kicker="Temario" title="Seis módulos, veinte lecciones." lead="En orden: cada módulo se apoya en el anterior. El primero ya está como preview; los demás abren con el curso." />
            <WaitlistButton origen="curso-temario" className="btn btn-lime mt-8">
              Avísame cuando abra
              <Icon icon={I.arrowRight} size={18} />
            </WaitlistButton>
          </Reveal>
          <Reveal delay={80} className="space-y-2.5">
            {COURSE.modules.map(m => (
              <details key={m.n} className="acc group" open={m.n === 1}>
                <summary>
                  <span className="acc-n">M{m.n}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[20px] font-bold leading-[1.15] tracking-[-0.02em] sm:text-[22px]">{m.title}</span>
                    <span className="kicker mt-1.5 block text-[11.5px]">
                      {m.lessons.length} lecciones{m.preview ? ' · ' : ''}
                      {m.preview && <span className="text-lime">Preview</span>}
                      {!m.preview && ' · Pronto'}
                    </span>
                  </span>
                  <span className="acc-x">
                    <Icon icon={I.chevronDown} size={20} />
                  </span>
                </summary>
                <div className="acc-body">
                  <p className="text-[15.5px] leading-relaxed text-soft">{m.desc}</p>
                  <ol className="mt-4 divide-y divide-line border-t border-line">
                    {m.lessons.map((l, i) => {
                      const slug = m.preview ? `${m.n}-${i + 1}` : null;
                      const row = (
                        <>
                          <span className="w-9 flex-none font-mono text-[13px] text-mute">
                            {m.n}.{i + 1}
                          </span>
                          <span className="flex-1 text-[16px] leading-snug text-ink">{l}</span>
                          {slug ? (
                            <span className="tag tag-lime flex-none">
                              <Icon icon={I.play} size={12} />
                              Ver
                            </span>
                          ) : (
                            <span className="flex-none text-mute" title="Abre con el curso">
                              <Icon icon={I.lock} size={17} />
                              <span className="sr-only">Abre con el curso</span>
                            </span>
                          )}
                        </>
                      );
                      return (
                        <li key={l}>
                          {slug ? (
                            <Link href={`/cursos/basico/${slug}/`} className="flex items-center gap-3 py-3.5 transition-colors hover:text-lime">
                              {row}
                            </Link>
                          ) : (
                            <span className="flex items-center gap-3 py-3.5">{row}</span>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </details>
            ))}
            <div className="flex items-center gap-4 rounded-3xl border border-line bg-surface p-5 sm:p-6">
              <span className="grid size-12 flex-none place-items-center rounded-2xl bg-lime/[0.12] text-lime">
                <Icon icon={I.certificate} size={24} />
              </span>
              <span>
                <span className="block font-display text-[20px] font-bold leading-tight tracking-[-0.02em]">Examen final y certificado</span>
                <span className="mt-1 block text-[15px] leading-snug text-soft">Treinta preguntas al azar y un certificado de completación con tu nombre.</span>
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── Los tres cursos ───────── */}
      <section className="sec-tight hairline">
        <div className="wrap">
          <Reveal>
            <SectionHead kicker="El camino completo" title="Tres cursos, de entender a dosificar." lead="Van en orden. Empiezas por el básico; los otros dos llegan después." />
          </Reveal>
          <ol className="mt-10 grid gap-3.5 md:grid-cols-3">
            {COURSE.path.map((c, i) => (
              <Reveal as="li" key={c.n} delay={i * 70}>
                <div className={`flex h-full flex-col rounded-3xl border p-6 ${c.now ? 'border-lime/45 bg-lime/[0.06]' : 'border-line bg-surface'}`}>
                  <span className="flex items-center justify-between">
                    <span className="font-mono text-[13px] font-medium text-mute">Curso {c.n}</span>
                    <span className={`tag ${c.now ? 'tag-solid' : ''}`}>{c.now ? 'El primero en abrir' : 'Después'}</span>
                  </span>
                  <span className="mt-7 block font-display text-[30px] font-bold leading-none tracking-[-0.03em]">{c.name}</span>
                  <span className="mt-3 block text-[15.5px] leading-snug text-soft">{c.desc}</span>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── Quién lo da ───────── */}
      <section className="sec hairline">
        <div className="wrap grid gap-x-14 gap-y-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <Reveal className="relative mx-auto w-full max-w-[380px]">
            <div aria-hidden="true" className="glow-lime absolute inset-[-12%]" />
            <div className="relative overflow-hidden rounded-[32px] border border-line-2 bg-gradient-to-b from-surface-2 to-surface">
              <img src="/img/lab/luis.webp" alt="Luis Despiau, El Desarrollador" width={843} height={900} loading="lazy" decoding="async" className="aspect-[5/6] w-full object-cover object-top" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent p-5 pt-16">
                <p className="font-display text-[24px] font-bold leading-none tracking-[-0.03em]">Luis Despiau</p>
                <p className="kicker kicker-lime mt-2">El Desarrollador</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <p className="kicker kicker-lime">Quién lo da</p>
            <h2 className="h-section mt-3.5">Te lo explico como me hubiese gustado que me lo explicaran a mí.</h2>
            <p className="lead mt-5 max-w-[58ch]">
              Vengo de radiología y de microbiología, y después de la tecnología. He trabajado en una de las compañías de
              péptidos más conocidas de Estados Unidos: he visto cómo se guardan en frío, cómo se etiquetan y cómo se despachan.
              Y creé la plataforma de telehealth de una compañía certificada por LegitScript.
            </p>
            <p className="mt-4 max-w-[58ch] text-[16.5px] leading-relaxed text-soft">
              Pero no te pido que me creas por eso. Cada dato lo verifico contra el estudio y te digo cuál es, para que tú
              también lo puedas verificar.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ───────── Para quién y las tres cosas claras ───────── */}
      <section className="sec hairline">
        <div className="wrap">
          <Reveal>
            <SectionHead kicker="Para quién es" title="Tres tipos de persona lo van a aprovechar." />
          </Reveal>
          <ul className="mt-10 grid gap-3.5 md:grid-cols-3">
            {WHO.map((w, i) => (
              <Reveal as="li" key={w.title} delay={i * 70}>
                <div className="h-full rounded-3xl border border-line bg-surface p-6">
                  <span className="grid size-12 place-items-center rounded-2xl bg-white/[0.06] text-ink">
                    <Icon icon={w.icon} size={24} />
                  </span>
                  <span className="mt-5 block font-display text-[22px] font-bold leading-tight tracking-[-0.03em]">{w.title}</span>
                  <span className="mt-2 block text-[15.5px] leading-snug text-soft">{w.text}</span>
                </div>
              </Reveal>
            ))}
          </ul>

          <Reveal className="mt-16 rounded-[32px] border border-line-2 bg-surface p-6 sm:p-10">
            <p className="kicker kicker-lime">Antes de empezar</p>
            <h2 className="mt-3 font-display text-[clamp(26px,3.4vw,40px)] font-bold leading-[1.06] tracking-[-0.03em]">Tres cosas claras.</h2>
            <ol className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-3">
              {CLEAR.map(c => (
                <li key={c.n} className="border-t border-line pt-5">
                  <span className="font-mono text-[13px] font-medium text-lime">{c.n}</span>
                  <span className="mt-2.5 block font-display text-[20px] font-bold leading-tight tracking-[-0.02em]">{c.title}</span>
                  <span className="mt-2 block text-[15.5px] leading-snug text-soft">{c.text}</span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* ───────── Preguntas ───────── */}
      <section className="sec hairline">
        <div className="wrap grid gap-x-14 gap-y-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <SectionHead kicker="Preguntas" title="Lo que casi todo el mundo pregunta." />
          </Reveal>
          <Reveal delay={80} className="space-y-2.5">
            {FAQ.map(f => (
              <details key={f.q} className="acc group">
                <summary>
                  <span className="min-w-0 flex-1 font-display text-[19px] font-bold leading-snug tracking-[-0.02em] sm:text-[21px]">{f.q}</span>
                  <span className="acc-x">
                    <Icon icon={I.chevronDown} size={20} />
                  </span>
                </summary>
                <div className="acc-body">
                  <p className="text-[16.5px] leading-relaxed text-soft">{f.a}</p>
                </div>
              </details>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ───────── Cierre ───────── */}
      <section className="sec hairline relative isolate overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="grid-dots absolute inset-0" />
          <div className="glow-lime absolute left-1/2 top-[18%] h-[520px] w-[900px] -translate-x-1/2" />
        </div>
        <Reveal className="wrap flex flex-col items-center text-center">
          <p className="tag tag-lime">
            <span className="dot-live" />
            Curso básico · Pronto
          </p>
          <h2 className="h-display mt-6 max-w-[15ch] text-[clamp(38px,6vw,76px)]">Entra el día que abra.</h2>
          <p className="lead mt-5 max-w-[48ch]">Un email cuando abra el curso, y nada más. Mientras tanto, el módulo 1 te espera como preview.</p>
          <WaitlistForm origen="curso-final" className="mt-9 w-full max-w-[540px] text-left" />
          <StarBorder as="a" href="/cursos/basico/intro/" color="#c6f24e" radius={999} duration={5} className="mt-5 !px-6 !py-3.5 text-[15.5px]">
            <Icon icon={I.play} size={18} />
            Ver el preview ahora
          </StarBorder>
        </Reveal>
      </section>

      <StickyCTA />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
