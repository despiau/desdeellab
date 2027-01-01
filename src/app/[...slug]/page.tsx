import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import FinalCTA from '@/components/FinalCTA';
import LegacyScripts from '@/components/LegacyScripts';
import VideoCard from '@/components/VideoCard';
import { arrowRight } from '@/lib/icons';
import { byLikes, temaBySlug, videos } from '@/lib/data';
import { ALIAS, legacy, legacyByPath } from '@/lib/legacy';
import { SITE } from '@/lib/site';

export const dynamicParams = false;

// El curso básico y sus lecciones tienen su propia plantilla (app/cursos/basico).
export function generateStaticParams() {
  return legacy.filter(p => !p.path.startsWith('/cursos/basico/')).map(p => ({ slug: p.path.split('/').filter(Boolean) }));
}

type Props = { params: Promise<{ slug: string[] }> };
const find = (slug: string[]) => legacyByPath.get(`/${slug.map(decodeURIComponent).join('/')}/`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = find((await params).slug);
  if (!p) return {};
  const title = p.title.replace(/\s*[|:]\s*Desde El Lab\s*$/i, '').trim() || p.h1;
  return {
    title,
    description: p.desc || undefined,
    alternates: { canonical: ALIAS[p.path] ?? p.path },
    robots: p.noindex ? { index: false, follow: false } : ALIAS[p.path] ? { index: false, follow: true } : undefined,
    openGraph: {
      title,
      description: p.desc || undefined,
      url: p.path,
      type: 'article',
      images: [{ url: p.og ? p.og.replace(SITE.url, '') : '/og.jpg' }],
    },
  };
}

export default async function LegacyPage({ params }: Props) {
  const p = find((await params).slug);
  if (!p) notFound();
  const course = p.section === 'cursos';

  // Videos del mismo tema: primero los que apuntan a esta página, luego los que comparten tema.
  const direct = videos.filter(v => v.page === p.path);
  const related = course
    ? []
    : [...direct, ...videos.filter(v => v.page !== p.path && v.temas.some(t => p.temas.includes(t))).sort(byLikes)].slice(0, 5);
  const temas = p.temas.map(t => temaBySlug.get(t)).filter(Boolean);

  const ld =
    course || p.noindex || ALIAS[p.path]
      ? null
      : {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: p.h1,
          description: p.desc || undefined,
          inLanguage: 'es',
          datePublished: p.date || undefined,
          mainEntityOfPage: `${SITE.url}${p.path}`,
          author: { '@id': `${SITE.url}/#autor` },
          publisher: { '@id': `${SITE.url}/#autor` },
        };

  return (
    <>
      {p.styles && <style dangerouslySetInnerHTML={{ __html: p.styles }} />}
      <div className={`legacy s-${p.section}`} dangerouslySetInnerHTML={{ __html: p.html }} />
      <LegacyScripts scripts={p.scripts} course={p.ext.includes('/cursos/acceso.js')} />

      {!course && temas.length > 0 && (
        <div className="wrap max-w-[860px] pb-4">
          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-6">
            <span className="kicker mr-1">Más sobre</span>
            {temas.map(t => (
              <Link key={t!.slug} href={`/peptidos/${t!.slug}/`} className="chip">
                {t!.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {related.length > 0 && (
        <section className="sec-tight">
          <div className="wrap">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-[clamp(26px,3.4vw,38px)] font-bold leading-[1.05] tracking-[-0.03em]">
                Videos sobre este tema
              </h2>
              <Link href="/videos/" className="btn btn-ghost btn-sm flex-none">
                Todos
                <Icon icon={arrowRight} size={16} />
              </Link>
            </div>
            <div className="rail rail-5 mt-7 auto-cols-[62%] xs:auto-cols-[46%] sm:auto-cols-[31%]">
              {related.map(v => (
                <VideoCard key={v.id} video={v} />
              ))}
            </div>
          </div>
        </section>
      )}

      {!course && <FinalCTA origen={`${p.section}-final`} title="¿Quieres entenderlo todo en orden?" lead="Cada explicación contesta una duda. El curso básico lo ordena de principio a fin. Deja tu email y te aviso el día que abra." />}
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />}
    </>
  );
}
