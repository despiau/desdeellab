'use client';

import { useEffect, useRef } from 'react';

/** Momentos reales de las lecciones, sin sonido y en bucle. Carga después de la página, se detiene fuera de pantalla y respeta "reducir movimiento" y el ahorro de datos. */
export default function CourseLoop({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (save || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let io: IntersectionObserver | undefined;
    const start = () => {
      v.src = '/img/curso/clases.mp4';
      io = new IntersectionObserver(es => (es.some(e => e.isIntersecting) ? v.play().catch(() => {}) : v.pause()), { threshold: 0.2 });
      io.observe(v);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      io?.disconnect();
    };
  }, []);
  return <video ref={ref} muted loop playsInline preload="none" poster="/img/curso/clases.webp" width={960} height={540} aria-label="Momentos de las lecciones del curso" className={className} />;
}
