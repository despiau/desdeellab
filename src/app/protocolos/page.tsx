import Link from 'next/link';
import type { Metadata } from 'next';
import FinalCTA from '@/components/FinalCTA';
import Frecuencia from '@/components/Frecuencia';
import Icon from '@/components/Icon';
import Reveal from '@/components/Reveal';
import SectionHead from '@/components/SectionHead';
import * as I from '@/lib/icons';
import { FREC, protocolos, sinProtocolo } from '@/lib/protocolos';
import { SITE } from '@/lib/site';

const DESC = 'La dosis oficial de los péptidos aprobados por la FDA, semana por semana, según su etiqueta. Y en qué punto están los que todavía no tienen protocolo.';

export const metadata: Metadata = {
  title: 'Protocolos de péptidos según la etiqueta de la FDA',
  description: DESC,
  alternates: { canonical: '/protocolos/' },
  openGraph: { title: 'Protocolos de péptidos | Desde El Lab', description: DESC, url: '/protocolos/' },
};

const FAQ = [
  {
    q: '¿Cuál es el protocolo de la retatrutida?',
    a: 'Todavía no hay uno oficial. La retatrutida no está aprobada: lo que existe son los ensayos de Lilly, donde cada persona tenía médico, laboratorios y un producto fabricado para el estudio. Cuando salga una etiqueta, esa escalera va a estar aquí.',
  },
  {
    q: '¿Y el de CBL-514?',
    a: 'Tampoco. Está en fase 3. En los ensayos lo inyecta el equipo del estudio, en varios puntos del abdomen y en sesiones separadas. No es algo para ponerse en casa.',
  },
  {
    q: '¿Puedo subir más rápido que la etiqueta?',
    a: 'La subida lenta existe para que el estómago se acostumbre. Las tres que suben por pasos piden al menos 4 semanas en cada escalón. Si quieres cambiar el ritmo, háblalo con quien te receta.',
  },
  {
    q: '¿Esto sirve para una versión de compounding?',
    a: 'No lo des por hecho. Estas dosis son las de la marca que aparece en cada página, con su concentración y su pluma. Una farmacia de compounding puede entregarte otra concentración, así que ahí mandan la receta y la etiqueta de ese frasco.',
  },
];

