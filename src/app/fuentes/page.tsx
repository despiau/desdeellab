import type { Metadata } from 'next';
import SectionIndex from '@/components/SectionIndex';
import FinalCTA from '@/components/FinalCTA';
import { bySection } from '@/lib/legacy';

export const metadata: Metadata = {
  title: 'Fuentes de cada video',
  description: 'Los estudios y documentos detrás de cada video de Desde El Lab, cada uno con su enlace para que lo puedas verificar.',
  alternates: { canonical: '/fuentes/' },
};

export default function Page() {
  const items = bySection('fuentes')
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map(p => ({ href: p.path, title: p.h1, desc: p.desc, tag: 'Fuentes' }));
  return (
    <>
      <SectionIndex
        kicker="Para verificar"
        title="Fuentes de cada video."
        lead="Los estudios y documentos detrás de cada video, cada uno con su enlace. Si quieres leer el original, aquí está."
        groups={[{ items }]}
      />
      <FinalCTA origen="fuentes-final" />
    </>
  );
}
