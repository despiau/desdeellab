'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

/** Video corto sin sonido, en bucle. Carga después de la página, se detiene fuera de pantalla y respeta "reducir movimiento" y el ahorro de datos (ahí queda la imagen fija). */
export default function LoopVideo({
  src,
  poster,
  width,
  height,
  label,
  className = '',
  style,
}: {
  src: string;
  poster: string;
  width: number;
  height: number;
  label: string;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (save || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let io: IntersectionObserver | undefined;
    const start = () => {
      // El archivo no se pide hasta que el video está a punto de verse.
      io = new IntersectionObserver(
        es => {
          if (!es[es.length - 1].isIntersecting) return v.pause();
          if (!v.src) v.src = src;
          v.play().catch(() => {});
        },
        { rootMargin: '200px 0px' },
      );
      io.observe(v);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      io?.disconnect();
    };
  }, [src]);
  return <video ref={ref} muted loop playsInline preload="none" poster={poster} width={width} height={height} aria-label={label} className={className} style={style} />;
}
