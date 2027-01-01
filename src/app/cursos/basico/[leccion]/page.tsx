import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import CourseSession from '@/components/CourseSession';
import CourseTree from '@/components/CourseTree';
import LessonTabs, { type Tab } from '@/components/LessonTabs';
import Quiz from '@/components/Quiz';
import Apuntes from '@/components/Apuntes';
import { WaitlistButton } from '@/components/Bits';
import * as I from '@/lib/icons';
import { ABIERTAS, href } from '@/lib/curso';
import { lecciones } from '@/lib/lecciones';

export const dynamicParams = false;
export const generateStaticParams = () => lecciones.map(l => ({ leccion: l.slug }));

type Props = { params: Promise<{ leccion: string }> };
const find = (slug: string) => lecciones.find(l => l.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = find((await params).leccion);
  if (!l) return {};
  const title = l.titulo.replace(/\s*\|\s*Desde El Lab\s*$/i, '').trim();
  return {
    title,
    description: l.desc,
    alternates: { canonical: href(l.slug) },
    openGraph: { title, description: l.desc, url: href(l.slug), type: 'article', images: [{ url: '/og-curso.jpg', width: 1200, height: 630 }] },
  };
}

export default async function LessonPage({ params }: Props) {
  const l = find((await params).leccion);
  if (!l) notFound();
  const k = ABIERTAS.findIndex(x => x.slug === l.slug);
  const me = ABIERTAS[k];
  const prev = ABIERTAS[k - 1];
  const next = ABIERTAS[k + 1];
  const intro = l.slug === 'intro';
  const html = (h: string) => <div className="legacy lec s-cursos" dangerouslySetInnerHTML={{ __html: h }} />;

  const fuentes = l.fuentes && (
    <p className="mt-6 text-[13.5px] leading-relaxed text-mute">
      <b className="font-semibold text-soft">Fuentes:</b> {l.fuentes}
    </p>
  );

  const tabs: Tab[] = [
    {
      id: 'datos',
      label: 'Datos',
      node: (
        <>
          {l.obj.length > 0 && (
            <div className="mb-5">
              <h2 className="text-[15px] font-semibold text-soft">Al terminar vas a poder</h2>
              <ul className="mt-2.5 grid gap-2">
                {l.obj.map(o => (
                  <li key={o} className="flex gap-2.5 text-[15.5px] leading-snug text-ink">
                    <span className="mt-0.5 text-lime">
                      <Icon icon={I.check} size={16} stroke={2.2} />
                    </span>
                    {o}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {html(l.datos)}
          {fuentes}
        </>
      ),
    },
    {
      id: 'preguntas',
      label: 'Preguntas',
      node: <Quiz preguntas={l.quiz} next={next ? { href: href(next.slug!), label: 'Siguiente video' } : { href: '/cursos/basico/', label: 'Ver los módulos' }} />,
    },
    ...(l.hoja || l.gl.length
      ? [
          {
            id: 'apuntes',
            label: 'Apuntes',
            node: (
              <>
                <div className="legacy lec s-cursos">
                  <Apuntes html={l.hoja} clave={`del-notas-${l.slug}`} />
                </div>
                {l.gl.length > 0 && (
                  <>
                    <h2 className="mt-9 font-display text-[22px] font-bold tracking-[-0.02em]">Palabras nuevas</h2>
                    <dl className="mt-3 grid gap-x-8 sm:grid-cols-2">
                      {l.gl.map(([t, d]) => (
                        <div key={t} className="border-t border-line py-3">
                          <dt className="text-[15px] font-semibold text-ink">{t}</dt>
                          <dd className="mt-0.5 text-[14.5px] leading-snug text-soft">{d}</dd>
                        </div>
                      ))}
                    </dl>
                  </>
                )}
              </>
            ),
          },
        ]
      : []),
    {
      id: 'texto',
      label: 'Texto',
      node: (
        <>
          <h2 className="sr-only">La lección completa en texto</h2>
          <div className="max-w-[68ch] space-y-4 text-[16.5px] leading-[1.65] text-soft">
            {l.texto.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {fuentes}
        </>
      ),
    },
  ];

  return (
    <>
      <CourseSession />
      {l.estilos && <style dangerouslySetInnerHTML={{ __html: l.estilos }} />}
      <article className="wrap pb-20 pt-[88px] md:pt-[112px]">
        <nav aria-label="Dónde estás" className="flex items-center gap-2 text-[14px] text-mute">
          <Link href="/cursos/basico/" className="inline-flex items-center gap-1.5 font-medium text-soft transition-colors hover:text-lime">
            <Icon icon={I.arrowLeft} size={15} />
            Curso básico
          </Link>
          <span aria-hidden="true">/</span>
          <span>{intro ? 'Introducción' : `Módulo ${l.slug[0]}`}</span>
        </nav>

        <div className="mt-3 grid gap-x-8 gap-y-5 lg:grid-cols-[minmax(0,1fr)_364px]">
          <div className="min-w-0">
            <h1 className="h-display mb-4 text-[clamp(26px,3.3vw,42px)] !leading-[1.04]">
              {!intro && <span className="mr-2.5 text-lime">{me.n}</span>}
              {l.h1}
            </h1>

            <div className="cvid" data-video={l.video} data-poster={l.poster}>
              <div className="ph">CARGANDO</div>
            </div>

            <section data-wall hidden className="mt-4 rounded-[22px] border border-lime/30 bg-lime/[0.06] p-5 sm:p-6">
              <h2 className="font-display text-[22px] font-bold leading-tight tracking-[-0.02em]">Con tu cuenta ves los cinco videos del preview.</h2>
              <p className="mt-1.5 text-[15px] leading-snug text-soft">Y los datos, las preguntas y los apuntes de cada lección. El curso completo llega pronto.</p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <a className="btn btn-lime btn-sm" data-go="crear" href="/cursos/cuenta/?m=crear">
                  Crear mi cuenta
                </a>
                <a className="btn btn-ghost btn-sm" data-go="entrar" href="/cursos/cuenta/?m=entrar">
                  Ya tengo cuenta
                </a>
              </div>
            </section>

            <div className="mt-4 flex items-center justify-between gap-3">
              {prev ? (
                <Link href={href(prev.slug!)} className="btn btn-ghost btn-sm" aria-label={`Video anterior: ${prev.title}`}>
                  <Icon icon={I.arrowLeft} size={16} />
                  Anterior
                </Link>
              ) : (
                <span className="font-mono text-[12px] text-mute">{l.min} min</span>
              )}
              {next ? (
                <Link href={href(next.slug!)} className="btn btn-ghost btn-sm" aria-label={`Siguiente video: ${next.title}`}>
                  Siguiente
                  <Icon icon={I.arrowRight} size={16} />
                </Link>
              ) : (
                <WaitlistButton origen="leccion-final" className="btn btn-ghost btn-sm">
                  Avísame del módulo 2
                </WaitlistButton>
              )}
            </div>
          </div>

          <aside className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="lg:sticky lg:top-[92px] lg:max-h-[calc(100dvh-112px)] lg:overflow-y-auto lg:rounded-[22px]">
              <CourseTree current={l.slug} />
            </div>
          </aside>

          <div data-gated hidden className="min-w-0 pt-3 lg:col-start-1">
            <LessonTabs tabs={tabs} />
          </div>
        </div>
      </article>
    </>
  );
}
