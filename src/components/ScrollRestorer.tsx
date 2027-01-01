'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

const KEY = 'del_scroll';
const here = () => location.pathname + location.search;

/**
 * Al volver con el botón Atrás, deja la página a la misma altura donde estaba.
 * El navegador lo intenta antes de que la página anterior se haya vuelto a pintar y se queda corto,
 * así que aquí se guarda la altura de cada dirección y se repone cuando el contenido ya está.
 */
export default function ScrollRestorer() {
  const pathname = usePathname();
  const pos = useRef<Record<string, number>>({});
  const pending = useRef<string | null>(null);
  const shown = useRef(pathname);

  const restore = () => {
    const target = pending.current;
    if (!target) return;
    const y = pos.current[target] ?? 0;
    const t0 = performance.now();
    const step = () => {
      if (pending.current !== target) return;
      const tall = document.documentElement.scrollHeight - window.innerHeight >= y - 2;
      if (tall || performance.now() - t0 > 1500) {
        window.scrollTo(0, y);
        pending.current = null;
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  useEffect(() => {
    try {
      pos.current = JSON.parse(sessionStorage.getItem(KEY) || '{}');
      history.scrollRestoration = 'manual';
    } catch {}
    let timer = 0;
    const persist = () => {
      try {
        sessionStorage.setItem(KEY, JSON.stringify(pos.current));
      } catch {}
    };
    const onScroll = () => {
      if (timer) return;
      timer = window.setTimeout(() => {
        timer = 0;
        if (pending.current) return;
        pos.current[here()] = Math.round(window.scrollY);
      }, 100);
    };
    const onPop = () => {
      pending.current = here();
      // Misma página (solo cambió el filtro o se cerró un video): se repone ya. Otra página: cuando se pinte.
      if (location.pathname === shown.current) restore();
    };
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (nav && (nav.type === 'back_forward' || nav.type === 'reload') && !location.hash) {
      pending.current = here();
      restore();
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('popstate', onPop);
    window.addEventListener('pagehide', persist);
    document.addEventListener('visibilitychange', persist);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('pagehide', persist);
      document.removeEventListener('visibilitychange', persist);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    shown.current = pathname;
    if (pending.current) restore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
