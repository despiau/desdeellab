import type { Metadata } from 'next';
import Link from 'next/link';
import Icon from '@/components/Icon';
import CourseCTA from '@/components/CourseCTA';
import CourseSession from '@/components/CourseSession';
import LessonRow from '@/components/LessonRow';
import ModuleGrid from '@/components/ModuleGrid';
import WaitlistForm from '@/components/WaitlistForm';
import * as I from '@/lib/icons';
import { ABIERTAS, INTRO, MODULOS, VIDEOS } from '@/lib/curso';

const DESC = 'Los seis módulos y todos los videos del curso básico de péptidos. La introducción y el módulo 1 ya están abiertos; los demás llegan pronto.';

export const metadata: Metadata = {
  title: 'Curso básico: todos los módulos y videos',
  description: DESC,
  alternates: { canonical: '/cursos/basico/' },
  openGraph: { title: 'Curso básico: todos los módulos | Desde El Lab', description: DESC, url: '/cursos/basico/', images: [{ url: '/og-curso.jpg', width: 1200, height: 630 }] },
};

export default function CourseHome() {
  return (
    <>
      <CourseSession />

      {/* ───────── Todos los módulos, en la primera pantalla ───────── */}
      <section className="relative isolate overflow-hidden pb-10 pt-[88px] md:pb-16 md:pt-[128px]">
        <div className="wrap grid gap-x-12 gap-y-6 lg:grid-cols-[0.72fr_1.28fr] lg:items-center">
          <div>
            <p className="tag tag-lime">
              <span className="dot-live" />
              Curso básico · Pronto
            </p>
            <h1 className="h-display mt-3.5 text-[clamp(33px,4.6vw,58px)]">Qué son los péptidos.</h1>
            <p className="mt-2.5 max-w-[46ch] text-[16px] leading-snug text-soft md:mt-4 md:text-[18.5px] md:leading-normal">
              Seis módulos, en orden. La introducción y el módulo 1 ya están abiertos con tu cuenta.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5 md:mt-7">
              <CourseCTA next="/cursos/basico/intro/" dentro="Empezar por la introducción" className="btn btn-lime">
                Crear mi cuenta
              </CourseCTA>
              <a href="#videos" className="btn btn-ghost max-md:hidden">
                Ver los videos
              </a>
            </div>
          </div>
          <ModuleGrid eager />
        </div>
      </section>

      {/* ───────── Todos los videos ───────── */}
      <section id="videos" className="hairline pb-16 pt-10 md:pb-24 md:pt-16">
        <div className="wrap">
          <div className="flex items-end justify-between gap-4">
            <h2 className="h-section !text-[clamp(27px,3.6vw,44px)]">Todos los videos</h2>
            <p className="pb-1 font-mono text-[12px] text-mute">
              {ABIERTAS.length} de {VIDEOS} abiertos
            </p>
          </div>

          <div className="mt-5 rounded-[22px] border border-line bg-surface p-1.5 md:mt-7">
            <LessonRow l={INTRO} big />
          </div>

          <ol className="mt-3 space-y-3">
            {MODULOS.map(m => (
              <li key={m.n} id={`modulo-${m.n}`} className="rounded-[22px] border border-line bg-surface p-1.5 lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-x-3">
                <div className="flex items-start gap-3 px-3 pb-2 pt-3 lg:flex-col lg:p-4">
                  <img src={m.img} alt="" width={960} height={600} loading="lazy" decoding="async" className={`aspect-[16/10] w-full rounded-2xl object-cover max-lg:hidden ${m.abierto ? '' : 'saturate-[0.72]'}`} />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2.5">
                      <span className="font-mono text-[12px] font-medium uppercase tracking-[0.1em] text-lime">Módulo {m.n}</span>
                      <span className={`tag !py-1 !text-[10.5px] ${m.abierto ? 'tag-solid' : ''}`}>{m.abierto ? 'Abierto' : 'Pronto'}</span>
                    </p>
                    <h3 className="mt-1.5 font-display text-[20px] font-bold leading-[1.12] tracking-[-0.02em] lg:text-[23px]">{m.title}</h3>
                    <p className="mt-1 text-[14.5px] leading-snug text-mute">{m.desc}</p>
                  </div>
                </div>
                <ol className="lg:self-center">
                  {m.lessons.map(l => (
                    <li key={l.n}>
                      <LessonRow l={l} big />
                    </li>
                  ))}
                </ol>
              </li>
            ))}
            <li className="flex items-center gap-3.5 rounded-[22px] border border-line bg-surface p-4">
              <span className="grid size-10 flex-none place-items-center rounded-2xl bg-lime/[0.12] text-lime">
                <Icon icon={I.certificate} size={21} />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[18px] font-bold leading-tight tracking-[-0.02em]">Examen final y certificado</span>
                <span className="mt-0.5 block text-[14.5px] leading-snug text-mute">Treinta preguntas al azar y un certificado de completación con tu nombre.</span>
              </span>
            </li>
          </ol>
        </div>
      </section>

      {/* ───────── Aviso ───────── */}
      <section className="hairline py-14 md:py-20">
        <div className="wrap grid gap-x-14 gap-y-5 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="font-display text-[clamp(25px,3.2vw,38px)] font-bold leading-[1.06] tracking-[-0.03em]">Te aviso cuando abran los módulos 2 al 6.</h2>
            <p className="mt-2.5 max-w-[52ch] text-[15.5px] leading-snug text-soft">
              En el básico no aparece ni una dosis, a propósito: primero se entiende. Esto es información, no indicación médica.{' '}
              <Link href="/cursos/" className="link-u text-ink">
                Qué trae el curso
              </Link>
            </p>
          </div>
          <WaitlistForm origen="curso-basico" />
        </div>
      </section>
    </>
  );
}
