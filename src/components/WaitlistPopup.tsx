'use client';

import { useEffect, useRef } from 'react';
import Modal from './Modal';
import Icon from './Icon';
import WaitlistForm from './WaitlistForm';
import { close as closeIcon } from '@/lib/icons';
import { medir } from '@/lib/medir';
import { getCookie, hasJoined, hasSession, setCookie } from '@/lib/waitlist';

/** En estas páginas el aviso nunca sale solo: la persona está creando su cuenta o viendo una lección. */
const QUIET = [/^\/cursos\/cuenta\//, /^\/cursos\/basico\/[^/]+\//];

function visibleForm() {
  const h = window.innerHeight;
  return Array.from(document.querySelectorAll('main [data-waitlist]')).some(el => {
    const r = el.getBoundingClientRect();
    return r.height > 0 && r.bottom > 0 && r.top < h;
  });
}

/**
 * Aviso del curso. Sale solo una vez (a los 14 s, al pasar la mitad de la página o al ir a salir)
 * y recuerda en una cookie si la persona lo cerró (14 días) o ya dejó su email (1 año).
 */
export default function WaitlistPopup({
  open,
  origen,
  onOpen,
  onClose,
  busy,
}: {
  open: boolean;
  origen: string;
  onOpen: (origen: string) => void;
  onClose: () => void;
  busy: boolean;
}) {
  const state = useRef({ busy, open, fired: false });
  state.current.busy = busy;
  state.current.open = open;

  useEffect(() => {
    const st = state.current;
    const t0 = Date.now();
    const canAuto = () => {
      if (st.fired || st.open || st.busy) return false;
      if (getCookie('del_pop') || hasJoined() || hasSession()) return false;
      if (QUIET.some(r => r.test(location.pathname))) return false;
      const a = document.activeElement;
      if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return false;
      return true;
    };
    const fire = (why: string, needHiddenForm: boolean) => {
      if (!canAuto()) return;
      if (needHiddenForm && visibleForm()) return;
      st.fired = true;
      onOpen(`popup-${why}`);
    };
    const timer = window.setInterval(() => {
      if (Date.now() - t0 >= 14000) fire('tiempo', true);
    }, 1000);
    const onScroll = () => {
      if (Date.now() - t0 < 4000) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 200 && window.scrollY / max > 0.5) fire('scroll', true);
    };
    const onLeave = (e: MouseEvent) => {
      if (Date.now() - t0 < 5000) return;
      if (e.clientY <= 0 && !e.relatedTarget) fire('salida', false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseout', onLeave);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseout', onLeave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (open) medir('popup_visto', { origen });
  }, [open, origen]);

  const dismiss = () => {
    if (!hasJoined()) setCookie('del_pop', 'x', 14);
    state.current.fired = true;
    onClose();
  };

  return (
    <Modal open={open} onClose={dismiss} label="Aviso del curso" className="modal-sheet">
      <div className="relative w-full overflow-hidden border border-line-2 bg-panel shadow-[0_40px_120px_-20px_rgb(0_0_0/0.9)] max-sm:rounded-t-[28px] sm:w-[460px] sm:rounded-[28px]">
        <div aria-hidden="true" className="pool pointer-events-none absolute -top-40 left-1/2 h-80 w-[560px] -translate-x-1/2" />
        <button
          type="button"
          onClick={dismiss}
          aria-label="Cerrar"
          className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-black/50 text-soft backdrop-blur transition hover:bg-white/15 hover:text-ink"
        >
          <Icon icon={closeIcon} size={20} />
        </button>
        <div className="relative px-5 pb-[max(22px,env(safe-area-inset-bottom))] pt-5 sm:px-7 sm:pb-7 sm:pt-7">
          <img
            src="/cursos/basico/f/1-2/09.webp"
            alt="Una gráfica de la lección 1.2: la diferencia de tamaño entre aspirina, NAD+, semaglutida y hormona de crecimiento"
            width={960}
            height={540}
            loading="lazy"
            decoding="async"
            className="aspect-[16/9] w-full rounded-2xl border border-line object-cover max-sm:hidden"
          />
          <p className="tag tag-lime sm:mt-5">
            <span className="dot-live" />
            Curso básico · Pronto
          </p>
          <h2 className="mt-3.5 font-display text-[29px] font-bold leading-[1.04] tracking-[-0.03em] sm:text-[32px]">
            El curso de péptidos abre pronto.
          </h2>
          <p className="mt-2.5 text-[16px] leading-snug text-soft">
            Veinte lecciones en video para entender de qué se está hablando, con el estudio detrás de cada dato. Deja tu
            email y te aviso el día que abra.
          </p>
          <WaitlistForm origen={origen} cta="Avísame" className="mt-5" autoFocus />
        </div>
      </div>
    </Modal>
  );
}