export default function Page() {
  const ld = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: protocolos.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: `${p.name} (${p.brand})`, url: `${SITE.url}/protocolos/${p.slug}/` })),
    },
  ];
  return (
    <>
      <div className="wrap pb-10 pt-[112px] md:pt-[140px]">
        <header className="max-w-[820px]">
          <p className="kicker kicker-lime">Protocolos</p>
          <h1 className="h-display mt-3.5 text-[clamp(40px,6.4vw,78px)]">La dosis que dice la etiqueta.</h1>
          <p className="lead mt-4 max-w-[62ch]">
            Estos son los péptidos que la FDA ya aprobó: por dónde se empieza, cada cuánto se sube y cuántas plumas hacen falta. Todos llevan receta. Los demás están más abajo, con el punto en que van sus estudios.
          </p>
        </header>

        <ul className="mt-11 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {protocolos.map((p, i) => (
            <Reveal as="li" key={p.slug} delay={(i % 3) * 70}>
              <Link href={`/protocolos/${p.slug}/`} className="group flex h-full flex-col rounded-3xl border border-line bg-surface p-6 transition duration-300 hover:-translate-y-1 hover:border-lime/40">
                <span className="kicker">{p.brand}</span>
                <span className="mt-2.5 block font-display text-[25px] font-bold leading-[1.06] tracking-[-0.03em] lg:min-h-[53px]">{p.name}</span>
                {p.ladder ? (
                  <span aria-hidden="true" className="mt-6 flex h-[92px] items-end gap-1.5">
                    {p.ladder.map((d, k) => (
                      <span key={d} className="flex h-full flex-1 flex-col justify-end gap-1.5">
                        <span className="text-center font-mono text-[11.5px] leading-none text-soft">{d}</span>
                        <span className="rounded-md bg-lime" style={{ height: `${14 + (k / (p.ladder!.length - 1)) * 58}px`, opacity: 0.45 + (k / (p.ladder!.length - 1)) * 0.55 }} />
                      </span>
                    ))}
                  </span>
                ) : (
                  <span aria-hidden="true" className="mt-6 flex h-[92px] items-end font-display text-[62px] font-bold leading-none tracking-[-0.05em] text-lime">
                    {p.dosis}
                    <span className="mb-1.5 ml-2 font-sans text-[18px] font-medium tracking-normal text-soft">{p.unit}</span>
                  </span>
                )}
                <span className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
                  <span className="text-[15px] text-soft">{FREC[p.kind]}</span>
                  <Frecuencia kind={p.kind} />
                </span>
                <span className="mt-auto flex items-center gap-2 pt-5 text-[15.5px] font-semibold text-lime">
                  Ver el protocolo
                  <span className="transition-transform group-hover:translate-x-1">
                    <Icon icon={I.arrowRight} size={18} />
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
          <Reveal as="li" className="lg:col-span-2">
            <a href="#sin-protocolo" className="group flex h-full flex-col justify-between gap-8 rounded-3xl border border-dashed border-line-2 p-6 transition hover:border-lime/50 sm:p-8">
              <span>
                <span className="kicker">Retatrutida, CBL-514, BPC-157</span>
                <span className="mt-2.5 block max-w-[18ch] font-display text-[clamp(27px,3.2vw,38px)] font-bold leading-[1.04] tracking-[-0.03em]">Estos todavía no tienen una dosis aprobada.</span>
              </span>
              <span className="flex items-center gap-2 text-[15.5px] font-semibold text-lime">
                Ver en qué punto están
                <span className="transition-transform group-hover:translate-y-1">
                  <Icon icon={I.chevronDown} size={18} />
                </span>
              </span>
            </a>
          </Reveal>
        </ul>
      </div>

      <section id="sin-protocolo" className="sec hairline scroll-mt-20">
        <div className="wrap">
          <Reveal>
            <SectionHead
              kicker="Todavía sin protocolo"
              title="Los que no tienen una dosis aprobada."
              lead="Una dosis de etiqueta sale de ensayos en personas, con médico y con laboratorios, y la FDA la revisa antes de aprobarla. Estos no han llegado ahí. Por eso te digo en qué punto está cada uno, y no cuánto ponerte."
            />
          </Reveal>
          <ul className="mt-10 grid gap-3 md:grid-cols-2">
            {sinProtocolo.map(s => (
              <li key={s.n}>
                <Link href={s.href} className="group flex h-full items-start gap-4 rounded-3xl border border-line bg-surface p-5 transition hover:border-lime/40 sm:p-6">
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className="font-display text-[21px] font-bold leading-tight tracking-[-0.02em] transition-colors group-hover:text-lime">{s.n}</span>
                      <span className={`tag ${s.g === 1 ? 'tag-lime' : ''}`}>{s.st}</span>
                    </span>
                    <span className="mt-2 block text-[15.5px] leading-snug text-soft">{s.x}</span>
                  </span>
                  <span className="mt-1 flex-none text-mute transition group-hover:translate-x-1 group-hover:text-lime">
                    <Icon icon={I.arrowRight} size={20} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[16px] text-soft">
            ¿Buscas otro?{' '}
            <Link href="/peptidos/" className="font-semibold text-ink underline decoration-lime/60 underline-offset-4 hover:text-lime">
              Mira todos los péptidos y temas
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="sec hairline">
        <div className="wrap grid gap-x-14 gap-y-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <SectionHead kicker="Preguntas" title="Lo que más me preguntan." />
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

      <FinalCTA origen="protocolos-final" title="¿Quieres entender por qué se sube así?" lead="Vida media, receptores y cómo se lee un estudio: eso es el curso básico. Deja tu email y te aviso el día que abra." />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
