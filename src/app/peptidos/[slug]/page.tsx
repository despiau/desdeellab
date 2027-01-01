import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import FinalCTA from '@/components/FinalCTA';
import VideoCard from '@/components/VideoCard';
import * as I from '@/lib/icons';
import { byLikes, catBySlug, temaBySlug, temas, videos } from '@/lib/data';
import { fecha, legacyByPath } from '@/lib/legacy';
import { protoByTema } from '@/lib/protocolos';
import { SITE } from '@/lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => temas.map(t => ({ slug: t.slug }));

type Props = { params: Promise<{ slug: string }> };

/** Qué se ofrece primero para leer: la explicación completa antes que las fuentes o las noticias. */
const ORDER = ['Estudio', 'Molécula', 'Guía', 'Comparativa', 'Protocolo', 'Herramienta', 'Podcast', 'Fuentes', 'Noticias'];
const KIND_LABEL: Record<string, string> = { Estudio: 'Explicación', Molécula: 'Ficha', Fuentes: 'Fuentes', Noticias: 'Noticia' };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = temaBySlug.get((await params).slug);
  if (!t) return {};
  const parts = [t.videos ? `${t.videos} ${t.videos === 1 ? 'video' : 'videos'}` : '', t.pages.length ? `${t.pages.length} ${t.pages.length === 1 ? 'explicación escrita' : 'explicaciones escritas'}` : ''].filter(Boolean);
  const description = `${t.name} en Desde El Lab: ${parts.join(' y ')}, con la fuente de cada dato. En español.`;
  return { title: `${t.name}: videos y estudios explicados`, description, alternates: { canonical: `/peptidos/${t.slug}/` }, openGraph: { title: `${t.name} | Desde El Lab`, description, url: `/peptidos/${t.slug}/` } };
}

