'use client';

import { useEffect, useState } from 'react';
import Icon from './Icon';
import { useUI } from './UI';
import { arrowRight } from '@/lib/icons';
import { hasJoined } from '@/lib/waitlist';

/** Barra fija en el teléfono: aparece al bajar, cuando ya no hay un formulario a la vista. */
export default function StickyCTA() {
  const { openWaitlist } = useUI();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (hasJoined()) return;
    let off = false;
    const check = () => {
      if (off) return;
      const h = window.innerHeight;
      const formInView = Array.from(document.querySelectorAll('main [data-waitlist]')).some(el => {
        const r = el.getBoundingClientRect();
        return r.height > 0 && r.bottom > 0 && r.top < h;
      });
      setShow(window.scrollY > 520 && !formInView);
    };
    const joined = () => {
      off = true;
      setShow(false);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    window.addEventListener('del:joined', joined);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
      window.removeEventListener('del:joined', joined);
    };
  }, []);

  return (
    <div
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))] transition-transform duration-300 md:hidden ${show ? 'translate-y-0' : 'translate-y-[130%]'}`}
    >
      <div className="flex items-center gap-3 rounded-full border border-line-2 bg-[rgb(7_30_41/0.92)] py-2 pl-5 pr-2 shadow-[0_18px_50px_-10px_rgb(0_0_0/0.95)] backdrop-blur-xl">
        <p className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-[15px] font-semibold text-ink">Curso básico de péptidos</span>
          <span className="kicker kicker-lime block text-[10.5px]">Abre pronto</span>
        </p>
        <button type="button" onClick={() => openWaitlist('curso-barra')} className="btn btn-lime btn-sm flex-none">
          Avísame
          <Icon icon={arrowRight} size={16} />
        </button>
      </div>
    </div>
  );
}
