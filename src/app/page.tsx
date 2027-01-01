import Link from 'next/link';
import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import Reveal from '@/components/Reveal';
import SectionHead from '@/components/SectionHead';
import VideoCard from '@/components/VideoCard';
import WaitlistForm from '@/components/WaitlistForm';
import HeroReels from '@/components/HeroReels';
import FinalCTA from '@/components/FinalCTA';
import LoopVideo from '@/components/LoopVideo';
import { SearchTrigger } from '@/components/Bits';
import HeroThreads from '@/components/HeroThreads';
import HeroMolecule from '@/components/HeroMolecule';
import BlurIn from '@/components/BlurIn';
import { Count, Ticker } from '@/components/Lazy';
import ShinyText from '@/rb/ShinyText';
import SpotlightCard from '@/rb/SpotlightCard';
import * as I from '@/lib/icons';
import { CAT_ICON, COURSE } from '@/lib/cats';
import { byDate, byLikes, cats, temas, videos } from '@/lib/data';
import { PROOF } from '@/lib/site';
import { TOOLS } from '@/lib/tools';

export const metadata: Metadata = { alternates: { canonical: '/' } };

const HERO_IDS = ['DgOhjUExzD1', 'Df04ZnCieyL', 'DgDIdZ7CDMI'];

export default function Home() {
  const top = [...videos].sort(byLikes).slice(0, 10);
  const latest = [...videos].sort(byDate).slice(0, 10);
  const hero = HERO_IDS.map(id => videos.find(v => v.id === id)).filter(Boolean) as typeof videos;
  const heroVideos = hero.length === 3 ? hero : top.slice(0, 3);
  const count = (slug: string) => videos.filter(v => v.cat === slug).length;
  const doors = cats.filter(c => c.slug !== 'canal');
  const names = [...temas].sort((a, b) => b.videos - a.videos).map(t => t.name);
  const rowA = names.filter((_, i) => i % 2 === 0).slice(0, 12);
  const rowB = names.filter((_, i) => i % 2 === 1).slice(0, 12);

  return (
    <>
      {/* ───────── Hero: una sola acción, dejar el email para el curso ───────── */}
      <section className="relative isolate overflow-hidden pb-14 pt-[118px] md:pb-24 md:pt-[168px]">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="grid-dots absolute inset-0" />
          <HeroThreads />
        </div>

        <div className="wrap grid items-center gap-x-10 gap-y-16 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="relative">
            <HeroMolecule className="absolute -right-4 -top-[32px] -z-10 w-[clamp(112px,39vw,152px)] md:-right-5 md:-top-[46px] lg:-right-[212px] lg:-top-[60px] lg:w-[330px]" />
            <p className="tag tag-lime animate-rise">
              <span className="dot-live" />
              <ShinyText text="Curso básico · Pronto" color="#c6f24e" shineColor="#ffffff" speed={3.2} />
            </p>
            <h1 className="h-display mt-6 text-[clamp(46px,7.6vw,96px)]">
              <BlurIn text="Entiende los péptidos" />{' '}
              <BlurIn text="de verdad." delay={210} className="text-lime" />
            </h1>
            <p className="lead mt-6 max-w-[54ch] animate-rise [animation-delay:120ms]">
              No lo que dice un video de treinta segundos ni lo que te contaron en el gimnasio. El curso básico de Desde El Lab
              son veinte lecciones en video, cada dato con su estudio. Deja tu email y te aviso el día que abra.
            </p>
            <WaitlistForm origen="inicio-hero" className="mt-8 max-w-[540px] animate-rise [animation-delay:200ms]" />

            <div className="mt-9 flex items-center gap-4 animate-rise [animation-delay:280ms]">
              <img
                src="/img/lab/luis-s.webp"
                alt="Luis Despiau, El Desarrollador"
                width={393}
                height={420}
                className="size-[52px] flex-none rounded-full border border-line-2 bg-surface-2 object-cover object-top"
              />
              <p className="text-[15px] leading-snug text-soft">
                <span className="font-semibold text-ink">Luis Despiau, El Desarrollador.</span>
                <br />
                Más de {PROOF.followers.toLocaleString('en-US')} personas siguen Desde El Lab en Instagram.
              </p>
            </div>
          </div>

          <div className="animate-rise [animation-delay:160ms] max-lg:mx-auto max-lg:w-full max-lg:max-w-[440px]">
            <HeroReels videos={heroVideos} />
          </div>
        </div>
      </section>

      {/* ───────── Cinta de nombres ───────── */}
      <section aria-label="Temas que cubre Desde El Lab" className="hairline border-b border-line py-7">
        <Ticker rows={[rowA.join('  ·  ') + '  ·  ', rowB.join('  ·  ') + '  ·  ']} />
      </section>

      {/* ───────── Encontrar: buscador y puertas por tema ───────── */}
      <section className="sec">
        <div className="wrap">
          <Reveal>
            <SectionHead
              center
              kicker="Todo en un solo sitio"
              title="¿Qué estás buscando?"
              lead={`${videos.length} videos, las explicaciones escritas y las herramientas, ordenados por tema. Escribe un nombre o entra por una puerta.`}
            />
          </Reveal>
          <Reveal delay={80} className="mx-auto mt-9 max-w-[760px]">
            <SearchTrigger examples={['retatrutida', 'BPC-157', 'cómo reconstituir', 'tirzepatida', 'vida media', 'NAD+', 'semaglutida', 'certificado de análisis']} />
          </Reveal>

          <ul className="mt-12 grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4">
            {doors.map((c, i) => (
              <Reveal as="li" key={c.slug} delay={(i % 4) * 60}>
                <Link href={`/videos/?cat=${c.slug}`} className="group block h-full rounded-3xl">
                  <SpotlightCard
                    spotlightColor="#c6f24e"
                    intensity={0.2}
                    borderGlow={0.9}
                    className="flex h-full flex-col !p-4 transition-transform duration-300 group-hover:-translate-y-1 sm:!p-6"
                    style={{ '--spotlight-card-surface': 'var(--color-surface)', '--spotlight-card-border': 'var(--color-line)' } as React.CSSProperties}
                  >
                    <span className="grid size-12 place-items-center rounded-2xl bg-lime/[0.12] text-lime transition-colors duration-300 group-hover:bg-lime group-hover:text-lime-ink">
                      <Icon icon={CAT_ICON[c.slug]} size={24} />
                    </span>
                    <span className="mt-4 block font-display text-[18.5px] font-bold leading-[1.08] tracking-[-0.03em] sm:mt-5 sm:text-[23px]">{c.name}</span>
                    <span className="mt-2 block text-[15px] leading-snug text-mute max-sm:hidden">{c.desc}</span>
                    <span className="mt-auto flex items-center justify-between pt-4 sm:pt-6">
                      <span className="kicker text-[11.5px]">{count(c.slug)} videos</span>
                      <span className="text-mute transition group-hover:translate-x-1 group-hover:text-lime">
                        <Icon icon={I.arrowRight} size={20} />
                      </span>
                    </span>
                  </SpotlightCard>
                </Link>
              </Reveal>
            ))}
          </ul>
          <p className="mt-8 text-center text-[15.5px] text-mute">
            ¿Buscas un compuesto en particular?{' '}
            <Link href="/peptidos/" className="link-u text-ink">
              Mira los {temas.length} péptidos y temas
            </Link>
            .
          </p>
        </div>
      </section>

      {/* ───────── Videos: lo más visto y lo último ───────── */}
      <section className="sec-tight hairline">
        <div className="wrap">
          <Reveal>
            <SectionHead
              kicker="Los favoritos"
              title="Los videos con más me gusta."
              action={
                <Link href="/videos/?orden=likes" className="btn btn-ghost">
                  Ver los {videos.length} videos
                  <Icon icon={I.arrowRight} size={18} />
                </Link>
              }
            />
          </Reveal>
          <div className="rail rail-5 mt-9 auto-cols-[62%] xs:auto-cols-[46%] sm:auto-cols-[31%]">
            {top.map(v => (
              <VideoCard key={v.id} video={v} meta={`${v.likes.toLocaleString('en-US')} me gusta`} />
            ))}
          </div>

          <Reveal className="mt-20">
            <SectionHead
              kicker="Lo último"
              title="Recién publicado."
              action={
                <Link href="/videos/" className="btn btn-ghost">
                  Ver por fecha
                  <Icon icon={I.arrowRight} size={18} />
                </Link>
              }
            />
          </Reveal>
          <div className="rail rail-5 mt-9 auto-cols-[62%] xs:auto-cols-[46%] sm:auto-cols-[31%]">
            {latest.map(v => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        </div>
      </section>

      {/* ───────── El curso ───────── */}
      <section className="sec hairline relative isolate overflow-hidden">
        <div aria-hidden="true" className="pool absolute -right-40 top-10 -z-10 h-[560px] w-[760px]" />
        <div className="wrap grid gap-x-14 gap-y-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <p className="tag tag-lime">
              <span className="dot-live" />
              El curso · Pronto
            </p>
            <h2 className="h-section mt-5">De no saber qué preguntar a leer un estudio.</h2>
            <p className="lead mt-4 max-w-[52ch]">
              {COURSE.stats.modulos} módulos y {COURSE.stats.lecciones} lecciones en video. Qué es un péptido, cómo actúa, cómo se
              estudia y cómo leer lo que se dice de ellos. Sin una sola dosis, a propósito: primero se entiende.
            </p>
            <ol className="mt-8 grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
              {COURSE.modules.map(m => (
                <li key={m.n} className="flex items-baseline gap-3 border-t border-line pt-3.5">
                  <span className="font-mono text-[12.5px] font-medium text-lime">M{m.n}</span>
                  <span className="text-[16px] font-medium leading-snug text-ink">{m.title}</span>
                </li>
              ))}
            </ol>
            <div className="mt-9 flex flex-col gap-3 xs:flex-row">
              <Link href="/cursos/" className="btn btn-lime">
                Ver todo el curso
                <Icon icon={I.arrowRight} size={18} />
              </Link>
              <Link href="/cursos/basico/intro/" className="btn btn-ghost">
                <Icon icon={I.play} size={18} />
                Ver el preview
              </Link>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="grid grid-cols-2 gap-3.5">
              {COURSE.preview.slice(1).map(l => (
                <Link key={l.slug} href={`/cursos/basico/${l.slug}/`} className="group relative block overflow-hidden rounded-2xl border border-line bg-surface">
                  <img src={l.img} alt="" width={960} height={540} loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="block p-3.5 sm:p-4">
                    <span className="kicker kicker-lime text-[11px]">Lección {l.n} · Preview</span>
                    <span className="mt-1.5 block text-[15px] font-semibold leading-snug text-ink max-sm:text-[14px]">{l.title}</span>
                  </span>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── El libro ───────── */}
      <section id="libro" className="sec hairline relative isolate scroll-mt-16 overflow-hidden">
        <div aria-hidden="true" className="pool absolute -left-48 top-0 -z-10 h-[620px] w-[820px]" />
        <div className="wrap grid gap-x-14 gap-y-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <Reveal className="mx-auto w-full max-w-[520px]">
            <LoopVideo
              src="/img/libro/libro.mp4"
              poster="/img/libro/libro.webp"
              width={720}
              height={840}
              label="El libro Péptidos, desde el lab, con una cadena de aminoácidos que gira alrededor"
              className="book-loop block aspect-[6/7] w-full"
            />
          </Reveal>
          <Reveal delay={80}>
            <p className="tag tag-lime">
              <span className="dot-live" />
              El libro · Pronto
            </p>
            <h2 className="h-section mt-5">
              Péptidos, <span className="text-lime">desde el lab.</span>
            </h2>
            <p className="lead mt-4 max-w-[52ch]">
              Más de 300 páginas en español, para tenerlas a mano cuando te surja la duda. Cada cifra con su fuente.
            </p>
            <ul className="mt-8 grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
              {[
                'Qué es un péptido, cómo se fabrica y cómo se estudia',
                'Qué aprobó la FDA y qué sigue en investigación',
                'Qué hablar con tu médico y qué análisis pedirle',
                '48 compuestos, con sus estudios y contraindicaciones',
              ].map(t => (
                <li key={t} className="border-t border-line pt-3.5 text-[16px] font-medium leading-snug text-ink">
                  {t}
                </li>
              ))}
            </ul>
            <WaitlistForm origen="inicio-libro" cta="Avísame cuando salga" done="Listo. Te aviso por email cuando salga." className="mt-9 max-w-[540px]" />
          </Reveal>
        </div>
      </section>

      {/* ───────── Quién explica ───────── */}
      <section className="sec hairline">
        <div className="wrap grid gap-x-14 gap-y-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <Reveal className="relative mx-auto w-full max-w-[380px]">
            <div aria-hidden="true" className="pool absolute inset-[-12%]" />
            <div className="relative overflow-hidden rounded-[32px] border border-line-2 bg-gradient-to-b from-surface-2 to-surface">
              <img src="/img/lab/luis.webp" alt="Luis Despiau, El Desarrollador" width={843} height={900} loading="lazy" decoding="async" className="aspect-[5/6] w-full object-cover object-top" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent p-5 pt-16">
                <p className="font-display text-[24px] font-bold leading-none tracking-[-0.03em]">Luis Despiau</p>
                <p className="kicker kicker-lime mt-2">El Desarrollador</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <p className="kicker kicker-lime">Quién explica</p>
            <h2 className="h-section mt-3.5">Te hablo desde adentro de la industria.</h2>
            <p className="lead mt-5 max-w-[58ch]">
              Vengo de radiología y de microbiología, y después de la tecnología. He trabajado en una de las compañías de
              péptidos más conocidas de Estados Unidos y creé la plataforma de telehealth de una compañía certificada por
              LegitScript. Pero no te pido que me creas por eso: cada dato lo verifico contra el estudio y te digo cuál es.
            </p>
            <dl className="mt-9 grid grid-cols-3 gap-4 border-t border-line pt-7">
              {[
                { to: PROOF.followers, suffix: '+', label: 'personas en Instagram' },
                { to: PROOF.videosYear, suffix: '+', label: 'videos publicados en 2026' },
                { to: COURSE.stats.lecciones, suffix: '', label: 'lecciones en el curso básico' },
              ].map(s => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd>
                    <span className="block font-display text-[clamp(30px,4.6vw,54px)] font-bold leading-none tracking-[-0.04em] text-lime">
                      <Count to={s.to} suffix={s.suffix} />
                    </span>
                    <span className="mt-2 block text-[14px] leading-snug text-mute">{s.label}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* ───────── Herramientas ───────── */}
      <section className="sec-tight hairline">
        <div className="wrap">
          <Reveal>
            <SectionHead kicker="Herramientas" title="Las cuentas, ya hechas." lead="Tres herramientas para no adivinar. Funcionan en el teléfono y no piden registro." />
          </Reveal>
          <ul className="mt-10 grid gap-3.5 md:grid-cols-3">
            {TOOLS.map((t, i) => (
              <Reveal as="li" key={t.href} delay={i * 70}>
                <Link href={t.href} className="group flex h-full flex-col rounded-3xl border border-line bg-surface p-6 transition duration-300 hover:-translate-y-1 hover:border-lime/40">
                  <span className="grid size-12 place-items-center rounded-2xl bg-white/[0.06] text-ink transition-colors group-hover:bg-lime group-hover:text-lime-ink">
                    <Icon icon={t.icon} size={24} />
                  </span>
                  <span className="mt-5 block font-display text-[22px] font-bold leading-[1.1] tracking-[-0.03em]">{t.title}</span>
                  <span className="mt-2 block text-[15px] leading-snug text-mute">{t.desc}</span>
                  <span className="mt-auto flex items-center gap-2 pt-6 text-[15px] font-semibold text-lime">
                    Abrir
                    <span className="transition-transform group-hover:translate-x-1">
                      <Icon icon={I.arrowRight} size={18} />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
          <Reveal>
            <Link href="/protocolos/" className="group mt-3.5 flex flex-col gap-6 rounded-3xl border border-line bg-surface p-6 transition duration-300 hover:border-lime/40 sm:flex-row sm:items-center sm:p-7">
              <span aria-hidden="true" className="flex h-[76px] w-[172px] flex-none items-end gap-1.5">
                {[16, 27, 38, 50, 63, 76].map((h, i) => (
                  <span key={h} className="flex-1 rounded-md bg-lime" style={{ height: h, opacity: 0.4 + i * 0.12 }} />
                ))}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[25px] font-bold leading-[1.08] tracking-[-0.03em]">Protocolos de etiqueta</span>
                <span className="mt-2 block text-[15.5px] leading-snug text-mute">Cómo se sube la dosis de Wegovy, Zepbound, Glemway y los demás péptidos aprobados, semana por semana. Y en qué punto van los que todavía no tienen protocolo.</span>
              </span>
              <span className="flex flex-none items-center gap-2 text-[15.5px] font-semibold text-lime">
                Ver los protocolos
                <span className="transition-transform group-hover:translate-x-1">
                  <Icon icon={I.arrowRight} size={18} />
                </span>
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      <FinalCTA origen="inicio-final" />
    </>
  );
}
