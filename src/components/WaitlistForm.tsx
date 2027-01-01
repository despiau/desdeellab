'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import Icon from './Icon';
import { arrowRight, checkCircle } from '@/lib/icons';
import { hasJoined, joinWaitlist, validEmail } from '@/lib/waitlist';

type State = 'idle' | 'sending' | 'done' | 'joined';

/**
 * El único formulario de conversión del sitio: un email para avisar cuando abra el curso y cuando salga el libro.
 * `origen` queda guardado junto al email, para saber qué parte de la página convierte.
 */
export default function WaitlistForm({
  origen,
  cta = 'Avísame cuando abra',
  note = 'Solo avisos del curso y del libro. Te das de baja cuando quieras.',
  done = 'Listo. Te aviso por email cuando abra.',
  autoFocus = false,
  onDone,
  className = '',
}: {
  origen: string;
  cta?: string;
  note?: string | null;
  done?: string;
  autoFocus?: boolean;
  onDone?: () => void;
  className?: string;
}) {
  const id = useId();
  const [state, setState] = useState<State>('idle');
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const trap = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (hasJoined()) setState('joined');
    const on = () => setState(s => (s === 'done' ? s : 'joined'));
    window.addEventListener('del:joined', on);
    return () => window.removeEventListener('del:joined', on);
  }, []);


  async function submit(e: FormEvent) {
    e.preventDefault();
    if (state === 'sending') return;
    const email = input.current?.value ?? '';
    if (!validEmail(email)) {
      setError('Escribe un email válido.');
      input.current?.focus();
      return;
    }
    setError('');
    setState('sending');
    try {
      // Campo trampa: una persona no lo ve ni lo llena.
      if (!trap.current?.value) await joinWaitlist(email, origen);
      setState('done');
      onDone?.();
    } catch {
      setState('idle');
      setError('No se pudo guardar. Intenta otra vez.');
    }
  }

  if (state === 'done' || state === 'joined') {
    return (
      <div className={`wl-done ${className}`} role="status" data-waitlist>
        <span className="mt-0.5 text-lime">
          <Icon icon={checkCircle} size={24} />
        </span>
        <div>
          <p className="font-display text-[19px] font-bold leading-tight tracking-[-0.02em]">
            {state === 'done' ? done : 'Ya estás en la lista.'}
          </p>
          <p className="mt-1 text-[15px] text-soft">
            {state === 'done' ? 'Mientras tanto, ' : 'Te escribo cuando abra el curso y cuando salga el libro. Mientras tanto, '}
            <Link href="/cursos/basico/intro/" className="link-u text-ink">
              mira el preview del curso
            </Link>
            .
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={className} data-waitlist>
      <form onSubmit={submit} noValidate className="wl-form">
        <label htmlFor={id} className="sr-only">
          Tu email
        </label>
        <input
          ref={el => {
            input.current = el;
            // Atributo real (no el de React): así el <dialog> lleva el foco al email al abrirse.
            if (el && autoFocus) el.setAttribute('autofocus', '');
          }}
          id={id}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          placeholder="tu@email.com"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : note ? `${id}-note` : undefined}
          className="wl-input"
        />
        <input ref={trap} type="text" name="empresa" tabIndex={-1} autoComplete="off" aria-hidden="true" className="wl-trap" />
        <button type="submit" className="btn btn-lime wl-btn" disabled={state === 'sending'}>
          {state === 'sending' ? 'Guardando…' : cta}
          {state !== 'sending' && <Icon icon={arrowRight} size={18} />}
        </button>
      </form>
      {error ? (
        <p id={`${id}-err`} role="alert" className="mt-2.5 pl-1 text-[14.5px] font-medium text-[#ff9aa2]">
          {error}
        </p>
      ) : note ? (
        <p id={`${id}-note`} className="mt-2.5 pl-1 text-[13.5px] text-mute">
          {note}
        </p>
      ) : null}
    </div>
  );
}
