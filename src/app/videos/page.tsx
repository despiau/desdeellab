import type { Metadata } from 'next';
import { Suspense } from 'react';
import VideoLibrary, { VideoLibraryStatic } from '@/components/VideoLibrary';
import FinalCTA from '@/components/FinalCTA';
import { videos } from '@/lib/data';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Todos los videos de péptidos',
  description: `Los ${videos.length} videos de Desde El Lab en Instagram, ordenados por tema: retatrutida, tirzepatida, BPC-157, NAD+, dosis, reconstitución y más. Con buscador y la explicación escrita de cada uno.`,
  alternates: { canonical: '/videos/' },
};

const ld = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Todos los videos de Desde El Lab',
  url: `${SITE.url}/videos/`,
  inLanguage: 'es',
  isPartOf: { '@id': `${SITE.url}/#sitio` },
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: videos.length,
    itemListElement: videos.slice(0, 30).map((v, i) => ({ '@type': 'ListItem', position: i + 1, name: v.title, url: v.url })),
  },
};

export default function VideosPage() {
  return (
    <>
      <Suspense fallback={<VideoLibraryStatic />}>
        <VideoLibrary />
      </Suspense>
      <FinalCTA origen="videos-final" title="¿Quieres entenderlo todo en orden?" lead="Los videos contestan una duda a la vez. El curso básico lo explica de principio a fin. Deja tu email y te aviso el día que abra." />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
