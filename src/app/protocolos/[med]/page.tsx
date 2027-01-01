import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Escalera from '@/components/Escalera';
import FinalCTA from '@/components/FinalCTA';
import Frecuencia from '@/components/Frecuencia';
import Icon from '@/components/Icon';
import VideoCard from '@/components/VideoCard';
import * as I from '@/lib/icons';
import { byLikes, temaBySlug, videos } from '@/lib/data';
import { FREC, protoBySlug, protocolos } from '@/lib/protocolos';
import { SITE } from '@/lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => protocolos.map(p => ({ med: p.slug }));

type Props = { params: Promise<{ med: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = protoBySlug.get((await params).med);
  if (!p) return {};
  const title = p.ladder ? `Protocolo de ${p.brand} (${p.name.toLowerCase()}), semana por semana` : `Protocolo de ${p.brand}: ${p.name}, según la etiqueta`;
  const description = p.ladder
    ? `Cómo se sube la dosis de ${p.brand} según la etiqueta de la FDA: escalones, plumas que hacen falta, qué hacer si se olvida una y quién no debe usarla.`
    : `${p.brand} según la etiqueta de la FDA: dosis, para quién está aprobada, qué se vigila y quién no debe usarla.`;
  return { title, description, alternates: { canonical: `/protocolos/${p.slug}/` }, openGraph: { title, description, url: `/protocolos/${p.slug}/`, type: 'article' } };
}

function Bloque({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border border-line bg-surface p-6 sm:p-7 ${className}`}>
      <h2 className="font-display text-[22px] font-bold leading-tight tracking-[-0.02em]">{title}</h2>
      <div className="mt-3.5 text-[16.5px] leading-relaxed text-soft">{children}</div>
    </section>
  );
}
const Lista = ({ items, icon }: { items: string[]; icon: typeof I.check }) => (
  <ul className="space-y-2.5">
    {items.map(x => (
      <li key={x} className="flex gap-3">
        <span className="mt-1 flex-none text-lime">
          <Icon icon={icon} size={18} />
        </span>
        <span className="min-w-0">{x}</span>
      </li>
    ))}
  </ul>
);

export default async function Page({ params }: Props) {
  const p = protoBySlug.get((await params).med);
  if (!p) notFound();
  const tema = temaBySlug.get(p.tema);
  const vids = videos.filter(v => v.temas.includes(p.tema)).sort(byLikes).slice(0, 5);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Protocolos', item: `${SITE.url}/protocolos/` },
      { '@type': 'ListItem', position: 2, name: `${p.name} (${p.brand})`, item: `${SITE.url}/protocolos/${p.slug}/` },
    ],
  };

  return (
    <>
      <div className="wrap pb-14 pt-[112px] md:pt-[140px]">
        <nav aria-label="Ruta" className="kicker flex flex-wrap items-center gap-2">
          <Link href="/protocolos/" className="transition-colors hover:text-lime">
            Protocolos
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-lime">{p.brand}</span>
        </nav>
        <h1 className="h-display mt-4 text-[clamp(38px,6.6vw,84px)]">{p.name}</h1>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="tag tag-lime">Aprobada por la FDA</span>
          <span className="tag">{`${p.brand} · ${p.maker}`}</span>
          <span className="tag">Con receta</span>
          <span className="tag">
            {FREC[p.kind]}
            <Frecuencia kind={p.kind} />
          </span>
        </div>

        <div className="mt-9 grid items-start gap-4 lg:grid-cols-[1.25fr_0.75fr]">
          <section className="rounded-[28px] border border-line-2 bg-surface p-5 sm:p-8">
            <h2 className="font-display text-[clamp(26px,3.2vw,36px)] font-bold leading-[1.05] tracking-[-0.03em]">{p.ladder ? 'Semana por semana' : 'La dosis de la etiqueta'}</h2>
            <p className="mt-3 max-w-[64ch] text-[16.5px] leading-relaxed text-soft">{p.nota}</p>
            <div className="mt-6">
              {p.ladder ? (
                <Escalera ladder={p.ladder} targets={p.targets!} best={p.best!} unit={p.unit} each={p.slug === 'glemway'} />
              ) : (
                <dl className="grid gap-2.5 sm:grid-cols-2">
                  <div className="flex flex-col-reverse justify-end rounded-2xl border border-lime/45 bg-lime/[0.08] p-5">
                    <dt className="mt-2 text-[15px] leading-snug text-soft">{FREC[p.kind]}</dt>
                    <dd className="font-display text-[clamp(44px,8vw,68px)] font-bold leading-none tracking-[-0.05em] text-lime">
                      {p.dosis}
                      <span className="ml-2 font-sans text-[20px] font-medium tracking-normal text-soft">{p.unit}</span>
                    </dd>
                  </div>
                  <div className="flex flex-col-reverse justify-end rounded-2xl border border-line bg-surface p-5">
                    <dt className="mt-2 text-[15px] leading-snug text-soft">{p.envase!.x}</dt>
                    <dd className="font-display text-[clamp(34px,6vw,50px)] font-bold leading-none tracking-[-0.04em]">{p.envase!.big}</dd>
                  </div>
                </dl>
              )}
            </div>
          </section>

          <div className="grid gap-4">
            <Bloque title="Para qué está aprobada">
              <p>{p.para}</p>
              {p.noPara && <p className="mt-3 font-semibold text-ink">{p.noPara}</p>}
            </Bloque>
            <Bloque title="Quién no debe usarla">
              <Lista items={p.no} icon={I.close} />
              {p.aviso && <p className="mt-4 rounded-2xl border border-line-2 bg-white/[0.04] p-4 text-[15.5px] leading-snug text-ink">{p.aviso}</p>}
            </Bloque>
          </div>
        </div>

        <div className="mt-4 grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
          {p.olvido && (
            <Bloque title="Si se te olvida una">
              <Lista items={p.olvido} icon={I.clock} />
            </Bloque>
          )}
          <Bloque title="Qué se vigila">
            <Lista items={p.vigila} icon={I.labs} />
          </Bloque>
          <Bloque title="Presentaciones">
            <Lista items={p.formas} icon={I.check} />
          </Bloque>
          {p.extra?.map(e => (
            <Bloque key={e.t} title={e.t}>
              <p>{e.x}</p>
            </Bloque>
          ))}
        </div>

        <a href={p.src.url} target="_blank" rel="noopener" className="group mt-4 flex items-center gap-4 rounded-3xl border border-line bg-surface p-5 transition hover:border-lime/40 sm:p-6">
          <span className="grid size-12 flex-none place-items-center rounded-2xl bg-lime/[0.12] text-lime">
            <Icon icon={I.book} size={24} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[17px] font-semibold leading-snug transition-colors group-hover:text-lime">{p.src.t}</span>
            <span className="mt-1 block text-[15px] leading-snug text-mute">{p.src.rev}. Está en inglés. De ahí sale cada número de esta página.</span>
          </span>
          <span className="flex-none text-mute group-hover:text-lime">
            <Icon icon={I.arrowUpRight} size={20} />
          </span>
        </a>
        <p className="mt-5 max-w-[76ch] text-[15px] leading-relaxed text-mute">
          Esto describe lo que dice la etiqueta de {p.brand}. No es una indicación médica: la dosis, el ritmo y si te conviene lo decide quien te receta, con tu historia y tus laboratorios.
          {tema && (
            <>
              {' '}
              <Link href={`/peptidos/${tema.slug}/`} className="font-semibold text-soft underline decoration-lime/60 underline-offset-4 hover:text-lime">
                Todo sobre {tema.name}
              </Link>
              .
            </>
          )}
        </p>
      </div>

      {vids.length > 0 && (
        <section className="sec-tight hairline">
          <div className="wrap">
            <h2 className="font-display text-[clamp(26px,3.4vw,38px)] font-bold leading-[1.05] tracking-[-0.03em]">Videos sobre este tema</h2>
            <div className="rail rail-5 mt-7 auto-cols-[62%] xs:auto-cols-[46%] sm:auto-cols-[31%]">
              {vids.map(v => (
                <VideoCard key={v.id} video={v} />
              ))}
            </div>
          </div>
        </section>
      )}

      <FinalCTA origen="protocolo-final" title="¿Quieres entender por qué se sube así?" lead="Vida media, receptores y cómo se lee un estudio: eso es el curso básico. Deja tu email y te aviso el día que abra." />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
