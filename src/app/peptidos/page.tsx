import Link from 'next/link';
import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import Reveal from '@/components/Reveal';
import FinalCTA from '@/components/FinalCTA';
import { SearchTrigger } from '@/components/Bits';
import * as I from '@/lib/icons';
import { CAT_ICON } from '@/lib/cats';
import { cats, temas } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Péptidos por tema: retatrutida, tirzepatida, BPC-157, NAD+ y más',
  description: `Los ${temas.length} péptidos y temas de Desde El Lab. Cada uno con sus videos, sus explicaciones escritas y la fuente de cada dato.`,
  alternates: { canonical: '/peptidos/' },
};

export default function Page() {
  const groups = cats
    .map(c => ({ ...c, temas: temas.filter(t => t.cat === c.slug).sort((a, b) => b.videos + b.pages.length - (a.videos + a.pages.length)) }))
    .filter(g => g.temas.length > 0);
  return (
    <>
      <div className="wrap pb-10 pt-[112px] md:pt-[140px]">
        <header className="max-w-[760px]">
          <p className="kicker kicker-lime">Por tema</p>
          <h1 className="h-display mt-3.5 text-[clamp(40px,6.4vw,78px)]">Péptidos y temas.</h1>
          <p className="lead mt-4">
            Elige un compuesto o un tema. Cada uno tiene su página con todos los videos, lo que hay escrito y las fuentes.
          </p>
        </header>
        <SearchTrigger className="mt-8 max-w-[640px]" examples={['retatrutida', 'BPC-157', 'tirzepatida', 'NAD+', 'reconstitución', 'tesamorelina']} />

        <nav aria-label="Categorías" className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
          {groups.map(g => (
            <a key={g.slug} href={`#${g.slug}`} className="chip flex-none">
              <Icon icon={CAT_ICON[g.slug]} size={16} />
              {g.name} <span className="n">{g.temas.length}</span>
            </a>
          ))}
        </nav>

        {groups.map(g => (
          <section key={g.slug} id={g.slug} className="mt-14 scroll-mt-28">
            <div className="flex items-center gap-4">
              <span className="grid size-12 flex-none place-items-center rounded-2xl bg-lime/[0.12] text-lime">
                <Icon icon={CAT_ICON[g.slug]} size={24} />
              </span>
              <div>
                <h2 className="font-display text-[clamp(26px,3.2vw,36px)] font-bold leading-none tracking-[-0.03em]">{g.name}</h2>
                <p className="mt-1.5 text-[15px] text-mute">{g.desc}</p>
              </div>
            </div>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {g.temas.map((t, i) => (
                <Reveal as="li" key={t.slug} delay={(i % 4) * 40}>
                  <Link href={`/peptidos/${t.slug}/`} className="group flex h-full items-center gap-4 rounded-3xl border border-line bg-surface p-5 transition duration-300 hover:-translate-y-0.5 hover:border-lime/40">
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[21px] font-bold leading-tight tracking-[-0.02em] transition-colors group-hover:text-lime">{t.name}</span>
                      <span className="kicker mt-2 block text-[11.5px]">
                        {t.videos > 0 && `${t.videos} ${t.videos === 1 ? 'video' : 'videos'}`}
                        {t.videos > 0 && t.pages.length > 0 && ' · '}
                        {t.pages.length > 0 && `${t.pages.length} para leer`}
                      </span>
                    </span>
                    <span className="flex-none text-mute transition group-hover:translate-x-1 group-hover:text-lime">
                      <Icon icon={I.arrowRight} size={20} />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <FinalCTA origen="peptidos-final" />
    </>
  );
}
