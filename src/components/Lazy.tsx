'use client';

// Efectos de React Bits que dependen de la librería de animación: se cargan cuando están por verse,
// y mientras tanto la página muestra el mismo contenido quieto (también sin JavaScript).
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';

function useNear<T extends HTMLElement>(margin = '300px') {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(es => es.some(e => e.isIntersecting) && setNear(true), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [near, margin]);
  return { ref, near };
}

/** Número que cuenta hacia arriba al verse (CountUp). En el HTML va la cifra final. */
export function Count({ to, suffix = '' }: { to: number; suffix?: string }) {
  const { ref, near } = useNear<HTMLSpanElement>('0px');
  const [C, setC] = useState<ComponentType<Record<string, unknown>> | null>(null);
  useEffect(() => {
    if (!near || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let off = false;
    import('@/rb/CountUp').then(m => !off && setC(() => m.default as never));
    return () => {
      off = true;
    };
  }, [near]);
  return (
    <span ref={ref} className="tabular-nums">
      {C ? <C to={to} separator="," suffix={suffix} duration={1.4} trigger="load" /> : `${to.toLocaleString('en-US')}${suffix}`}
    </span>
  );
}

/** Cinta de nombres que se mueve con el scroll (ScrollVelocity). */
export function Ticker({ rows, className = '' }: { rows: string[]; className?: string }) {
  const { ref, near } = useNear<HTMLDivElement>('200px');
  const [C, setC] = useState<ComponentType<Record<string, unknown>> | null>(null);
  useEffect(() => {
    if (!near || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let off = false;
    import('@/rb/ScrollVelocity').then(m => !off && setC(() => m.default as never));
    return () => {
      off = true;
    };
  }, [near]);
  const font = 'font-display text-[clamp(26px,3.6vw,46px)] font-bold leading-[1.3] tracking-[-0.03em]';
  return (
    <div ref={ref} className={className}>
      {C ? (
        <C
          texts={rows}
          velocity={34}
          numCopies={4}
          fadeEdges
          scrollerClassName="font-display! text-[clamp(26px,3.6vw,46px)]! font-bold! leading-[1.3]! tracking-[-0.03em]!"
          className="text-white/[0.42]"
        />
      ) : (
        <div>
          {rows.map((r, i) => (
            <p key={i} className={`${font} overflow-hidden whitespace-nowrap text-white/[0.42] ${i % 2 ? '-ml-24' : ''}`}>
              {r}
              {r}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

/** Palabra que rota (RotatingText). Antes de cargar muestra el primer ejemplo. */
export function Rotate({ texts, className = '' }: { texts: string[]; className?: string }): ReactNode {
  const [C, setC] = useState<ComponentType<Record<string, unknown>> | null>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let off = false;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const load = () => import('@/rb/RotatingText').then(m => !off && setC(() => m.default as never));
    const id = w.requestIdleCallback ? w.requestIdleCallback(load, { timeout: 2500 }) : window.setTimeout(load, 1200);
    return () => {
      off = true;
      if (!w.requestIdleCallback) window.clearTimeout(id as number);
    };
  }, []);
  if (!C) return <span className={className}>{texts[0]}</span>;
  return <C texts={texts} rotationInterval={2400} staggerDuration={0.012} mainClassName={`${className} overflow-hidden`} splitLevelClassName="overflow-hidden" />;
}
