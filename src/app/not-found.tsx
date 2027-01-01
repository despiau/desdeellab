import Link from 'next/link';
import type { Metadata } from 'next';
import { SearchTrigger } from '@/components/Bits';

export const metadata: Metadata = { title: 'No encontramos esa página', robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[86vh] flex-col items-center justify-center pb-20 pt-32 text-center">
      <p className="kicker kicker-lime">Error 404</p>
      <h1 className="h-display mt-4 text-[clamp(40px,7vw,88px)]">Esa página no está.</h1>
      <p className="lead mt-4 max-w-[46ch]">Puede que el enlace esté viejo o mal escrito. Busca lo que querías o entra por una de estas puertas.</p>
      <SearchTrigger className="mt-9 max-w-[620px]" examples={['retatrutida', 'BPC-157', 'reconstitución', 'tirzepatida']} />
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <Link href="/videos/" className="btn btn-ghost">
          Todos los videos
        </Link>
        <Link href="/peptidos/" className="btn btn-ghost">
          Péptidos por tema
        </Link>
        <Link href="/cursos/" className="btn btn-lime">
          El curso
        </Link>
      </div>
    </div>
  );
}
