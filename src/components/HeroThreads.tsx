'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const Threads = dynamic(() => import('@/rb/Threads'), { ssr: false });

/** Fondo del inicio: hilos en el cian del canal (React Bits, WebGL). Solo en pantallas grandes y después de que cargó lo importante. */
export default function HeroThreads() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (window.innerWidth < 900) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const start = () => setOn(true);
    const id = w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 1800 }) : window.setTimeout(start, 900);
    return () => {
      if (!w.requestIdleCallback) window.clearTimeout(id as number);
    };
  }, []);
  if (!on) return null;
  return (
    <div className="absolute inset-0 animate-fade [animation-duration:1.6s]">
      <Threads color="#9fe3f6" accentColor="#3ec3e8" lineCount={46} amplitude={1.25} distance={0.32} thickness={0.5} speed={0.35} opacity={0.42} brightness={1.1} fade={0.25} />
    </div>
  );
}
