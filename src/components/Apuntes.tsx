'use client';

import { useEffect, useRef } from 'react';

/** La hoja de apuntes de la lección: lo que la persona escribe se guarda en su navegador y la hoja se puede imprimir. */
export default function Apuntes({ html, clave }: { html: string; clave: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const m = ref.current?.querySelector<HTMLTextAreaElement>('#mis');
    const p = ref.current?.querySelector<HTMLButtonElement>('#imp');
    if (!m || !p) return;
    try {
      m.value = localStorage.getItem(clave) || '';
    } catch {}
    const save = () => {
      try {
        localStorage.setItem(clave, m.value);
      } catch {}
    };
    const print = () => window.print();
    m.addEventListener('input', save);
    p.addEventListener('click', print);
    return () => {
      m.removeEventListener('input', save);
      p.removeEventListener('click', print);
    };
  }, [clave]);
  return <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}
