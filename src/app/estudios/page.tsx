import type { Metadata } from 'next';
import SectionIndex from '@/components/SectionIndex';
import FinalCTA from '@/components/FinalCTA';
import { fecha, legacy, listed } from '@/lib/legacy';

export const metadata: Metadata = {
  title: 'Explicaciones escritas: estudios, guías y comparativas',
  description: 'La versión para leer de los videos de Desde El Lab: cada péptido con sus cifras, sus estudios y la fuente de cada dato.',
  alternates: { canonical: '/estudios/' },
};

const GROUPS: { name: string; kinds: string[] }[] = [
  { name: 'Estudios', kinds: ['Estudio'] },
  { name: 'Guías y comparativas', kinds: ['Guía', 'Comparativa', 'Molécula'] },
  { name: 'Mi experiencia y entrevistas', kinds: ['Protocolo', 'Podcast'] },
];

export default function Page() {
  const groups = GROUPS.map(g => ({
    name: g.name,
    items: legacy
      .filter(p => g.kinds.includes(p.kind) && listed(p))
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .map(p => ({ href: p.path, title: p.h1, desc: p.desc, tag: p.kind, meta: fecha(p.date) })),
  }));
  return (
    <>
      <SectionIndex
        kicker="Para leer"
        title="Explicaciones escritas."
        lead="La versión para leer de cada video largo: las cifras, los estudios y la fuente de cada dato, para repasar con calma."
        groups={groups}
      />
      <FinalCTA origen="estudios-final" />
    </>
  );
}
