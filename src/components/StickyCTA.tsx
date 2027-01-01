'use client';

import { useEffect, useState } from 'react';
import CourseCTA from './CourseCTA';

/** Barra fija en el teléfono: aparece al bajar, cuando ya no hay un botón del curso ni un formulario a la vista. */
export default function StickyCTA() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const check = () => {
      const h = window.innerHeight;
      const formInView = Array.from(document.querySelectorAll('main [data-waitlist], main [data-course-cta]:not([data-barra] *)')).some(el => {
        const r = el.getBoundingClientRect();
        return r.height > 0 && r.bottom > 0 && r.top < h;
      });
      setShow(window.scrollY > 520 && !formInView);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  return (
    <div
      inert={!show}
      data-barra
      className={`fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))] transition-transform duration-300 md:hidden ${show ? 'translate-y-0' : 'translate-y-[130%]'}`}
    >
      <div className="flex items-center gap-3 rounded-full border border-line-2 bg-[rgb(8_14_18/0.93)] py-2 pl-5 pr-2 shadow-[0_18px_50px_-10px_rgb(0_0_0/0.95)] backdrop-blur-xl">
        <p className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-[15px] font-semibold text-ink">Curso básico</span>
          <span className="kicker kicker-lime block text-[10.5px]">Abre pronto</span>
        </p>
        <CourseCTA className="btn btn-lime btn-sm flex-none" dentro="Entrar">
          Ver el preview
        </CourseCTA>
      </div>
    </div>
  );
}
