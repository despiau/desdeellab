'use client';

import { useEffect, useRef, useState } from 'react';

/** Hojas de cuadros (scripts/build_logo.py). En el teléfono, la mitad de cuadros y más pequeños: pesa mucho menos. */
const SHEET = {
  desktop: { src: '/img/logo/mol-d.webp', w: 400, h: 327, cols: 10, n: 90 },
  phone: { src: '/img/logo/mol-m.webp', w: 340, h: 278, cols: 9, n: 45 },
};
const LOOP = 3000; // un tercio de vuelta, igual que en los videos

/**
 * La molécula en grande, junto al título. En el HTML va el primer cuadro, que pesa poco;
 * los demás se descargan después de lo importante y siguen justo donde estaba ese cuadro.
 */
export default function HeroMolecule({ className = '' }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const s = window.innerWidth >= 1024 ? SHEET.desktop : SHEET.phone;
    el.width = s.w;
    el.height = s.h;
    const img = new Image();
    let off = false;
    let raf = 0;
    let timer = 0;
    let seen = true;
    let last = -1;
    let t0 = 0;

    const draw = (t: number) => {
      raf = 0;
      if (off || !seen) return;
      if (!t0) t0 = t;
      const i = Math.floor((((t - t0) % LOOP) / LOOP) * s.n);
      if (i !== last) {
        ctx.clearRect(0, 0, s.w, s.h);
        ctx.drawImage(img, (i % s.cols) * s.w, Math.floor(i / s.cols) * s.h, s.w, s.h, 0, 0, s.w, s.h);
        if (last < 0) setLive(true);
        last = i;
      }
      raf = requestAnimationFrame(draw);
    };
    const run = () => {
      if (!raf && !off && seen && img.complete && img.naturalWidth) raf = requestAnimationFrame(draw);
    };
    const load = () => {
      timer = window.setTimeout(() => {
        img.src = s.src;
        img.decode().then(run, () => {});
      }, 300);
    };
    // Fuera de la pantalla no gira: no gasta batería.
    const io = new IntersectionObserver(es => {
      seen = es[es.length - 1].isIntersecting;
      run();
    });
    io.observe(el);
    if (document.readyState === 'complete') load();
    else window.addEventListener('load', load, { once: true });

    return () => {
      off = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener('load', load);
      io.disconnect();
    };
  }, []);

  return (
    <div aria-hidden="true" className={`pointer-events-none select-none ${className}`}>
      <div className="relative aspect-[560/457] w-full">
        <div className="pool absolute -inset-[34%]" />
        <img src="/img/logo/mol-still.webp" alt="" width={560} height={457} decoding="async" draggable={false} className={`absolute inset-0 size-full ${live ? 'invisible' : ''}`} />
        <canvas ref={canvas} data-live={live || undefined} className="absolute inset-0 size-full" />
      </div>
    </div>
  );
}
