import type { Metadata } from 'next';
import SectionIndex from '@/components/SectionIndex';
import FinalCTA from '@/components/FinalCTA';
import { bySection, fecha } from '@/lib/legacy';

export const metadata: Metadata = {
  title: 'Noticias de péptidos, con su fuente',
  description: 'Lo nuevo sobre péptidos, GLP-1 y regulación, resumido en español y con el enlace a la fuente original de cada noticia.',
  alternates: { canonical: '/noticias/' },
};

/** La fecha de una noticia viene en su dirección (2026-11-20-...); si no, la del día en que se publicó la página. */
const when = (path: string, date: string) => /(\d{4}-\d{2}-\d{2})/.exec(path)?.[1] ?? date;

export default function Page() {
  const items = bySection('noticias')
    .map(p => ({ p, d: when(p.path, p.date) }))
    .sort((a, b) => (a.d < b.d ? 1 : -1))
    .map(({ p, d }) => ({ href: p.path, title: p.h1, desc: p.desc, meta: fecha(d) }));
  return (
    <>
      <SectionIndex kicker="Al día" title="Noticias." lead="Lo nuevo sobre péptidos, GLP-1 y regulación. Cada noticia con el enlace a su fuente original." groups={[{ items }]} />
      <FinalCTA origen="noticias-final" />
    </>
  );
}
