'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/** Hace entrar su contenido con un deslizamiento corto la primera vez que se ve. Sin JavaScript, el contenido ya está visible. */
export default function Reveal({
  children,
  delay = 0,
  className = '',
  as: Tag = 'div',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'li' | 'section' | 'span';
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.92) return; // ya está a la vista: no lo escondas
    el.classList.add('rv-wait');
    const io = new IntersectionObserver(
      es => {
        if (es.some(e => e.isIntersecting)) {
          el.classList.add('rv-in');
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const T = Tag as 'div';
  return (
    <T ref={ref as never} className={className} style={{ '--rv-delay': `${delay}ms` } as CSSProperties}>
      {children}
    </T>
  );
}
