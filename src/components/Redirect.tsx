'use client';

import Link from 'next/link';
import { useEffect } from 'react';

/** Página que cambió de dirección: lleva a la nueva sin perder lo que venía en el enlace. */
export default function Redirect({ to, label }: { to: string; label: string }) {
  useEffect(() => {
    window.location.replace(to + window.location.search + window.location.hash);
  }, [to]);
  return (
    <div className="wrap flex min-h-[70vh] flex-col items-center justify-center pt-28 text-center">
      <meta httpEquiv="refresh" content={`0;url=${to}`} />
      <p className="kicker kicker-lime">Esta página se mudó</p>
      <h1 className="h-section mt-4">Ahora está en {label}.</h1>
      <Link href={to} className="btn btn-lime mt-8">
        Ir a {label}
      </Link>
    </div>
  );
}