export default async function TopicPage({ params }: Props) {
  const t = temaBySlug.get((await params).slug);
  if (!t) notFound();
  const cat = catBySlug.get(t.cat);
  const vids = videos.filter(v => v.temas.includes(t.slug)).sort(byLikes);
  const pages = [...t.pages].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || ((a.date ?? '') < (b.date ?? '') ? 1 : -1));
  // Para empezar: la página que trata justo de este tema (su ficha o su estudio); si no hay, la mejor explicación disponible.
  const base = t.slug.split('-y-')[0];
  const exact = pages.filter(p => {
    const last = p.path.split('/').filter(Boolean).pop() ?? '';
    return last === t.slug || last.startsWith(base);
  });
  const pick = (list: typeof pages) =>
    list.find(p => p.kind === 'Molécula') ?? list.find(p => p.kind === 'Estudio') ?? list.find(p => p.kind === 'Guía' || p.kind === 'Comparativa');
  const main = pick(exact) ?? pick(pages) ?? pages.find(p => p.kind === 'Herramienta');
  const rest = pages.filter(p => p !== main);
  const proto = protoByTema.get(t.slug);
  const siblings = temas.filter(x => x.cat === t.cat && x.slug !== t.slug).sort((a, b) => b.videos - a.videos).slice(0, 12);

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Péptidos', item: `${SITE.url}/peptidos/` },
      { '@type': 'ListItem', position: 2, name: t.name, item: `${SITE.url}/peptidos/${t.slug}/` },
    ],
  };

  return (
    <>
      <div className="wrap pb-6 pt-[112px] md:pt-[140px]">
        <nav aria-label="Ruta" className="kicker flex flex-wrap items-center gap-2">
          <Link href="/peptidos/" className="transition-colors hover:text-lime">
            Péptidos
          </Link>
          <span aria-hidden="true">/</span>
          {cat && (
            <Link href={`/peptidos/#${cat.slug}`} className="text-lime transition-colors hover:text-ink">
              {cat.name}
            </Link>
          )}
        </nav>
        <h1 className="h-display mt-4 text-[clamp(44px,8vw,104px)]">{t.name}</h1>
        <p className="lead mt-4 max-w-[60ch]">
          Todo lo que Desde El Lab tiene sobre {t.name}:{' '}
          {[vids.length ? `${vids.length} ${vids.length === 1 ? 'video' : 'videos'}` : '', pages.length ? `${pages.length} ${pages.length === 1 ? 'página para leer' : 'páginas para leer'}` : ''].filter(Boolean).join(' y ')}
          , con la fuente de cada dato.
        </p>

        {main && (
          <Link href={main.path} className="group mt-9 flex flex-col gap-5 rounded-[28px] border border-lime/40 bg-lime/[0.06] p-6 transition hover:bg-lime/[0.1] sm:flex-row sm:items-center sm:p-8">
            <span className="min-w-0 flex-1">
              <span className="tag tag-solid">Empieza aquí</span>
              <span className="mt-4 block font-display text-[clamp(24px,3.2vw,36px)] font-bold leading-[1.06] tracking-[-0.03em]">{main.title}</span>
              {legacyByPath.get(main.path)?.desc && <span className="mt-2.5 block max-w-[70ch] text-[16px] leading-snug text-soft">{legacyByPath.get(main.path)!.desc}</span>}
            </span>
            <span className="btn btn-lime flex-none">
              {main.kind === 'Herramienta' ? 'Abrir la herramienta' : 'Leer la explicación'}
              <Icon icon={I.arrowRight} size={18} />
            </span>
          </Link>
        )}
        {proto && (
          <Link href={`/protocolos/${proto.slug}/`} className="group mt-3 flex items-center gap-4 rounded-3xl border border-line bg-surface p-5 transition hover:border-lime/40 sm:px-7">
            <span className="grid size-12 flex-none place-items-center rounded-2xl bg-lime/[0.12] text-lime">
              <Icon icon={I.calendar} size={24} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-semibold leading-snug transition-colors group-hover:text-lime">Protocolo de {proto.brand}</span>
              <span className="mt-0.5 block text-[15px] leading-snug text-mute">{proto.ladder ? 'Cómo se sube la dosis, semana por semana, según la etiqueta' : 'La dosis, para quién es y qué se vigila, según la etiqueta'}</span>
            </span>
            <span className="flex-none text-mute transition group-hover:translate-x-1 group-hover:text-lime">
              <Icon icon={I.arrowRight} size={20} />
            </span>
          </Link>
        )}
      </div>

      {vids.length > 0 && (
        <section className="sec-tight">
          <div className="wrap">
            <div className="flex items-end justify-between gap-4">
              <h2 className="h-section !text-[clamp(28px,3.8vw,44px)]">
                Videos <span className="font-mono text-[15px] font-medium tracking-normal text-mute">{vids.length}</span>
              </h2>
              <Link href={`/videos/?tema=${t.slug}`} className="btn btn-ghost btn-sm flex-none">
                Filtrar en la biblioteca
                <Icon icon={I.arrowRight} size={16} />
              </Link>
            </div>
            <ul className="mt-7 grid grid-cols-2 gap-x-3.5 gap-y-9 sm:grid-cols-3 md:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
              {vids.map((v, i) => (
                <li key={v.id}>
                  <VideoCard video={v} priority={i < 3} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {rest.length > 0 && (
        <section className="sec-tight hairline">
          <div className="wrap">
            <h2 className="h-section !text-[clamp(28px,3.8vw,44px)]">
              Para leer <span className="font-mono text-[15px] font-medium tracking-normal text-mute">{rest.length}</span>
            </h2>
            <ul className="mt-7 grid gap-3 md:grid-cols-2">
              {rest.map(p => (
                <li key={p.path}>
                  <Link href={p.path} className="group flex h-full items-center gap-4 rounded-3xl border border-line bg-surface p-5 transition hover:border-lime/40">
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2.5">
                        <span className="tag">{KIND_LABEL[p.kind] ?? p.kind}</span>
                        {p.date && <span className="kicker text-[11px]">{fecha(p.date)}</span>}
                      </span>
                      <span className="mt-2.5 block text-[17px] font-semibold leading-snug transition-colors group-hover:text-lime">{p.title}</span>
                    </span>
                    <span className="flex-none text-mute transition group-hover:translate-x-1 group-hover:text-lime">
                      <Icon icon={I.arrowRight} size={20} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {siblings.length > 0 && (
        <section className="sec-tight hairline">
          <div className="wrap">
            <p className="kicker">También en {cat?.name}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {siblings.map(s => (
                <Link key={s.slug} href={`/peptidos/${s.slug}/`} className="chip">
                  {s.name}
                  {s.videos > 0 && <span className="n">{s.videos}</span>}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <FinalCTA origen="tema-final" title="¿Quieres entenderlo todo en orden?" lead="Los videos contestan una duda a la vez. El curso básico lo explica de principio a fin. Deja tu email y te aviso el día que abra." />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
