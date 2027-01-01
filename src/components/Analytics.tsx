'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { guardarPermiso, medir } from '@/lib/medir';

/** Cuenta cada página al navegar, el uso de las herramientas y, en Europa, pide permiso antes de medir. */
export default function Analytics() {
  const pathname = usePathname() || '/';
  const primera = useRef(true);
  const [preguntar, setPreguntar] = useState(false);

  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      setPreguntar(!!window.DEL_preguntar);
      return;
    }
    // El título cambia un momento después que la dirección.
    const t = window.setTimeout(() => window.DEL_pagina?.(), 400);
    return () => window.clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    const m = pathname.match(/^\/herramientas\/([^/]+)\//);
    if (!m) return;
    const on = (e: Event) => {
      if (!(e.target as HTMLElement).closest?.('main')) return;
      medir('herramienta_usada', { herramienta: m[1] });
      document.removeEventListener('input', on, true);
    };
    document.addEventListener('input', on, true);
    return () => document.removeEventListener('input', on, true);
  }, [pathname]);

  if (!preguntar) return null;
  const elegir = (v: 'si' | 'no') => {
    guardarPermiso(v);
    setPreguntar(false);
  };
  return (
    <section
      aria-label="Permiso para contar tu visita"
      data-permiso
      className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-50 mx-auto max-w-[560px] rounded-[22px] border border-line-2 bg-panel p-4 shadow-[0_24px_70px_-12px_rgb(0_0_0/0.95)] sm:flex sm:items-center sm:gap-5"
    >
      <p className="text-[14.5px] leading-snug text-soft">
        Uso Google Analytics para saber qué se lee en la página, sin publicidad. ¿Puedo contar tu visita?{' '}
        <Link href="/privacidad/" className="link-u text-ink">
          Ver los detalles
        </Link>
      </p>
      <div className="mt-3 flex flex-none gap-2 sm:mt-0">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => elegir('no')}>
          No
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => elegir('si')}>
          Sí
        </button>
      </div>
    </section>
  );
}
